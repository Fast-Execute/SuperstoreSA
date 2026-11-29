"""Finds on-screen text on the connected Android device and taps it, scrolling down if needed.

Usage: emulator-tap.py [--wait-only] "Label"
"""
import re
import subprocess
import sys
import time
import xml.etree.ElementTree as ET


def adb(*args):
    return subprocess.run(["adb", *args], capture_output=True, text=True, timeout=60).stdout


def find(label):
    adb("shell", "rm", "-f", "/sdcard/ui.xml")
    adb("shell", "uiautomator", "dump", "/sdcard/ui.xml")
    try:
        tree = ET.fromstring(adb("shell", "cat", "/sdcard/ui.xml"))
    except ET.ParseError:
        return None
    for node in tree.iter("node"):
        texts = (node.get("text", ""), node.get("content-desc", ""))
        if any(t.strip().startswith(label) for t in texts):
            left, top, right, bottom = map(int, re.findall(r"-?\d+", node.get("bounds", "")))
            # Ignore matches that are off screen or hidden under the navigation bar.
            if right > left and bottom - top > 10 and 0 < (top + bottom) // 2 < 2250:
                return (left + right) // 2, (top + bottom) // 2
    return None


wait_only = sys.argv[1] == "--wait-only"
label = sys.argv[-1]
for attempt in range(12):
    point = find(label)
    if point:
        if not wait_only:
            adb("shell", "input", "tap", str(point[0]), str(point[1]))
        print(f"{'Saw' if wait_only else 'Tapped'} {label!r} at {point}")
        time.sleep(3)
        sys.exit(0)
    if attempt >= 2 and not wait_only:
        adb("shell", "input", "swipe", "540", "1600", "540", "1000", "400")
    time.sleep(2)
sys.exit(f"Could not find {label!r} on screen")
