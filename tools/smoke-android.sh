#!/usr/bin/env bash
# Runs on a booted emulator: installs the APK, starts the game and lets probe-android.mjs look inside it.
# Fails when the app dies, the 3D scene is not drawn or touches do nothing. Everything ends up in smoke/.
set -u
APP=it.stebu21.memoriesofeterna
mkdir -p smoke
# slow emulators show "not responding" dialogs of other apps above the game: keep them away
adb shell settings put global hide_error_dialogs 1
adb shell settings put secure immersive_mode_confirmations confirmed
adb shell wm size 720x1440; adb shell wm density 280
sleep 20
adb install -r memories-of-eterna.apk || exit 1
adb logcat -c
adb shell am start -W -n "$APP/.MainActivity" || exit 1
sleep 15
adb forward tcp:9333 "localabstract:webview_devtools_remote_$(adb shell pidof "$APP" | tr -d '\r')"
timeout 600 node tools/probe-android.mjs | tee smoke/probe.txt; ok=${PIPESTATUS[0]}
adb exec-out screencap -p > smoke/screen.png
adb logcat -d > smoke/logcat.txt
adb shell pidof "$APP" > /dev/null || { echo "the app is not running any more"; exit 1; }
if grep -E "FATAL EXCEPTION|Render process.*(crash|gone)" smoke/logcat.txt; then echo "errors in the log"; exit 1; fi
[ "$ok" = 0 ] && echo "the game runs"
exit "$ok"
