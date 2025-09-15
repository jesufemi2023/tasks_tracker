# Use official lightweight Python image
FROM python:3.11-slim

# Prevents Python from writing pyc files and buffers logs directly
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1
ENV PORT=8080

# Set work directory
WORKDIR /app

# Install system dependencies (for psycopg2 / Postgres)
RUN apt-get update && apt-get install -y \
    build-essential \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy project files
COPY . .

# Collect static files
RUN python manage.py collectstatic --noinput --settings=config.settings.production

# Expose port for Cloud Run
EXPOSE 8080

# Start with Gunicorn
CMD gunicorn config.wsgi:application --bind 0.0.0.0:$PORT
