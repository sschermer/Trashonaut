"""Run with Python, Playwright and the optional CHROME path to a Chromium executable."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'))
    for width in [860,1080,1220]:
        p=browser.new_page(viewport={"width":width,"height":540},has_touch=True)
        p.on("pageerror",lambda e: errors.append(e.stack))
        p.goto((root/'assets/index.html').as_uri())
        p.wait_for_function('buttons.length>0')
        ev=p.evaluate
        def screen(name):
            p.wait_for_function("() => state==='"+name+"' && buttons.length>0",timeout=3500)
        def tap(x,y,name):
            p.touchscreen.tap(x,y)
            screen(name)
        tap(width-49,42,'settings')
        for y in (155,245,342):
            tap(width/2+243,y,'settings')
        assert ev('!save.fx&&!save.tips&&!save.music')
        p.reload()
        screen('home')
        assert ev('!save.fx&&!save.tips&&!save.music')
        tap(width-120,43,'help')
        tap(width/2,481,'play')
        p.touchscreen.tap(420,311)
        p.touchscreen.tap(420,311)
        assert ev('r.charge<.5 && r.inputs>1')
        p.mouse.move(520,312);p.mouse.down()
        assert ev('r.held')
        p.mouse.up()
        assert not ev('r.held')
        tap(width-43,40,'pause')
        x=ev('r.x')
        p.wait_for_timeout(120)
        assert x==ev('r.x')
        tap(width/2,216,'play')
        ev('sleepGame()')
        screen('pause')
        ev('gameBack()')
        screen('play')
        ev('()=>{while(!r.ended)r.step();finish()}')
        screen('result')
        assert ev('save.runs===1 && save.cash>=55')
        tap(width/2-80,436,'shop')
        tap(width*.76,414,'shop')
        assert ev('save.gear[0]===1')
        tap(width*.54+53,326,'shop')
        assert ev('save.gear[0]===0')
        tap(width-65,326,'shop')
        assert ev('save.gear[0]===1')
        ev('()=>{save.hits.fill(0);save.hits[19]=1;album()}')
        screen('album')
        for n in range(4):
            tap(width*(n+.5)/4,107,'album')
            assert ev('page')==n
        tap(46,45,'home')
        ev("""() => {
            save.cash=999999;shop();
            for(selected=0;selected<8;selected++)while(save.owned[selected]<10)buy();
            selected=0;draw();
            save.hits.fill(1);album();
            for(page=0;page<=3;page++)
                for(detail=0;detail<(page===0?18:8);detail++)draw();
            start();
            for(let i=0;i<10;i++){
                r.lastZone=i;r.x=T.districts[i][0];r.y=T.terrain(r.x)+15;
                eventMsg('event',i%8);draw();
            }
            finish()
        }""")
        screen('result')
        assert ev('save.best>=5900 && save.owned.every(v=>v===10)')
        assert not errors,errors
        print(width,'ok')
        p.close()
    browser.close()
