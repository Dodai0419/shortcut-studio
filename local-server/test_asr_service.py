import copy
import os
from types import SimpleNamespace
import unittest
from unittest.mock import Mock, patch

import asr
from aligner import _map_words, align_approved_segments


def speech(text=" 자막", start=.2, end=.8):
    word = SimpleNamespace(word=text, start=start, end=end, probability=.9)
    return ([SimpleNamespace(start=start, end=end, text=text, words=[word])],
            SimpleNamespace(language="ko", language_probability=.99))


def silent():
    return [], SimpleNamespace(language="ko", language_probability=.99)


class AsrWindowTest(unittest.TestCase):
    def setUp(self):
        self.addCleanup(patch.stopall)
        patch.dict(os.environ, {"SHORTS_WHISPER_DEVICE":"cpu", "SHORTS_WHISPER_COMPUTE_TYPE":"int8"}).start()
        self.audio = patch.object(asr, "audio_samples", return_value=[.5]).start()
        self.cpu = Mock(model=SimpleNamespace(device="cpu", compute_type="int8_float32"))
        self.load = patch.object(asr, "_load_model", return_value=self.cpu).start()

    def test_failed_window_does_not_remove_completed_speech(self):
        self.cpu.transcribe.side_effect = [speech(), RuntimeError("private source path"), silent()]
        saved = []
        report = asr.transcribe_report("input.mp4", source_end=605, on_window=lambda window: saved.append(copy.deepcopy(window)))
        self.assertEqual(report["status"], "partial")
        self.assertEqual([window["status"] for window in saved], ["succeeded", "failed", "no-speech"])
        self.assertEqual(report["segments"][0]["start"], .2)
        self.assertEqual(saved[1]["error"]["code"], "recognition-failed")
        self.assertNotIn("private source path", str(report))
        self.assertEqual(saved[0]["provenance"]["computeType"], "int8_float32")
        self.assertEqual(saved[0]["provenance"]["detectedLanguage"], "ko")

    def test_resume_skips_completed_windows_and_uses_absolute_stream_index(self):
        self.cpu.transcribe.return_value = speech(start=1.8, end=2.3)
        report = asr.transcribe_report("input.mp4", source_start=10, source_end=615, audio_index=3,
                                       skip_window_ids=["window-0001", "window-0003"])
        window, = report["windows"]
        self.assertEqual((window["id"], window["sourceStart"], window["sourceEnd"]), ("window-0002", 310, 610))
        self.assertEqual(window["rawAsr"][0]["words"][0]["start"], 310.3)
        self.audio.assert_called_once_with("input.mp4", 308.5, 303, audio_index=3)
        self.assertEqual(window["provenance"]["audioTrack"], 3)
        with self.assertRaises(asr.AsrUnavailable):
            asr.transcribe_report("input.mp4", source_end=20, window_ids=["window-0009"])

    def test_cancel_notifies_each_remaining_window_and_retains_first(self):
        self.cpu.transcribe.return_value = speech()
        seen = []
        report = asr.transcribe_report("input.mp4", source_end=601, cancel=lambda: bool(seen),
                                       on_window=lambda window: seen.append(window["status"]))
        self.assertEqual(seen, ["succeeded", "cancelled", "cancelled"])
        self.assertEqual((report["status"], len(report["segments"])), ("cancelled", 1))
        self.audio.assert_called_once()

    def test_cuda_failure_stays_on_same_model_and_uses_cpu_later(self):
        self.cpu.transcribe.side_effect = [speech(), silent()]
        gpu = Mock(model=SimpleNamespace(device="cuda", compute_type="float16"))
        gpu.transcribe.side_effect = RuntimeError("CUDA allocation failed")
        self.load.side_effect = [gpu, self.cpu, self.cpu]
        with patch.object(asr, "_available_runtimes", return_value=([("cuda", "float16", 0), ("cpu", "int8", 0)], None)):
            report = asr.transcribe_report("input.mp4", source_end=305, profile="quality")
        first, second = report["windows"]
        self.assertEqual([call.args[0] for call in self.load.call_args_list], ["turbo", "turbo", "turbo"])
        self.assertEqual([attempt["status"] for attempt in first["provenance"]["attempts"]], ["failed", "succeeded"])
        self.assertEqual(first["provenance"]["fallbackReason"], "cuda-recognition-failed")
        self.assertEqual(second["provenance"]["attemptCount"], 1)
        self.assertEqual(second["provenance"]["device"], "cpu")

    def test_empty_decode_is_distinct_from_zero_audio_samples(self):
        self.cpu.transcribe.return_value = silent()
        self.audio.side_effect = [[], [.5]]
        report = asr.transcribe_report("input.mp4", source_end=305)
        self.assertEqual([window["status"] for window in report["windows"]], ["failed", "no-speech"])
        self.assertEqual(report["status"], "partial")

    def test_cache_key_identifies_settings_and_rejects_unpinned_remote_model(self):
        settings = asr.recognition_cache_settings(profile="quality", language="ko", glossary=["여기"], audio_index=2)
        self.assertEqual((settings["profile"], settings["language"], settings["glossary"], settings["audioTrack"]),
                         ("quality", "ko", ["여기"], 2))
        with patch.dict(os.environ, {"SHORTS_WHISPER_MODEL":"custom/unpinned"}):
            self.assertFalse(asr.recognition_cache_settings()["cacheable"])


class AlignmentEvidenceTest(unittest.TestCase):
    def test_only_supported_words_get_times_on_the_original_clock(self):
        segment = {"id":"seg-1", "sourceStart":20, "sourceEnd":21.5, "text":"자막 15원 확인", "words":[]}
        result = [{"word":"자막", "start":.1, "end":.3}, {"word":"15원", "start":.4, "end":.7},
                  {"word":"확인", "start":.8, "end":1.2}]
        words, mapped = _map_words(segment, result, {term:1 for term in "자막확인"}, 20, 2)
        self.assertEqual(mapped, 2)
        self.assertEqual([word["text"] for word in words], ["자막", "15원", "확인"])
        self.assertEqual([word["sourceStart"] for word in words], [20.1,None,20.8])
        self.assertEqual(words[1]["alignmentState"], "invalidated")
        self.assertEqual(_map_words(segment, result[:1], {}, 20, 2), (None, 0))

    def test_unconfigured_adapter_preserves_approved_source_without_loading_audio(self):
        segment = {"id":"seg-1", "sourceStart":20, "sourceEnd":21.5, "text":"자막 확인",
                   "words":[], "reviewStatus":"approved"}
        with patch.dict(os.environ, {"SHORTS_WHISPERX_KOREAN_MODEL":""}):
            result = align_approved_segments("input.mp4", [segment], source_revision="fixture", transcript_revision=2)
        self.assertEqual(result["status"], "unavailable")
        self.assertEqual(result["segments"], [segment])
        self.assertEqual(result["error"]["code"], "alignment-not-configured")


if __name__ == "__main__":
    unittest.main()
