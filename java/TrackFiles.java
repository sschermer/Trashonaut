package de.sschermer.trashonaut;

import android.app.Activity;
import android.content.Intent;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.widget.Toast;
import java.io.*;
import java.nio.charset.StandardCharsets;
import org.json.JSONObject;

// Development APK only. All file access requires Android's document picker.
public final class TrackFiles {
    private static final int READ=7081,WRITE=7082,LIMIT=4000000;
    private final Activity host;
    private final WebView view;
    private String pending;
    TrackFiles(Activity host,WebView view){this.host=host;this.view=view;}
    @JavascriptInterface public void saveFile(String json,boolean report){
        if(json==null||json.length()>LIMIT)return;
        host.runOnUiThread(()->{
            pending=json;
            Intent i=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                .setType("application/json").putExtra(Intent.EXTRA_TITLE,report?"Fahrbericht.json":"Schrottplatz.json");
            host.startActivityForResult(i,WRITE);
        });
    }
    @JavascriptInterface public void openFile(){
        host.runOnUiThread(()->host.startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT)
            .addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"),READ));
    }
    boolean result(int code,int result,Intent data){
        if(code!=READ&&code!=WRITE)return false;
        String body=pending;
        pending=null;
        if(result!=Activity.RESULT_OK||data==null||data.getData()==null)return true;
        new Thread(()->{
            try{
                if(code==WRITE){
                    try(OutputStream out=host.getContentResolver().openOutputStream(data.getData(),"wt")){
                        out.write(body.getBytes(StandardCharsets.UTF_8));
                    }
                    message("JSON gespeichert");
                }else{
                    ByteArrayOutputStream bytes=new ByteArrayOutputStream();
                    try(InputStream in=host.getContentResolver().openInputStream(data.getData())){
                        byte[] buffer=new byte[8192];
                        int n;
                        while((n=in.read(buffer))!=-1){
                            if(bytes.size()+n>LIMIT)throw new IOException();
                            bytes.write(buffer,0,n);
                        }
                    }
                    String arg=JSONObject.quote(bytes.toString("UTF-8"));
                    host.runOnUiThread(()->view.evaluateJavascript("window.trackImport && trackImport("+arg+")",null));
                }
            }catch(Exception e){message("Datei konnte nicht verarbeitet werden");}
        }).start();
        return true;
    }
    private void message(String text){
        host.runOnUiThread(()->Toast.makeText(host,text,Toast.LENGTH_SHORT).show());
    }
}
