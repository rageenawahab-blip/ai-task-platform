FROM python:3.10-slim
WORKDIR /app

# Install security and run dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Configure system non-root security service account user
RUN useradd -u 8888 appuser && chown -R appuser /app
USER appuser

COPY . .
CMD ["python", "-u", "worker.py"]