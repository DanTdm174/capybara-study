#!/bin/bash
# Builds the native macOS app (Swift + WebKit) into dist-mac/.
# Needs only the Xcode Command Line Tools (swiftc, iconutil, codesign): no Xcode project.
# Usage: npm run mac        then: open "dist-mac/<product name>.app"
set -euo pipefail
cd "$(dirname "$0")/.."

NAME="$(node -p "require('./package.json').productName")"
EXE="CapybaraStudy"
# ---------------------------------------------------------------------------
# OWNER: REPLACE THIS PLACEHOLDER before distributing. It must be a bundle
# identifier registered to your own Apple Developer account, in reverse-DNS
# form (for example com.yourcompany.capybarastudy). "com.example" is not valid
# for the App Store.
# ---------------------------------------------------------------------------
BUNDLE_ID="${BUNDLE_ID:-com.example.capybarastudy}"
APP="dist-mac/$NAME.app"
VERSION="$(node -p "require('./package.json').version")"

echo "▸ building the web game"
npm run build --silent
echo "▸ drawing icons"
node scripts/make-icons.mjs >/dev/null

rm -rf "$APP"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"

echo "▸ compiling Swift"
swiftc -O -swift-version 5 native/macos/*.swift -o "$APP/Contents/MacOS/$EXE" \
  -framework Cocoa -framework WebKit -framework UserNotifications

cp -R dist "$APP/Contents/Resources/web"
rm -f "$APP/Contents/Resources/web/sw.js" # the app serves its own files; no service worker inside it
iconutil -c icns native/macos/AppIcon.iconset -o "$APP/Contents/Resources/AppIcon.icns"

cat > "$APP/Contents/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleName</key><string>${NAME}</string>
  <key>CFBundleDisplayName</key><string>${NAME}</string>
  <key>CFBundleIdentifier</key><string>${BUNDLE_ID}</string>
  <key>CFBundleExecutable</key><string>${EXE}</string>
  <key>CFBundleIconFile</key><string>AppIcon</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleShortVersionString</key><string>${VERSION}</string>
  <key>CFBundleVersion</key><string>${VERSION}</string>
  <key>LSMinimumSystemVersion</key><string>12.0</string>
  <key>LSApplicationCategoryType</key><string>public.app-category.education</string>
  <key>NSHighResolutionCapable</key><true/>
</dict>
</plist>
PLIST

# Ad-hoc signature: lets this Mac run it and remember its permissions. Not notarized, so it is for your own machine.
codesign --force --deep -s - "$APP" 2>/dev/null || echo "  (codesign skipped)"

echo "✓ built $APP  (bundle id: $BUNDLE_ID)"
[ "$BUNDLE_ID" = "com.example.capybarastudy" ] && echo "  NOTE: placeholder bundle id. Set BUNDLE_ID=... or edit scripts/build-mac.sh before distributing."
echo "  open \"$APP\"     or drag it into /Applications"
