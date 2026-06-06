from typing import Any, Dict, List

from data.data_controller import DatabaseController
from flask import Blueprint, jsonify, request

QUESTION_COLUMNS = ("occupation", "relationshipStatus", "hasChildren")

class UserTestResultsManager:
    def __init__(self) -> None:
        self.db = DatabaseController()
        self.bp = Blueprint("user_test_results_manager", __name__, url_prefix="/user_test_results_manager")

    @property
    def blueprint(self) -> Blueprint:
        return self.bp

    def add_data(self, user_id: int, data: dict) -> None:
        add_column_sql = 'ALTER TABLE users ADD COLUMN IF NOT EXISTS "{}" TEXT;'
        update_user_sql = 'UPDATE users SET "{}" = %s WHERE id = %s;'

        for key, value in data.items():
            self.db.execute(add_column_sql.format(key), commit=True)

            self.db.execute(update_user_sql.format(key), (str(value), user_id), commit=True)

    def _ensure_question_columns(self) -> None:
        for column in QUESTION_COLUMNS:
            self.db.execute(
                'ALTER TABLE users ADD COLUMN IF NOT EXISTS "{}" TEXT;'.format(column),
                commit=True,
            )

    def list_results(self) -> List[Dict[str, Any]]:
        self._ensure_question_columns()

        select_columns = []
        for column in QUESTION_COLUMNS:
            column_ref = column if column.islower() else f'"{column}"'
            select_columns.append(f"COALESCE({column_ref}, '') AS \"{column}\"")

        query = "SELECT id, email, {columns} FROM users ORDER BY id;".format(
            columns=", ".join(select_columns)
        )

        rows = self.db.fetch_all(query)
        results: List[Dict[str, Any]] = []
        for row in rows:
            row_dict: Dict[str, Any] = {
                "id": row[0],
                "email": row[1],
            }
            for offset, column in enumerate(QUESTION_COLUMNS, start=2):
                value = row[offset]
                row_dict[column] = value if value is not None else ""
            results.append(row_dict)

        return results

    def register_routes(self) -> None:
        @self.bp.route("/<int:user_id>", methods=["POST"])
        def add_user_test_results(user_id: int):
            payload = request.get_json(silent=True) or {}
            self.add_data(user_id, payload)
            return jsonify({"status": "success", "user_id": user_id}), 200

        @self.bp.route("", methods=["GET"])
        def list_user_test_results():
            try:
                results = self.list_results()
            except Exception:
                return jsonify({"error": "Failed to load user test results"}), 500

            return jsonify({"users": results}), 200

user_test_results_manager = UserTestResultsManager()
user_test_results_manager.register_routes()
user_test_results_manager_bp = user_test_results_manager.blueprint