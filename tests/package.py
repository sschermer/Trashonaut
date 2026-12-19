"""Exercise the actual packaged assets on a Chromium mobile viewport. No external traffic."""
from pathlib import Path
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
import os

root = Path(__file__).resolve().parents[1]
apk = root/'build/Trashonaut-1.0.0.apk'
origin = 'https://appassets.androidplatform.net/'
with ZipFile(apk) as archive:
    assert archive.testzip() is None
    assert 'classes.dex' in archive.namelist()
    content={name[7:]:archive.read(name) for name in archive.namelist() if name.startswith('assets/')}
    for name,data in content.items():
        assert data==(root/'assets'/name).read_bytes()
requested=[]
errors=[]
def respond(route):
    url=route.request.url
    name=url.removeprefix(origin)
    if not url.startswith(origin) or name not in content:
        errors.append(url)
        route.abort()
        return
    requested.append(name)
    mime={'html':'text/html','js':'application/javascript','ttf':'font/ttf'}[name.split('.')[-1]]
    route.fulfill(status=200,content_type=mime,body=content[name])
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME'))
    p=browser.new_page(viewport={'width':916,'height':412},is_mobile=True,has_touch=True,device_scale_factor=2)
    p.on('pageerror',lambda e: errors.append(e.stack))
    p.route('**/*',respond)
    p.goto(origin+'index.html')
    p.wait_for_function('()=>buttons.length>0')
    p.touchscreen.tap(275,245)
    p.wait_for_function("()=>state==='play'",timeout=3500)
    p.wait_for_function("()=>state==='result'",timeout=50000)
    print(p.evaluate('report'))
    assert p.evaluate('save.best>=265 && save.runs===1 && save.idle && save.cash>=55')
    assert set(requested)==set(content)-{'OFL.txt'}
    p.reload()
    p.wait_for_function('()=>buttons.length>0')
    assert p.evaluate('save.runs===1 && save.cash>=55')
    assert not errors,errors
    browser.close()
