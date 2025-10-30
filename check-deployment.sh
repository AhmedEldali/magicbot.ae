#!/bin/bash

echo "=== Checking Deployment Readiness ==="
echo ""

echo "1. Checking if build command works..."
npm run build
if [ $? -ne 0 ]; then
  echo "❌ Build failed!"
  exit 1
fi
echo "✅ Build successful"
echo ""

echo "2. Checking if dist folder exists..."
if [ -d "dist" ]; then
  echo "✅ dist/ folder exists"
else
  echo "❌ dist/ folder missing!"
  exit 1
fi
echo ""

echo "3. Checking if frontend files exist..."
if [ -f "dist/public/index.html" ]; then
  echo "✅ dist/public/index.html exists"
else
  echo "❌ dist/public/index.html missing!"
  exit 1
fi
echo ""

echo "4. Checking dist contents..."
ls -lR dist/
echo ""

echo "5. Testing production server locally..."
echo "Starting server on port 5000..."
NODE_ENV=production node dist/index.js &
SERVER_PID=$!
sleep 3

echo "Testing if server responds..."
curl -I http://localhost:5000/ || echo "❌ Server not responding!"

kill $SERVER_PID 2>/dev/null

echo ""
echo "=== Deployment Check Complete ==="
