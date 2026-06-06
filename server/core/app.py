import os

from dotenv import load_dotenv
from flask import Flask
from flask_cors import CORS

from blueprints.auth import auth_bp
from blueprints.timecapsule import timecapsule_bp
from blueprints.UserTest import user_test_results_manager_bp
#from blueprints.chatbot import chatbot_bp
from blueprints.predict import predict_bp
from blueprints.cartoonify import cartoonify_bp

app = Flask(__name__)

#load_dotenv()

CORS(app)

app.register_blueprint(auth_bp)
app.register_blueprint(timecapsule_bp)
app.register_blueprint(user_test_results_manager_bp)
#app.register_blueprint(chatbot_bp)
app.register_blueprint(predict_bp)
app.register_blueprint(cartoonify_bp)

if __name__ == "__main__":
    app.run(port=5000)