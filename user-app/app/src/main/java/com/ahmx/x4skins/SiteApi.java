package com.ahmx.x4skins;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;

import javax.crypto.Cipher;
import javax.crypto.Mac;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;

/**
 * The only door to the X4 site (Cloudflare Worker). Pure Java (no Android classes) so it can be tested on a PC.
 *
 * Every request is signed:   X-S = base64url( HMAC-SHA256( masterKey, METHOD \n path+query \n T \n N \n I \n sha256hex(body) ) )
 * with X-K (key id), X-I (install id), X-T (unix seconds), X-N (one-time nonce).
 * Every answer is encrypted:  AES-256-GCM, key = HMAC(masterKey, "enc|T|N|I"), AAD = the request signature, wire = iv(12) || ciphertext+tag.
 * Without masterKey (which only exists inside the app) nothing can be requested and nothing can be read.
 */
final class SiteApi {

    /** status: HTTP status, or -1 = no network, -2 = the answer could not be decrypted. body = DECRYPTED payload (empty if none). */
    static final class Res {
        final int status;
        final byte[] body;
        Res(int status, byte[] body) { this.status = status; this.body = body == null ? new byte[0] : body; }
        String text() { return new String(body, StandardCharsets.UTF_8); }
    }

    private static final int MAX_BODY = 4 * 1024 * 1024;
    private final String base, kid, install, version, edition;
    private final byte[] key;
    private final SecureRandom rnd = new SecureRandom();
    private volatile long skewMs = 0;                      // server clock minus phone clock, learned from the HTTP Date header
    long phoneClockErrorMs = 0;                            // tests only: pretend the phone clock is wrong

    SiteApi(String base, String kid, byte[] key, String install, String version, String edition) {
        String b = base == null ? "" : base.trim();
        while (b.endsWith("/")) b = b.substring(0, b.length() - 1);
        this.base = b;
        this.kid = kid == null ? "" : kid;
        this.key = key;
        this.install = install;
        this.version = version == null ? "" : version;
        this.edition = edition == null ? "" : edition;
    }

    boolean configured() {
        boolean secureUrl = base.startsWith("https://") || base.startsWith("http://127.0.0.1") || base.startsWith("http://localhost");   // plain http only for a test server on the same machine
        return secureUrl && !kid.isEmpty() && key != null && key.length >= 16 && install != null && install.length() >= 16;
    }

    /** Only the app's own endpoints, only GET/POST, nothing odd in the path. */
    static boolean allowed(String method, String path) {
        if (!"GET".equals(method) && !"POST".equals(method)) return false;
        if (path == null || path.length() > 300 || !path.startsWith("/api/c/")) return false;
        for (int i = 0; i < path.length(); i++) {
            char c = path.charAt(i);
            if (c <= 32 || c >= 127 || c == '\\' || c == '#') return false;
        }
        return !path.contains("..") && !path.contains("//");
    }

    // ------------------------------------------------------------------ one request

    Res call(String method, String path, byte[] body) {
        if (!configured() || !allowed(method, path)) return new Res(0, null);
        Res r = once(method, path, body);
        // a phone with a wrong clock gets a plain 404: learn the real time from the answer and try once more
        if (r.status == 404 && Math.abs(skewMs) > 60_000) r = once(method, path, body);
        // a flaky connection: one more try for reads (a new nonce each time)
        if (r.status == -1 && "GET".equals(method)) r = once(method, path, body);
        return r;
    }

    private Res once(String method, String path, byte[] body) {
        HttpURLConnection c = null;
        try {
            byte[] raw = body == null ? new byte[0] : body;
            String t = String.valueOf((System.currentTimeMillis() + phoneClockErrorMs + skewMs) / 1000L);
            byte[] nb = new byte[9];
            rnd.nextBytes(nb);
            String n = b64u(nb);
            String msg = method + "\n" + path + "\n" + t + "\n" + n + "\n" + install + "\n" + hex(sha256(raw));
            byte[] sig = hmac(key, msg.getBytes(StandardCharsets.UTF_8));

            c = (HttpURLConnection) new URL(base + path).openConnection();
            c.setInstanceFollowRedirects(false);
            c.setUseCaches(false);
            c.setConnectTimeout(8000);
            c.setReadTimeout(20000);
            c.setRequestMethod(method);
            c.setRequestProperty("X-K", kid);
            c.setRequestProperty("X-I", install);
            c.setRequestProperty("X-T", t);
            c.setRequestProperty("X-N", n);
            c.setRequestProperty("X-S", b64u(sig));
            if (!version.isEmpty()) c.setRequestProperty("X-V", version);
            if (!edition.isEmpty()) c.setRequestProperty("X-D", edition);
            c.setRequestProperty("Accept", "*/*");
            c.setRequestProperty("Cache-Control", "no-store");
            if ("POST".equals(method)) {
                c.setDoOutput(true);
                c.setRequestProperty("Content-Type", "application/json");
                c.setFixedLengthStreamingMode(raw.length);
                c.getOutputStream().write(raw);
            }
            int status = c.getResponseCode();
            learnClock(c.getHeaderField("Date"));
            InputStream in = status >= 400 ? c.getErrorStream() : c.getInputStream();
            byte[] data = in == null ? new byte[0] : readAll(in);
            if ("1".equals(c.getHeaderField("X-E"))) {
                try {
                    return new Res(status, open(t, n, sig, data));
                } catch (Exception e) {
                    return new Res(-2, null);                // tampered, truncated or answered for someone else
                }
            }
            return new Res(status, null);                   // unencrypted answers (the plain 404 …) carry nothing we trust
        } catch (Exception e) {
            return new Res(-1, null);
        } finally {
            if (c != null) c.disconnect();
        }
    }

    private byte[] open(String t, String n, byte[] aad, byte[] blob) throws Exception {
        if (blob.length < 12 + 16) throw new IllegalArgumentException("short");
        byte[] raw = hmac(key, ("enc|" + t + "|" + n + "|" + install).getBytes(StandardCharsets.UTF_8));
        Cipher ci = Cipher.getInstance("AES/GCM/NoPadding");
        ci.init(Cipher.DECRYPT_MODE, new SecretKeySpec(raw, "AES"), new GCMParameterSpec(128, blob, 0, 12));
        ci.updateAAD(aad);
        return ci.doFinal(blob, 12, blob.length - 12);
    }

    private void learnClock(String date) {
        if (date == null) return;
        try {
            SimpleDateFormat f = new SimpleDateFormat("EEE, dd MMM yyyy HH:mm:ss zzz", Locale.US);
            f.setTimeZone(TimeZone.getTimeZone("GMT"));
            Date d = f.parse(date);
            if (d != null) skewMs = d.getTime() - (System.currentTimeMillis() + phoneClockErrorMs);
        } catch (Exception ignored) { }
    }

    // ------------------------------------------------------------------ images

    /** A decrypted picture ("mime\n" + bytes on the wire). Returns null when it is not there / not an image. */
    static final class Img {
        final String mime;
        final byte[] bytes;
        Img(String mime, byte[] bytes) { this.mime = mime; this.bytes = bytes; }
    }

    Img image(String id) {
        if (id == null || !id.matches("[A-Za-z0-9_-]{4,40}")) return null;
        Res r = call("GET", "/api/c/img?id=" + id, null);
        if (r.status != 200 || r.body.length < 8) return null;
        int nl = -1;
        for (int i = 0; i < Math.min(r.body.length, 40); i++) if (r.body[i] == '\n') { nl = i; break; }
        if (nl < 5) return null;
        String mime = new String(r.body, 0, nl, StandardCharsets.US_ASCII);
        if (!(mime.equals("image/png") || mime.equals("image/jpeg") || mime.equals("image/webp") || mime.equals("image/gif"))) return null;
        byte[] out = new byte[r.body.length - nl - 1];
        System.arraycopy(r.body, nl + 1, out, 0, out.length);
        return new Img(mime, out);
    }

    // ------------------------------------------------------------------ small helpers

    static byte[] readAll(InputStream in) throws Exception {
        try {
            ByteArrayOutputStream bo = new ByteArrayOutputStream();
            byte[] buf = new byte[16384];
            int n;
            while ((n = in.read(buf)) > 0) {
                bo.write(buf, 0, n);
                if (bo.size() > MAX_BODY) throw new IllegalStateException("too big");
            }
            return bo.toByteArray();
        } finally {
            in.close();
        }
    }

    static byte[] hmac(byte[] key, byte[] data) throws Exception {
        Mac m = Mac.getInstance("HmacSHA256");
        m.init(new SecretKeySpec(key, "HmacSHA256"));
        return m.doFinal(data);
    }

    static byte[] sha256(byte[] data) throws Exception {
        return MessageDigest.getInstance("SHA-256").digest(data);
    }

    static String hex(byte[] b) {
        StringBuilder s = new StringBuilder(b.length * 2);
        for (byte x : b) { s.append(Character.forDigit((x >> 4) & 15, 16)).append(Character.forDigit(x & 15, 16)); }
        return s.toString();
    }

    private static final char[] B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_".toCharArray();

    /** base64url without padding (java.util.Base64 needs API 26, we have it, but this keeps the class free of any platform detail) */
    static String b64u(byte[] d) {
        StringBuilder s = new StringBuilder((d.length * 4 + 2) / 3);
        for (int i = 0; i < d.length; i += 3) {
            int b0 = d[i] & 255, b1 = i + 1 < d.length ? d[i + 1] & 255 : 0, b2 = i + 2 < d.length ? d[i + 2] & 255 : 0;
            s.append(B64[b0 >> 2]).append(B64[((b0 & 3) << 4) | (b1 >> 4)]);
            if (i + 1 < d.length) s.append(B64[((b1 & 15) << 2) | (b2 >> 6)]);
            if (i + 2 < d.length) s.append(B64[b2 & 63]);
        }
        return s.toString();
    }

    static byte[] unb64u(String str) {
        int[] rev = new int[128];
        java.util.Arrays.fill(rev, -1);
        for (int i = 0; i < B64.length; i++) rev[B64[i]] = i;
        String s = str.replace('+', '-').replace('/', '_').replace("=", "");
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        int acc = 0, bits = 0;
        for (int i = 0; i < s.length(); i++) {
            char ch = s.charAt(i);
            int v = ch < 128 ? rev[ch] : -1;
            if (v < 0) throw new IllegalArgumentException("bad base64");
            acc = (acc << 6) | v;
            bits += 6;
            if (bits >= 8) { bits -= 8; o.write((acc >> bits) & 255); }
        }
        return o.toByteArray();
    }

    /** A fresh install id: 16 random bytes → 22 url-safe characters (the server accepts 16–32). */
    static String newInstallId() {
        byte[] b = new byte[16];
        new SecureRandom().nextBytes(b);
        return b64u(b);
    }
}
