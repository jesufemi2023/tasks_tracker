# settings/__init__.py
import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent

# Default to development if DJANGO_ENV is not set
DJANGO_ENV = os.getenv("DJANGO_ENV", "development")

# Determine which .env file to load
if DJANGO_ENV == "production":
    env_file = BASE_DIR.parent / ".env.production"  # Adjust if file is in backend/
else:
    env_file = BASE_DIR.parent / ".env.development"

# Debug: check which env file is being used
print("========== Django Settings Debug ==========")
print("DJANGO_ENV:", DJANGO_ENV)
print("Env file path:", env_file)
print("Env file exists:", env_file.exists())

# Load the environment file
load_dotenv(dotenv_path=env_file)

# Debug: confirm if critical variable was loaded
print("DATABASE_URL after dotenv load:", os.getenv("DATABASE_URL"))
print("==========================================")

# Now load the proper settings module
if DJANGO_ENV == "production":
    from .production import *
else:
    from .development import *
