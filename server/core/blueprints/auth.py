from __future__ import annotations

import os
import uuid
from datetime import datetime, timedelta, timezone
from functools import wraps
from typing import Any, Dict, Optional

import jwt
from flask import Blueprint, jsonify, request, g
from werkzeug.security import check_password_hash, generate_password_hash

from data.data_controller import DatabaseController


class AuthAPI:
    def __init__(self, db: Optional[DatabaseController] = None) -> None:
        self.db = db or DatabaseController()
        self.bp = Blueprint("auth", __name__, url_prefix="/auth")
        self._register_routes()

    @property
    def blueprint(self) -> Blueprint:
        return self.bp

    def _jwt_secret(self) -> str:
        return os.getenv("JWT_SECRET") or os.getenv("SECRET_KEY") or "dev-secret"

    def _jwt_issuer(self) -> Optional[str]:
        return os.getenv("JWT_ISSUER")

    def _jwt_audience(self) -> Optional[str]:
        return os.getenv("JWT_AUDIENCE")

    def _jwt_expires_minutes(self) -> int:
        try:
            return int(os.getenv("JWT_EXPIRES_MINUTES", "60"))
        except ValueError:
            return 60

    def _create_access_token(self, *, sub: int, email: str) -> Dict[str, Any]:
        now = datetime.now(timezone.utc)
        exp = now + timedelta(minutes=self._jwt_expires_minutes())
        payload: Dict[str, Any] = {
            "jti": str(uuid.uuid4()),
            "sub": str(sub),
            "email": email,
            "iat": int(now.timestamp()),
            "nbf": int(now.timestamp()),
            "exp": int(exp.timestamp()),
        }
        iss = self._jwt_issuer()
        aud = self._jwt_audience()
        if iss:
            payload["iss"] = iss
        if aud:
            payload["aud"] = aud

        token = jwt.encode(payload, self._jwt_secret(), algorithm="HS256")
        return {
            "access_token": token,
            "token_type": "Bearer",
            "expires_at": exp.isoformat(),
        }

    def _decode_access_token(self, token: str) -> Dict[str, Any]:
        kwargs: Dict[str, Any] = {
            "algorithms": ["HS256"],
            "options": {"require": ["exp", "iat"]},
        }
        aud = self._jwt_audience()
        iss = self._jwt_issuer()
        if aud:
            kwargs["audience"] = aud
        if iss:
            kwargs["issuer"] = iss
        return jwt.decode(token, self._jwt_secret(), **kwargs)

    def require_auth(self, fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            auth_header = request.headers.get("Authorization", "")
            if not auth_header.startswith("Bearer "):
                return jsonify({"error": "Missing or invalid Authorization header"}), 401
            token = auth_header.split(" ", 1)[1].strip()
            try:
                payload = self._decode_access_token(token)
            except jwt.ExpiredSignatureError:
                return jsonify({"error": "Token expired"}), 401
            except jwt.InvalidTokenError:
                return jsonify({"error": "Invalid token"}), 401

            try:
                g.user_id = int(payload.get("sub"))
            except (TypeError, ValueError):
                return jsonify({"error": "Invalid subject in token"}), 401
            g.user_email = payload.get("email")
            return fn(*args, **kwargs)

        return wrapper

    def _register_routes(self) -> None:
        self.bp.add_url_rule("/register", view_func=self.register, methods=["POST"])
        self.bp.add_url_rule("/login", view_func=self.login, methods=["POST"])
        self.bp.add_url_rule("/me", view_func=self.me, methods=["GET"])
        self.bp.add_url_rule("/health", view_func=self.health, methods=["GET"])

    def _get_json(self) -> Dict[str, Any]:
        if not request.is_json:
            return {}
        data = request.get_json(silent=True) or {}
        return data if isinstance(data, dict) else {}

    def register(self):
        data = self._get_json()
        email = (data.get("email") or "").strip().lower()
        password = data.get("password") or ""

        if not email or not password:
            return jsonify({"error": "Email and password are required"}), 400
        if "@" not in email or "." not in email.split("@")[-1]:
            return jsonify({"error": "Invalid email"}), 400

        password_hash = generate_password_hash(password)
        user_id = self.db.create_user(email=email, password_hash=password_hash)
        if user_id is None:
            return jsonify({"error": "Email already registered"}), 409

        token = self._create_access_token(sub=user_id, email=email)
        return (
            jsonify(
                {
                    "id": user_id,
                    "email": email,
                    "token": token["access_token"],
                    "token_type": token["token_type"],
                    "expires_at": token["expires_at"],
                }
            ),
            201,
        )

    def login(self):
        data = self._get_json()
        email = (data.get("email") or "").strip().lower()
        password = data.get("password") or ""

        if not email or not password:
            return jsonify({"error": "Email and password are required"}), 400

        user = self.db.get_user_by_email(email)
        if not user or not check_password_hash(user["password_hash"], password):
            return jsonify({"error": "Invalid credentials"}), 401

        token = self._create_access_token(sub=user["id"], email=user["email"])
        return jsonify(
            {
                "id": user["id"],
                "email": user["email"],
                "token": token["access_token"],
                "token_type": token["token_type"],
                "expires_at": token["expires_at"],
            }
        )

    def me(self):
        @self.require_auth
        def _inner():
            user = self.db.get_user_by_id(g.user_id)
            if not user:
                return jsonify({"error": "User not found"}), 404
            return jsonify(
                {
                    "id": user["id"],
                    "email": user["email"],
                    "created_at": user["created_at"].isoformat(),
                }
            )

        return _inner()

    def health(self):
        return jsonify({"status": "ok"}), 200


auth_bp = AuthAPI().blueprint