#!/usr/bin/env python3
"""Writes app/src/main/java/com/ahmx/x4skins/SiteConfig.java from environment variables:
   X4_SITE_URL  https://x4site.<you>.workers.dev   (the Worker address printed by the site workflow)
   X4_APP_KEY   the key printed as APP_KEY_K1 by the site workflow ("keys" task)
   X4_APP_KID   optional, default k1
Missing values -> the app builds fine, the SITE page says "not connected"."""
import base64, os, re, secrets, sys

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'app/src/main/java/com/ahmx/x4skins/SiteConfig.java')
url = (os.environ.get('X4_SITE_URL') or '').strip().rstrip('/')
key = (os.environ.get('X4_APP_KEY') or '').strip()
kid = (os.environ.get('X4_APP_KID') or 'k1').strip()

def b64u(b): return base64.urlsafe_b64encode(b).decode().rstrip('=')
def unb64u(s): return base64.urlsafe_b64decode(s + '=' * (-len(s) % 4))

pad = masked = ''
if url and not re.fullmatch(r'https://[A-Za-z0-9.-]+(:\d+)?', url):
    print('::warning::X4_SITE_URL must look like https://x4site.name.workers.dev (no path). The site is left disconnected.'); url = ''
if not re.fullmatch(r'[A-Za-z0-9_-]{1,12}', kid): kid = 'k1'
if key:
    try:
        kb = unb64u(key)
        if len(kb) < 16: raise ValueError('short')
        p = secrets.token_bytes(len(kb))
        pad, masked = b64u(p), b64u(bytes(a ^ b for a, b in zip(kb, p)))
    except Exception:
        print('::warning::X4_APP_KEY is not a valid key (copy APP_KEY_K1 exactly). The site is left disconnected.'); key = ''
if not (url and key):
    url, pad, masked = '', '', ''
    print('Site connection: NOT configured (add X4_SITE_URL and X4_APP_KEY repository secrets to turn the SITE page on).')
else:
    print('Site connection: configured for', url, '(key id %s)' % kid)

src = open(OUT, encoding='utf-8').read()
def put(name, val, src):
    return re.sub(r'(%s = ")[^"]*(";)' % re.escape(name), lambda m: m.group(1) + val + m.group(2), src, count=1)
src = put('static final String URL', url, src)
src = put('static final String KID', kid, src)
src = put('private static final String PAD', pad, src)
src = put('private static final String MASKED', masked, src)
open(OUT, 'w', encoding='utf-8').write(src)
