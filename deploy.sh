#!/bin/bash
# Smart Hospital Booking System - Auto-Deployment Script
# Optimized for 650MB VPS

set -e

VPS_HOST="engon.cm"
VPS_USER="engon"
REMOTE_DIR="/home/engon/booking-system"

echo "============================================="
echo "🚀 Starting Deployment to $VPS_USER@$VPS_HOST"
echo "============================================="

# Step 1: Copy files using rsync/scp (excluding unnecessary directories)
echo "📤 Uploading project files to VPS..."
sshpass -p "amemimy" rsync -avz --exclude 'node_modules' --exclude 'pg_data' --exclude '.git' --exclude '.gemini' --exclude 'venv' ./ $VPS_USER@$VPS_HOST:$REMOTE_DIR/

# Step 2: Configure system swap file and run Docker Compose remotely
echo "⚙️  Configuring VPS system & running Docker containers..."
sshpass -p "amemimy" ssh -o StrictHostKeyChecking=no $VPS_USER@$VPS_HOST bash << 'EOF'
  set -e
  cd /home/engon/booking-system

  # A. Check and configure 1GB swap space (crucial for 650MB RAM VPS)
  if [ ! -f /swapfile ]; then
    echo "💾 Creating 1GB swap file to prevent OOM memory crashes..."
    sudo fallocate -l 1G /swapfile || sudo dd if=/dev/zero of=/swapfile bs=1M count=1024
    sudo chmod 600 /swapfile
    sudo mkswap /swapfile
    sudo swapon /swapfile
    echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
    echo "✅ Swap file created and enabled."
  else
    echo "✅ Swap space already configured."
  fi

  # B. Build and start optimized production containers in the background
  echo "🐳 Launching production Docker containers..."
  docker compose -f docker-compose.prod.yml down --remove-orphans || true
  docker compose -f docker-compose.prod.yml up --build -d

  # C. Seed initial database data
  echo "🌱 Seeding database accounts..."
  sleep 5
  docker compose -f docker-compose.prod.yml exec backend node src/config/seed.js

  echo "🎉 Remote setup complete!"
EOF

echo "============================================="
echo "✅ DEPLOYMENT SUCCESSFUL!"
echo "Your app is now live at: http://$VPS_HOST/"
echo "============================================="
