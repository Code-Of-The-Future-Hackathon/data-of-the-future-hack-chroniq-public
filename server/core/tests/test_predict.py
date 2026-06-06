import pytest
from flask import Flask

from blueprints.predict import predict_bp


@pytest.fixture()
def client():
    app = Flask(__name__)
    app.register_blueprint(predict_bp)
    with app.test_client() as client:
        yield client


@pytest.fixture(autouse=True)
def restore_predictor():
    from blueprints import predict as predict_module

    original = predict_module._predictor
    try:
        yield
    finally:
        predict_module._predictor = original


def test_predict_service_unavailable(client, monkeypatch):
    from blueprints import predict as predict_module

    monkeypatch.setattr(predict_module, "_predictor", None)
    response = client.post("/predict", json={"features": [1, 2, 3]})
    assert response.status_code == 503
    assert response.get_json()["error"] == "Prediction service unavailable"


def test_predict_validates_json(client, monkeypatch):
    from blueprints import predict as predict_module

    monkeypatch.setattr(predict_module, "_predictor", object())
    response = client.post("/predict", data="not json", content_type="text/plain")
    assert response.status_code == 400
    assert response.get_json()["error"] == "Request body must be JSON"


def test_predict_validates_features(client, monkeypatch):
    from blueprints import predict as predict_module

    monkeypatch.setattr(predict_module, "_predictor", object())
    response = client.post("/predict", json={})
    assert response.status_code == 400
    assert response.get_json()["error"] == "Field 'features' is required"


def test_predict_success_single_row(client, monkeypatch):
    from blueprints import predict as predict_module

    class StubPredictor:
        @staticmethod
        def predict(rows):
            return [sum(rows[0])]

    monkeypatch.setattr(predict_module, "_predictor", StubPredictor())

    response = client.post("/predict", json={"features": [1, 2, 3]})

    assert response.status_code == 200
    assert response.get_json()["predictions"] == 6


def test_predict_success_multiple_rows(client, monkeypatch):
    from blueprints import predict as predict_module

    class StubPredictor:
        @staticmethod
        def predict(rows):
            return [float(sum(row)) for row in rows]

    monkeypatch.setattr(predict_module, "_predictor", StubPredictor())

    response = client.post("/predict", json={"features": [[1, 2], [3, 4]]})

    assert response.status_code == 200
    assert response.get_json()["predictions"] == [3.0, 7.0]
