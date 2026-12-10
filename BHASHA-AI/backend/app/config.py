
import os
from dotenv import load_dotenv

load_dotenv()

AI_API_KEY = os.getenv("AI_API_KEY", "")
AI_MODEL = os.getenv("AI_MODEL", "")

def check_ai_configuration():
    return bool(AI_API_KEY and AI_MODEL)
