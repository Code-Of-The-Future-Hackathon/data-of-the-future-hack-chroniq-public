from flask import Blueprint, jsonify, request
from transformers import GPT2LMHeadModel, GPT2Tokenizer


class Chatbot:

    def __init__(self) -> None:
        self.model = GPT2LMHeadModel.from_pretrained("gpt2")
        self.tokenizer = GPT2Tokenizer.from_pretrained("gpt2")

    def respond(self, prompt: str) -> str:
        inputs = self.tokenizer(prompt, return_tensors="pt")
        outputs = self.model.generate(**inputs, max_new_tokens=20)
        return self.tokenizer.decode(outputs[0], skip_special_tokens=True).strip()


chatbot_bp = Blueprint("chatbot", __name__, url_prefix="/chatbot")
_chatbot = Chatbot()  


@chatbot_bp.post("/respond")
def generate_response():
    if not request.is_json:
        return jsonify({"error": "Request body must be JSON"}), 400

    payload = request.get_json(silent=True) or {}
    prompt = (payload.get("prompt") or "").strip()
    if not prompt:
        return jsonify({"error": "Field 'prompt' is required"}), 400

    try:
        reply = _chatbot.respond(prompt)
    except Exception:
        return jsonify({"error": "Failed to generate response"}), 500

    return jsonify({"response": reply}), 200