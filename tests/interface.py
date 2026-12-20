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
        ev("window.checks=0;window.TrashUpdates={check:()=>window.checks++}")
        def swipe():
            p.mouse.move(width/2,18)
            p.mouse.down()
            p.mouse.move(width/2,145,steps=6)
            p.mouse.up()
        swipe()
        assert ev("checks===1")
        tap(width-49,42,'settings')
        swipe()
        assert ev('checks===1')
        for y in (155,245,342):
            tap(width/2+243,y,'settings')
        assert ev('!save.fx&&!save.tips&&!save.music')
        p.reload()
        screen('home')
        assert ev('!save.fx&&!save.tips&&!save.music')
        tap(width-120,43,'help')
        tap(width/2,481,'launch')
        assert ev('r.x===0 && r.age===0 && !r.launched && !r.L && !r.R')
        # Focus loss while drawing back must not trigger a shot.
        p.mouse.move(width/2,310);p.mouse.down()
        p.wait_for_function('()=>pull>.1')
        ev('sleepGame()')
        p.mouse.up()
        assert ev("state==='launch' && !r.launched && drawSince===null && pull===0")
        p.mouse.down()
        ev("canvas.dispatchEvent(new PointerEvent('pointercancel',{pointerId:touch.id}))")
        p.mouse.up()
        assert ev("state==='launch' && !r.launched && drawSince===null")
        tap(46,45,'home')
        assert ev('!save.runs && !save.cash')
        tap(width*.30,334,'launch')
        p.mouse.down()
        p.wait_for_function('()=>pull>.91',timeout=3000)
        assert ev('r.x===0 && r.age===0 && r.charge===0')
        p.mouse.up()
        screen('play')
        assert ev('r.grade===4 && r.inputs===0 && !r.L && !r.R && r.charge===0')
        p.touchscreen.tap(420,311)
        p.touchscreen.tap(420,311)
        assert ev('r.inputs===0')
        ev('r.collect(1);r.collect(0)')
        session=p.context.new_cdp_session(p)
        def fingers(*points):
            session.send('Input.dispatchTouchEvent',{'type':'touchStart' if points else 'touchEnd',
                'touchPoints':[{'id':i,'x':x,'y':y} for i,(x,y) in enumerate(points)]})
        fingers((9,387),(width-7,383),(width/2-86,476))
        assert ev("r.L&&r.R&&fingers.size===3")
        fingers()
        assert ev("!r.R&&!r.L&&r.slots[0]===null&&r.fx[1]>0")
        fingers((32,411),(width-12,407))
        session.send('Input.dispatchTouchEvent',{'type':'touchCancel','touchPoints':[]})
        assert ev('!r.L&&!r.R&&!r.charge')
        p.mouse.move(width-22,438);p.mouse.down()
        assert ev('r.R')
        ev('sleepGame()')
        p.mouse.up()
        screen('pause')
        assert ev('!r.R&&!r.charge&&fingers.size===0')
        tap(width/2,216,'play')
        tap(width-43,40,'pause')
        x=ev('r.x')
        p.wait_for_timeout(120)
        assert x==ev('r.x')
        tap(width/2,216,'play')
        ev('sleepGame()')
        screen('pause')
        ev('gameBack()')
        screen('play')
        ev('()=>{while(!r.ended&&r.age<250)r.step();finish()}')
        screen('result')
        assert ev('save.runs===1 && save.cash>=55')
        tap(width/2+210,436,'launch')
        assert ev('!r.launched && r.grade===0')
        tap(width*.55,330,'play')
        assert ev('r.launched && r.grade===0 && r.inputs===0 && r.charge===0')
        tap(width-43,40,'pause')
        tap(width/2,370,'result')
        tap(width/2-80,436,'shop')
        ev('save.cash=Math.max(save.cash,T.cost(0));draw()')
        tap(width*.76,414,'shop')
        assert ev('save.gear[0]===1')
        tap(width*.54+53,326,'shop')
        assert ev('save.gear[0]===0')
        tap(width-65,326,'shop')
        assert ev('save.gear[0]===1')
        tap(width*.76,491,'launch')
        assert ev('r.g[0]===1 && !r.launched')
        ev('gameBack()')
        screen('home')
        ev("""() => {
            save.cash=10000;shop();selected=T.DRIVE;draw();
            buy();
            if(save.owned[T.DRIVE]!==0)throw Error('locked drive bought');
            selected=T.WING;buy();selected=T.DRIVE;buy();draw();
            if(save.gear[T.WING]!==1||save.gear[T.DRIVE]!==1)throw Error('flight purchase');
            save.gear[T.WING]=0;store();start();r.launch(1);
            if(r.flightActive||r.drive)throw Error('inactive wings');
            save.gear[T.WING]=1;store();start();r.launch(1);go('play');draw();
            if(!r.flightActive||r.engineLeft<=0)throw Error('rig not active');
            r.land();draw();if(r.flightActive||!r.detach)throw Error('rig not detached');
            go('home')
        }""")
        p.reload()
        screen('home')
        assert ev('save.owned[T.WING]===1&&save.owned[T.DRIVE]===1&&save.gear[T.WING]===1')
        ev('()=>{save.hits.fill(0);save.hits[7]=1;album()}')
        screen('album')
        for n in range(4):
            tap(width*(n+.5)/4,107,'album')
            assert ev('page')==n
        tap(46,45,'home')
        ev("""() => {
            save.cash=999999999;shop();
            for(selected=0;selected<T.parts.length;selected++)while(save.owned[selected]<T.cap(selected))buy();
            selected=0;draw();
            save.hits.fill(1);album();
            for(page=0;page<=3;page++)
                for(detail=0;detail<(page===0?9:1);detail++)draw();
            start();r.launch(1);go('play');
            for(let i=0;i<T.districts.length;i++){
                r.lastZone=i;r.x=r.best=T.districts[i][0];r.y=r.h(r.x)+15;
                eventMsg('item',i%9);draw();
            }
            finish()
        }""")
        screen('result')
        assert ev('save.best>=5900 && save.owned.every((v,i)=>v===T.cap(i))')
        ev("go('home');returnTo='home';go('settings')")
        screen('settings')
        tap(width/2,427,'reset')
        tap(width/2-150,353,'settings')
        assert ev('save.cash>0')
        tap(width/2,427,'reset')
        tap(width/2+150,353,'home')
        assert ev('save.cash===0 && save.runs===0 && save.owned.every(v=>v===0) && !save.music')
        p.reload();screen('home')
        assert ev('save.cash===0 && !save.music')
        assert not errors,errors
        print(width,'ok')
        p.close()
    browser.close()
