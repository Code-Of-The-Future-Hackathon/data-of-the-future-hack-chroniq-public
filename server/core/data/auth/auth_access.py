from typing import Any, Optional, Sequence, Dict
from datetime import datetime, timedelta, timezone
import os
import uuid
import jwt


class AuthAccessMixin:


    def create_user(self, email: str, password_hash: str) -> Optional[int]:
        query = """
        INSERT INTO users (email, password_hash, created_at)
        VALUES (%s, %s, NOW())
        ON CONFLICT (email) DO NOTHING
        RETURNING id;
        """
        row = self.fetch_one(query, (email, password_hash))
        return row[0] if row else None

    def get_user_by_id(self, user_id: int) -> Optional[Dict[str, Any]]:
        query = """
        SELECT id, email, password_hash, created_at
        FROM users
        WHERE id = %s;
        """
        row = self.fetch_one(query, (user_id,))
        return (
            {"id": row[0], "email": row[1], "password_hash": row[2], "created_at": row[3]}
            if row
            else None
        )

    def get_user_by_email(self, email: str) -> Optional[Dict[str, Any]]:
        query = """
        SELECT id, email, password_hash, created_at
        FROM users
        WHERE email = %s;
        """
        row = self.fetch_one(query, (email,))
        return (
            {"id": row[0], "email": row[1], "password_hash": row[2], "created_at": row[3]}
            if row
            else None
        )

    def delete_user(self, user_id: int) -> bool:
        query = "DELETE FROM users WHERE id = %s;"
        deleted = self.execute(query, (user_id,), commit=True)
        return deleted > 0

    def list_users(self, *, limit: int = 100, offset: int = 0) -> list[Dict[str, Any]]:
        query = """
        SELECT id, email, created_at
        FROM users
        ORDER BY id
        LIMIT %s OFFSET %s;
        """
        rows = self.fetch_all(query, (limit, offset))
        return [{"id": r[0], "email": r[1], "created_at": r[2]} for r in rows]