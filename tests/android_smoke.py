"""Start the installed app on a fresh Android 13 AVD and test the launch with adb."""
import struct
import subprocess
import time
import sys
from pathlib import Path


def adb(*args):
    return subprocess.check_output(['adb', *args], timeout=20)


def frame():
    raw = adb('exec-out', 'screencap')
    width, height, fmt = struct.unpack_from('<III', raw)
    # Android 13 screencap returns four-byte RGBA/RGBX pixels after the header.
    if fmt not in (1, 2) or width <= height:
        return None
    data = raw[-width * height * 4:]

    def matches(color, x, y, w, h):
        total = count = 0
        for row in range(y, y+h, 3):
            for col in range(x, x+w, 3):
                pos = (row * height // 540 * width + col * width // 1080) * 4
                total += 1
                if all(abs(a-b) < 20 for a, b in zip(data[pos:pos+3], color)):
                    count += 1
        return count / total
    return width, height, matches


GOLD = (255, 212, 62)
CREAM = (255, 248, 220)
AQUA = (67, 226, 188)
INK = (25, 36, 56)

def see(name, condition, seconds=30):
    end = time.monotonic() + seconds
    while time.monotonic() < end:
        current = frame()
        if current and condition(current[2]):
            print('Android OK:', name, flush=True)
            return current[:2]
        time.sleep(.45)
    subprocess.call(['adb', 'logcat', '-d', '-t', '200', '-s', 'AndroidRuntime', 'chromium', 'ActivityTaskManager'])
    raise RuntimeError('Bildschirm nicht erkannt: ' + name)


def home(px):
    return px(GOLD, 100, 300, 410, 60) > .45 and px(AQUA, 100, 396, 210, 41) > .45

def hud():
    # Static numeric currency and record text, excluding animated background.
    raw=adb('exec-out','screencap')
    width,height,fmt=struct.unpack_from('<III',raw)
    data=raw[-width*height*4:]
    result=bytearray()
    for x0,x1 in [(66,144),(210,320)]:
        for y in range(30,53):
            for x in range(x0,x1):
                pos=(y*height//540*width+x*width//1080)*4
                result.extend(data[pos:pos+3])
    return bytes(result)

if __name__ == '__main__':
    if len(sys.argv)>1:
        if sys.argv[1]=='--capture-save':
            # Prior smoke test left the result screen; Android back returns home.
            adb('shell','input','keyevent','4')
            see('Alter Spielstand im Hauptmenü',home,50)
            time.sleep(2)
            Path(sys.argv[2]).write_bytes(hud())
        elif sys.argv[1]=='--check-save':
            adb('shell','am','start','-W','-n','de.sschermer.trashonaut/.Game')
            see('Aktualisierter Spielstand im Hauptmenü',home,50)
            time.sleep(2)
            before=Path(sys.argv[2]).read_bytes()
            after=hud()
            assert len(before)==len(after)
            # Same signed app and stable HUD; tolerate small rendering variations.
            diff=sum(abs(a-b)>16 for a,b in zip(before,after))/len(before)
            assert diff<.025, f'Guthaben/Rekord weichen ab: {diff:.3f}'
            print('Android OK: Guthaben und Rekord nach Update erhalten',flush=True)
        else:
            raise ValueError(sys.argv[1])
        sys.exit(0)

    adb('shell', 'input', 'keyevent', 'KEYCODE_WAKEUP')
    adb('shell', 'wm', 'dismiss-keyguard')
    adb('shell', 'am', 'start', '-W', '-n', 'de.sschermer.trashonaut/.Game')
    width, height = see('Hauptmenü', lambda px: px(GOLD, 100, 300, 410, 60) > .45 and
                        px(AQUA, 100, 396, 210, 41) > .45, 50)
    adb('shell', 'input', 'tap', str(width*3//10), str(height*61//100))
    see('Katapult', lambda px: px(CREAM, 597, 104, 416, 100) > .45 and
        px(GOLD, 310, 463, 460, 45) > .5)
    x, y = str(width//2), str(height*9//10)
    adb('shell', 'input', 'swipe', x, y, x, y, '1100')
    see('Flug', lambda px: px(INK, 390, 23, 300, 31) > .42 and
        px(INK, 30, 25, 202, 47) > .38)
    # Full-power random terrain can take minutes to finish naturally. Exercise the
    # native pause/finish controls instead; the packaged-browser and simulation
    # tests independently require natural finishes.
    def result(px):
        return px(AQUA, 336, 419, 249, 41) > .55 and px(GOLD, 565, 419, 303, 41) > .55

    def paused(px):
        return px(GOLD, 340, 194, 400, 40) > .55 and px(CREAM, 290, 65, 50, 100) > .50

    adb('shell', 'input', 'tap', str(width*1033//1080), str(height*44//540))
    see('Pause oder Auswertung', lambda px: paused(px) or result(px))
    current = frame()
    if current and paused(current[2]):
        adb('shell', 'input', 'tap', str(width//2), str(height*375//540))
    see('Auswertung', result, 45)
