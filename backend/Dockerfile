FROM python:3.11-slim

WORKDIR /app

# نصب dependencies سیستم
RUN apt-get update && apt-get install -y \
    gcc \
    postgresql-client \
    && rm -rf /var/lib/apt/lists/*

# کپی requirements
COPY requirements.txt .

# نصب پایتون dependencies
RUN pip install --no-cache-dir -r requirements.txt

# کپی کد
COPY . .

# پورت
EXPOSE 8000

# اجرا
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]