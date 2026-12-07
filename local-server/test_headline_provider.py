import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
import unittest
from unittest.mock import patch

from headline_provider import HeadlineProvider, OllamaEndpoint, configured_endpoint
from pipeline import CaptionWord, select_headline
from server import JobError, _cue_signature, approved_clips, parse_settings


EXCERPT = "핵심은 배터리는 20시간을 넘지 못했습니다"
TITLE = "배터리는 20시간을 넘지 못했습니다"
SOURCE = {"text": EXCERPT, "sourceStart": 12.4, "sourceEnd": 15.8,
          "segmentIds": ["seg-1"], "wordIds": ["word-1"]}
FALLBACK = {"mode": "automatic", "text": EXCERPT, "evidence": SOURCE, "method": "extractive"}
ANSWER = {"evidenceId": "source-1", "title": TITLE, "needsReview": False}
MODEL = "local-korean:test"


def fits(text):
    return 8 <= len(text) <= 42


class HeadlineProviderTest(unittest.TestCase):
    def test_configuration_requires_explicit_model_and_numeric_loopback(self):
        self.assertIsNone(configured_endpoint({}))
        with self.subTest(host="localhost"):
            self.assertEqual(configured_endpoint({"SHORTS_OLLAMA_HEADLINE_MODEL": MODEL,
                                                  "SHORTS_OLLAMA_HEADLINE_URL": "http://localhost:2114/"}),
                             OllamaEndpoint("127.0.0.1", 2114, MODEL))
        with self.subTest(host="ipv6"):
            self.assertEqual(configured_endpoint({"SHORTS_OLLAMA_HEADLINE_MODEL": MODEL,
                                                  "SHORTS_OLLAMA_HEADLINE_URL": "http://[::1]:2114/"}),
                             OllamaEndpoint("::1", 2114, MODEL))
        for address in ["https://127.0.0.1", "http://example.com", "http://0.0.0.0", "http://localhost.example.net",
                        "http://localhost@8.8.8.8", "http://admin@localhost/", "http://localhost/path",
                        "http://localhost?url=external", "http://localhost:0", "http://localhost:65536"]:
            with self.subTest(address=address):
                self.assertIsNone(configured_endpoint({"SHORTS_OLLAMA_HEADLINE_MODEL": MODEL,
                                                       "SHORTS_OLLAMA_HEADLINE_URL": address}))
        for model in ["qwen:test-cloud", "qwen:cloud", "org/model:cloud"]:
            self.assertIsNone(configured_endpoint({"SHORTS_OLLAMA_HEADLINE_MODEL": model}))

    def test_rejects_changed_subject_number_negation_attribution_and_evidence(self):
        endpoint = OllamaEndpoint("127.0.0.1", 11434, MODEL)
        attempts = [{"title": TITLE.replace("20", "30")}, {"title": TITLE.replace("못했습니다", "기록했습니다")},
                    {"title": TITLE.replace("배터리는", "운행 시간은")}, {"title": TITLE.replace("시간", "분")},
                    {"title": TITLE + " 정부 발표"}, {"evidenceId": "not-from-source"}, {"needsReview": False, "extra": 1}]
        for edit in attempts:
            with self.subTest(edit=edit), patch("headline_provider._request", return_value=("available", {**ANSWER, **edit})):
                rejected = HeadlineProvider(endpoint).suggest(FALLBACK, [SOURCE], fits)
                self.assertEqual(rejected, {**FALLBACK, "provider": {"model": MODEL, "name": "ollama-local", "status": "invalid"}})
        with patch("headline_provider._request", return_value=("available", {**ANSWER, "needsReview": True})):
            self.assertEqual(HeadlineProvider(endpoint).suggest(FALLBACK, [SOURCE], fits)["provider"]["status"], "declined")

    def test_source_timestamp_and_caveat_gate_route_before_model(self):
        provider = HeadlineProvider(OllamaEndpoint("127.0.0.1", 11434, MODEL))
        speech = [(12.4, 15.8, EXCERPT + ".", (CaptionWord(12.4, 12.6, "핵심은", "word-1", segment_id="seg-1"),))]
        with patch("headline_provider._request", return_value=("available", ANSWER)) as invoke:
            proposal = select_headline(speech, 12.4, 18, transcript_revision=3, provider=provider)
            self.assertEqual(proposal["text"], TITLE)
            self.assertEqual(proposal["evidence"], SOURCE)
            self.assertEqual(proposal["transcriptRevision"], 3)
            self.assertEqual(proposal["method"], "ollama-constrained")
            invoke.assert_called_once()
        with patch("headline_provider._request", return_value=("available", ANSWER)) as invoke:
            retracted = select_headline(speech + [(16, 18, "다만 이 수치는 측정 오류로 정정합니다.", ())], 12.4, 18, provider=provider)
            self.assertEqual(retracted["provider"]["status"], "no-safe-evidence")
            self.assertEqual(retracted["text"], "")
            cut = select_headline(speech, 13, 18, provider=provider)
            self.assertEqual(cut["reasonCode"], "source-boundary-cut")
            qualified = select_headline(speech + [(16, 18, "다만 실내에서만 시험했습니다.", ())], 12.4, 18, provider=provider)
            self.assertIn(qualified["provider"]["status"], {"no-safe-evidence", "invalid"})
            self.assertNotEqual(qualified["text"], TITLE)

    def test_real_loopback_schema_and_transport_caps(self):
        requests = []
        answer = json.dumps(ANSWER, ensure_ascii=False)
        replies = [(200, answer), (200, answer.replace('"needsReview": false', '"needsReview": true, "needsReview": false')),
                   (200, "x" * 20000), (302, answer)]
        models = [{"model_info": {}, "capabilities": ["completion"]}] * 4 + [{"remote_model": "aliased-cloud"}]

        class MockOllama(BaseHTTPRequestHandler):
            def log_message(self, *_):
                pass

            def do_POST(self):
                payload = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
                requests.append((self.path, payload))
                if self.path == "/api/show":
                    status, data = 200, models.pop(0)
                else:
                    status, response = replies.pop(0)
                    data = {"model": MODEL, "done": True, "response": response}
                body = json.dumps(data, ensure_ascii=False).encode()
                self.send_response(status)
                if status == 302:
                    self.send_header("Location", "http://127.0.0.1/other")
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)

        with ThreadingHTTPServer(("127.0.0.1", 0), MockOllama) as server:
            thread = Thread(target=server.serve_forever, daemon=True)
            thread.start()
            endpoint = OllamaEndpoint("127.0.0.1", server.server_port, MODEL)
            try:
                provider = HeadlineProvider(endpoint)
                self.assertEqual(provider.suggest(FALLBACK, [SOURCE] * 9, fits)["provider"]["status"], "accepted")
                self.assertEqual(provider.suggest(FALLBACK, [SOURCE], fits)["provider"]["status"], "invalid")
                self.assertEqual(provider.suggest(FALLBACK, [SOURCE], fits)["provider"]["status"], "invalid")
                self.assertEqual(provider.suggest(FALLBACK, [SOURCE], fits)["provider"]["status"], "budget-exhausted")
                self.assertEqual(HeadlineProvider(endpoint).suggest(FALLBACK, [SOURCE], fits)["provider"]["status"], "unavailable")
                self.assertEqual(HeadlineProvider(endpoint).suggest(FALLBACK, [], fits)["provider"]["status"], "no-safe-evidence")
                self.assertEqual(HeadlineProvider(endpoint).suggest(FALLBACK, [SOURCE], fits)["provider"]["status"], "remote-blocked")
            finally:
                server.shutdown()
                thread.join()
        self.assertEqual([path for path, _ in requests], ["/api/show", "/api/generate"] * 4 + ["/api/show"])
        self.assertEqual(requests[-1][1], {"model": MODEL, "verbose": False})
        payload = requests[1][1]
        self.assertFalse(payload["stream"])
        self.assertFalse(payload["format"]["additionalProperties"])
        self.assertEqual(len(json.loads(payload["prompt"])), 6)
        self.assertEqual(json.loads(payload["prompt"])[0]["segmentIds"], ["seg-1"])

    def test_approval_uses_exact_saved_proposal_and_reviews_evidence_changes(self):
        cue = {"id": "cue-1", "start": .4, "end": 3.8, "text": EXCERPT, "words": []}
        draft = {"id": "clip-01", "start": 12., "end": 18., "title": EXCERPT, "headline": EXCERPT,
                 "headlineState": {**FALLBACK, "headlineRevision": 1}, "cues": [cue]}
        signature = _cue_signature([cue])
        state = {**FALLBACK, "text": TITLE, "method": "ollama-constrained", "signature": signature,
                 "proposalId": "5" * 32}
        reviewed = {"id": "clip-01", "title": TITLE, "reviewed": True, "cues": [cue], "headlineMode": "automatic",
                    "headlineRefresh": signature, "headlineProposalId": state["proposalId"]}

        def lookup(clip_id, proposal_id):
            return state if (clip_id, proposal_id) == ("clip-01", state["proposalId"]) else None

        approved = approved_clips([reviewed], [draft], read_headline_proposal=lookup)[0]
        self.assertEqual(approved["headlineState"], state)
        self.assertEqual(approved["headline"], TITLE)
        for edit in [{"headlineProposalId": "6" * 32}, {"title": "제안과 다른 제목"},
                     {"cues": [{**cue, "text": EXCERPT.replace("20", "21")}]}]:
            with self.subTest(edit=edit), self.assertRaises(JobError) as error:
                approved_clips([{**reviewed, **edit}], [draft], read_headline_proposal=lookup)
            self.assertEqual(error.exception.status, 409)
        manual = approved_clips([{**reviewed, "title": "직접 입력한 제목", "headlineMode": "manual"}], [draft])[0]
        self.assertEqual(manual["headline"], "직접 입력한 제목")
        self.assertNotIn("method", manual["headlineState"])
        self.assertFalse(parse_settings({})[2]["headline_provider"])


if __name__ == "__main__":
    unittest.main()
