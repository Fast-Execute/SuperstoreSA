#!/usr/bin/env bash
# Installs the APK on an emulator, opens it, and fails if it crashes or does not stay open.
set -euo pipefail
PKG=za.co.superstoresa.demo
mkdir -p demo-screenshots
adb install -r SuperstoreSA-demo.apk
adb logcat -c
adb shell am start -W -n "$PKG/.MainActivity"
sleep 25
adb exec-out screencap -p > demo-screenshots/android-launch.png
# Add a product and open checkout by tapping through the real app.
tap() { python3 scripts/emulator-tap.py "$@"; }
tap "Shop the collection"
tap "Add to cart"
tap "Checkout"
tap --wait-only "Delivery details"
adb exec-out screencap -p > demo-screenshots/android-checkout.png
adb logcat -d > demo-screenshots/logcat.txt
if grep -q "FATAL EXCEPTION" demo-screenshots/logcat.txt; then
  grep -A30 "FATAL EXCEPTION" demo-screenshots/logcat.txt
  exit 1
fi
adb shell pidof "$PKG"
# Any bundled file the app failed to find is logged by MainActivity.
if grep -q "SuperstoreDemo.*Missing asset" demo-screenshots/logcat.txt; then
  grep "SuperstoreDemo" demo-screenshots/logcat.txt
  exit 1
fi
