from data.data_controller import DatabaseController
from flask import Blueprint
import json

class UserTestResultsManager:
    def __init__(self) -> None:
        self.db = DatabaseController()
        self.bp = Blueprint("user_test_results_manager", __name__, url_prefix="/user_test_results_manager")

    @property
    def blueprint(self) -> Blueprint:
        return self.bp

    def add_data(self, user_id: int, data: dict) -> None:
        select_sql = 'SELECT user_data FROM users WHERE id = %s;'
        result = self.db.execute(select_sql, (user_id,))
        current_data = result.fetchone()

        if current_data and current_data[0]:
            user_data = json.loads(current_data[0])
        else:
            user_data = {}

        user_data.update(data)

        update_sql = 'UPDATE users SET user_data = %s WHERE id = %s;'
        self.db.execute(update_sql, (json.dumps(user_data), user_id))

user_test_results_manager = UserTestResultsManager()
user_test_results_manager_bp = user_test_results_manager.blueprint