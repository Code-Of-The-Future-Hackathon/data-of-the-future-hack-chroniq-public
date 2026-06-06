from __future__ import annotations

import os
import re
from datetime import datetime, timezone
from typing import Any, Dict

import requests
from flask import Blueprint, jsonify, request
from requests import Response
from requests.exceptions import RequestException

timecapsule_bp = Blueprint("timecapsule", __name__, url_prefix="/timecapsule")

_EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def _require_configuration() -> str:
	api_url = os.getenv("TIME_CAPSULE_EMAIL_API_URL")
	if not api_url:
		raise RuntimeError("TIME_CAPSULE_EMAIL_API_URL environment variable is not set")
	return api_url


def _normalize_send_at(raw_value: str) -> datetime:
	try:
		parsed = datetime.fromisoformat(raw_value)
	except ValueError as exc:
		raise ValueError("send_at must be a valid ISO 8601 datetime") from exc

	if parsed.tzinfo is None:
		return parsed.replace(tzinfo=timezone.utc)
	return parsed.astimezone(timezone.utc)


def _isoformat_utc(dt: datetime) -> str:
	return dt.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")


def _forward_to_email_api(payload: Dict[str, Any]) -> Response:
	api_url = _require_configuration()
	headers = {"Content-Type": "application/json"}
	api_key = os.getenv("TIME_CAPSULE_EMAIL_API_KEY")
	if api_key:
		headers["Authorization"] = f"Bearer {api_key}"

	response = requests.post(api_url, json=payload, headers=headers, timeout=10)
	response.raise_for_status()
	return response


@timecapsule_bp.route("/schedule", methods=["POST"])
def schedule_message():
	if not request.is_json:
		return jsonify({"error": "Request body must be JSON"}), 400

	data = request.get_json(silent=True) or {}
	if not isinstance(data, dict):
		return jsonify({"error": "Invalid JSON payload"}), 400

	recipient_email = (data.get("recipient_email") or "").strip().lower()
	subject = (data.get("subject") or "Your ChroniQ Time Capsule").strip()
	message = (data.get("message") or "").strip()
	send_at_raw = (data.get("send_at") or "").strip()
	metadata_raw = data.get("metadata")
	metadata: Dict[str, Any] = metadata_raw if isinstance(metadata_raw, dict) else {}

	missing_fields = [
		field
		for field, value in {
			"recipient_email": recipient_email,
			"message": message,
			"send_at": send_at_raw,
		}.items()
		if not value
	]
	if missing_fields:
		return (
			jsonify({"error": f"Missing required fields: {', '.join(missing_fields)}"}),
			400,
		)

	if not _EMAIL_REGEX.match(recipient_email):
		return jsonify({"error": "recipient_email must be a valid email address"}), 400

	try:
		send_at = _normalize_send_at(send_at_raw)
	except ValueError as exc:
		return jsonify({"error": str(exc)}), 400

	payload: Dict[str, Any] = {
		"email": recipient_email,
		"subject": subject or "Your ChroniQ Time Capsule",
		"message": message,
		"send_at": _isoformat_utc(send_at),
	}
	if metadata:
		payload["metadata"] = metadata

	try:
		response = _forward_to_email_api(payload)
	except RuntimeError as exc:
		return jsonify({"error": str(exc)}), 500
	except RequestException as exc:
		status = getattr(exc.response, "status_code", 502)
		return (
			jsonify(
				{
					"error": "Failed to schedule time capsule",
					"details": str(exc),
				}
			),
			status,
		)

	try:
		provider_response: Dict[str, Any] = response.json()
	except ValueError:
		provider_response = {"status": response.reason}

	return (
		jsonify(
			{
				"status": "scheduled",
				"recipient_email": recipient_email,
				"send_at": payload["send_at"],
				"provider_response": provider_response,
			}
		),
		202,
	)

