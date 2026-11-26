/* LA NUOVA FATTORIA — script.js */
(function () {
    'use strict';
    document.documentElement.classList.add('js');
    const $ = (s, c = document) => c.querySelector(s);
    const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

    /* 1. Titolo hero: entrata parola per parola (gestisce <br>) */
    const title = $('[data-split]');
    if (title) {
        let i = 0;
        (function wrap(node) {
            Array.from(node.childNodes).forEach((n) => {
                if (n.nodeType === 3) {
                    const frag = document.createDocumentFragment();
                    n.nodeValue.split(/(\s+)/).forEach((w) => {
                        if (!w) return;
                        if (/^\s+$/.test(w)) return frag.appendChild(document.createTextNode(' '));
                        const o = document.createElement('span'); o.className = 'word';
                        const inn = document.createElement('span'); inn.className = 'word-inner';
                        inn.style.setProperty('--i', i++); inn.textContent = w;
                        o.appendChild(inn); frag.appendChild(o);
                    });
                    node.replaceChild(frag, n);
                } else if (n.nodeType === 1 && n.tagName !== 'BR') wrap(n);
            });
        })(title);
        requestAnimationFrame(() => setTimeout(() => title.classList.add('split-done'), 120));
    }

    /* 2. Header, progress, torna su */
    const header = $('#siteHeader'), toTop = $('#toTop'), bar = $('#progress');
    function onScroll() {
        const y = window.scrollY, max = document.documentElement.scrollHeight - innerHeight;
        if (bar) bar.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
        header.classList.toggle('scrolled', y > 40);
        toTop.classList.toggle('show', y > 600);
    }
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

    /* 3. Menu mobile */
    const toggle = $('#menuToggle'), nav = $('#nav');
    function setMenu(open) {
        nav.classList.toggle('open', open);
        toggle.classList.toggle('open', open);
        toggle.setAttribute('aria-expanded', open);
        toggle.setAttribute('aria-label', open ? 'Chiudi menu' : 'Apri menu');
        document.body.style.overflow = open ? 'hidden' : '';
    }
    toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
    nav.addEventListener('click', (e) => { if (e.target.tagName === 'A') setMenu(false); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

    /* 4. Comparsa card (una volta) e voce di menu attiva */
    const items = $$('.a-card, .features article');
    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((es) => es.forEach((e) => {
            if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
        }), { threshold: 0.12 });
        items.forEach((el, i) => { el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });

        const links = $$('#nav a[href^="#"]');
        const so = new IntersectionObserver((es) => es.forEach((e) => {
            if (e.isIntersecting) links.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
        }), { rootMargin: '-30% 0px -60% 0px' });
        $$('section[id]').forEach((s) => so.observe(s));
    } else items.forEach((el) => el.classList.add('visible'));

    /* 5. Immagini non caricate: sfondo verde di riserva */
    $$('img').forEach((img) => img.addEventListener('error', () => img.parentElement.classList.add('img-fallback')));

    /* 6. Orari: "aperto ora", giorno di oggi evidenziato, link WhatsApp */
    const PHONE = '390000000000'; // numero del negozio (formato internazionale, senza +)
    $$('[data-wa]').forEach((a) => {
        a.href = 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent('Buongiorno, vorrei informazioni sugli animali.');
    });
    const H = { 0: [9.5, 13], 1: [9, 19.5], 2: [9, 19.5], 3: [9, 19.5], 4: [9, 19.5], 5: [9, 19.5], 6: [9, 19.5] };
    const fmt = (x) => Math.floor(x) + ':' + (x % 1 ? '30' : '00');
    function updateStatus() {
        const n = new Date(), d = n.getDay(), t = n.getHours() + n.getMinutes() / 60, h = H[d];
        $$('#hours li').forEach((li) => li.classList.toggle('today', +li.dataset.d === d));
        const box = $('.hero-status'), txt = $('#openText');
        if (!box || !txt) return;
        const open = t >= h[0] && t < h[1];
        box.classList.toggle('is-open', open);
        box.classList.toggle('is-closed', !open);
        txt.textContent = open
            ? 'Aperto ora, chiudiamo alle ' + fmt(h[1])
            : t < h[0] ? 'Chiuso ora, apriamo alle ' + fmt(h[0]) : 'Chiuso ora, riapriamo domani alle ' + fmt(H[(d + 1) % 7][0]);
    }
    updateStatus(); setInterval(updateStatus, 60000);

    /* 7. Filtri animali */
    const grid = $('#animalGrid');
    $$('.chip').forEach((c) => c.addEventListener('click', () => {
        $$('.chip').forEach((x) => x.classList.toggle('on', x === c));
        $$('.a-card', grid).forEach((card) => card.classList.toggle('hide', c.dataset.f !== 'all' && card.dataset.group !== c.dataset.f));
    }));

    /* 8. Galleria: foto a schermo intero */
    const lb = $('#lightbox'), lbImg = $('img', lb);
    $$('.gallery figure').forEach((f) => {
        f.tabIndex = 0; f.setAttribute('role', 'button');
        const open = () => { const i = $('img', f); lbImg.src = i.src; lbImg.alt = i.alt; lb.showModal(); };
        f.addEventListener('click', open);
        f.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
    lb.addEventListener('click', () => lb.close());

    /* 9. Leggero parallax sulle foto dell'hero */
    const hv = $('.hero-visual');
    if (hv && !matchMedia('(prefers-reduced-motion: reduce)').matches && innerWidth > 1020) {
        addEventListener('scroll', () => { if (scrollY < innerHeight) hv.style.transform = 'translateY(' + scrollY * 0.07 + 'px)'; }, { passive: true });
    }

    /* 11. Hero: le foto si muovono con il mouse (profondità) */
    const heroEl = $('.hero');
    if (hv && heroEl && matchMedia('(hover:hover)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        heroEl.addEventListener('mousemove', (e) => {
            hv.style.setProperty('--mx', e.clientX / innerWidth - 0.5);
            hv.style.setProperty('--my', e.clientY / innerHeight - 0.5);
        });
    }

    /* 12. Anno nel footer */
    $('#year').textContent = new Date().getFullYear();
})();