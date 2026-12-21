#!/usr/bin/env python3
"""Build the Bahasa Malaysia (BM) copies of the main Paiz(TM) Corp pages.

    python3 tools/build-ms.py           # rebuild every ms/ page
    python3 tools/build-ms.py --check   # only report English text with no BM yet

The English page is the source. This script copies it to /paizcorp/ms/...,
swaps every visible string for its BM version from i18n/ms/<page>.json,
points links at the BM pages that exist (other pages get hreflang="en"),
sets <html lang="ms">, and adds the EN | BM switch and hreflang links to
BOTH pages. Running it twice gives the same result.

When you change text on an English page: run --check, add the new strings to
that page's JSON ("text" for page text, "js" for strings inside the page's
own <script>, "keep" for text that stays the same in BM, "html" for an exact
HTML snippet whose BM depends on context), then run the build
and commit the English page, the JSON and the ms/ page together.
See docs/MAINTENANCE.md > Bahasa Malaysia pages.
"""
import json
import os
import re
import sys
from urllib.parse import urljoin

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://faizzzlol.github.io'

# page id -> (English file, URL path). The BM copy lives at /paizcorp/ms/<same path>.
PAGES = {
    'hub':              ('index.html',                  '/paizcorp/'),
    'paizconstruction': ('paizconstruction/index.html', '/paizcorp/paizconstruction/'),
    'paizindustries':   ('paizindustries/index.html',   '/paizcorp/paizindustries/'),
    'paizproductions':  ('paizproductions/index.html',  '/paizcorp/paizproductions/'),
    'tlrailways':       ('tlrailways/index.html',       '/paizcorp/tlrailways/'),
}

# Where the EN | BM switch goes on each page: (marker in the English HTML, 'before' | 'after').
SWITCH_AT = {
    'hub':              ('<a href="/paizcorp/pAIz" class="nav-pill">', 'before'),
    'paizconstruction': ('<div class="nav-right">', 'after'),
    'paizindustries':   ('<div class="nav-right">', 'after'),
    'paizproductions':  ('</nav>\n\n<!-- HERO -->', 'before'),
    'tlrailways':       ('    </nav>\n  </div>\n</header>', 'after-nav'),
}

# Other LoL sites that already have a BM copy (English URL -> BM URL).
OTHER_BM = {
    'https://thelegendoflegiona.github.io/': 'https://thelegendoflegiona.github.io/ms/',
    'https://thelegendoflegiona.github.io/explore/': 'https://thelegendoflegiona.github.io/ms/explore/',
    'https://thelegendoflegiona.github.io/visit/': 'https://thelegendoflegiona.github.io/ms/visit/',
    'https://thelegendoflegiona.github.io/about/': 'https://thelegendoflegiona.github.io/ms/about/',
    'https://thelegendoflegiona.github.io/pack/': 'https://thelegendoflegiona.github.io/ms/pack/',
    'https://thelegendoflegiona.github.io/gallery/': 'https://thelegendoflegiona.github.io/ms/gallery/',
    'https://thelegendoflegiona.github.io/gov/': 'https://thelegendoflegiona.github.io/gov/ms/',
    'https://thelegendoflegiona.github.io/gov/about/': 'https://thelegendoflegiona.github.io/gov/ms/about/',
    'https://thelegendoflegiona.github.io/gov/systems/citizenship/': 'https://thelegendoflegiona.github.io/gov/ms/systems/citizenship/',
    'https://thelegendoflegiona.github.io/isc/': 'https://thelegendoflegiona.github.io/isc/ms/',
    'https://thelegendoflegiona.github.io/isc/national/': 'https://thelegendoflegiona.github.io/isc/ms/national/',
}

TOKEN = re.compile(r'(<!--.*?-->|<script\b.*?</script>|<style\b.*?</style>|<[^>]+>)', re.S | re.I)
ATTR = re.compile(r'\b(alt|title|aria-label|placeholder|content)="([^"]*)"')
HREF = re.compile(r'<a\b[^>]*>')
LETTERS = re.compile(r'[A-Za-z]{2,}')
# Text every page has that never needs a BM entry (the language switch, viewport tag).
GLOBAL_KEEP = {'EN', 'BM', 'Bahasa', 'Language', '— Read in English', '— Baca dalam Bahasa Malaysia',
               'width=device-width, initial-scale=1.0', 'width=device-width, initial-scale=1',
               'summary_large_image', 'website'}


def norm(s):
    return ' '.join(s.split())


def bm_path(path):
    return '/paizcorp/ms/' + path[len('/paizcorp/'):]


def switch_html(page_id, lang):
    en = PAGES[page_id][1]
    ms = bm_path(en)
    if lang == 'en':
        inner = ('<span class="pl-current" aria-current="true">EN</span>'
                 f'<a href="{ms}" hreflang="ms" lang="ms">BM<span class="pl-sr"> — Baca dalam Bahasa Malaysia</span></a>')
        label = 'Language'
    else:
        inner = ('<span class="pl-current" aria-current="true">BM</span>'
                 f'<a href="{en}" hreflang="en" lang="en">EN<span class="pl-sr"> — Read in English</span></a>')
        label = 'Bahasa'
    return f'<span class="paiz-lang" role="group" aria-label="{label}">{inner}</span>'


def add_switch(src, page_id, lang):
    if 'class="paiz-lang"' in src:
        return src
    marker, where = SWITCH_AT[page_id]
    if src.count(marker) != 1:
        sys.exit(f'{page_id}: switch marker not found exactly once: {marker!r}')
    sw = switch_html(page_id, lang)
    if where == 'before':
        return src.replace(marker, ('  ' + sw + '\n' if marker.startswith('</nav>') else sw) + marker)
    if where == 'after':
        return src.replace(marker, marker + sw)
    # after-nav: put it after the site nav, inside the header row
    return src.replace(marker, '    </nav>\n    ' + sw + marker[len('    </nav>'):])


def add_hreflang(src, page_id):
    if 'hreflang="ms"' in src.split('</head>')[0]:
        return src
    en = SITE + PAGES[page_id][1]
    ms = SITE + bm_path(PAGES[page_id][1])
    tags = (f'<link rel="alternate" hreflang="en" href="{en}">\n'
            f'<link rel="alternate" hreflang="ms" href="{ms}">\n'
            f'<link rel="alternate" hreflang="x-default" href="{en}">\n')
    m = re.search(r'<link rel="canonical"[^>]*>\n', src)
    if m:
        return src[:m.end()] + tags + src[m.end():]
    m = re.search(r'<meta name="viewport"[^>]*>\n', src)
    return src[:m.end()] + tags + src[m.end():]


def bm_links(src, en_path):
    ms_paths = {p for _, p in PAGES.values()}

    def fix(tag_match):
        tag = tag_match.group(0)
        m = re.search(r'href="([^"]*)"', tag)
        if not m or 'class="pl-' in tag or 'hreflang=' in tag:
            return tag
        href = m.group(1)
        if not re.match(r'^(/|#|[a-z]+:|$)', href):
            # relative link: make it absolute, since the BM page sits one folder deeper
            new = urljoin(en_path, href)
            tag = tag.replace(f'href="{href}"', f'href="{new}"', 1)
            href = new
        path = href[len(SITE):] if href.startswith(SITE + '/paizcorp/') else href
        if path in ms_paths:
            return tag.replace(f'href="{href}"', f'href="{bm_path(path)}"', 1)
        if href in OTHER_BM:
            return tag.replace(f'href="{href}"', f'href="{OTHER_BM[href]}"', 1)
        if href.startswith('#') or href.startswith('mailto:') or href == '':
            return tag
        if href.startswith('/paizcorp/') or 'thelegendoflegiona.github.io' in href or 'faizzzlol.github.io' in href:
            return tag[:-1] + ' hreflang="en">'
        return tag
    return HREF.sub(fix, src)


def translate(src, d, page_id, missing):
    text, keep, js = d.get('text', {}), set(d.get('keep', [])) | GLOBAL_KEEP, d.get('js', {})
    # "html": exact snippets swapped first, for text whose BM depends on context
    # (e.g. a heading split across tags, or a word used twice with two meanings).
    # They are parked behind placeholders so the word-by-word pass below leaves them alone.
    held = []
    for en, ms in d.get('html', {}).items():
        if en not in src:
            missing.append('[html] ' + en)
        src = src.replace(en, f'<!--BM-HTML-{len(held)}-->')
        held.append(ms)
    parts = TOKEN.split(src)
    for i, t in enumerate(parts):
        if i % 2 == 0:
            k = norm(t)
            if not k or not LETTERS.search(k):
                continue
            if k in text:
                lead = t[:len(t) - len(t.lstrip())]
                trail = t[len(t.rstrip()):]
                parts[i] = lead + text[k] + trail
            elif k not in keep:
                missing.append(k)
        elif t.startswith('<script') and 'src=' not in t.split('>')[0]:
            for en, ms in js.items():
                if en not in t:
                    missing.append('[js] ' + en)
                t = t.replace(en, ms)
            parts[i] = t
        elif not t.startswith(('<style', '<!--', '<script')):
            def attr(m):
                name, val = m.group(1), m.group(2)
                if val in text:
                    return f'{name}="{text[val]}"'
                if LETTERS.search(val) and val not in keep and not val.startswith(('http', '/', '#')) \
                        and (name != 'content' or ' ' in val):
                    missing.append(f'[{name}] ' + val)
                return m.group(0)
            parts[i] = ATTR.sub(attr, t)
    out = ''.join(parts)
    for n, ms in enumerate(held):
        out = out.replace(f'<!--BM-HTML-{n}-->', ms)
    return out


def build(page_id, check_only):
    en_file, en_path = PAGES[page_id]
    en_abs = os.path.join(ROOT, en_file)
    src = open(en_abs, encoding='utf-8').read()

    # 1. English page: hreflang links + EN | BM switch (only added once).
    new_en = add_switch(add_hreflang(src, page_id), page_id, 'en')
    if not check_only and new_en != src:
        open(en_abs, 'w', encoding='utf-8').write(new_en)

    # 2. BM copy.
    d = json.load(open(os.path.join(ROOT, 'i18n', 'ms', page_id + '.json'), encoding='utf-8'))
    missing = []
    out = add_hreflang(src, page_id)
    out = out.replace(switch_html(page_id, 'en'), switch_html(page_id, 'ms'))  # English page already has one
    out = add_switch(out, page_id, 'ms')
    out = translate(out, d, page_id, missing)
    out = bm_links(out, en_path)
    ms_url = SITE + bm_path(en_path)
    out = out.replace('<html lang="en">', '<html lang="ms">', 1)
    out = re.sub(r'(<link rel="canonical" href=")[^"]*(")', r'\g<1>' + ms_url + r'\2', out, count=1)
    out = re.sub(r'(<meta property="og:url" content=")[^"]*(")', r'\g<1>' + ms_url + r'\2', out, count=1)
    if 'og:locale' not in out:
        out = out.replace('<meta property="og:url"', '<meta property="og:locale" content="ms_MY">\n'
                          '<meta property="og:locale:alternate" content="en_GB">\n<meta property="og:url"', 1)
    banner = (f'<!-- Bahasa Malaysia copy of {en_path} — GENERATED by tools/build-ms.py from {en_file}\n'
              f'     and i18n/ms/{page_id}.json. Do not edit by hand: change those and rebuild. -->\n')
    out = out.replace('<!DOCTYPE html>\n', '<!DOCTYPE html>\n' + banner, 1)

    seen = []
    for m in missing:
        if m not in seen:
            seen.append(m)
    for m in seen:
        print(f'  {page_id}: no BM for: {m}')
    if not check_only:
        dest = os.path.join(ROOT, bm_path(en_path)[len('/paizcorp/'):], 'index.html')
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        open(dest, 'w', encoding='utf-8').write(out)
    return len(seen)


if __name__ == '__main__':
    check = '--check' in sys.argv
    total = sum(build(p, check) for p in PAGES)
    print(f'{"Checked" if check else "Built"} {len(PAGES)} pages, {total} string(s) still need BM.')
    sys.exit(1 if (check and total) else 0)
