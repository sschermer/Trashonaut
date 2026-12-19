package de.sschermer.trashonaut;

import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.*;
import android.net.Uri;
import java.io.IOException;
import java.io.ByteArrayInputStream;

public final class Game extends Activity {
    private WebView web;
    private static final String HOST = "appassets.androidplatform.net";

    @Override public void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        web = new WebView(this);
        web.setBackgroundColor(0xff192438);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setLongClickable(false);
        web.setOnLongClickListener(new View.OnLongClickListener() { public boolean onLongClick(View v) { return true; } });
        WebSettings settings = web.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(true);
        web.addJavascriptInterface(new Updates(), "TrashUpdates");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail reason) {
                if (view == web) {
                    web = null;
                    ((android.view.ViewGroup)view.getParent()).removeView(view);
                    view.destroy();
                    android.widget.Button again = new android.widget.Button(Game.this);
                    again.setText("Android WebView wurde beendet.\nTippe zum Neustart. Bei erneutem Fehler bitte WebView aktualisieren.");
                    again.setOnClickListener(new View.OnClickListener() {
                        @Override public void onClick(View v) { recreate(); }
                    });
                    setContentView(again);
                }
                return true;
            }
            @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest q) {
                return true;
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView w, WebResourceRequest q) {
                Uri u = q.getUrl();
                String file = u.getLastPathSegment();
                if (HOST.equals(u.getHost()) && "https".equals(u.getScheme()) && file != null
                        && file.matches("[A-Za-z0-9-]+[.](html|js|ttf)")) {
                    String mime = file.endsWith(".js") ? "application/javascript" :
                            file.endsWith(".ttf") ? "font/ttf" : "text/html";
                    try {
                        return new WebResourceResponse(mime, file.endsWith(".ttf")?null:"UTF-8", getAssets().open(file));
                    } catch (IOException ignored) { }
                }
                return new WebResourceResponse("text/plain","utf-8",new ByteArrayInputStream(new byte[0]));
            }
        });
        setContentView(web);
        if (android.os.Build.VERSION.SDK_INT >= 28) {
            web.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() { public WindowInsets onApplyWindowInsets(View v, WindowInsets ins) {
                android.view.DisplayCutout cut = ins.getDisplayCutout();
                int left = cut == null ? 0 : cut.getSafeInsetLeft();
                int right = cut == null ? 0 : cut.getSafeInsetRight();
                ((View)v.getParent()).setPadding(left,0,right,0);
                return ins; }
            });
        }
        immersive();
        web.loadUrl("https://"+HOST+"/index.html");
    }
    private final class Updates {
        @JavascriptInterface public void check() {
            new Thread(new Runnable() { public void run() {
                try {
                    java.net.URL url = new java.net.URL("https://api.github.com/repos/sschermer/Trashonaut/releases?per_page=10");
                    javax.net.ssl.HttpsURLConnection c = (javax.net.ssl.HttpsURLConnection)url.openConnection();
                    c.setConnectTimeout(8000); c.setReadTimeout(8000);
                    c.setRequestProperty("Accept","application/vnd.github+json");
                    c.setRequestProperty("User-Agent","Trashonaut-Android");
                    org.json.JSONArray releases;
                    try (java.io.InputStream in = c.getInputStream()) {
                        java.io.ByteArrayOutputStream out = new java.io.ByteArrayOutputStream();
                        byte[] buf = new byte[4096]; int n;
                        while ((n=in.read(buf))!=-1) { out.write(buf,0,n); if(out.size()>2000000) throw new IOException("Response too large"); }
                        releases = new org.json.JSONArray(out.toString("UTF-8"));
                    } finally { c.disconnect(); }
                    int best=3; String target=null;
                    for(int i=0;i<releases.length();i++){
                        org.json.JSONObject r=releases.getJSONObject(i);
                        String tag=r.optString("tag_name");
                        if(r.optBoolean("draft") || !tag.matches("v2[.]0[.]0-beta[.][0-9]+")) continue;
                        int v=Integer.parseInt(tag.substring(tag.lastIndexOf('.')+1));
                        if(v>best){best=v;target="https://github.com/sschermer/Trashonaut/releases/tag/"+tag;}
                    }
                    final String link=target;
                    runOnUiThread(new Runnable() { public void run() {
                        android.app.AlertDialog.Builder d=new android.app.AlertDialog.Builder(Game.this).setTitle("Trashonaut Update");
                        if(link==null)d.setMessage("Kein neueres Beta-Update gefunden.").setPositiveButton("OK",null);
                        else d.setMessage("Neue Beta verfügbar.").setPositiveButton("Öffnen",new android.content.DialogInterface.OnClickListener() { public void onClick(android.content.DialogInterface a,int b) { startActivity(new android.content.Intent(android.content.Intent.ACTION_VIEW,Uri.parse(link))); } }).setNegativeButton("Später",null);
                        d.show();
                    }});
                }catch(Exception e){runOnUiThread(new Runnable() { public void run() { android.widget.Toast.makeText(Game.this,"Updateprüfung fehlgeschlagen",android.widget.Toast.LENGTH_LONG).show(); }});}
            }}).start();
        }
    }
    private void immersive() {
        if (android.os.Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController control = getWindow().getInsetsController();
            if (control != null) {
                control.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                control.hide(WindowInsets.Type.systemBars());
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(5894);
        }
    }
    @Override public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) immersive();
        else if (web != null) web.evaluateJavascript("window.sleepGame && sleepGame()",null);
    }
    @Override public void onBackPressed() {
        if (web == null) { finish(); return; }
        web.evaluateJavascript("window.gameBack ? gameBack() : false", new ValueCallback<String>() { public void onReceiveValue(String result) {
            if (!"true".equals(result)) moveTaskToBack(true); }
        });
    }
    @Override protected void onPause() {
        if (web != null) web.evaluateJavascript("window.sleepGame && sleepGame()",null);
        if (web != null) web.onPause();
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        if (web != null) web.onResume();
        immersive();
    }
    @Override protected void onDestroy() {
        if (web != null) web.destroy();
        super.onDestroy();
    }
}
