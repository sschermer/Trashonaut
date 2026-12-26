package de.sschermer.trashonaut.testprobe;

import android.app.Activity;
import android.app.Instrumentation;
import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.WebView;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;

public final class UpgradeProbe extends Instrumentation {
    private Bundle args;
    @Override public void onCreate(Bundle b) { super.onCreate(b); args=b; start(); }
    private WebView find(View v) {
        if(v instanceof WebView) return (WebView)v;
        if(v instanceof ViewGroup) {
            ViewGroup g=(ViewGroup)v;
            for(int i=0;i<g.getChildCount();i++){WebView w=find(g.getChildAt(i));if(w!=null)return w;}
        }
        return null;
    }
    private String js(WebView w,String code) throws Exception {
        CountDownLatch done=new CountDownLatch(1);
        AtomicReference<String> result=new AtomicReference<>();
        runOnMainSync(()->w.evaluateJavascript(code,v->{result.set(v);done.countDown();}));
        if(!done.await(15,TimeUnit.SECONDS))throw new AssertionError("WebView JS timed out");
        return result.get();
    }
    private void check(WebView w,String code) throws Exception {
        String actual=js(w,code);
        if(!"true".equals(actual))throw new AssertionError("JS check failed: "+code+" => "+actual);
    }
    @Override public void onStart() {
        Bundle report=new Bundle();
        try {
            Intent intent=new Intent().setClassName("de.sschermer.trashonaut","de.sschermer.trashonaut.Game").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            Activity a=startActivitySync(intent);
            AtomicReference<WebView> ref=new AtomicReference<>();
            runOnMainSync(()->ref.set(find(a.getWindow().getDecorView())));
            WebView w=ref.get();
            if(w==null)throw new AssertionError("No native WebView");
            boolean ready=false;
            for(int i=0;i<80;i++){
                if("true".equals(js(w,"typeof state!=='undefined' && state==='home' && typeof buttons!=='undefined' && buttons.length>0"))){ready=true;break;}
                Thread.sleep(500);
            }
            if(!ready)throw new AssertionError("Native game not ready: "+js(w,"JSON.stringify([location.href,document.readyState,typeof T,typeof state,typeof buttons])"));
            String phase=args.getString("phase","");
            if("seed".equals(phase)){
                check(w,"(()=>{const old=T.fresh();old.owned[17]=6;old.gear[17]=5;old.owned[18]=7;old.gear[18]=6;old.owned[12]=old.gear[12]=2;old.owned[16]=1;old.cash=1432;old.best=1234;old.milestoneBest=1234;old.total=9876;old.top=77;old.alt=42;old.runs=12;old.world=T.zone(old.best);old.clean=3;old.flips=7;old.owned[0]=4;old.gear[0]=2;old.owned[10]=3;old.gear[10]=1;old.hits[8]=5;old.badges=['Probe'];old.music=false;old.fx=false;old.tips=false;save=old;store();const raw=localStorage.getItem('trashonaut.v2.4');localStorage.setItem('test.upgrade.expected',raw);return JSON.parse(raw).gear.length===19 && JSON.parse(raw).hits.length===14})()");
                Thread.sleep(2000);
            } else if("verify".equals(phase)) {
                check(w,"(()=>{const before=JSON.parse(localStorage.getItem('test.upgrade.expected'));const after=JSON.parse(localStorage.getItem('trashonaut.v2.4'));if(!before||!after)return false;before.owned[12]=before.gear[12]=before.owned[16]=0;before.cash+=2*T.cost(0)+T.cost(1);return JSON.stringify(after.gear)===JSON.stringify(before.gear)&&JSON.stringify(after.owned)===JSON.stringify(before.owned)&&Object.keys(before).filter(k=>k!=='gear'&&k!=='owned'&&k!=='hits').every(k=>JSON.stringify(before[k])===JSON.stringify(after[k]))&&save.gear[17]===5&&save.gear[18]===6&&save.cash===before.cash&&save.best===1234&&save.hits[8]===5&&after.hits.length===14&&before.hits.every((v,i)=>after.hits[i]===v)&&after.special.slots.every(v=>v===-1)})()");
            } else if(!"clean".equals(phase)) throw new AssertionError("Unknown phase");
            if(!"seed".equals(phase)){
                check(w,"typeof TrackFiles.saveFile==='function' && typeof TrackFiles.openFile==='function' && typeof window.labTap==='function' && !!crypto.subtle");
                check(w,"(()=>{let s=document.createElement('script');s.src=URL.createObjectURL(new Blob(['window.blobLoaded=true'],{type:'text/javascript'}));document.head.append(s);return true})()");
                for(int n=0;n<40&&!"true".equals(js(w,"window.blobLoaded"));n++)Thread.sleep(100);
                check(w,"window.blobLoaded");
                check(w,"(()=>{const original=JSON.stringify(save),el=id=>document.getElementById(id);for(let n=0;n<5;n++)labTap();if(el('studio').hidden)return false;el('copy').click();el('right').click();const field=el('world').querySelectorAll('input')[2];field.value='3,5';field.dispatchEvent(new Event('change'));el('full').click();el('drive').click();if(!r.lab||r.track.doc.finish!==9200||r.track.doc.physics.friction!==3.5||!r.g.every((v,i)=>v===T.cap(i))||r.mods.filter(Boolean).length!==3)return false;update(.05);draw();finish();el('reset').click();el('leave').click();return el('studio').hidden&&original===JSON.stringify(save)&&Track.official.doc.physics.friction===5})()");
                check(w,"(()=>{shop();selected=-1;for(branch=0;branch<4;branch++)draw();branch=0;album();draw();start();r.launch(1);go('play');for(let k=9;k<14;k++){r.collect(k);if(T.manual(k))r.use(r.slots.indexOf(k));draw()}return r.fx[9]>0&&r.fx[12]>0&&!r.fx[11]&&!r.fx[13]&&r.slots.includes(10)})()");
                check(w,"(()=>{start();r.launch(1);go('play');for(let x of [0,500,1300,2200,3200,4100,5001,6800,7999]){r.x=x;r.y=r.h(x)+3;r.lastZone=T.zone(x);draw()}return true})()");
                check(w,"(()=>{start();return state==='launch'&&r.x===0&&r.age===0})()");
                check(w,"(()=>{r.launch(.95);go('play');instruments();for(let i=0;i<120;i++)r.step();return r.best>0&&Number.isFinite(r.x+r.y)&&state==='play'})()");
                check(w,"(()=>{finish();return state==='result'||state==='landing'})()");
            }
            report.putString("stream","\nAndroid native probe OK: "+phase+"\n");
            finish(Activity.RESULT_OK, report);
        } catch(Throwable t) {
            report.putString("stream","\nAndroid native probe FAILED: "+android.util.Log.getStackTraceString(t)+"\n");
            finish(Activity.RESULT_CANCELED,report);
        }
    }
}
