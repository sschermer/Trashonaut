package de.sschermer.trashonaut;

import android.app.AlertDialog;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.webkit.JavascriptInterface;
import android.widget.Toast;
import java.io.*;
import java.net.URL;
import java.util.concurrent.atomic.AtomicBoolean;
import javax.net.ssl.HttpsURLConnection;
import org.json.*;

final class Updates {
    private final Game game;
    private static final String API="https://api.github.com/repos/sschermer/Trashonaut/releases?per_page=100";
    private static final String BASE="https://github.com/sschermer/Trashonaut/releases/download/";
    private final AtomicBoolean busy=new AtomicBoolean();
    private volatile boolean cancelled;
    private AlertDialog progress;
    private String pending;
    private File apk;
    Updates(Game game){this.game=game;apk=new File(game.getCacheDir(),"update.apk");}
    private boolean alive(){return !game.isDestroyed()&&!game.isFinishing();}
    private void toast(String message){Toast.makeText(game,message,Toast.LENGTH_LONG).show();}
    private void stop(){
        if(progress!=null)progress.dismiss();
        progress=null;busy.set(false);
    }
    private void fail(final String message){
        game.runOnUiThread(new Runnable(){public void run(){
            stop();if(alive())toast(cancelled?"Vorgang abgebrochen":message);
        }});
    }
    private void waitFor(String message){
        cancelled=false;
        progress=new AlertDialog.Builder(game).setMessage(message).setNegativeButton("Abbrechen",
            (dialog,id)->cancelled=true).setOnCancelListener(dialog->cancelled=true).show();
    }
    private void read(String link,OutputStream out,boolean download) throws IOException {
        URL url=new URL(link);
        for(int hops=0;hops<5;hops++){
            String host=url.getHost();
            if(!url.getProtocol().equals("https")||url.getUserInfo()!=null||url.getPort()!=-1||
               !(download?(host.equals("github.com")||host.equals("release-assets.githubusercontent.com")||
                    host.equals("objects.githubusercontent.com")):host.equals("api.github.com")))throw new IOException();
            HttpsURLConnection c=(HttpsURLConnection)url.openConnection();
            try{
                c.setConnectTimeout(8000);c.setReadTimeout(12000);
                c.setInstanceFollowRedirects(false);c.setUseCaches(false);
                c.setRequestProperty("User-Agent","Trashonaut-Android");
                c.setRequestProperty("Accept",download?"application/octet-stream":"application/vnd.github+json");
                int status=c.getResponseCode();
                if(download&&status>=300&&status<400&&c.getHeaderField("Location")!=null){
                    url=new URL(url,c.getHeaderField("Location"));continue;
                }
                if(status!=200)throw new IOException();
                try(InputStream in=c.getInputStream()){
                    byte[] data=new byte[16384];int total=0,n;
                    while((n=in.read(data))!=-1){
                        total+=n;
                        if(cancelled||total>(download?67108864:6000000))throw new IOException();
                        out.write(data,0,n);
                    }
                }
                return;
            }finally{c.disconnect();}
        }
        throw new IOException();
    }
    @JavascriptInterface public void check(){
        if(!busy.compareAndSet(false,true))return;
        game.runOnUiThread(new Runnable(){public void run(){
            if(!alive()){stop();return;}
            waitFor("Suche nach Updates …");
            new Thread(new Runnable(){public void run(){lookup();}}).start();
        }});
    }
    private void lookup(){
        try{
            String current=game.getPackageManager().getPackageInfo(game.getPackageName(),0).versionName;
            String best=current,link=null,notes="";
            for(int page=1;;page++){
                ByteArrayOutputStream data=new ByteArrayOutputStream();
                read(API+"&page="+page,data,false);
                JSONArray releases=new JSONArray(data.toString("UTF-8"));
                for(int i=0;i<releases.length();i++){
                    JSONObject r=releases.optJSONObject(i);
                    if(r==null||r.optBoolean("draft"))continue;
                    String tag=r.optString("tag_name"),v=tag.startsWith("v")?tag.substring(1):tag;
                    if(!Versions.valid(v)||Versions.compare(v,best)<=0)continue;
                    best=v;notes=r.optString("body","");link=null;
                    JSONArray assets=r.optJSONArray("assets");
                    if(assets==null)continue;
                    for(int j=0;j<assets.length();j++){
                        JSONObject asset=assets.optJSONObject(j);if(asset==null)continue;
                        String name=asset.optString("name");
                        if(!name.matches("[A-Za-z0-9_.+-]+[.]apk")||!"uploaded".equals(asset.optString("state")))continue;
                        String expected=BASE+tag+"/"+name;
                        if(expected.equals(asset.optString("browser_download_url"))){link=expected;break;}
                    }
                }
                if(releases.length()<100)break;
            }
            final String v=best,url=link,body=notes.substring(0,Math.min(2400,notes.length()));
            final boolean newer=!current.equals(best);
            game.runOnUiThread(new Runnable(){public void run(){
                stop();if(!alive()||cancelled)return;
                if(!newer){toast("Keine Updates verfügbar");return;}
                AlertDialog.Builder d=new AlertDialog.Builder(game).setTitle("Trashonaut "+v)
                    .setMessage(body+(url==null?"\n\nKeine passende APK verfügbar.":"")).setNegativeButton("Später",null);
                if(url!=null)d.setPositiveButton("APK herunterladen",(dialog,id)->download(url,v));
                d.show();
            }});
        }catch(Exception e){fail("Updateprüfung fehlgeschlagen. Internetverbindung prüfen oder später erneut versuchen.");}
    }
    private static byte[] signer(PackageInfo p){
        Signature[] sig=Build.VERSION.SDK_INT>=28?p.signingInfo.getApkContentsSigners():p.signatures;
        return sig!=null&&sig.length==1?sig[0].toByteArray():null;
    }
    private static long code(PackageInfo p){return Build.VERSION.SDK_INT>=28?p.getLongVersionCode():p.versionCode;}
    private boolean verify(File file,String expected) throws Exception {
        PackageManager pm=game.getPackageManager();
        int flags=Build.VERSION.SDK_INT>=28?PackageManager.GET_SIGNING_CERTIFICATES:PackageManager.GET_SIGNATURES;
        PackageInfo here=pm.getPackageInfo(game.getPackageName(),flags),next=pm.getPackageArchiveInfo(file.getPath(),flags);
        return next!=null&&Versions.accepts(next.packageName,next.versionName,code(next),signer(next),
                expected,here.versionName,code(here),signer(here));
    }
    private void download(final String url,final String v){
        if(!busy.compareAndSet(false,true))return;
        waitFor("Lade Trashonaut "+v+" …");
        new Thread(new Runnable(){public void run(){
            File part=new File(game.getCacheDir(),"incoming.apk");
            try{
                try(FileOutputStream out=new FileOutputStream(part)){read(url,out,true);}
                if(!verify(part,v)){fail("Paket, Version oder Signatur ungültig. Installation gestoppt.");return;}
                if(cancelled||!part.renameTo(apk))throw new IOException();
                game.runOnUiThread(new Runnable(){public void run(){
                    stop();if(alive()&&!cancelled)install(v);
                }});
            }catch(Exception e){fail("Download oder Prüfung fehlgeschlagen. Bitte erneut versuchen.");}
            finally{part.delete();}
        }}).start();
    }
    private void install(String version){
        try{
            if(!game.getPackageManager().canRequestPackageInstalls()){
                pending=version;
                toast("Installation aus dieser Quelle erlauben und zurückkehren.");
                game.startActivityForResult(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                        Uri.parse("package:"+game.getPackageName())),410);
                return;
            }
            game.startActivityForResult(new Intent(Intent.ACTION_VIEW).setDataAndType(UpdateFile.URI,UpdateFile.MIME)
                    .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION).putExtra(Intent.EXTRA_RETURN_RESULT,true),411);
        }catch(Exception e){toast("Android konnte die Installation nicht öffnen.");}
    }
    void result(int request,int result){
        if(request==410&&pending!=null){
            String v=pending;pending=null;
            try{
                if(game.getPackageManager().canRequestPackageInstalls()&&verify(apk,v))install(v);
                else toast("Installation nicht freigegeben oder APK ungültig.");
            }catch(Exception e){toast("APK konnte nicht geprüft werden.");}
        }else if(request==411&&result!=Game.RESULT_OK)toast("Installation abgebrochen oder fehlgeschlagen.");
    }
    void destroy(){cancelled=true;stop();}
}
