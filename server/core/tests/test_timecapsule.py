import json
import os
from typing import Any, Dict

import pytest
from flask import Flask

from blueprints.timecapsule import timecapsule_bp


@pytest.fixture()
def client(monkeypatch):
    app = Flask(__name__)
    app.register_blueprint(timecapsule_bp)

    url = os.getenv("TIME_CAPSULE_EMAIL_API_URL") or "https://example.com/timecapsule"
    api_key = os.getenv("TIME_CAPSULE_EMAIL_API_KEY")

    monkeypatch.setenv("TIME_CAPSULE_EMAIL_API_URL", url)
    if api_key:
        monkeypatch.setenv("TIME_CAPSULE_EMAIL_API_KEY", api_key)

    with app.test_client() as client:
        yield client


def test_schedule_requires_json(client):
    response = client.post("/timecapsule/schedule", data="not-json", content_type="text/plain")
    assert response.status_code == 400
    assert response.get_json()["error"] == "Request body must be JSON"


def test_schedule_validates_required_fields(client):
    response = client.post("/timecapsule/schedule", json={})
    assert response.status_code == 400
    assert "Missing required fields" in response.get_json()["error"]


def test_schedule_validates_email(client):
    payload = {
        "recipient_email": "not-an-email",
        "message": "Hi future me!",
        "send_at": "2030-01-01T00:00:00",
    }
    response = client.post("/timecapsule/schedule", json=payload)
    assert response.status_code == 400
    assert response.get_json()["error"] == "recipient_email must be a valid email address"


def test_schedule_sends_payload_to_forwarder(client, monkeypatch):
    captured_payload: Dict[str, Any] = {}

    class DummyResponse:
        reason = "OK"

        @staticmethod
        def json() -> Dict[str, Any]:
            return {"status": "ok"}

    def fake_forward(payload: Dict[str, Any]):
        captured_payload.update(payload)
        return DummyResponse()

    monkeypatch.setattr("blueprints.timecapsule._forward_to_email_api", fake_forward)

    payload = {
        "recipient_email": "future@example.com",
        "message": "Keep going!",
        "send_at": "2030-01-01T00:00:00",
        "subject": "Future pep talk",
        "metadata": {"source": "unit-test"},
    }

    response = client.post("/timecapsule/schedule", json=payload)

    assert response.status_code == 202
    body = response.get_json()
    assert body["status"] == "scheduled"
    assert captured_payload["email"] == payload["recipient_email"]
    assert captured_payload["message"] == payload["message"]
    assert json.loads(json.dumps(captured_payload["metadata"])) == payload["metadata"]
