from __future__ import annotations

import logging
from pathlib import Path
from typing import Iterable, List, Sequence, TYPE_CHECKING

from flask import Blueprint, jsonify, request

try:
	import torch
except ImportError: 
	torch = None

if TYPE_CHECKING:  
	import torch as torch_types


logger = logging.getLogger(__name__)

MODEL_PATH = Path(__file__).with_name("model.pt")


class _Predictor:

	def __init__(self, model_path: Path) -> None:
		if torch is None:
			raise RuntimeError("PyTorch is required to load the prediction model")
		if not model_path.exists():
			raise FileNotFoundError(f"Model file not found: {model_path}")

		try:
			self.model = torch.jit.load(str(model_path), map_location="cpu")
			self.model.eval()
			logger.info("Loaded TorchScript model from %s", model_path)
		except (RuntimeError, ValueError):
			obj = torch.load(model_path, map_location="cpu")
			if hasattr(obj, "eval") and callable(getattr(obj, "__call__", None)):
				self.model = obj
				self.model.eval()
				logger.info("Loaded eager PyTorch model from %s", model_path)
			else:
				raise RuntimeError(
					"Unsupported model format. Expected TorchScript or callable nn.Module."
				)

	def predict(self, rows: Sequence[Sequence[float]]) -> List[float]:
		if torch is None:
			raise RuntimeError("PyTorch is required for inference")
		tensor = torch.tensor(rows, dtype=torch.float32)
		with torch.no_grad():
			output = self.model(tensor)
		if isinstance(output, torch.Tensor):
			squeezed = output.squeeze(-1)
			if squeezed.ndim == 0:
				return [float(squeezed.item())]
			return [float(value) for value in squeezed.cpu().tolist()]
		return [float(output)]


def _coerce_feature_rows(raw_features: Iterable) -> Sequence[Sequence[float]]:
	if not isinstance(raw_features, list):
		raise TypeError("'features' must be a list of numbers or list of lists")

	if not raw_features:
		raise ValueError("'features' cannot be empty")

	def _as_float_list(values: Iterable) -> List[float]:
		try:
			return [float(value) for value in values]
		except (TypeError, ValueError) as exc:
			raise ValueError("Feature values must be numeric") from exc

	if all(isinstance(value, (int, float)) for value in raw_features):
		return [_as_float_list(raw_features)]

	if all(isinstance(row, list) for row in raw_features):
		return [_as_float_list(row) for row in raw_features]

	raise TypeError("'features' format is invalid")


predict_bp = Blueprint("predict", __name__, url_prefix="/predict")

try:
	_predictor = _Predictor(MODEL_PATH)
except Exception as exc:  
	_predictor = None
	logger.exception("Failed to initialize predictor: %s", exc)


@predict_bp.post("")
def predict():
	if _predictor is None:
		return jsonify({"error": "Prediction service unavailable"}), 503

	if not request.is_json:
		return jsonify({"error": "Request body must be JSON"}), 400

	payload = request.get_json(silent=True) or {}
	features = payload.get("features")
	if features is None:
		return jsonify({"error": "Field 'features' is required"}), 400

	try:
		rows = _coerce_feature_rows(features)
	except (TypeError, ValueError) as exc:
		return jsonify({"error": str(exc)}), 400

	try:
		predictions = _predictor.predict(rows)
	except Exception:
		logger.exception("Model inference failed")
		return jsonify({"error": "Failed to generate prediction"}), 500

	single_row = len(rows) == 1
	return jsonify({"predictions": predictions[0] if single_row else predictions}), 200
