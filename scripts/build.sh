#!/bin/bash

# Selective Freedium Redirector - Build Script
# This script prepares the Chrome extension for distribution

echo "Building Selective Freedium Redirector for Chrome..."

# Create build directory
mkdir -p build/chrome

echo "Preparing Chrome build..."

# Copy extension files from src/
cp src/manifest.json build/chrome/
cp src/background.js build/chrome/
cp src/rules.json build/chrome/
cp src/popup.html build/chrome/
cp src/popup.css build/chrome/
cp src/popup.js build/chrome/
cp -r src/icons build/chrome/
cp README.md build/chrome/
cp LICENSE build/chrome/

echo "Build complete!"
echo ""
echo "Chrome build: ./build/chrome/"
echo ""
echo "Next steps:"
echo "1. Generate PNG icons from icons/icon.svg"
echo "2. Test the build in Chrome"
echo "3. Package for distribution"
echo ""
echo "Chrome packaging:"
echo "  cd build/chrome && zip -r ../selective-freedium-redirector.zip ."
echo ""
echo "Chrome Web Store submission:"
echo "  Upload the generated ZIP file to Chrome Web Store Developer Dashboard"
