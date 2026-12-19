import os
from playwright.sync_api import sync_playwright
from pathlib import Path
import base64, shutil
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
    p=b.new_page()
    p.goto((root/'assets/index.html').as_uri())
    icon=p.evaluate("""() => {
        canvas.width=canvas.height=512;c.lineJoin=c.lineCap='round';
        t=1;c.fillStyle=gradient(0,512,gold,orange);c.fillRect(0,0,512,512);
        for(let i=0;i<16;i++){at(256,256,1,i*Math.PI/8);p('M0 0 L-30 -370 30 -370Z','#fff7a83b',null);end()}
        at(252,256,3.04,-.10);box(-43,28,86,28,12,orange,ink,5);raccoon(0);end();
        glint(423,141,23);glint(91,352,21);
        return canvas.toDataURL()
    }""")
    (root/'res/drawable-nodpi/icon.png').write_bytes(base64.b64decode(icon.split(',')[1]))
    b.close()
