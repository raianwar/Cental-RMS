# ==============================================================================
# Dockerfile - SSC Panel Surya Local Area SCADA & RMS Dashboard
# Python-based Web Server + Modbus RTU/TCP Bridge
# Base: python:3.11-slim (ringan, stabil, production-ready)
# ==============================================================================
FROM python:3.11-slim

LABEL maintainer="SSC Smart Solar Controller Engineering"
LABEL description="Local Area SCADA & RMS Dashboard - Python Modbus Bridge + Web Server"

# Hindari prompt interaktif saat install package
ENV DEBIAN_FRONTEND=noninteractive
ENV PYTHONUNBUFFERED=1
ENV PYTHONDONTWRITEBYTECODE=1

# Timezone default Jakarta
ENV TZ=Asia/Jakarta

# Install dependencies OS: tzdata untuk timezone, libserial untuk pyserial
RUN apt-get update && apt-get install -y --no-install-recommends \
    tzdata \
    && ln -snf /usr/share/zoneinfo/$TZ /etc/localtime \
    && echo $TZ > /etc/timezone \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
# pyserial: komunikasi RS-485 ke Inverter Deye
# Semua library lain (json, socket, threading, http.server) adalah stdlib Python
RUN pip install --no-cache-dir pyserial==3.5

# Set working directory di dalam container
WORKDIR /app

# Copy semua file aplikasi ke container
COPY server.py ./
COPY index.html ./
COPY styles.css ./
COPY app.js ./
COPY config.json ./

# Buat folder logs agar data logger bisa menulis
RUN mkdir -p /app/logs

# Expose port web server (sesuai WEB_PORT default di server.py)
EXPOSE 8080

# Health check — pastikan web server merespons
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:8080/api/live')" || exit 1

# Jalankan server
CMD ["python", "server.py"]
