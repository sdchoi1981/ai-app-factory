#!/usr/bin/env python3
"""Capture real PassportKit Store QA screens on a disposable Android emulator."""
import argparse
import io
import re
import subprocess
import time
import xml.etree.ElementTree as ET
from pathlib import Path
from PIL import Image, ImageDraw

PACKAGE = "com.factory.passportkit.storeqa"
ACTIVITY = PACKAGE + "/com.factory.passportkit.MainActivity"
PROFILES = {
    "phone": (1080, 1920, 360),
    "tablet-7": (1080, 1920, 280),
    # 4:3 portrait, 10-inch diagonal at 240 dpi; fits emulator display cap.
    "tablet-10": (1440, 1920, 240),
}
parser = argparse.ArgumentParser()
parser.add_argument("--profile", choices=PROFILES, default="phone")
profile = parser.parse_args().profile
WIDTH, HEIGHT, DENSITY = PROFILES[profile]
OUT = Path("store-screenshots") / profile
OUT.mkdir(parents=True, exist_ok=True)

def adb(*args, data=None, check=True):
    return subprocess.run(["adb", *args], input=data, stdout=subprocess.PIPE,
                          stderr=subprocess.PIPE, check=check, timeout=40).stdout

def ui():
    adb("shell", "uiautomator", "dump", "/sdcard/store-qa.xml")
    return ET.fromstring(adb("shell", "cat", "/sdcard/store-qa.xml"))

def find(labels, timeout=45):
    if isinstance(labels, str):
        labels = [labels]
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        try:
            for node in ui().iter("node"):
                if node.get("package") == PACKAGE and any(
                    label in (node.get("text", ""), node.get("content-desc", "")) for label in labels
                ):
                    return node
        except (subprocess.SubprocessError, ET.ParseError):
            pass
        time.sleep(1)
    raise RuntimeError("Expected visible PassportKit control not found: " + repr(labels))

def tap(labels):
    node = find(labels)
    x0,y0,x1,y1 = map(int,re.findall(r"\d+",node.attrib["bounds"]))
    adb("shell","input","tap",str((x0+x1)//2),str((y0+y1)//2))
    time.sleep(.6)

def shot(name, expect):
    find(expect)
    time.sleep(.6)
    im=Image.open(io.BytesIO(adb("exec-out","screencap","-p"))).convert("RGB")
    assert im.size == (WIDTH, HEIGHT), im.size
    assert len(im.getcolors(2) or []) != 1, "Blank screen"
    im.save(OUT / (name+".png"), optimize=True)
    print("Captured",name,im.size,flush=True)

def start(sample=False):
    adb("shell","am","force-stop",PACKAGE)
    args=["shell","am","start","-W","-n",ACTIVITY]
    if sample:
        args+=["--ez","store_qa_sample","true"]
    adb(*args)

# A clearly illustrative, original non-person fixture, not an official photo.
im=Image.new("RGB",(826,1062),"#ffffff")
d=ImageDraw.Draw(im)
d.rounded_rectangle((116,720,710,1100),radius=140,fill="#274c66")
d.rectangle((342,627,484,776),fill="#ca9b7b")
d.ellipse((220,130,606,794),fill="#d5a584")
d.pieslice((208,90,618,560),180,360,fill="#253243")
d.ellipse((286,433,330,459),fill="#253243")
d.ellipse((496,433,540,459),fill="#253243")
d.line((414,462,395,568,426,568),fill="#ad795c",width=6)
d.line((362,642,464,642),fill="#854f48",width=6)
d.polygon([(295,755),(413,856),(530,755),(490,1040),(334,1040)],fill="#e3e9ec")
d.text((18,18),"ILLUSTRATION / SAMPLE",fill="#64748b")
fixture=io.BytesIO()
im.save(fixture,format="JPEG",quality=95)

adb("shell","wm","size",f"{WIDTH}x{HEIGHT}")
adb("shell","wm","density",str(DENSITY))
# Verify actual device configuration, rather than resizing a phone PNG.
print("Profile", profile, adb("shell","wm","size").decode().strip(),
      adb("shell","wm","density").decode().strip(), flush=True)
adb("shell","settings","put","global","window_animation_scale","0")
adb("shell","settings","put","global","transition_animation_scale","0")
adb("shell","settings","put","global","animator_duration_scale","0")
adb("shell","cmd","locale","set-app-locales",PACKAGE,"--user","0","--locales","ko-KR")
adb("shell","input","keyevent","82",check=False)
start()
shot("01-home","여권·일반 증명사진 준비")
tap("대한민국 여권")
shot("02-country-profiles","미국 여권 (인화용)")
adb("shell","input","keyevent","4")
adb("shell","run-as",PACKAGE,"mkdir","-p","cache")
# Binary stdin into app-private storage. No real photo is used.
adb("shell","-T","run-as",PACKAGE,"sh","-c","'cat > cache/store-qa-sample.jpg'",data=fixture.getvalue())
start(sample=True)
shot("03-crop","1. 자르기 · 위치 조절")
tap("머리 길이 안내선")
shot("04-head-guides","2. 머리 길이 직접 확인")
tap("3 · 저장")
shot("05-export","3. 파일 저장")
assert len(list(OUT.glob("*.png"))) == 5
print("Five real app screens captured; the example is an illustration, not a photo acceptance test.",flush=True)
