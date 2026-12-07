"""Export the pinned Korean masked language model for the browser ranker.

Download snapshot cdf55ffe4dc1fed77e2b0ebf46de93fe370281ce of
https://huggingface.co/lassl/roberta-ko-small, then pass its local directory
and an output directory. This was tested with Python 3.12, torch 2.10.0+cpu,
transformers 4.57.6, tokenizers 0.22.2, onnx 1.20.1, and onnxruntime 1.24.2.
"""

import argparse
from hashlib import file_digest
from pathlib import Path
import shutil
from tempfile import TemporaryDirectory

import onnx
from onnxruntime.quantization import QuantType, quantize_dynamic
import torch
from transformers import AutoModelForMaskedLM, AutoTokenizer

CHECKPOINT_HASHES = {
    "pytorch_model.bin": "345d994e07efd29cbf1e319578215dd256dd4fe41c6fb8341aa72858a122c32e",
    "config.json": "50f67394d1c8fb5426616311d95884032812127bb83926aba2c2ff87d4a62572",
    "tokenizer.json": "a8e33f559b941bab16462f463fbb90bf1138e15346ff50e29af72b81c76e93ee",
    "tokenizer_config.json": "d1a0670ccaff0ae5260260371d5f7e84ebe6e8e1f55dbdc30abca9ca1731f6eb",
    "special_tokens_map.json": "378eb3bf733eb16e65792d7e3fda5b8a4631387ca04d2015199c4d4f22ae554d",
}


class MaskedTokenRanker(torch.nn.Module):
    def __init__(self, model):
        super().__init__()
        self.model = model

    def forward(self, input_ids, attention_mask, positions, targets):
        hidden = self.model.roberta(input_ids, attention_mask=attention_mask).last_hidden_state
        rows = torch.arange(input_ids.shape[0], device=input_ids.device)
        logits = self.model.lm_head(hidden[rows, positions])
        return torch.log_softmax(logits, -1).gather(1, targets.unsqueeze(1)).squeeze(1)


def export_model(checkpoint, output):
    for name, expected in CHECKPOINT_HASHES.items():
        with (checkpoint / name).open("rb") as file:
            if file_digest(file, "sha256").hexdigest() != expected:
                raise ValueError(f"{name} does not match the pinned LASSL checkpoint")
    torch.set_num_threads(2)
    tokenizer = AutoTokenizer.from_pretrained(checkpoint, local_files_only=True, trust_remote_code=False)
    model = AutoModelForMaskedLM.from_pretrained(
        checkpoint, local_files_only=True, trust_remote_code=False,
        attn_implementation="eager", use_safetensors=False,
    ).eval()
    ranker = MaskedTokenRanker(model).eval()
    sample = tokenizer("국회의원들이 다 물뿌리 흩어졌습니다.", return_tensors="pt")
    arguments = (sample["input_ids"], sample["attention_mask"], torch.tensor([2]), torch.tensor([10]))
    inputs = ["input_ids", "attention_mask", "positions", "targets"]
    dynamic_axes = {name: {0: "batch", 1: "length"} for name in inputs[:2]}
    dynamic_axes.update({name: {0: "batch"} for name in [*inputs[2:], "log_prob"]})

    with TemporaryDirectory() as scratch:
        fp32 = Path(scratch) / "fp32.onnx"
        q8 = Path(scratch) / "q8.onnx"
        with torch.inference_mode():
            torch.onnx.export(
                ranker, arguments, fp32, input_names=inputs, output_names=["log_prob"],
                dynamic_axes=dynamic_axes, opset_version=17, dynamo=False,
            )
        quantize_dynamic(fp32, q8, weight_type=QuantType.QInt8)
        graph = onnx.load(q8)

    # Dynamic quantization stores the tied embedding tensor transposed for
    # the output layer. Restore its original axes at the embedding lookup.
    lookup = next(node for node in graph.graph.node if node.name == "/roberta/embeddings/word_embeddings/Gather")
    tensor = next(tensor for tensor in graph.graph.initializer if tensor.name == lookup.input[0])
    if list(tensor.dims) == [model.config.hidden_size, model.config.vocab_size]:
        lookup.input[0] = tensor.name + "_for_gather"
        graph.graph.node.insert(0, onnx.helper.make_node(
            "Transpose", [tensor.name], [lookup.input[0]], name="RestoreTiedEmbeddingLayout", perm=[1, 0]
        ))
    elif list(tensor.dims) != [model.config.vocab_size, model.config.hidden_size]:
        raise ValueError("Unexpected tied embedding tensor dimensions")

    onnx.checker.check_model(graph)
    output.mkdir(parents=True, exist_ok=True)
    onnx.save(graph, output / "model.onnx")

    with TemporaryDirectory() as scratch:
        tokenizer.save_pretrained(scratch)
        for filename in ("tokenizer.json", "tokenizer_config.json"):
            shutil.copyfile(Path(scratch) / filename, output / filename)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("checkpoint", type=Path)
    parser.add_argument("output", type=Path)
    arguments = parser.parse_args()
    export_model(arguments.checkpoint, arguments.output)
