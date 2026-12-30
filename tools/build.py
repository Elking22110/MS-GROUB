"""Builds the static pages of msgroupplast.com from tools/content.py.

Run from the project root:  python tools/build.py
The look lives in style_ultra.css, style_logo_anim.css and style_lang.css (original design)
plus style_add.css (improvements). They are joined into assets/site.css here.
Output: assets/site.css, index.html, en/, products/, 404.html, sitemap.xml
"""
import hashlib, json, os, re, sys
from html import escape as esc
from urllib.parse import quote

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.join(ROOT, "tools"))
from content import AR, EN, SLUGS  # noqa: E402

SITE = "https://msgroupplast.com"
UPDATED = "2026-12-30"
WA = "201029022006"
SALES = [("01029022006", "0102 902 2006"), ("01102364000", "0110 236 4000"), ("01031770517", "0103 177 0517")]
SUPPORT = ("01006707808", "0100 670 7808")
MAP = "https://www.google.com/maps/place/ms+group+plastic+factory/@30.1417007,31.2169991,17z/data=!4m6!3m5!1s0x145815ec4d56f3ef:0x8082d08604b10f64!8m2!3d30.141416!4d31.2166052!16s%2Fg%2F11kjqlmj8m"
SOCIAL = [("whatsapp", "fa-whatsapp", "WhatsApp", f"https://wa.me/{WA}"),
          ("tiktok", "fa-tiktok", "TikTok", "https://www.tiktok.com/@ms.groub"),
          ("instagram", "fa-instagram", "Instagram", "https://www.instagram.com/ms.group.plasticfactory"),
          ("facebook", "fa-facebook-f", "Facebook", "https://www.facebook.com/share/16iNU7R1Co/")]
VIDEO = "https://res.cloudinary.com/dfxh95yzm/video/upload/q_auto:low,w_480,fps_24/v1769972940/freecompress-about_factory_qsp2gh.mp4"
CLIENTS = [("pizzabob", "Pizza Bob", "brand-pizzapop"), ("btech", "B.TECH", "brand-btech"), (None, "Tempo", "brand-tembo"),
           ("egyptfoods", "Egypt Foods", "brand-egyptfood"), (None, "Coca-Cola", ""), (None, "Nestle", ""), (None, "Indomie", ""),
           (None, "Galaxy", ""), (None, "Pepsico", ""), (None, "Danone", "")]
POINT_ICONS = ["fa-check-circle", "fa-microchip", "fa-truck-fast", "fa-leaf", "fa-droplet", "fa-snowflake", "fa-utensils"]
FEATURE_ICONS = ["fa-truck-fast", "fa-pencil-ruler", "fa-clock", "fa-medal"]
PHOTOS = json.load(open(os.path.join(ROOT, "tools", "photos.json"), encoding="utf8"))
IMG = "/assets/img/products/"
NEW_TAB = 'target="_blank" rel="noopener noreferrer"'


def read(path):
    with open(os.path.join(ROOT, path), encoding="utf8", newline="") as f:
        return f.read().replace("\r\n", "\n")


def write(path, text):
    full = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w", encoding="utf8", newline="\n") as f:
        f.write(text)


def asset(path):
    """Adds a content hash so browsers can cache the file for long and still get updates."""
    return f"/{path}?v={hashlib.md5(read(path).encode()).hexdigest()[:8]}"


def fa(name, brand=False, extra=""):
    return f'<i class="fa-{"brands" if brand else "solid"} {name}{extra}" aria-hidden="true"></i>'


def wa(text):
    return f"https://wa.me/{WA}?text={quote(text)}"


def base(lang):
    return "/" if lang == "ar" else "/en/"


def url(lang, slug=None):
    return base(lang) + (f"products/{slug}/" if slug else "")


def cover(slug, alt, sizes, cls="card-image", extra='loading="lazy"'):
    w, h = (676, 845) if slug == "bag-design" else (800, 1000)
    return (f'<img src="{IMG}{slug}-400.webp" srcset="{IMG}{slug}-400.webp 400w, {IMG}{slug}-800.webp {w}w" '
            f'sizes="{sizes}" width="{w}" height="{h}" alt="{esc(alt)}" class="{cls}" {extra} decoding="async">')


def business(L):
    return {
        "@type": ["LocalBusiness", "Organization"], "@id": SITE + "/#business", "name": "MS GROUP",
        "alternateName": ["MS GROUB", "إم إس جروب"], "url": SITE + "/", "logo": SITE + "/assets/img/logo-512.png",
        "image": SITE + "/assets/img/share.jpg", "description": L["home_desc"], "telephone": "+20" + SALES[0][0][1:],
        "address": {"@type": "PostalAddress", "streetAddress": "عزبة رستم، شارع عرفة الدسوقي، باسوس" if L is AR else "Ezbet Rostom, Arafa El Desouky St., Basous",
                    "addressLocality": "القناطر الخيرية" if L is AR else "El Qanater El Khayreya",
                    "addressRegion": "القليوبية" if L is AR else "Qalyubia", "postalCode": "13751", "addressCountry": "EG"},
        "geo": {"@type": "GeoCoordinates", "latitude": 30.141416, "longitude": 31.2166052}, "hasMap": MAP,
        "areaServed": {"@type": "Country", "name": "Egypt"},
        "contactPoint": [
            {"@type": "ContactPoint", "contactType": "sales", "telephone": "+20" + SALES[0][0][1:], "availableLanguage": ["ar", "en"]},
            {"@type": "ContactPoint", "contactType": "customer support", "telephone": "+20" + SUPPORT[0][1:]}],
        "sameAs": [u for k, _, _, u in SOCIAL if k != "whatsapp"],
    }


def social():
    return "".join(f'<a href="{u}" {NEW_TAB} class="social-circle {k}" aria-label="{n}">{fa(i, True)}</a>' for k, i, n, u in SOCIAL)


def logo_effect(id_):
    parts = "".join(f'<div class="particle p-{i} bg-{"primary" if i % 2 else "secondary"}"></div>' for i in range(1, 7))
    return f"""<div class="logo-effect-wrapper" id="{id_}">
<div class="ring ring-1"></div><div class="ring ring-2"></div><div class="ring ring-3"></div>
<div class="logo-center"><img src="/assets/img/logo.webp" width="420" height="420" alt="MS GROUP"></div>
{parts}
</div>"""


def loader():
    return f"""<div class="loader-overlay" id="loader-overlay">
<div class="loader-bg"></div>
{logo_effect("intro-logo")}
<div class="loader-bar-container"><div class="loader-bar"></div></div>
</div>"""


def layout(L, lang, slug, title, desc, body, graph, image=None, kind="product"):
    is_home, found = kind == "home", kind != "404"
    path, other, home = url(lang, slug), ("en" if lang == "ar" else "ar"), base(lang)
    if found:
        meta = (f'<link rel="canonical" href="{SITE}{path}">\n'
                f'<link rel="alternate" hreflang="ar" href="{SITE}{url("ar", slug)}">\n'
                f'<link rel="alternate" hreflang="en" href="{SITE}{url("en", slug)}">\n'
                f'<link rel="alternate" hreflang="x-default" href="{SITE}{url("ar", slug)}">')
    else:
        meta = '<meta name="robots" content="noindex">'
    img = SITE + (image or "/assets/img/share.jpg")
    font = "https://fonts.googleapis.com/css2?family=Changa:wght@200..800&display=swap"
    ld = json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False).replace("</", "<\\/")
    here = "" if is_home else home
    nav = "".join(f'<li><a href="{here}#{i}" class="nav-link{" active" if is_home and i == "hero" else ""}">{t}</a></li>' for i, t in L["nav"])
    sales = "".join(f'<a href="tel:{n}" class="contact-pill" dir="ltr">{fa("fa-phone", extra=" fill-icon")} {t}</a>' for n, t in SALES)
    general = wa(f'{L["wa_hello"]}: {L["products"][slug]["name"]}') if slug else wa(L["wa_general"])
    # Coming from the language button skips the intro once
    skip = "<script>try{if(sessionStorage.msSkipIntro){document.documentElement.classList.add('no-intro');sessionStorage.removeItem('msSkipIntro')}}catch(e){}</script>\n" if is_home else ""
    return f"""<!DOCTYPE html>
<html lang="{lang}" dir="{'rtl' if lang == 'ar' else 'ltr'}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
{meta}
<meta property="og:type" content="website">
<meta property="og:site_name" content="MS GROUP">
<meta property="og:locale" content="{'ar_EG' if lang == 'ar' else 'en_US'}">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{SITE}{path}">
<meta property="og:image" content="{img}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#020617">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/assets/img/favicon-96.png" type="image/png" sizes="96x96">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
{skip}<link rel="stylesheet" href="{asset('assets/site.css')}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="{font}" media="print" onload="this.media='all'">
<noscript><link rel="stylesheet" href="{font}"><style>.loader-overlay{{display:none}}#final-hero-logo,.reveal,[data-aos]{{opacity:1!important;transform:none!important}}</style></noscript>
<script type="application/ld+json">{ld}</script>
<script src="{asset('assets/vendor/aos/aos.js')}" defer></script>
<script src="{asset('script.js')}" defer></script>
</head>
<body class="{kind}-page">
<a class="skip-link" href="#main">{L['skip']}</a>
{loader() if is_home else ''}
<img src="/assets/eagle.png" alt="" id="flying-eagle" class="flying-eagle" width="192" height="135">
<div class="fixed-bg" id="dynamic-bg"></div>

<nav class="navbar">
<div class="nav-brand-group">
<a href="{home}" class="logo-container font-bold text-xl" aria-label="MS GROUP"><span id="logo-letter-m">M</span>S GROUP</a>
<a class="lang-btn" id="lang-toggle" href="{url(other, slug)}" lang="{other}" hreflang="{other}">{fa('fa-globe')} <span>{L['other_lang']}</span></a>
</div>
<button class="menu-toggle" id="mobile-menu" type="button" aria-label="{L['menu']}" aria-expanded="false">{fa('fa-bars', extra=' menu-icon')}</button>
<ul class="nav-menu">{nav}<li><button class="btn-contact" type="button" onclick="openContactModal()">{L['nav_contact']}</button></li></ul>
</nav>

<main id="main">
{body}
</main>

<a href="{general}" class="whatsapp-float" {NEW_TAB} aria-label="WhatsApp">{fa('fa-whatsapp', True)}</a>
<button id="back-to-top" class="back-to-top" type="button" aria-label="{L['top']}">{fa('fa-chevron-up')}</button>
<div class="order-bar">
<a class="order-bar-wa" href="{general}" {NEW_TAB}>{fa('fa-whatsapp', True)} {L['bar_wa']}</a>
<a class="order-bar-call" href="tel:{SALES[0][0]}">{fa('fa-phone')} {L['bar_call']}</a>
</div>

<footer class="site-footer">
<div class="site-footer-grid">
<div class="site-footer-col"><div class="contact-brand">MS GROUP</div><p class="site-footer-slogan">{L['hero_slogan']}</p><div class="contact-socials">{social()}</div></div>
<nav class="site-footer-col" aria-label="{L['foot_products']}"><h3>{L['foot_products']}</h3>{"".join(f'<a href="{url(lang, s)}">{L["products"][s]["name"]}</a>' for s in SLUGS)}</nav>
<div class="site-footer-col"><h3>{L['foot_sales']}</h3>{"".join(f'<a href="tel:{n}"><bdi dir="ltr">{t}</bdi></a>' for n, t in SALES)}</div>
<div class="site-footer-col"><h3>{L['foot_support']}</h3><a href="tel:{SUPPORT[0]}"><bdi dir="ltr">{SUPPORT[1]}</bdi></a>
<h3 class="site-footer-address">{L['foot_address']}</h3><a href="{MAP}" {NEW_TAB}>{L['address']}</a></div>
</div>
<p class="site-footer-copy" dir="ltr">&copy; 2026 MS GROUP. All Rights Reserved.</p>
</footer>

<div id="product-modal" class="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="modal-title" aria-hidden="true">
<div class="modal-content">
<button class="modal-close" type="button" aria-label="{L['close']}">&times;</button>
<div class="modal-body">
<div class="modal-gallery-container">
<button class="modal-nav prev" type="button" aria-label="{L['prev']}">{fa('fa-chevron-left')}</button>
<div class="modal-image-wrapper"><img id="modal-img" alt=""></div>
<button class="modal-nav next" type="button" aria-label="{L['next']}">{fa('fa-chevron-right')}</button>
</div>
<div id="modal-counter" class="modal-counter" dir="ltr"></div>
<div class="modal-dots" id="modal-dots" dir="ltr"></div>
<div class="modal-text"><h3 id="modal-title"></h3><p id="modal-desc"></p>
<a id="modal-quote" href="{general}" data-hello="{L['wa_hello']}" class="btn-glow modal-btn" {NEW_TAB}>{fa('fa-whatsapp', True)} <span>{L['modal_ask']}</span></a>
<a id="modal-more" class="more-link" href="{home}">{L['details']}</a></div>
</div>
</div>
</div>

<div id="contact-modal" class="modal-overlay" role="dialog" aria-modal="true" aria-label="{L['nav_contact']}" aria-hidden="true">
<div class="contact-modal-content">
<button class="modal-close" type="button" aria-label="{L['close']}" onclick="closeContactModal()">&times;</button>
<div class="contact-modal-body">
<div class="contact-brand">MS GROUP</div>
<div class="contact-section-group"><div class="contact-category"><span class="category-title">{L['foot_sales']}</span>{fa('fa-phone', extra=' contact-icon text-accent')}</div>{sales}</div>
<div class="contact-section-group"><div class="contact-category"><span class="category-title">{L['foot_support']}</span>{fa('fa-headset', extra=' contact-icon text-accent')}</div>
<a href="tel:{SUPPORT[0]}" class="contact-pill complaints-pill" dir="ltr">{fa('fa-headset', extra=' fill-icon')} {SUPPORT[1]}</a></div>
<div class="contact-section-group location-group"><a href="{MAP}" {NEW_TAB} class="contact-pill map-pill"><span>{L['address']}</span>{fa('fa-location-dot', extra=' fill-icon')}</a></div>
<div class="contact-socials">{social()}</div>
<div class="contact-copyright">&copy; 2026 MS GROUP. All Rights Reserved.</div>
</div>
</div>
</div>
</body>
</html>
"""


def field(L, key, tag="input", required=False):
    req = " required" if required else ""
    el = (f'<textarea id="f-{key}" name="{key}" placeholder=" " class="input-field textarea-field"{req}></textarea>' if tag == "textarea"
          else f'<input type="text" id="f-{key}" name="{key}" placeholder=" " class="input-field"{req}>')
    return f'<div class="input-group">{el}<label for="f-{key}" class="input-label">{L["f_" + key]}</label></div>'


def order_form(L, slug=None):
    if slug:
        head = f'<h2 class="mb-30"><span class="order-gradient">{L["p_order_h"]} {L["products"][slug]["name"]}</span></h2>'
        types = f'<input type="hidden" name="type" value="{esc(L["products"][slug]["name"])}">'
    else:
        head = (f'<h2 class="mb-30"><span class="order-gradient">{L["order_title"]}</span> <span class="discount-badge">{L["order_badge"]}</span></h2>'
                f'<p class="text-muted-light text-center max-w-600 mx-auto">{L["order_p"]}</p>')
        tiles = "".join(
            f'<label class="type-tile"><input type="radio" name="type" value="{esc(L["products"][s]["name"])}">'
            f'<img src="{IMG}{s}-400.webp" width="400" height="500" alt="" loading="lazy" decoding="async"><span>{L["products"][s]["name"]}</span></label>'
            for s in SLUGS)
        types = (f'<fieldset class="type-picker"><legend>{L["f_type"]}</legend><div class="type-tiles">{tiles}</div>'
                 f'<label class="type-tile type-unsure"><input type="radio" name="type" value="{esc(L["f_unsure"])}"><span>{L["f_unsure"]}</span></label>'
                 f'<p class="form-status error type-error" role="alert" hidden>{L["f_need_type"]}</p></fieldset>')
    msg = esc(json.dumps({k: L[k] for k in ("wa_hello", "wa_type", "wa_qty", "wa_name", "wa_notes")}, ensure_ascii=False), quote=True)
    return f"""<section id="contact" class="section-padding contact-section reveal">
<div class="container">
<div class="section-header" data-aos="fade-up">{head}</div>
<div class="contact-container" data-aos="fade-up">
<form id="contact-form" class="contact-form" action="https://wa.me/{WA}" method="get" target="_blank" data-msg="{msg}">
{types}
{field(L, "qty")}
{field(L, "name")}
{field(L, "notes", "textarea")}
<button type="submit" class="btn-glow w-full">{fa('fa-whatsapp', True)} <span>{L['f_send']}</span></button>
<p class="form-note">{L['f_note']}</p>
<p id="form-status" class="form-status success" role="status" hidden>{L['f_opened']} <a href="https://wa.me/{WA}" {NEW_TAB}>{L['f_retry']}</a>.</p>
</form>
</div>
</div>
</section>"""


def card(L, lang, s, i):
    p = L["products"][s]
    return f"""<div class="card-3d" data-slug="{s}" data-count="{len(PHOTOS.get(s, []))}" data-aos="fade-up" data-aos-delay="{(i % 3) * 80}">
{cover(s, p['name'], '(max-width:768px) 90vw, (max-width:1200px) 45vw, 430px')}
<div class="card-content"><h3><a class="card-link" href="{url(lang, s)}">{p['name']}</a></h3><p>{p['card']}</p></div>
<a class="card-ask" href="{wa(L['wa_hello'] + ': ' + p['name'])}" {NEW_TAB} aria-label="{L['ask']}: {p['name']}">{fa('fa-whatsapp', True)} {L['ask']}</a>
</div>"""


def home(L, lang):
    def client(k, n, cls):
        inner = f'<img src="/assets/img/client-{k}.webp" width="150" height="80" alt="{n}" class="client-img">' if k else n
        return f'<div class="client-logo {cls}">{inner}</div>'
    clients = "".join(client(*c) for c in CLIENTS)
    points = "".join(f'<div class="point-item">{fa(i, extra=" text-accent")}<span>{t}</span></div>' for i, t in zip(POINT_ICONS, L["about_points"]))
    feats = "".join(f'<div class="feature-pill">{fa(i)}<span>{t}</span></div>' for i, t in zip(FEATURE_ICONS, L["features"]))
    body = f"""<section id="hero" class="hero">
<div class="hero-content">
<div class="hero-text" id="hero-text-content">
<h1 class="hero-title">{L['hero_title']}</h1>
<h2 class="hero-slogan text-xl mt-10">{L['hero_slogan']}</h2>
<p class="hero-subtitle text-lg mb-30">{L['hero_desc']}</p>
<div class="hero-btns"><a href="#products" class="btn-glow">{fa('fa-layer-group')} <span>{L['hero_cta']}</span></a><a href="#contact" class="btn-glow btn-outline">{fa('fa-whatsapp', True)} <span>{L['ask']}</span></a></div>
</div>
<div class="hero-visual">{logo_effect("final-hero-logo")}</div>
</div>
</section>

<section id="products" class="section-3d reveal">
<div class="section-header" data-aos="fade-up"><h2>{L['products_title']}</h2></div>
<div class="grid-3d">{"".join(card(L, lang, s, i) for i, s in enumerate(SLUGS))}</div>
</section>

<section id="about" class="about-split reveal">
<div class="about-text" data-aos="fade-right">
<h2 class="about-title">{L['about_title']}</h2>
<p class="text-lg mb-30 about-desc">{L['about_start']} <span class="text-white font-bold">MS GROUP</span>{L['about_end']}</p>
<div class="about-grid-points">{points}</div>
</div>
<div class="about-visual" data-aos="fade-left"><div class="about-image-wrapper">
<video muted loop controls playsinline preload="none" class="about-video" width="480" height="854" poster="/assets/img/factory-video-poster.webp" aria-label="{L['video_label']}"><source src="{VIDEO}" type="video/mp4"></video>
<div class="image-glow"></div>
</div></div>
</section>

<section id="features" class="section-padding reveal">
<div class="section-header" data-aos="fade-up"><h2>{L['features_title']}</h2></div>
<div class="features-container" data-aos="fade-up">{feats}</div>
</section>

<section id="clients" class="clients section-padding"><div class="container">
<div class="section-header" data-aos="fade-up"><h2>{L['clients_title']}</h2></div>
<div class="marquee-container" data-aos="fade-up"><div class="marquee-track">{clients}{clients.replace('<div class="client-logo', '<div aria-hidden="true" class="client-logo')}</div></div>
</div></section>

{order_form(L)}"""
    graph = [business(L),
             {"@type": "WebSite", "@id": SITE + "/#website", "url": SITE + "/", "name": "MS GROUP", "inLanguage": ["ar", "en"], "publisher": {"@id": SITE + "/#business"}},
             {"@type": "WebPage", "@id": SITE + url(lang) + "#webpage", "url": SITE + url(lang), "name": L["home_title"], "description": L["home_desc"],
              "inLanguage": lang, "isPartOf": {"@id": SITE + "/#website"}, "about": {"@id": SITE + "/#business"}}]
    return layout(L, lang, None, L["home_title"], L["home_desc"], body, graph, kind="home")


def product(L, lang, s):
    p = L["products"][s]
    shots = "".join(
        f'<a href="{IMG}{s}-{i:02d}.webp" class="shot"><img src="{IMG}{s}-{i:02d}-sm.webp" width="{w}" height="{h}" alt="{esc(p["name"])} - {L["photo"]} {i}" loading="lazy" decoding="async"></a>'
        for i, (w, h) in enumerate(PHOTOS.get(s, []), 1))
    gallery = f'<section class="shots-section section-padding"><div class="section-header"><h2>{L["gallery_h"]}</h2></div><div class="shots">{shots}</div></section>' if shots else ""
    i = SLUGS.index(s)
    related = "".join(card(L, lang, SLUGS[(i + k) % len(SLUGS)], k - 1) for k in (1, 2, 3))
    uses = "".join(f'<div class="point-item">{fa("fa-check-circle", extra=" text-accent")}<span>{u}</span></div>' for u in p["uses"])
    faq = "".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q, a in p["faq"])
    body = f"""<section class="product-top" data-slug="{s}" data-count="{len(PHOTOS.get(s, []))}" data-name="{esc(p['name'])}" data-desc="{esc(p['card'])}">
<nav class="crumbs" aria-label="breadcrumb"><a href="{base(lang)}">{L['home']}</a> / <a href="{base(lang)}#products">{L['foot_products']}</a> / <span aria-current="page">{p['name']}</span></nav>
<div class="product-panel">
{cover(s, p['name'], '(max-width:992px) 90vw, 440px', 'product-photo', 'fetchpriority="high"')}
<div class="product-info"><h1>{p['name']}</h1><p class="text-lg">{p['lead']}</p>
<div class="hero-btns"><a class="btn-glow" href="{wa(L['wa_hello'] + ': ' + p['name'])}" {NEW_TAB}>{fa('fa-whatsapp', True)} <span>{L['ask']}</span></a></div>
<h2>{L['uses_h']}</h2><div class="about-grid-points">{uses}</div>
<p class="product-body">{p['body']}</p></div>
</div>
</section>
{gallery}
{order_form(L, s)}
<section class="faq section-padding"><div class="section-header"><h2>{L['p_faq_h']} {p['name']}</h2></div>{faq}</section>
<section class="section-3d related"><div class="section-header"><h2>{L['related_h']}</h2></div><div class="grid-3d">{related}</div></section>"""
    path = SITE + url(lang, s)
    graph = [business(L),
             {"@type": "WebPage", "@id": path + "#webpage", "url": path, "name": p["title"], "description": p["desc"], "inLanguage": lang,
              "primaryImageOfPage": SITE + f"{IMG}{s}-800.webp", "isPartOf": {"@id": SITE + "/#website"},
              "about": {"@type": "Service", "name": p["name"], "description": p["card"], "provider": {"@id": SITE + "/#business"}, "areaServed": {"@type": "Country", "name": "Egypt"}}},
             {"@type": "BreadcrumbList", "itemListElement": [
                 {"@type": "ListItem", "position": 1, "name": L["home"], "item": SITE + base(lang)},
                 {"@type": "ListItem", "position": 2, "name": p["name"], "item": path}]}]
    return layout(L, lang, s, p["title"], p["desc"], body, graph, f"{IMG}{s}-800.webp")


def styles():
    """Joins the style files and keeps only the Font Awesome icons the site uses."""
    used = set(re.findall(r"\bfa-[a-z]+(?:-[a-z]+)*", read("tools/build.py"))) - {"fa-solid", "fa-brands"}
    src = read("assets/vendor/fontawesome/css/all.min.css")
    rules = ""
    for name in sorted(used):
        m = re.search(r"\." + name + r":before[^{}]*\{content:(\"[^\"]+\")\}", src)
        if not m:
            sys.exit(f"icon not found: {name}")
        rules += f".{name}::before{{content:{m[1]}}}\n"
    fonts = "".join(f'@font-face{{font-family:"{fam}";font-weight:{w};font-display:block;src:url(/assets/vendor/fontawesome/webfonts/{f}.woff2) format("woff2")}}\n'
                    for fam, w, f in (("Font Awesome 6 Free", 900, "fa-solid-900"), ("Font Awesome 6 Brands", 400, "fa-brands-400")))
    icons = ("/* Icons: Font Awesome Free 6.4.0, https://fontawesome.com/license/free (Icons: CC BY 4.0, Fonts: SIL OFL 1.1, Code: MIT) */\n" + fonts +
             ".fa-solid,.fa-brands{display:inline-block;font-style:normal;font-variant:normal;line-height:1;text-rendering:auto;-webkit-font-smoothing:antialiased}\n"
             '.fa-solid{font-family:"Font Awesome 6 Free";font-weight:900}\n.fa-brands{font-family:"Font Awesome 6 Brands";font-weight:400}\n' + rules)
    css = "\n".join(read(f) for f in ("style_ultra.css", "style_logo_anim.css", "style_lang.css", "assets/vendor/aos/aos.css")) + "\n" + icons + read("style_add.css")
    write("assets/site.css", re.sub(r"url\((['\"]?)assets/", r"url(\1/assets/", css))


def main():
    styles()
    for L, lang, pre in ((AR, "ar", ""), (EN, "en", "en/")):
        write(pre + "index.html", home(L, lang))
        for s in SLUGS:
            write(f"{pre}products/{s}/index.html", product(L, lang, s))
    nf = f'<section class="product-top not-found"><h1 class="hero-title">{AR["nf_h"]}</h1><p class="text-lg mb-30">{AR["nf_p"]}</p><div class="hero-btns"><a class="btn-glow" href="/">{AR["home"]}</a><a class="btn-glow btn-outline" href="/#products">{AR["hero_cta"]}</a></div></section>'
    write("404.html", layout(AR, "ar", None, AR["nf_h"] + " | MS GROUP", AR["nf_p"], nf, [business(AR)], kind="404"))
    items = ""
    for s in [None] + SLUGS:
        alts = "".join(f'\n    <xhtml:link rel="alternate" hreflang="{h}" href="{SITE}{url(l, s)}"/>' for h, l in (("ar", "ar"), ("en", "en"), ("x-default", "ar")))
        for lang in ("ar", "en"):
            items += f"  <url>\n    <loc>{SITE}{url(lang, s)}</loc>\n    <lastmod>{UPDATED}</lastmod>{alts}\n  </url>\n"
    write("sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + items + "</urlset>\n")
    print("built", 2 * (1 + len(SLUGS)), "pages")


if __name__ == "__main__":
    main()
