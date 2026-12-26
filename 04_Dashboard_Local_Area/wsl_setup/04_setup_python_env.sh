#!/bin/bash
# ==============================================================================
# setup_python_env.sh
# Install Python 3 + pyserial di Ubuntu WSL
# Jalankan SATU KALI di dalam terminal WSL (Ubuntu)
# Perintah: bash setup_python_env.sh
# ==============================================================================

set -e  # Hentikan script jika ada error

echo ""
echo "╔══════════════════════════════════════════════════════╗"
echo "║   SSC Dashboard — Setup Python Environment di WSL   ║"
echo "╚══════════════════════════════════════════════════════╝"
echo ""

# ── Update sistem ─────────────────────────────────────────────────────────────
echo "[1/5] Update package list Ubuntu..."
sudo apt-get update -qq

# ── Install Python 3 & pip ────────────────────────────────────────────────────
echo "[2/5] Install Python 3 & pip..."
sudo apt-get install -y python3 python3-pip python3-venv

# ── Buat virtual environment ──────────────────────────────────────────────────
echo "[3/5] Membuat virtual environment di ~/ssc-venv ..."
python3 -m venv ~/ssc-venv

# ── Install pyserial ──────────────────────────────────────────────────────────
echo "[4/5] Install pyserial di virtual environment..."
~/ssc-venv/bin/pip install --quiet pyserial==3.5

# ── Permission akses serial port ──────────────────────────────────────────────
echo "[5/5] Tambah user ke group dialout (akses serial port tanpa sudo)..."
sudo usermod -aG dialout "$USER"

echo ""
echo "══════════════════════════════════════════════════════════"
echo " Python environment siap!"
echo ""
echo " Verifikasi:"
echo "   ~/ssc-venv/bin/python3 --version"
echo "   ~/ssc-venv/bin/python3 -c \"import serial; print('pyserial OK:', serial.__version__)\""
echo ""
echo " Logout & login ulang WSL agar grup dialout aktif:"
echo "   exit   (lalu buka WSL lagi)"
echo "══════════════════════════════════════════════════════════"
echo ""
