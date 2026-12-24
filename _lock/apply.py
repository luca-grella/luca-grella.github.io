"""Gives the password pages of the site the look of the home. Only the plain part of the page changes: the encrypted
content is not touched, so no password is needed. Running it again replaces the old look.

  python3 _lock/apply.py apps/index.html games/index.html ...

Every app's publishing workflow runs it on its own page, so a change to _lock/head.html reaches an app at its next
publish; to see it everywhere at once, run it here on all the pages and push. (Folder with an underscore: Jekyll does
not publish it.) The icon is the page's own apple-touch-icon, or the site's.
"""
import pathlib
import re
import sys

LOOK = pathlib.Path(__file__).with_name("head.html").read_text().strip()
ANCHOR = '<meta charset="utf-8" />'

for name in sys.argv[1:]:
    page = pathlib.Path(name)
    old = page.read_text()
    assert '<html class="staticrypt-html">' in old and old.count(ANCHOR) == 1, f"{name}: not a StatiCrypt page"
    head, rest = old.split("</head>", 1)
    head = re.sub(r"\n? *<!-- lock look -->.*?<!-- /lock look -->", "", head, flags=re.S)
    head = re.sub(r"\n? *<style>\.staticrypt-content \.staticrypt-page\{padding-top.*?</style>", "", head, flags=re.S)
    own = re.search(r'<link rel="apple-touch-icon"[^>]*href="([^"]+)"', head)
    icon = own.group(1) if own else "/icons/icon-180.png"
    look = f'<!-- lock look -->\n    <style>:root{{--lock-icon:url("{icon}")}}</style>\n    {LOOK}\n    <!-- /lock look -->'
    page.write_text(head.replace(ANCHOR, f"{ANCHOR}\n    {look}", 1) + "</head>" + rest)
    print(f"{name}: look applied")
