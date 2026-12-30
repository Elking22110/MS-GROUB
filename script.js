document.addEventListener('DOMContentLoaded', () => {
    const $ = (s, root = document) => root.querySelector(s);
    const $$ = (s, root = document) => [...root.querySelectorAll(s)];

    // --- Eagle ---
    const eagle = $('#flying-eagle');
    const headerLogo = $('.logo-container');

    // Rest inside the logo, so it follows the navbar on scroll, resize and rotation
    function landEagle() {
        eagle.removeAttribute('style');
        eagle.className = 'flying-eagle landed';
        headerLogo.appendChild(eagle);
    }

    function flyEagle() {
        const startX = window.innerWidth / 2;
        const startY = window.innerHeight * 0.55;
        eagle.className = '';
        eagle.style.cssText = `
            display: block; position: fixed; width: 192px; height: auto; max-width: none;
            z-index: 10000; pointer-events: none; left: ${startX}px; top: ${startY}px;
            transform: translate(-50%, -50%) scale(1);
            filter: drop-shadow(0 0 12px rgba(14,165,233,0.8));`;

        const DURATION = 2000;
        let t0 = null;
        function fly(ts) {
            if (!t0) t0 = ts;
            const p = Math.min((ts - t0) / DURATION, 1);
            const ease = 1 - Math.pow(1 - p, 3); // easeOutCubic

            // The logo is still moving into the navbar, so follow it
            const target = headerLogo.getBoundingClientRect();
            const x = startX + (target.left + 20 - startX) * ease;
            const y = startY + (target.top - 10 - startY) * ease;
            const sc = 1 - p * 0.7;                              // 1 to 0.3
            const flap = 1 + 0.15 * Math.sin(p * Math.PI * 16);  // wing flap

            eagle.style.left = x + 'px';
            eagle.style.top = y + 'px';
            eagle.style.transform = `translate(-50%,-50%) scale(${sc}) scaleX(${flap})`;

            if (p < 1) requestAnimationFrame(fly);
            else landEagle();
        }
        requestAnimationFrame(fly);
    }

    // --- Loading page: the logo flies to its place, then the text comes out from behind it ---
    const overlay = $('#loader-overlay');
    if (overlay && !document.documentElement.classList.contains('no-intro')) {
        const introLogo = $('#intro-logo');
        const finalLogo = $('#final-hero-logo');
        const parts = [headerLogo, $('.hero-title'), $('.hero-slogan'), $('.hero-subtitle'), $('.hero-btns')];

        const c = finalLogo.getBoundingClientRect();
        const cx = c.left + c.width / 2;
        const cy = c.top + c.height / 2;
        const shifts = parts.map(el => {
            const r = el.getBoundingClientRect();
            return [cx - (r.left + r.width / 2), cy - (r.top + r.height / 2)];
        });
        parts.forEach((el, i) => {
            el.style.transition = 'none';
            el.style.transform = `translate(${shifts[i][0]}px, ${shifts[i][1]}px) scale(0.2)`;
            el.style.opacity = '0';
        });

        setTimeout(() => {
            const from = introLogo.getBoundingClientRect();
            const to = finalLogo.getBoundingClientRect();
            $('.loader-bg').style.opacity = '0';
            $('.loader-bar-container').style.opacity = '0';
            introLogo.style.transform = `translate(${to.left - from.left}px, ${to.top - from.top}px)`;

            setTimeout(() => {
                finalLogo.style.opacity = '1';
                introLogo.style.opacity = '0';
                overlay.style.display = 'none';
                parts.forEach((el, i) => setTimeout(() => {
                    el.style.transition = 'transform 1.1s cubic-bezier(0.25, 1, 0.5, 1), opacity 0.7s ease-out';
                    el.style.transform = 'translate(0, 0) scale(1)';
                    el.style.opacity = '1';
                    setTimeout(() => el.removeAttribute('style'), 1200);
                }, i * 90));
            }, 650);

            setTimeout(flyEagle, 900);
        }, 900);
    } else {
        landEagle();
    }

    // The language button opens the same page in the other language without replaying the intro
    $('#lang-toggle').addEventListener('click', () => {
        try { sessionStorage.msSkipIntro = '1'; } catch (e) { /* private mode */ }
    });

    // --- Scroll animations ---
    AOS.init({ once: true, offset: 100, duration: 800, easing: 'ease-out-cubic' });

    const reveal = new IntersectionObserver(entries => entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('active'); reveal.unobserve(en.target); }
    }), { rootMargin: '0px 0px -12% 0px' });
    $$('.reveal').forEach(s => reveal.observe(s));

    // Pause the glow animations of sections that are off screen
    const away = new IntersectionObserver(entries => entries.forEach(en =>
        en.target.classList.toggle('is-away', !en.isIntersecting)), { rootMargin: '150px' });
    $$('main > section').forEach(s => away.observe(s));

    // --- Mobile menu ---
    const menuToggle = $('#mobile-menu');
    const navMenu = $('.nav-menu');
    const setMenu = open => {
        navMenu.classList.toggle('active', open);
        menuToggle.setAttribute('aria-expanded', open);
    };
    menuToggle.addEventListener('click', () => setMenu(!navMenu.classList.contains('active')));
    navMenu.addEventListener('click', e => { if (e.target.closest('a, button')) setMenu(false); });

    // --- Navbar, background mood, active link and back to top: one light scroll handler ---
    const navbar = $('.navbar');
    const fixedBg = $('#dynamic-bg');
    const backToTop = $('#back-to-top');
    const isHome = document.body.classList.contains('home-page');
    const sections = isHome ? $$('main > section[id]') : [];
    const navLinks = isHome ? $$('.nav-link') : [];
    const moods = {
        products: 'brightness(0.3) blur(2px) hue-rotate(45deg)',
        clients: 'brightness(0.2) hue-rotate(90deg)'
    };
    let mood = null;
    let currentId = null;
    let queued = false;

    function onScroll() {
        queued = false;
        const y = window.scrollY;
        navbar.classList.toggle('scrolled', y > 50);
        backToTop.classList.toggle('show', y > 400);
        if (!isHome) return;

        let bgId = '';
        let linkId = 'hero';
        sections.forEach(s => {
            if (y >= s.offsetTop - s.clientHeight / 3) bgId = s.id;
            if (y >= s.offsetTop - 200) linkId = s.id;
        });
        const next = moods[bgId] || 'brightness(0.6) blur(0px) hue-rotate(0deg)';
        if (next !== mood) { mood = next; fixedBg.style.filter = next; }
        if (linkId !== currentId) {
            currentId = linkId;
            navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + linkId));
        }
    }
    window.addEventListener('scroll', () => {
        if (!queued) { queued = true; requestAnimationFrame(onScroll); }
    }, { passive: true });
    if (window.scrollY > 50) onScroll();
    backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    // --- Hero logo follows the mouse ---
    const hero = $('#hero');
    const heroVisual = $('.hero-visual');
    if (hero && heroVisual && matchMedia('(hover: hover)').matches) {
        hero.addEventListener('mousemove', e => {
            const x = (e.clientX / window.innerWidth - 0.5) * 2;
            const y = (e.clientY / window.innerHeight - 0.5) * 2;
            heroVisual.style.transform = `perspective(1000px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg) translate(${x * 20}px, ${y * 20}px)`;
        });
        hero.addEventListener('mouseleave', () => {
            heroVisual.style.transition = 'transform 0.5s ease-out';
            heroVisual.style.transform = 'perspective(1000px) rotateY(0) rotateX(0) translate(0, 0)';
        });
        hero.addEventListener('mouseenter', () => { heroVisual.style.transition = 'transform 0.1s ease-out'; });
    }

    // Light spot that follows the mouse on the cards
    $$('.card-3d').forEach(card => card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mouse-x', `${((e.clientX - r.left) / r.width) * 100}%`);
        card.style.setProperty('--mouse-y', `${((e.clientY - r.top) / r.height) * 100}%`);
    }));

    // --- Product window ---
    const modal = $('#product-modal');
    const modalImg = $('#modal-img');
    const imageBox = $('.modal-image-wrapper');
    const prevBtn = $('.modal-nav.prev');
    const nextBtn = $('.modal-nav.next');
    const dots = $('#modal-dots');
    const quote = $('#modal-quote');
    const more = $('#modal-more');
    const DIR = '/assets/img/products/';
    let images = [];
    let at = 0;
    let opener = null;

    function resetZoom() {
        imageBox.classList.remove('zoomed');
        modalImg.style.transformOrigin = 'center';
    }

    function showImage(i) {
        at = (i + images.length) % images.length;
        resetZoom();
        const src = images[at];
        const pic = new Image();
        pic.onload = () => {
            if (images[at] !== src) return;
            modalImg.src = src;
            modalImg.style.opacity = '1';
            if (images.length > 1) new Image().src = images[(at + 1) % images.length];
        };
        modalImg.style.opacity = '0';
        pic.src = src;
        [...dots.children].forEach((d, n) => d.classList.toggle('active', n === at));
        $('#modal-counter').textContent = images.length > 1 ? `${at + 1} / ${images.length}` : '';
    }

    function openProduct(p, start) {
        opener = document.activeElement;
        const n = Number(p.count);
        images = n ? Array.from({ length: n }, (_, i) => `${DIR}${p.slug}-${String(i + 1).padStart(2, '0')}.webp`) : [`${DIR}${p.slug}-800.webp`];
        $('#modal-title').textContent = p.name;
        $('#modal-desc').textContent = p.desc;
        modalImg.alt = p.name;
        quote.href = `https://wa.me/201029022006?text=${encodeURIComponent(`${quote.dataset.hello}: ${p.name}`)}`;
        more.hidden = !p.page;
        if (p.page) more.href = p.page;
        dots.innerHTML = '';
        if (images.length > 1) images.forEach((_, i) => {
            const d = document.createElement('div');
            d.className = 'modal-dot';
            d.addEventListener('click', () => showImage(i));
            dots.appendChild(d);
        });
        prevBtn.classList.toggle('show', images.length > 1);
        nextBtn.classList.toggle('show', images.length > 1);
        showImage(start);
        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        $('.modal-close', modal).focus({ preventScroll: true });
    }

    window.closeModal = () => {
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        resetZoom();
        if (opener) opener.focus({ preventScroll: true });
    };

    $$('.card-3d').forEach(card => card.addEventListener('click', e => {
        // "Get a price" and opening the page in a new tab work as normal links
        if (e.target.closest('.card-ask') || e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        const link = $('.card-link', card);
        openProduct({ slug: card.dataset.slug, count: card.dataset.count, name: link.textContent, desc: $('p', card).textContent, page: link.href }, 0);
    }));

    const productTop = $('.product-top[data-slug]');
    $$('.shot').forEach((a, i) => a.addEventListener('click', e => {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        openProduct(productTop.dataset, i);
    }));

    prevBtn.addEventListener('click', () => showImage(at - 1));
    nextBtn.addEventListener('click', () => showImage(at + 1));
    $('.modal-close', modal).addEventListener('click', closeModal);
    modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });

    let touchX = null;
    imageBox.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
    imageBox.addEventListener('touchend', e => {
        const dx = e.changedTouches[0].clientX - touchX;
        if (images.length > 1 && Math.abs(dx) > 40) showImage(at + (dx < 0 ? 1 : -1));
    });

    // Click to zoom on desktop
    const zoomAt = e => {
        const r = modalImg.getBoundingClientRect();
        modalImg.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
    };
    modalImg.addEventListener('click', e => {
        if (window.innerWidth < 769) return;
        if (imageBox.classList.toggle('zoomed')) zoomAt(e); else resetZoom();
    });
    modalImg.addEventListener('mousemove', e => { if (imageBox.classList.contains('zoomed')) zoomAt(e); });

    // --- Contact window ---
    const contactModal = $('#contact-modal');
    const setContact = open => {
        contactModal.classList.toggle('active', open);
        contactModal.setAttribute('aria-hidden', !open);
        document.body.style.overflow = open ? 'hidden' : '';
    };
    window.openContactModal = () => setContact(true);
    window.closeContactModal = () => setContact(false);
    contactModal.addEventListener('click', e => { if (e.target === contactModal) setContact(false); });

    document.addEventListener('keydown', e => {
        if (modal.classList.contains('active')) {
            if (e.key === 'Escape') closeModal();
            if (images.length > 1 && e.key === 'ArrowLeft') showImage(at - 1);
            if (images.length > 1 && e.key === 'ArrowRight') showImage(at + 1);
        } else if (e.key === 'Escape') {
            if (contactModal.classList.contains('active')) setContact(false);
            setMenu(false);
        }
    });

    // --- Factory video: load and play only while on screen, and respect a manual pause ---
    const video = $('.about-video');
    if (video) {
        let byUser = false;
        let auto = false;
        video.addEventListener('pause', () => { if (auto) auto = false; else byUser = true; });
        video.addEventListener('play', () => { byUser = false; });
        new IntersectionObserver(([en]) => {
            if (en.isIntersecting) { if (!byUser) video.play().catch(() => { }); }
            else if (!video.paused) { auto = true; video.pause(); }
        }, { threshold: 0.1 }).observe(video);
    }

    // --- Order form: one clear WhatsApp message ---
    const form = $('#contact-form');
    if (form) {
        const t = JSON.parse(form.dataset.msg);
        const err = $('.type-error', form);
        const done = $('#form-status');
        form.addEventListener('change', () => { if (err) err.hidden = true; });
        form.addEventListener('submit', e => {
            e.preventDefault();
            const data = new FormData(form);
            const val = k => (data.get(k) || '').trim();
            if (!val('type')) {
                err.hidden = false;
                $('input[name="type"]', form).focus();
                return;
            }
            const lines = [t.wa_hello, `${t.wa_type}: ${val('type')}`];
            if (val('qty')) lines.push(`${t.wa_qty}: ${val('qty')}`);
            if (val('name')) lines.push(`${t.wa_name}: ${val('name')}`);
            if (val('notes')) lines.push(`${t.wa_notes}: ${val('notes')}`);
            const link = `${form.getAttribute('action')}?text=${encodeURIComponent(lines.join('\n'))}`;
            $('a', done).href = link;
            done.hidden = false;
            window.open(link, '_blank', 'noopener');
        });
    }
});
