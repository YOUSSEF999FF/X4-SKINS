package com.ahmx.x4skins;

import android.content.Context;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.content.pm.SigningInfo;
import android.os.Build;
import android.util.Log;

import org.json.JSONObject;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * In-app update: downloads the new apk into the app's PRIVATE cache (no storage permission, nothing visible to other apps),
 * proves that it is OUR app (same package, same signing certificate, a higher version) and only then lets MainActivity hand it
 * to the system installer. The installer's own "Install" button stays the last, human, step.
 *
 * Events for the page (window.__native_onUpd): {t:"prog",pct} {t:"done",ver,size} {t:"err",code} {t:"cancel"}
 * error codes: net | http | space | bad (not an apk / unreadable) | pkg (another app) | sig (another signature) | old (not newer than the installed one)
 */
final class Updater {
    interface Sink { void emit(JSONObject o); }

    private static final String TAG = "X4Updater";
    private static final long MAX_BYTES = 200L * 1024 * 1024;

    private final Context ctx;
    private final Sink sink;
    private final ExecutorService ex = Executors.newSingleThreadExecutor();
    private volatile boolean busy, cancelled;
    private volatile HttpURLConnection conn;

    Updater(Context ctx, Sink sink) {
        this.ctx = ctx;
        this.sink = sink;
        ex.execute(this::tidy);
    }

    File dir() {
        File d = new File(ctx.getCacheDir(), "updates");
        //noinspection ResultOfMethodCallIgnored
        d.mkdirs();
        return d;
    }

    File file() {
        return new File(dir(), "X4-update.apk");
    }

    /** Starts the download. false = another one is running or the address is not https. */
    boolean start(final String url, final String ver) {
        if (url == null || !url.startsWith("https://")) return false;
        synchronized (this) {
            if (busy) return false;
            busy = true;
            cancelled = false;
        }
        ex.execute(() -> {
            try {
                download(url, ver);
            } finally {
                busy = false;
                conn = null;
            }
        });
        return true;
    }

    void cancel() {
        cancelled = true;
        HttpURLConnection c = conn;
        if (c != null) {
            try { c.disconnect(); } catch (Exception ignored) { }
        }
    }

    // ------------------------------------------------------------------ download

    private void download(String url, String ver) {
        File part = new File(dir(), "X4-update.apk.part");
        File out = file();
        //noinspection ResultOfMethodCallIgnored
        out.delete();
        //noinspection ResultOfMethodCallIgnored
        part.delete();
        try {
            HttpURLConnection c = open(url);
            if (c == null) return;
            long total = c.getContentLengthLong();
            if (total > MAX_BYTES) { fail("bad"); return; }
            if (total > 0 && dir().getUsableSpace() < total + 8L * 1024 * 1024) { fail("space"); return; }
            long got = 0, lastTick = 0;
            int lastPct = -1;
            try (InputStream in = c.getInputStream(); FileOutputStream os = new FileOutputStream(part)) {
                byte[] buf = new byte[32 * 1024];
                int n;
                while ((n = in.read(buf)) > 0) {
                    if (cancelled) { gone(part); sink.emit(json("cancel")); return; }
                    os.write(buf, 0, n);
                    got += n;
                    if (got > MAX_BYTES) { gone(part); fail("bad"); return; }
                    int pct = total > 0 ? (int) (got * 100 / total) : -1;
                    long now = System.currentTimeMillis();
                    if (pct != lastPct && (now - lastTick > 200 || pct == 100)) {
                        lastPct = pct;
                        lastTick = now;
                        JSONObject o = json("prog");
                        o.put("pct", Math.max(pct, 0));
                        sink.emit(o);
                    }
                }
            }
            if (cancelled) { gone(part); sink.emit(json("cancel")); return; }
            if (total > 0 && got != total) { gone(part); fail("net"); return; }
            if (got < 1024 || !looksLikeZip(part)) { gone(part); fail("bad"); return; }
            if (!part.renameTo(out)) { gone(part); fail("bad"); return; }
            String bad = verify(out);
            if (bad != null) { gone(out); fail(bad); return; }
            JSONObject o = json("done");
            o.put("ver", ver == null ? "" : ver);
            o.put("size", out.length());
            sink.emit(o);
        } catch (Exception e) {
            gone(part);
            if (cancelled) { sink.emit(json("cancel")); return; }
            String m = String.valueOf(e.getMessage());
            fail(m.contains("ENOSPC") || m.toLowerCase().contains("no space") ? "space" : "net");
            Log.w(TAG, "download: " + e);
        }
    }

    /** Opens the address, following redirects by hand (GitHub sends the file from another host) but ONLY over https. null = already reported. */
    private HttpURLConnection open(String url) throws IOException {
        String cur = url;
        for (int hop = 0; hop < 7; hop++) {
            HttpURLConnection c = (HttpURLConnection) new URL(cur).openConnection();
            c.setInstanceFollowRedirects(false);
            c.setUseCaches(false);
            c.setConnectTimeout(15000);
            c.setReadTimeout(20000);
            c.setRequestProperty("User-Agent", "X4SKINS-Updater");
            conn = c;
            if (cancelled) { c.disconnect(); sink.emit(json("cancel")); return null; }
            int code = c.getResponseCode();
            if (code >= 300 && code < 400) {
                String loc = c.getHeaderField("Location");
                c.disconnect();
                if (loc == null || loc.isEmpty()) { fail("net"); return null; }
                cur = new URL(new URL(cur), loc).toString();
                if (!cur.startsWith("https://")) { fail("net"); return null; }
                continue;
            }
            if (code != 200) { c.disconnect(); fail(code == 404 ? "old" : "http"); return null; }
            return c;
        }
        fail("net");
        return null;
    }

    private static boolean looksLikeZip(File f) {
        try (FileInputStream in = new FileInputStream(f)) {
            byte[] h = new byte[4];
            return in.read(h) == 4 && h[0] == 'P' && h[1] == 'K' && h[2] == 3 && h[3] == 4;
        } catch (IOException e) {
            return false;
        }
    }

    // ------------------------------------------------------------------ is it really our update?

    /** null = fine; otherwise the error code. A device that cannot read the signature of an archive does not block the update (the system installer still checks it). */
    @SuppressWarnings("deprecation")
    String verify(File f) {
        try {
            PackageManager pm = ctx.getPackageManager();
            int flags = Build.VERSION.SDK_INT >= Build.VERSION_CODES.P ? PackageManager.GET_SIGNING_CERTIFICATES : PackageManager.GET_SIGNATURES;
            PackageInfo ni = pm.getPackageArchiveInfo(f.getAbsolutePath(), flags);
            if (ni == null) return "bad";
            if (!ctx.getPackageName().equals(ni.packageName)) return "pkg";
            PackageInfo cur = pm.getPackageInfo(ctx.getPackageName(), flags);
            if (versionCode(ni) <= versionCode(cur)) return "old";
            List<byte[]> a = signers(ni), b = signers(cur);
            if (!a.isEmpty() && !b.isEmpty() && !intersects(a, b)) return "sig";
            return null;
        } catch (Exception e) {
            Log.w(TAG, "verify: " + e);
            return "bad";
        }
    }

    @SuppressWarnings("deprecation")
    private static long versionCode(PackageInfo p) {
        return Build.VERSION.SDK_INT >= Build.VERSION_CODES.P ? p.getLongVersionCode() : p.versionCode;
    }

    @SuppressWarnings("deprecation")
    private static List<byte[]> signers(PackageInfo p) {
        List<byte[]> out = new ArrayList<>();
        try {
            Signature[] s = null;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                SigningInfo si = p.signingInfo;
                if (si != null) s = si.hasMultipleSigners() ? si.getApkContentsSigners() : si.getSigningCertificateHistory();
            } else {
                s = p.signatures;
            }
            if (s != null) for (Signature x : s) out.add(x.toByteArray());
        } catch (Exception ignored) { }
        return out;
    }

    private static boolean intersects(List<byte[]> a, List<byte[]> b) {
        for (byte[] x : a) for (byte[] y : b) if (java.util.Arrays.equals(x, y)) return true;
        return false;
    }

    // ------------------------------------------------------------------ small helpers

    private void fail(String code) {
        try {
            JSONObject o = json("err");
            o.put("code", code);
            sink.emit(o);
        } catch (Exception ignored) { }
    }

    private static JSONObject json(String t) {
        JSONObject o = new JSONObject();
        try { o.put("t", t); } catch (Exception ignored) { }
        return o;
    }

    private static void gone(File f) {
        //noinspection ResultOfMethodCallIgnored
        f.delete();
    }

    /** At start-up: forget half downloads, and a stored apk that is not newer than the app we are now (the update was installed). */
    private void tidy() {
        try {
            File p = new File(dir(), "X4-update.apk.part");
            if (p.exists()) gone(p);
            File f = file();
            if (f.exists() && verify(f) != null) gone(f);
        } catch (Exception ignored) { }
    }
}
