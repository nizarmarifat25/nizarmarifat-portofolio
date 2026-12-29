// Project cards use the same native dialog on the home page and in the archive.
(() => {
    'use strict';
    const modal = document.getElementById('project-modal');
    if (!modal) return;
    const pages = modal.querySelector('.deck-pages');
    const dots = modal.querySelector('.deck-dots');
    const status = modal.querySelector('.deck-status');
    const closeButton = modal.querySelector('.btn-close');
    const hint = modal.querySelector('.deck-hint');
    const controls = modal.querySelectorAll('.deck-header, .deck-controls, .deck-hint');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const gsap = window.gsap;
    const animate = () => gsap && !motion.matches;
    const count = n => String(n).padStart(2, '0');
    let swiped = false;
    let sheets, current, source, opener, transition, drag, closing;
    const stamp = `<svg class="deck-stamp" viewBox="0 0 100 100" aria-hidden="true">
        <path d="M50 2 59 14 73 8 76 23 92 24 87 40 99 50 87 60 92 76 76 77 73 92 59 86 50 98 41 86 27 92 24 77 8 76 13 60 1 50 13 40 8 24 24 23 27 8 41 14Z" fill="var(--orange)" stroke="var(--ink)" stroke-width="2.5"/>
        <g fill="var(--ink)"><ellipse cx="40" cy="42" rx="4" ry="10"/><ellipse cx="60" cy="42" rx="4" ry="10"/></g>
        <path d="M29 56q21 30 42 0" fill="none" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/>
    </svg>`;

    function add(parent, tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text) node.textContent = text;
        parent.append(node);
        return node;
    }

    function page(label, tone, title) {
        const sheet = add(pages, 'section', 'deck-sheet');
        sheet.dataset.tone = tone;
        sheet.setAttribute('aria-label', label);
        const content = add(sheet, 'div', 'deck-scroll');
        content.tabIndex = 0;
        if (title) add(content, 'h2', '', title);
        const dot = add(dots, 'button');
        dot.setAttribute('aria-label', label);
        return content;
    }

    function build(card) {
        pages.replaceChildren();
        dots.replaceChildren();
        const title = card.querySelector('h3').textContent.trim();
        const rtr = card.dataset.flow === 'rtr';
        const tags = card.querySelector('.meta-tags') || card.querySelector('.stack-tags');
        const features = card.querySelectorAll('.meta-features li');
        modal.setAttribute('aria-label', title);
        const cover = page('Overview', 'cream');
        const heading = add(cover, 'div', 'deck-heading');
        const name = add(heading, 'div');
        add(name, 'h2', !rtr && title.length > 15 ? 'long-title' : '', rtr ? 'RTR.' : title).id = 'modal-title';
        if (rtr) add(name, 'p', 'deck-subtitle', 'Record to Report');
        heading.insertAdjacentHTML('beforeend', stamp);
        const preview = add(cover, 'div', 'deck-preview');
        const img = add(preview, 'img');
        img.id = 'modal-img';
        img.alt = title + ' preview';
        img.src = card.querySelector('img').src;
        img.draggable = false;
        add(cover, 'p', 'deck-eyebrow', card.querySelector('.meta-eyebrow').textContent);
        add(cover, 'p', 'deck-summary', rtr
            ? 'An internal platform for PLN teams to record transactions, manage credit and receivables, and report financial results.'
            : card.querySelector('.meta-desc').textContent.trim());
        cover.append(card.querySelector('.stack-tags').cloneNode(true));

        const flow = window.projectFlows?.[card.dataset.flow];
        if (flow) {
            const content = page(flow.label, 'blue', 'How it works.');
            content.classList.add('deck-flow');
            dots.lastElementChild.setAttribute('aria-label', 'How it works, ' + flow.label);
            const scene = add(content, 'div', 'flow-scene');
            scene.style.backgroundColor = flow.color;
            scene.setAttribute('aria-hidden', 'true');
            // Only the local illustration functions supply SVG markup.
            scene.innerHTML = '<svg viewBox="0 0 380 214" focusable="false">' + flow.art() + '</svg>';
            add(content, 'p', '', flow.copy);
        }
        if (features.length) {
            const list = add(page('Features', 'lime', 'Key features.'), 'div', 'deck-features');
            features.forEach(item => {
                const heading = item.querySelector('b, strong')?.textContent.trim();
                const text = item.textContent.trim();
                if (!heading) return add(list, 'p', '', text);
                const detail = add(list, 'details');
                add(detail, 'summary', '', heading);
                add(detail, 'p', '', text.slice(heading.length).replace(/^\s*[-–—:]?\s*/, ''));
            });
        }
        const technologies = tags.querySelectorAll('.tag');
        if (technologies.length) {
            const stack = page('Tech stack', 'orange', 'Built with.');
            const stickers = add(stack, 'div', 'deck-stickers');
            technologies.forEach(tag => add(stickers, 'span', '', tag.textContent.trim()));
        }
        sheets = [...pages.children];
        hint.textContent = matchMedia('(pointer: coarse)').matches ? 'Swipe to explore' : 'Drag to explore';
    }

    function depth(i) {
        return (i - current + sheets.length) % sheets.length;
    }

    function pose(level, fan = false) {
        const d = Math.min(level, 2);
        const side = d === 1 ? 1 : -1;
        const space = Math.min(1, modal.offsetWidth / modal.offsetHeight);
        return {
            x: d ? side * modal.offsetWidth * (fan ? .049 : .031) : 0,
            y: d * (fan ? -12 : -9),
            rotation: d ? side * space * (fan ? 8 : 5.6) : 0,
            scale: 1 - d * .018
        };
    }

    function select(index) {
        current = index;
        const front = sheets[index];
        modal.dataset.tone = front.dataset.tone;
        status.replaceChildren();
        add(status, 'b', '', count(index + 1) + ' / ' + count(sheets.length));
        status.append(front.getAttribute('aria-label'));
        sheets.forEach((sheet, i) => {
            sheet.inert = i !== index;
            sheet.style.zIndex = 4 - depth(i);
            const dot = dots.children[i];
            if (i === index) dot.setAttribute('aria-current', 'step');
            else dot.removeAttribute('aria-current');
        });
        front.firstElementChild.scrollTop = 0;
    }

    function arrange() {
        sheets.forEach((sheet, i) => {
            const { x, y, rotation, scale } = pose(depth(i));
            if (gsap) gsap.set(sheet, { x, y, rotation, scale });
            else sheet.style.transform = `translate(${x}px,${y}px) rotate(${rotation}deg) scale(${scale})`;
        });
    }

    function reveal(timeline, at) {
        const sheet = sheets[current];
        const items = sheet.querySelectorAll('.deck-heading, .deck-eyebrow, .deck-summary, .stack-tags, .deck-stickers span, .deck-features > :nth-child(-n+6)');
        if (items.length) timeline.from(items, { y: 12, opacity: 0, stagger: .032, duration: .26 }, at);
        // Animate in reading order and let the deck finish interrupted transitions.
        if (!sheet.querySelector('.flow-scene')) return;
        const effects = {
            left: { x: -42 }, right: { x: 42 }, drop: { y: -32 }, rise: { y: 34 },
            pop: { scale: .38 }, spin: { rotation: -95, scale: .4 },
            stamp: { scale: 1.7, rotation: 14 }, dock: { x: -132, scale: .72, rotation: -8 }
        };
        sheet.querySelectorAll('[data-effect]').forEach((part, index) => {
            const effect = part.dataset.effect;
            const start = at + index * .085;
            if (effect === 'draw') {
                const line = part.querySelector('path');
                const length = line.getTotalLength();
                timeline.fromTo(line, { strokeDasharray: length, strokeDashoffset: length },
                    { strokeDashoffset: 0, duration: .42, ease: 'power2.inOut' }, start);
            } else {
                timeline.from(part, { ...effects[effect], transformOrigin: '50% 50%', opacity: 0,
                    duration: .4, ease: 'back.out(1.45)' }, start);
            }
        });
    }

    // Reuse the screenshot, including the cropped logo in the story capsule.
    function geometry(frame) {
        const rect = frame.getBoundingClientRect();
        const image = frame.querySelector('img');
        const capsule = frame.classList.contains('story-project');
        const width = capsule ? frame.offsetWidth : rect.width;
        const height = capsule ? frame.offsetHeight : rect.height;
        const picture = image.getBoundingClientRect();
        const style = getComputedStyle(frame);
        return {
            frame: {
                x: rect.left + (rect.width - width) / 2, y: rect.top + (rect.height - height) / 2,
                width, height, rotation: capsule ? -4 : 0,
                borderRadius: capsule ? height / 2 : parseFloat(style.borderTopLeftRadius),
                backgroundColor: style.backgroundColor
            },
            image: capsule ? {
                width: image.offsetWidth, height: image.offsetHeight,
                x: width / 2 - image.offsetWidth * .54, y: height / 2 - image.offsetHeight * .22
            } : { x: picture.left - rect.left, y: picture.top - rect.top, width: picture.width, height: picture.height }
        };
    }

    function fly(timeline, reverse, at) {
        const preview = modal.querySelector('.deck-preview');
        const ghost = add(modal, 'div', 'deck-flight');
        ghost.setAttribute('aria-hidden', 'true');
        const image = add(ghost, 'img');
        image.src = preview.firstChild.src;
        const from = geometry(reverse ? preview : source);
        const to = geometry(reverse ? source : preview);
        const timing = { duration: reverse ? .45 : .56, ease: 'power3.inOut' };
        timeline.set([preview, source], { visibility: 'hidden' }, at)
            .fromTo(ghost, from.frame, { ...to.frame, ...timing, immediateRender: false }, at)
            .fromTo(image, from.image, { ...to.image, ...timing, immediateRender: false }, at)
            .call(() => {
                ghost.remove();
                preview.style.visibility = '';
            }, [], at + timing.duration);
    }

    function open(card, trigger, frame) {
        if (modal.open) return;
        opener = trigger;
        source = frame;
        closing = false;
        document.querySelector('.cursor-ring').classList.remove('active');
        build(card);
        document.body.classList.add('modal-open');
        modal.showModal();
        select(0);
        arrange();
        modal.classList.add('ready');
        if (!animate()) return;
        transition = gsap.timeline({ defaults: { ease: 'power3.out' } });
        fly(transition, false, 0);
        transition.from(sheets[0], { clipPath: 'inset(35% 5% 35% round 60px)', opacity: 0, duration: .4 }, .29);
        transition.from(sheets.slice(1), { ...pose(0), opacity: 0, stagger: .04, duration: .43, ease: 'back.out(1.4)' }, .38);
        transition.from(controls, { opacity: 0, duration: .26 }, .5);
        reveal(transition, .49);
    }

    function finish() {
        source.style.visibility = '';
        modal.close();
        document.body.classList.remove('modal-open');
        opener.focus({ preventScroll: true });
        transition = null;
        if (gsap) gsap.set(controls, { clearProps: 'opacity' });
    }

    function close() {
        if (closing || !modal.open) return;
        closing = true;
        drag = null;
        modal.classList.remove('dragging', 'ready');
        transition?.progress(1);
        if (!animate()) return finish();
        gsap.killTweensOf(sheets);
        const old = sheets[current];
        select(0);
        arrange();
        const tl = transition = gsap.timeline({ onComplete: finish, defaults: { ease: 'power2.inOut' } });
        if (old !== sheets[0]) {
            old.style.zIndex = 5;
            old.classList.add('outgoing');
            tl.to(old, { rotation: 8, y: 20, opacity: 0, duration: .2 });
        }
        const delay = old === sheets[0] ? 0 : .14;
        tl.to(controls, { opacity: 0, duration: .14 }, 0)
            .to(sheets.slice(1), { ...pose(0), opacity: 0, duration: .2 }, 0)
            .to(sheets[0], { clipPath: 'inset(35% 5% 35% round 60px)', opacity: 0, duration: .27 }, delay);
        fly(tl, true, delay);
    }

    function turn(step) {
        if (closing || !step || drag) return;
        transition?.progress(1);
        const old = sheets[current];
        const focused = old.contains(document.activeElement);
        select((current + step + sheets.length) % sheets.length);
        if (focused) sheets[current].firstElementChild.focus({ preventScroll: true });
        if (!animate()) return arrange();
        gsap.killTweensOf(sheets);
        const side = -Math.sign(step);
        old.classList.add('outgoing');
        old.style.zIndex = 5;
        const tl = transition = gsap.timeline({ defaults: { ease: 'power3.out' } });
        tl.to(old, {
            x: side * modal.offsetWidth * .89, y: 35, rotation: side * 16,
            opacity: 0, duration: .25, ease: 'power2.in'
        }).call(() => {
            old.classList.remove('outgoing');
            old.style.zIndex = 4 - depth(sheets.indexOf(old));
        }).to(old, { ...pose(depth(sheets.indexOf(old))), opacity: 1, duration: .29 });
        sheets.forEach((sheet, i) => {
            if (sheet !== old) tl.to(sheet, { ...pose(depth(i)), opacity: 1, duration: .4 }, .05);
        });
        reveal(tl, .17);
    }

    function fan(expanded) {
        if (!modal.open || closing || drag || (transition && transition.progress() < 1) || !animate()) return;
        sheets.forEach((sheet, i) => {
            if (i !== current) gsap.to(sheet, { ...pose(depth(i), expanded), overwrite: 'auto', duration: .35 });
        });
    }
    modal.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') fan(true); });
    modal.addEventListener('pointerleave', () => fan(false));
    modal.addEventListener('pointerdown', event => {
        swiped = false;
        if (event.button || !event.isPrimary || closing || event.target.closest('button') || !event.target.closest('.deck-sheet')) return;
        transition?.progress(1);
        drag = { id: event.pointerId, x: event.clientX, y: event.clientY, dx: 0 };
    });
    modal.addEventListener('pointermove', e => {
        if (drag?.id !== e.pointerId) return;
        const dx = e.clientX - drag.x;
        if (!drag.dx) {
            const dy = e.clientY - drag.y;
            if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 7) { drag = null; return; }
            if (Math.abs(dx) < 7) return;
            swiped = true;
            modal.setPointerCapture(e.pointerId);
            modal.classList.add('dragging');
        }
        drag.dx = dx;
        if (animate()) gsap.set(sheets[current], { x: dx * .8, rotation: dx / modal.offsetWidth * 14 });
    });
    function release(event) {
        // Touch starts with implicit capture on the child before the dialog takes over.
        if (event.type === 'lostpointercapture' && event.target !== modal) return;
        if (drag?.id !== event.pointerId) return;
        const { dx } = drag;
        drag = null;
        modal.classList.remove('dragging');
        if (!dx) return;
        if (event.type === 'pointerup' && Math.abs(dx) > modal.offsetWidth * .16) turn(-Math.sign(dx));
        else if (animate()) gsap.to(sheets[current], { ...pose(0), duration: .38, ease: 'back.out(1.7)', overwrite: true });
    }
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) window.addEventListener(type, release);
    modal.addEventListener('click', event => {
        const button = event.target.closest('button');
        if (button?.dataset.step) turn(Number(button.dataset.step));
        else if (button?.parentElement === dots) turn([...dots.children].indexOf(button) - current);
        else if (event.target === modal && !swiped) {
            const rect = modal.getBoundingClientRect();
            if (event.clientX < rect.left || event.clientX > rect.right ||
                event.clientY < rect.top || event.clientY > rect.bottom) close();
        }
    });
    modal.addEventListener('keydown', event => {
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
        event.preventDefault();
        turn(event.key === 'ArrowRight' ? 1 : -1);
    });
    modal.addEventListener('cancel', event => { event.preventDefault(); close(); });
    closeButton.addEventListener('click', close);

    function resetMotion() {
        if (!modal.open) return;
        transition?.progress(1);
        if (!modal.open) return;
        drag = null;
        modal.classList.remove('dragging');
        gsap?.killTweensOf(sheets);
        arrange();
    }
    motion.addEventListener('change', resetMotion);
    window.addEventListener('resize', resetMotion);
    document.querySelectorAll('.project-card').forEach(card => {
        const button = card.querySelector('.case-link');
        button.setAttribute('aria-haspopup', 'dialog');
        button.addEventListener('click', () => open(card, button, card.querySelector('.project-card-img-wrapper')));
    });
    const story = document.querySelector('.story-project');
    story?.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        open(document.getElementById('rtr-case').content.firstElementChild, story, story);
    });
})();
