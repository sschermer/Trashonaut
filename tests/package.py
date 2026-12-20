"""Exercise the actual packaged assets on a Chromium mobile viewport. No external traffic."""
from pathlib import Path
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
import os

root = Path(__file__).resolve().parents[1]
apk = root/'build/Trashonaut-2.2.1.apk'
origin = 'https://appassets.androidplatform.net/'
previous_apk = Path(os.environ['PREV_APK'])
with ZipFile(previous_apk) as archive:
    previous_content={name[7:]:archive.read(name) for name in archive.namelist() if name.startswith('assets/')}
active_content = None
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
    source=active_content if active_content is not None else content
    if not url.startswith(origin) or name not in source:
        errors.append(url)
        route.abort()
        return
    requested.append(name)
    mime={'html':'text/html','js':'application/javascript','ttf':'font/ttf'}[name.split('.')[-1]]
    route.fulfill(status=200,content_type=mime,body=source[name])
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME'))
    p=browser.new_page(viewport={'width':916,'height':412},is_mobile=True,has_touch=True,device_scale_factor=2)
    p.on('pageerror',lambda e: errors.append(e.stack))
    p.route('**/*',respond)
    p.goto(origin+'index.html')
    p.wait_for_function('()=>buttons.length>0')
    p.touchscreen.tap(275,245)
    p.wait_for_function("()=>state==='launch'&&buttons.length>0",timeout=3500)
    # Use real touch events for a full cycle, keep holding, release on the second peak.
    client=p.context.new_cdp_session(p)
    client.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':455,'y':371}]})
    p.wait_for_function("()=>pull>.9",timeout=3500)
    p.wait_for_function("()=>pull<.12",timeout=3500)
    assert p.evaluate("state==='launch' && r.x===0 && r.age===0 && !r.launched")
    p.wait_for_function("()=>pull>.9",timeout=3500)
    client.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    p.wait_for_function("()=>state==='play'",timeout=3500)
    p.wait_for_function("()=>state==='result'",timeout=145000)
    print(p.evaluate('({report, grade:r.grade, distance:r.best})'))
    assert p.evaluate('r.grade===4 && r.inputs===0')
    assert p.evaluate('save.best>0 && save.runs===1 && save.idle && save.cash>=55')
    assert set(requested)==set(content)-{'OFL.txt'}
    p.reload()
    p.wait_for_function('()=>buttons.length>0')
    assert p.evaluate('save.runs===1 && save.cash>=55')
    import json
    legacy=json.loads((root/'tests/legacy.json').read_text())
    p.evaluate("""legacy=>{localStorage.clear();localStorage.setItem('trashonaut.v1',JSON.stringify(legacy))}""",legacy)
    for _ in range(2):
        p.reload()
        p.wait_for_function('()=>buttons.length>0')
        assert p.evaluate("save.best===0&&save.history.best===6500&&save.cash===578&&save.owned[9]===1")
        assert p.evaluate("JSON.parse(localStorage.getItem('trashonaut.v1'))")==legacy
    # Run the actual 2.1.6 release assets, persist a populated save, then load
    # the actual 2.2.1 assets at exactly the same WebView origin.
    active_content=previous_content
    p.reload()
    p.wait_for_function('()=>buttons.length>0')
    before=p.evaluate("""()=>{const old=T.fresh();
        old.cash=1432;old.best=1234;old.milestoneBest=1234;old.total=9876;old.top=77;
        old.alt=42;old.runs=12;old.world=T.zone(old.best);old.clean=3;old.flips=7;
        old.owned[0]=4;old.gear[0]=2;old.owned[10]=3;old.gear[10]=1;
        old.hits[8]=5;old.badges=['Probe'];old.music=false;old.fx=false;old.tips=false;
        save=old;store();return JSON.parse(localStorage.getItem('trashonaut.v2.4'))}""")
    assert len(before['gear'])==17 and len(before['hits'])==9 and before['hits'][8]==5
    active_content=content
    for _ in range(2):
        p.reload()
        p.wait_for_function('()=>buttons.length>0')
        after=p.evaluate("JSON.parse(localStorage.getItem('trashonaut.v2.4'))")
        assert after['gear']==before['gear']+[0,0]
        assert after['owned']==before['owned']+[0,0]
        for key in before:
            if key not in ('gear','owned'):
                assert after[key]==before[key],key
    print('Actual 2.1.6 -> 2.2.1 WebView save migration: all fields preserved')
    assert not errors,errors
    browser.close()
