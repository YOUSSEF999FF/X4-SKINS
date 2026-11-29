package com.ahmx.x4skins;

/**
 * Where the site lives and the key that opens it. The GitHub workflow REPLACES this file at build time with the real values
 * (repository secrets X4_SITE_URL and X4_APP_KEY, see gen_site_config.py), so none of it is ever stored in the repository.
 * The key is kept masked (XOR with a random pad) so it does not show up in a plain "strings" dump of the APK.
 * Left as it is here, the SITE page simply says it is not connected.
 */
final class SiteConfig {
    static final String URL = "";                 // e.g. https://x4site.your-name.workers.dev
    static final String KID = "k1";               // which key of the site this app uses (the site can revoke a key id)
    private static final String PAD = "";         // random pad (base64url)
    private static final String MASKED = "";      // key XOR pad (base64url)

    private SiteConfig() { }

    static byte[] key() {
        if (PAD.isEmpty() || MASKED.isEmpty()) return null;
        try {
            byte[] p = SiteApi.unb64u(PAD), m = SiteApi.unb64u(MASKED);
            if (p.length != m.length) return null;
            byte[] k = new byte[m.length];
            for (int i = 0; i < k.length; i++) k[i] = (byte) (m[i] ^ p[i]);
            return k;
        } catch (Exception e) {
            return null;
        }
    }
}
