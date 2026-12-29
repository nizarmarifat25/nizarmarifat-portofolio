(() => {
    'use strict';

    const root = document.documentElement;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const pointer = matchMedia('(pointer: fine)');
    const navbar = document.getElementById('navbar');
    const menu = document.getElementById('hamburgerMenu');
    const hero = document.getElementById('hero');
    const progress = document.getElementById('scroll-progress');
    const links = [...navbar.querySelectorAll('.nav-link')];

    // Keep the page interactive while the first images and fonts load.
    const loader = document.getElementById('preloader');
    if (!motion.matches && document.readyState !== 'complete') {
        const bar = document.getElementById('preBar');
        const count = document.getElementById('preCount');
        const start = performance.now();
        function tick(now) {
            const elapsed = now - start;
            const done = document.readyState === 'complete' || elapsed > 3800;
            const value = done ? 100 : Math.floor(92 * (1 - Math.exp(-elapsed / 480)));
            bar.style.transform = 'scaleX(' + value / 100 + ')';
            if (elapsed > 300) count.textContent = value + '%';
            if (!done) return requestAnimationFrame(tick);
            loader.classList.add('done');
            setTimeout(() => loader.remove(), 300);
        }
        requestAnimationFrame(tick);
    } else loader.remove();

    function setMenu(open) {
        navbar.classList.toggle('menu-open', open);
        menu.setAttribute('aria-expanded', String(open));
    }
    menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('click', event => {
        if (!navbar.contains(event.target) || event.target.closest('a')) setMenu(false);
    });
    navbar.addEventListener('focusout', event => {
        if (!navbar.contains(event.relatedTarget)) setMenu(false);
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && navbar.classList.contains('menu-open')) {
            setMenu(false);
            menu.focus();
        }
    });
    matchMedia('(max-width: 700px)').addEventListener('change', () => setMenu(false));
    root.classList.add('js');

    const sections = hero ? links.map(link => document.querySelector(link.hash)) : [];
    let activeSection;
    let pending = false;
    function updateScroll() {
        pending = false;
        const total = root.scrollHeight - innerHeight;
        const fraction = total > 0 ? Math.max(0, Math.min(scrollY / total, 1)) : 0;
        progress.style.transform = 'scaleX(' + fraction + ')';
        navbar.classList.toggle('scrolled', scrollY > 12);
        const current = sections.findLastIndex(section => section.getBoundingClientRect().top <= innerHeight * .35);
        if (activeSection === current) return;
        activeSection = current;
        links.forEach((link, index) => {
            const active = hero ? index === Math.max(0, current) : link.classList.contains('active');
            link.classList.toggle('active', active);
            if (active) link.setAttribute('aria-current', hero ? 'location' : 'page');
            else link.removeAttribute('aria-current');
        });
    }
    function queueScroll() {
        if (pending) return;
        pending = true;
        requestAnimationFrame(updateScroll);
    }
    addEventListener('scroll', queueScroll, { passive: true });
    addEventListener('resize', queueScroll);
    document.addEventListener('toggle', queueScroll, true);
    updateScroll();

    if (hero) {
        const clock = document.getElementById('local-time');
        const format = new Intl.DateTimeFormat('en-GB', {
            timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit'
        });
        const deskTime = document.getElementById('desk-time');
        const showTime = () => {
            const local = format.format(new Date()) + ' WIB';
            clock.textContent = local;
            deskTime.textContent = local;
        };
        showTime();
        setInterval(showTime, 15000);

        const marquee = document.querySelector('.marquee');
        const pauseMotion = marquee.querySelector('.pause-motion');
        pauseMotion.addEventListener('click', () => {
            const paused = marquee.classList.toggle('still');
            pauseMotion.classList.toggle('paused', paused);
            pauseMotion.setAttribute('aria-pressed', String(paused));
        });

        const words = [...document.querySelectorAll('.cycle-word')];
        let index = 0;
        setInterval(() => {
            if (motion.matches || document.hidden || marquee.classList.contains('still')) return;
            words[index].classList.remove('active');
            index = (index + 1) % words.length;
            words[index].classList.add('active');
        }, 2400);
    }

    // Small pointer movements only on artwork, never on text or touch devices.
    function trackPointer(area, targets, offset) {
        area.addEventListener('pointermove', event => {
            if (motion.matches || !pointer.matches || event.pointerType !== 'mouse') return;
            const rect = area.getBoundingClientRect();
            const dx = (event.clientX - rect.left) / rect.width - .5;
            const dy = (event.clientY - rect.top) / rect.height - .5;
            for (const el of targets) {
                const distance = offset || Number(el.dataset.parallax);
                el.style.translate = dx * distance + 'px ' + dy * distance + 'px';
            }
        });
        area.addEventListener('pointerleave', () => targets.forEach(el => el.style.translate = ''));
    }
    if (hero) trackPointer(hero.querySelector('.hero-board'), hero.querySelectorAll('[data-parallax]'));
    document.querySelectorAll('[data-magnetic]').forEach(el => trackPointer(el, [el], 9));

    const cursor = document.querySelector('.cursor-ring');
    document.addEventListener('pointermove', event => {
        const trigger = event.target.closest('.case-link, [onclick^="copyEmail"]');
        const active = trigger && !motion.matches && event.pointerType === 'mouse' && !event.buttons;
        cursor.classList.toggle('active', Boolean(active));
        if (!active) return;
        cursor.textContent = trigger.matches('.case-link') ? 'Case study' : 'Copy';
        cursor.style.transform = 'translate(' + (event.clientX + 12) + 'px,' + (event.clientY + 12) + 'px)';
    });
    document.addEventListener('pointerleave', () => cursor.classList.remove('active'));

    function reveal(el, delay = 0) {
        if (motion.matches || !el.animate) return;
        el.animate([
            { opacity: .25, transform: 'translateY(24px)' },
            { opacity: 1, transform: 'translateY(0)' }
        ], { duration: 550, delay, easing: 'cubic-bezier(.2,.8,.25,1)', fill: 'backwards' });
    }
    function countUp(el) {
        const target = Number(el.dataset.target);
        const start = performance.now();
        function step(time) {
            const t = motion.matches ? 1 : Math.max(0, Math.min(1, (time - start) / 1000));
            el.textContent = Math.round(target * (1 - (1 - t) ** 3)) + '+';
            if (t < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(entries => {
            for (const { target, isIntersecting } of entries) {
                if (!isIntersecting) continue;
                observer.unobserve(target);
                reveal(target);
                target.querySelectorAll('.stat-number').forEach(countUp);
            }
        }, { threshold: .08 });
        document.querySelectorAll('.reveal, .about-stats').forEach(el => observer.observe(el));
    }

    document.querySelectorAll('.project-card').forEach((card, index) => {
        const number = document.createElement('span');
        number.className = 'card-index';
        number.setAttribute('aria-hidden', 'true');
        number.textContent = String(index + 1).padStart(2, '0') + ' /';
        card.prepend(number);
    });

    const filters = [...document.querySelectorAll('.filter-btn')];
    const cards = [...document.querySelectorAll('.projects-grid .project-card')];
    function filterBy(button) {
        for (const item of filters) {
            item.classList.toggle('active', item === button);
            item.setAttribute('aria-pressed', String(item === button));
        }
        const choice = button.dataset.filter;
        let visible = 0;
        for (const card of cards) {
            card.hidden = choice !== 'all' && choice !== card.dataset.category;
            if (card.hidden) continue;
            card.classList.toggle('wide', [0, 3].includes(visible % 4));
            reveal(card, Math.min(visible, 3) * 55);
            visible++;
        }
        document.getElementById('results').textContent = visible + ' projects';
        queueScroll();
    }
    filters.forEach(button => button.addEventListener('click', () => filterBy(button)));
    if (filters.length) filterBy(filters[0]);

    const slider = document.getElementById('projectSlider');
    if (slider) {
        const play = document.querySelector('.play');
        const projects = slider.closest('.projects');
        let paused = motion.matches;
        let inView = false;
        let hovered = false;
        let dragging = false;
        let startX = 0;
        let startScroll = 0;
        let direction = 1;
        let frame;
        const max = () => slider.scrollWidth - slider.clientWidth;

        function syncPlayback() {
            cancelAnimationFrame(frame);
            play.classList.toggle('paused', paused);
            play.setAttribute('aria-label', (paused ? 'Start' : 'Pause') + ' automatic scrolling');
            if (!inView || paused || hovered || dragging || document.hidden) return;
            // Don't move the project thumbnails while the desk monitor is expanding.
            if (projects.matches('.scrubbing + .projects:not(.work-ready)')) return;
            let position = slider.scrollLeft;
            let lastTime = performance.now();
            function tick(now) {
                position += direction * Math.min(50, now - lastTime) * .027;
                lastTime = now;
                if (position >= max()) direction = -1;
                if (position <= 0) direction = 1;
                position = Math.max(0, Math.min(position, max()));
                slider.scrollLeft = position;
                frame = requestAnimationFrame(tick);
            }
            frame = requestAnimationFrame(tick);
        }
        function pause() {
            paused = true;
            syncPlayback();
        }
        motion.addEventListener('change', pause);
        slider.addEventListener('focusin', pause);
        slider.addEventListener('touchstart', pause, { passive: true });
        slider.addEventListener('wheel', event => {
            if (event.deltaX || event.shiftKey) pause();
        }, { passive: true });
        document.addEventListener('visibilitychange', syncPlayback);
        projects.addEventListener('workvisibility', syncPlayback);
        play.addEventListener('click', () => {
            paused = !paused;
            syncPlayback();
        });
        slider.addEventListener('mouseenter', () => { hovered = true; syncPlayback(); });
        slider.addEventListener('mouseleave', () => { hovered = false; syncPlayback(); });
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(([entry]) => {
                inView = entry.isIntersecting;
                syncPlayback();
            }).observe(slider);
        }
        syncPlayback();

        function advance(step) {
            pause();
            const distance = slider.children[1].offsetLeft - slider.children[0].offsetLeft;
            let left = slider.scrollLeft + distance * step;
            if (step > 0 && slider.scrollLeft >= max() - 1) left = 0;
            if (step < 0 && slider.scrollLeft <= 1) left = max();
            slider.scrollTo({ left, behavior: motion.matches ? 'instant' : 'smooth' });
        }
        document.querySelector('.next').addEventListener('click', () => advance(1));
        document.querySelector('.prev').addEventListener('click', () => advance(-1));
        slider.addEventListener('keydown', event => {
            if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
            event.preventDefault();
            advance(event.key === 'ArrowLeft' ? -1 : 1);
        });
        slider.addEventListener('mousedown', event => {
            if (event.button !== 0) return;
            dragging = true;
            startX = event.clientX;
            startScroll = slider.scrollLeft;
            pause();
        });
        window.addEventListener('mousemove', event => {
            if (!dragging) return;
            const delta = startX - event.clientX;
            if (Math.abs(delta) > 5) slider.classList.add('dragging');
            slider.scrollLeft = startScroll + delta;
        });
        slider.addEventListener('click', event => {
            if (slider.classList.contains('dragging')) event.stopPropagation();
        }, true);
        function release() {
            dragging = false;
            setTimeout(() => slider.classList.remove('dragging'), 0);
        }
        window.addEventListener('mouseup', release);
        window.addEventListener('blur', release);
    }

    const EMAIL = 'nizarmarifat253@gmail.com';

    function showToast(message) {
        const toast = document.getElementById('toast');
        if (!toast) return;
        toast.textContent = message;
        toast.classList.add('show');
        clearTimeout(showToast._t);
        showToast._t = setTimeout(() => toast.classList.remove('show'), 2600);
    }

    window.copyEmail = function (e) {
        if (e) e.preventDefault();

        const done = () => showToast('Email copied — ' + EMAIL);

        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(EMAIL).then(done).catch(fallback);
        } else {
            fallback();
        }

        function fallback() {
            const ta = document.createElement('textarea');
            ta.value = EMAIL;
            ta.setAttribute('readonly', '');
            ta.style.cssText = 'position:fixed;top:-1000px;opacity:0';
            document.body.appendChild(ta);
            const previous = document.activeElement;
            ta.select();
            try {
                if (document.execCommand('copy')) done();
                else showToast(EMAIL);
            } catch (err) {
                showToast(EMAIL);
            }
            ta.remove();
            previous?.focus({ preventScroll: true });
        }
    };
})();
