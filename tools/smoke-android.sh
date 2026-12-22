#!/usr/bin/env bash
# Runs on a booted emulator or phone: installs the APK, starts the game, taps through the title
# and fails when the app dies or the page logs an error. Screenshots and the log end up in smoke/.
set -u
APP=it.stebu21.memoriesofeterna
mkdir -p smoke
adb install -r memories-of-eterna.apk || exit 1
adb logcat -c
adb shell am start -W -n "$APP/.MainActivity" || exit 1
shot() { adb exec-out screencap -p > "smoke/$1.png"; }
sleep 45; shot 1-title
size=$(adb shell wm size | grep -oE '[0-9]+x[0-9]+' | tail -1); a=${size%x*}; b=${size#*x}
W=$(( a > b ? a : b )); H=$(( a > b ? b : a ))
adb shell input tap $((W / 2)) $((H / 3)); sleep 12; shot 2-menu
adb shell input keyevent KEYCODE_ENTER; sleep 40; shot 3-start
for _ in 1 2 3 4 5 6; do adb shell input tap $((W / 2)) $((H * 3 / 4)); sleep 3; done; shot 4-dialog
adb logcat -d > smoke/logcat.txt
grep -E "Capacitor/Console|chromium.*CONSOLE" smoke/logcat.txt | tail -40
adb shell pidof "$APP" || { echo "the app is not running any more"; exit 1; }
if grep -qE "FATAL EXCEPTION|Capacitor/Console: .*(Uncaught|Error)|Render process.*(crash|gone)" smoke/logcat.txt; then echo "errors in the log"; exit 1; fi
echo "the game runs"
