// Scroll reads the five original roles from oldest to current. Without GSAP the
// same source remains a set of native disclosures.
(() => {
    'use strict';
    const { gsap, ScrollTrigger } = window;
    const section = document.querySelector('#experience');
    if (!gsap || !ScrollTrigger || !section || !CSS.supports('height: 1cqh')) return;
    // Refreshing a page at a deep link must not animate ScrollTrigger's
    // temporary scroll-to-zero while it measures the document.
    ScrollTrigger.addEventListener('refreshInit', () => document.documentElement.classList.add('measuring-career'));
    ScrollTrigger.addEventListener('refresh', () => document.documentElement.classList.remove('measuring-career'));
    const find = selector => section.querySelector(selector);
    const stage = find('.career-stage');
    const art = find('.career-art');
    const track = find('.career-track');
    const projects = document.getElementById('projects');
    const work = projects.querySelector('.work-content');
    const dialog = find('#job-dialog');
    const badge = find('.pass-hit');
    const back = find('.chapter-back');
    const next = find('.chapter-next');
    const roles = [...section.querySelectorAll('.timeline-item')].reverse().map(item => ({
        ...item.dataset,
        title: item.querySelector('strong').textContent,
        company: item.querySelector('summary > span:last-child').textContent,
        date: item.querySelector('.date').firstChild.textContent.trim(),
        tasks: item.querySelector('ul')
    }));
    const last = roles.length - 1;
    let active = -1;
    let seek;
    const dots = roles.map((role, i) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = ['Jun ’21', 'Sep ’21', 'Jun ’22', 'Feb ’24', 'Now'][i];
        button.setAttribute('aria-label', [role.date, role.title, role.company].join(', '));
        button.addEventListener('click', () => seek(i));
        track.append(button);
        return button;
    });
    back.addEventListener('click', () => seek(active - 1));
    next.addEventListener('click', () => seek(active + 1));
    track.addEventListener('keydown', event => {
        if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
        event.preventDefault();
        const index = Math.max(0, Math.min(last, dots.indexOf(event.target) + (event.key === 'ArrowRight' ? 1 : -1)));
        dots[index].focus({ preventScroll: true });
        seek(index);
    });

    const year = find('.chapter-year span');
    const lines = [...stage.querySelectorAll('.chapter-title b')];
    const info = find('.chapter-info');
    const date = find('.chapter-date');
    function showChapter(index) {
        if (active === index) return;
        active = index;
        const role = roles[index];
        year.textContent = role.year;
        role.headline.split('|').forEach((text, i) => lines[i].textContent = text);
        date.textContent = role.date;
        find('.chapter-role').textContent = role.title;
        find('.chapter-company').textContent = role.company;
        find('.chapter-note').textContent = role.story;
        find('.desk-name').textContent = role.badge;
        find('.desk-stack').textContent = role.tech;
        find('.career-count').textContent = '0' + (index + 1) + ' / 0' + roles.length;
        dots.forEach((dot, i) => {
            if (i === index) dot.setAttribute('aria-current', 'step');
            else dot.removeAttribute('aria-current');
        });
        back.disabled = index === 0;
        next.disabled = index === last;
    }

    function details() {
        const role = roles[active];
        find('.job-period').textContent = role.date;
        find('#job-title').textContent = role.title;
        find('.job-company').textContent = role.company;
        find('.job-tasks').replaceChildren(role.tasks.cloneNode(true));
        document.body.classList.add('modal-open');
        dialog.showModal();
        dialog.scrollTop = 0;
    }
    find('.chapter-open').addEventListener('click', details);
    dialog.addEventListener('close', () => document.body.classList.remove('modal-open'));
    dialog.addEventListener('click', event => {
        if (event.target !== dialog) return;
        const r = dialog.getBoundingClientRect();
        if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
    });

    const tip = find('.desk-tip');
    function tooltip(message) {
        tip.textContent = message || '';
        tip.classList.toggle('active', Boolean(message));
    }
    for (const [item, message] of Object.entries({
        '.desk-laptop': () => roles[active].tech,
        '.desk-monitor': () => ['Local server', 'Local server', 'PHP + MySQL', 'Working remotely', 'Selected projects'][active],
        '.desk-extra': () => 'Live dashboards',
        '.desk-mug': () => 'Coffee break',
        '.desk-plant': () => 'Still growing!',
        '.desk-headphones': () => 'Focus mode',
        '.pass-hit': () => 'Drag me or tap for details'
    })) {
        const node = find(item);
        node.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') tooltip(message()); });
        node.addEventListener('pointerleave', () => tooltip());
    }

    // Drag coordinates are in the artwork's viewBox. The strap stays attached
    // to its peg while the badge and its HTML hit area move together.
    const pass = find('.desk-pass');
    const cords = section.querySelectorAll('.desk-cord, .desk-thread');
    const offset = { x: 0, y: 0 };
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    let grab, moved;
    function paintBadge() {
        const { x, y } = offset;
        const angle = -x * .12;
        pass.setAttribute('transform', `translate(${x} ${y}) rotate(${angle} 696 76)`);
        const curve = `M683 -10 Q${690+x*.35} ${39+y*.7} ${696+x} ${74+y}`;
        cords.forEach(path => path.setAttribute('d', curve));
        badge.style.translate = (100 * x / 152) + '% ' + (100 * y / 199.5) + '%';
        badge.style.rotate = (angle + 10) + 'deg';
    }
    badge.addEventListener('pointerdown', event => {
        if (!event.isPrimary || event.button) return;
        gsap.killTweensOf(offset);
        grab = { id: event.pointerId, left: event.clientX, top: event.clientY, ...offset, scale: 800 / art.clientWidth };
        moved = false;
        badge.setPointerCapture(event.pointerId);
        tooltip();
    });
    badge.addEventListener('pointermove', event => {
        if (event.pointerId !== grab?.id) return;
        const dx = event.clientX - grab.left, dy = event.clientY - grab.top;
        if (Math.hypot(dx, dy) < 5 && !moved) return;
        moved = true;
        offset.x = gsap.utils.clamp(-215, 20, grab.x + dx * grab.scale);
        offset.y = gsap.utils.clamp(-35, 148, grab.y + dy * grab.scale);
        paintBadge();
    });
    function release(event) {
        if (event.pointerId !== grab?.id) return;
        grab = null;
        gsap.to(offset, { x: 0, y: 0, duration: reduce.matches ? 0 : 1.1,
            ease: 'elastic.out(.85,.34)', onUpdate: paintBadge });
    }
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) badge.addEventListener(name, release);
    badge.addEventListener('click', event => {
        if (!moved || !event.detail) details();
    });

    if (location.hash === '#experience' || location.hash === '#projects') {
        const target = location.hash === '#experience' ? section : projects;
        window.addEventListener('load', () => requestAnimationFrame(() => {
            target.scrollIntoView({ behavior: 'instant' });
            ScrollTrigger.update();
        }), { once: true });
    }

    const media = gsap.matchMedia();
    media.add({
        fits: '(min-height: 555px) and (min-width: 320px)',
        still: '(prefers-reduced-motion: reduce)'
    }, context => {
        const { fits, still } = context.conditions;
        if (!fits) return;
        stage.hidden = false;
        section.classList.add('chapters');
        section.classList.toggle('scrubbing', !still);
        const desk = name => find('.desk-' + name);
        const scene = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut' } });
        const laptop = desk('laptop');
        const mug = desk('mug');
        const sticker = desk('sticker');
        const poster = desk('sun');
        const colors = ['#a7d5ff', '#c6b5ff', '#ffd4a3', '#ffb9c8', '#a7d5ff'];
        gsap.set(laptop, { svgOrigin: '19 478', scale: 1.53, x: 134, y: -6 });
        gsap.set(mug, { x: -14 });
        gsap.set(desk('glint'), { svgOrigin: '395 195' });
        function arrive(name, when, origin) {
            scene.from(desk(name), { svgOrigin: origin, y: 30, scale: .72, autoAlpha: 0, duration: .61, ease: 'back.out(1.35)' }, when);
        }
        arrive('plant', .32, '102 397');
        arrive('monitor', 1.43, '415 424');
        arrive('keyboard', 1.5, '478 510');
        arrive('headphones', 2.37, '265 221');
        arrive('extra', 3.39, '682 403');
        scene.to(laptop, { x: 162, scale: 1.43, duration: .69 }, .18)
            .to(laptop, { x: 0, y: 5, scale: .87, duration: .73 }, 1.16)
            .to(laptop, { x: 14, scale: .94, duration: .65 }, 2.21)
            .to(laptop, { x: 0, scale: .88, duration: .63 }, 3.23)
            .to(mug, { x: 43, y: 14, duration: .69 }, 1.19)
            .to(sticker, { x: -30, y: 68, duration: .65 }, .22)
            .to(sticker, { x: 14, y: 84, scale: .73, svgOrigin: '190 406', duration: .7 }, 1.21)
            .to(desk('headphones'), { x: 127, y: -62, autoAlpha: 0, duration: .42 }, 3.25)
            .to(desk('glint'), { scale: .4, autoAlpha: 0, duration: .55 }, 1.24)
            .to(desk('clouds'), { x: -175, duration: last, ease: 'none' }, 0)
            .to(poster, { x: 253, rotation: 28, svgOrigin: '151 114', duration: last, ease: 'none' }, 0);
        gsap.set(['react', 'vue', 'remote', 'work'].map(desk), { autoAlpha: 0 });
        function screen(before, after, time) {
            scene.to(desk(before), { autoAlpha: 0, duration: .15 }, time)
                .to(desk(after), { autoAlpha: 1, duration: .2 }, time + .12);
        }
        screen('code', 'react', .39);
        screen('react', 'code', 1.39);
        screen('code', 'vue', 2.39);
        screen('server', 'remote', 2.46);
        screen('remote', 'work', 3.44);
        for (let i = 1; i <= last; i++) {
            scene.to(desk('sky'), { fill: colors[i], duration: .72 }, i - .87);
        }
        // The same frame is rendered at a given scroll position in either direction.
        const labels = [date, info, desk('stack'), desk('name')];
        let typeMotion;
        function render(time) {
            const t = gsap.utils.clamp(0, last, time);
            scene.time(t);
            const index = Math.round(t);
            if (index !== active) {
                const direction = Math.sign(index - active);
                const initial = active === -1;
                showChapter(index);
                tooltip();
                // Finish the short type reveal even if scrolling stops between jobs.
                if (!still && !initial) {
                    typeMotion?.progress(1);
                    typeMotion = gsap.timeline({ defaults: { ease: 'power3.out', duration: .38 } });
                    typeMotion.fromTo([year, ...lines], { yPercent: direction * 102 },
                        { yPercent: 0, stagger: .035 }, 0)
                        .fromTo(labels, { opacity: .2 }, { opacity: 1 }, 0)
                        .fromTo(info, { y: direction * 10 }, { y: 0 }, 0);
                }
            }
            track.style.setProperty('--distance', t / last);
        }
        render(0);
        seek = render;

        let removeFocusListener;
        if (!still) {
            // Project content grows from the display while the #projects anchor
            // itself stays in normal document coordinates for links and focus.
            let width, height, step, screenX, screenY, screenScale, screenHeight;
            let shown = false;
            function measure() {
                height = stage.offsetHeight;
                width = stage.clientWidth;
                step = (section.offsetHeight - height * 2) / (last + .6);
                const rect = art.getBoundingClientRect();
                const bounds = stage.getBoundingClientRect();
                const unit = rect.width / 800;
                screenScale = 314 * unit / width;
                screenHeight = 185 * unit;
                screenX = rect.left - bounds.left + 258 * unit;
                screenY = rect.top - bounds.top + 162 * unit;
            }
            const ease = gsap.parseEase('power2.inOut');
            const bench = find('.workbench');
            function revealProjects(progress) {
                const ready = progress >= .998;
                if (ready !== shown) {
                    shown = ready;
                    projects.classList.toggle('work-ready', ready);
                    projects.dispatchEvent(new Event('workvisibility'));
                }
                // Crossfade the miniature preview into the actual, interactive
                // project gallery. The monitor and gallery share the same origin.
                const obscured = progress >= .52;
                if (stage.inert !== obscured) stage.inert = obscured;
                const p = ready ? 1 : ease(progress);
                const scale = screenScale + (1 - screenScale) * p;
                const x = screenX * (1 - p);
                const y = screenY * (1 - p);
                stage.style.opacity = 1 - ease(gsap.utils.clamp(0, 1, (progress - .1) / .42));
                bench.style.transform = p && progress < .53 ? `translate(${x-screenX}px, ${y-screenY}px) scale(${scale/screenScale})` : '';
                work.style.opacity = Math.min(1, progress * 6);
                work.style.transform = progress && !ready
                    ? `translate(${x}px, ${y - (1 - progress) * height}px) scale(${scale})` : '';
                const crop = screenHeight / screenScale;
                work.style.clipPath = progress && !ready
                    ? `inset(0 0 max(0px, calc(${(1-p)*100}% - ${crop*(1-p)}px)) 0 round ${(1-p)*14}px)` : '';
            }
            measure();
            const top = () => parseFloat(getComputedStyle(stage).top);
            function update(trigger) {
                const travel = trigger.progress * (trigger.end - trigger.start);
                render(travel / step);
                revealProjects(gsap.utils.clamp(0, 1, (travel - (last + .6) * step) / height));
            }
            const trigger = ScrollTrigger.create({
                id: 'career', trigger: section, start: () => section.getBoundingClientRect().top + scrollY - top(),
                end: () => '+=' + (section.offsetHeight - stage.offsetHeight),
                onRefreshInit: measure, onRefresh: update, onUpdate: update
            });
            update(trigger);
            seek = index => scrollTo({ top: trigger.start + index * step, behavior: 'smooth' });
            // Never leave keyboard focus inside an invisible preview.
            const follow = () => {
                if (!shown) scrollTo({ top: trigger.end, behavior: 'instant' });
            };
            projects.addEventListener('focusin', follow);
            removeFocusListener = () => projects.removeEventListener('focusin', follow);
        }
        return () => {
            active = -1;
            typeMotion?.progress(1);
            removeFocusListener?.();
            stage.style.opacity = '';
            find('.workbench').style.transform = '';
            stage.hidden = true;
            stage.inert = false;
            section.classList.remove('chapters', 'scrubbing');
            projects.classList.remove('work-ready');
            projects.dispatchEvent(new Event('workvisibility'));
            work.removeAttribute('style');
            track.style.removeProperty('--distance');
            tooltip();
            if (dialog.open) dialog.close();
        };
    });
})();
