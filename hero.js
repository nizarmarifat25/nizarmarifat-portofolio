// A single scrubbed canvas takes the portrait from the grid into the computer.
(() => {
    'use strict';

    const hero = document.getElementById('hero');
    const { gsap, ScrollTrigger } = window;
    if (!hero || !gsap || !ScrollTrigger || !CSS.supports('clip-path', 'inset(0 round 1px)')) return;

    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add({
        animate: '(prefers-reduced-motion: no-preference) and (min-height: 480px)',
        compact: '(max-width: 700px)',
        tablet: '(min-width: 701px) and (max-aspect-ratio: 1/1)'
    }, context => {
        const { animate, compact, tablet } = context.conditions;
        if (!animate) return;
        const sticky = hero.querySelector('.story-sticky');
        const stage = hero.querySelector('.hero-stage');
        const board = hero.querySelector('.hero-board');
        const fill = hero.querySelector('.hero-fill');
        const cover = hero.querySelector('.cover');
        const heading = cover.querySelector('h1');
        const actions = cover.querySelector('.cover-actions');
        const portrait = hero.querySelector('.portrait');
        const cards = [...board.querySelectorAll('.location, .tools, .tenure')];
        const boot = hero.querySelector('.boot-scene');
        const machine = boot.querySelector('.machine');
        const viewport = hero.querySelector('.os-viewport');
        const desktop = hero.querySelector('.os-screen');
        const anchor = hero.querySelector('#about');

        // The anchor must stay in document space, even while the stage is sticky.
        hero.append(anchor);
        hero.classList.add('disassemble');

        let extra, clip, center, zoom, exits, lines, typeScale, screen, travel;
        function measure() {
            hero.style.setProperty('--hero-width', document.documentElement.clientWidth + 'px');
            const width = stage.offsetWidth;
            const height = stage.offsetHeight;
            const left = board.offsetLeft;
            const top = board.offsetTop;
            const frameHeight = boot.offsetHeight + top + parseFloat(getComputedStyle(board).gap);
            extra = Math.max(0, height - frameHeight);
            hero.style.setProperty('--extra', extra + 'px');
            travel = hero.offsetHeight - sticky.offsetHeight;

            // Use untransformed layout coordinates, including after a resize mid-scroll.
            const start = compact || tablet ? portrait : cover;
            const radius = getComputedStyle(cover).borderTopLeftRadius;
            const right = width - left - start.offsetLeft - start.offsetWidth;
            const bottom = height - top - start.offsetTop - start.offsetHeight;
            clip = `inset(${top + start.offsetTop}px ${right}px ${bottom}px ${left + start.offsetLeft}px round ${radius})`;

            const cx = board.offsetWidth / 2;
            const cy = board.offsetHeight / 2;
            exits = cards.map(card => {
                const dx = card.offsetLeft + card.offsetWidth / 2 - cx;
                const dy = card.offsetTop + card.offsetHeight / 2 - cy;
                if (tablet) {
                    const x = width - card.offsetLeft + card.offsetHeight * .25;
                    return { x, y: x * (dy / dx - .54) };
                }
                const distance = height - top - card.offsetTop + card.offsetWidth * .22;
                return { x: distance * dx / Math.max(dy, 1), y: distance };
            });
            const targetY = (frameHeight - top) / 2 + extra;
            center = {
                x: cx - portrait.offsetLeft - portrait.offsetWidth / 2,
                y: targetY - portrait.offsetTop - portrait.offsetHeight / 2
            };
            zoom = compact ? 1.03 : Math.max(1.04, Math.min(1.55, (frameHeight - top) * .9 / portrait.offsetHeight));

            const stretch = heading.getBoundingClientRect().width / heading.offsetWidth;
            const lineHeight = heading.offsetHeight / 2;
            const baseline = targetY - heading.offsetTop - lineHeight;
            const gutter = width * .032;
            const side = (width - portrait.offsetWidth * zoom) / 2;
            typeScale = (side - 1.65 * gutter) / (heading.offsetWidth * stretch);
            lines = [
                { x: (gutter - left - heading.offsetLeft) / stretch, y: baseline - lineHeight * .37 },
                { x: (width - side + gutter * .65 - left - heading.offsetLeft) / stretch, y: baseline + lineHeight * .37 }
            ];

            // Aperture in nizar-computer.svg: x=72, y=54, w=456, h=312 (600-unit viewBox).
            const unit = machine.offsetWidth / 600;
            const mid = boot.offsetHeight / 2 - 90 * unit;
            const w = desktop.offsetWidth;
            const h = desktop.offsetHeight;
            const sx = 456 * unit / w;
            const sy = 312 * unit / h;
            const magnification = Math.max(1 / sx, 1 / sy);
            // The bezel always scales uniformly. Crop the wallpaper to its moving
            // aperture so narrow screens never stretch the machine or desktop.
            screen = {
                size: Math.max(sx, sy),
                magnification,
                // Separate numeric insets keep both scroll directions identical,
                // even when the browser shortens matching CSS inset values.
                edge: w / 2 - 228 * unit,
                top: mid - 156 * unit,
                bottom: h - mid - 156 * unit,
                finalX: Math.min(0, w / 2 - 228 * unit * magnification),
                finalY: Math.min(0, h / 2 - 156 * unit * magnification),
                bezel: 24 * unit,
                offset: mid - h / 2,
                portraitY: extra + mid - portrait.offsetTop - portrait.offsetHeight / 2,
                portraitScale: 291 * unit / Math.max(portrait.offsetWidth, portrait.offsetHeight)
            };
        }
        measure();

        const duration = 2.65;
        const scene = gsap.timeline({
            defaults: { ease: 'power2.inOut', duration: 1 },
            scrollTrigger: {
                trigger: hero,
                start: () => 'top+=' + extra + ' top',
                end: () => '+=' + travel,
                scrub: true,
                invalidateOnRefresh: true,
                onRefreshInit: measure,
                onUpdate({ progress }) {
                    const time = progress * duration;
                    actions.inert = time > .3;
                    for (const card of cards) card.inert = time > .6;
                    desktop.inert = time < 2.46;
                }
            }
        });
        desktop.inert = scene.scrollTrigger.progress * duration < 2.46;

        scene.fromTo(fill, { clipPath: () => clip }, {
            clipPath: () => `inset(${extra}px 0px 0px 0px round 0px)`, duration: .9
        }, 0);
        scene.to(actions, { y: 36, autoAlpha: 0, duration: .3, ease: 'power1.in' }, 0);
        scene.to(cover.querySelector('.role'), { y: -32, autoAlpha: 0, duration: .32, ease: 'power1.in' }, 0);
        cards.forEach((card, i) => {
            scene.to(card, {
                x: () => exits[i].x, y: () => exits[i].y,
                rotation: [-13, 6, 14][i], duration: .65, ease: 'power1.in'
            }, i === 1 ? .04 : 0);
        });
        if (compact || tablet) {
            scene.to(cover, { yPercent: -110, rotation: -5, autoAlpha: 0, duration: .66 }, 0);
        } else {
            [...heading.children].forEach((line, i) => {
                scene.to(line, {
                    x: () => lines[i].x, y: () => lines[i].y,
                    transformOrigin: 'left center', scale: () => typeScale, duration: .94
                }, .06);
                scene.to(line, { xPercent: i ? 75 : -75, autoAlpha: 0, duration: .42 }, 1.02);
            });
        }
        scene.to(portrait, {
            x: () => center.x, y: () => center.y, scale: () => zoom,
            rotation: -4, borderRadius: '36%'
        }, 0);
        scene.to(portrait.querySelector('.stamp svg'), { xPercent: 24, yPercent: -15, rotation: 345, scale: .88 }, 0);
        scene.to(portrait.querySelector('.sparkles'), { transformOrigin: 'center', xPercent: -38, yPercent: -25, rotation: 25, scale: 1.12 }, 0);
        scene.to(portrait.querySelector('.rays'), { xPercent: 12, yPercent: 12 }, 0);
        scene.to(portrait.querySelector('.scribble'), { xPercent: -13, yPercent: 5 }, 0);

        // Dock the original portrait, then replace it with the live desktop.
        scene.fromTo(machine, { y: () => boot.offsetHeight, rotation: 8, scale: .7 }, {
            y: 0, rotation: 0, scale: 1, duration: .59, ease: 'power2.out'
        }, 1.02);
        scene.to(portrait, {
            y: () => screen.portraitY, scale: () => screen.portraitScale,
            rotation: 0, borderRadius: '18%', duration: .59
        }, 1.02);
        scene.to(board, { autoAlpha: 0, duration: .14 }, 1.68);
        scene.fromTo(viewport, { autoAlpha: 0 }, { autoAlpha: 1, duration: .14 }, 1.68);

        scene.fromTo(viewport, {
            '--aperture-top': () => screen.top + 'px',
            '--aperture-bottom': () => screen.bottom + 'px',
            '--aperture-x': () => screen.edge + 'px',
            '--bezel': () => screen.bezel + 'px',
            '--os-size': () => screen.size,
            '--os-offset': () => screen.offset + 'px'
        }, {
            '--aperture-top': () => screen.finalY.toFixed(2) + 'px',
            '--aperture-bottom': () => screen.finalY.toFixed(2) + 'px',
            '--aperture-x': () => screen.finalX.toFixed(2) + 'px',
            '--bezel': () => screen.bezel * screen.magnification + 'px',
            '--os-size': () => screen.size * screen.magnification,
            '--os-offset': '0px',
            duration: .7
        }, 1.82);
        scene.to(machine, {
            scale: () => screen.magnification, y: () => -screen.offset, duration: .7
        }, 1.82);
        scene.to(fill, { opacity: 0, duration: .36 }, 2.07);
        scene.to(machine, { autoAlpha: 0, duration: .18 }, 2.34);
        scene.from(desktop.querySelector('.os-bar'), {
            yPercent: -100, autoAlpha: 0, duration: .19, ease: 'power2.out'
        }, 2.3);
        scene.from(desktop.querySelectorAll('.os-icons > *'), {
            y: 20, autoAlpha: 0, stagger: .035, duration: .2, ease: 'power2.out'
        }, 2.28);
        scene.from(desktop.querySelector('.os-window'), {
            y: 45, scale: .78, autoAlpha: 0, duration: .37, ease: 'back.out(1.25)'
        }, 2.22);
        scene.from(desktop.querySelectorAll('.os-headline, .lead, .snapshot, .story-link'), {
            y: 20, opacity: 0, stagger: .045, duration: .215, ease: 'power2.out'
        }, duration - .35);

        // Resolve an incoming About link after the responsive spacer exists.
        if (location.hash === '#about' && document.readyState !== 'complete') {
            anchor.scrollIntoView({ behavior: 'instant' });
        }
        return () => {
            sticky.insertBefore(anchor, viewport);
            hero.classList.remove('disassemble');
            hero.style.removeProperty('--hero-width');
            hero.style.removeProperty('--extra');
            desktop.inert = actions.inert = false;
            for (const card of cards) card.inert = false;
        };
    });
})();

// Keep the original text accessible and let the document scroll naturally.
(() => {
    const story = document.querySelector('.story-print');
    const { gsap, ScrollTrigger } = window;
    if (!story || !gsap || !ScrollTrigger) return;

    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        const lines = [...story.querySelectorAll('.story-line')];
        const phrases = story.querySelectorAll('.story-line > span:not(.story-year, .story-world)');
        for (const phrase of phrases) {
            const words = phrase.textContent.split(' ');
            phrase.replaceChildren();
            words.forEach((word, i) => {
                const span = document.createElement('span');
                span.textContent = word;
                if (i) phrase.append(' ');
                phrase.append(span);
            });
        }
        const reading = gsap.timeline({
            scrollTrigger: {
                trigger: story,
                start: 'top 85%',
                end: 'top 27%',
                scrub: true,
                invalidateOnRefresh: true
            }
        });
        lines.forEach((line, index) => {
            reading.from(line.querySelectorAll(':scope > span > span'), {
                color: '#746f65', duration: .48, stagger: .15, ease: 'none'
            }, index);
        });
        reading.from('.story-year', { scale: .62, rotation: -15, duration: .78, ease: 'back.out(2)' }, .2);
        reading.from('.story-world svg', { rotation: -155, duration: 1.6, ease: 'none', transformOrigin: '50% 50%' }, .56);
        reading.from('.story-project', { scale: .7, rotation: 7, duration: .8, ease: 'power2.out' }, 1.94);
        reading.from('.story-script path', { strokeDashoffset: 1, duration: .9, ease: 'power1.inOut' }, 3.22);

        return () => {
            for (const phrase of phrases) phrase.textContent = phrase.textContent;
        };
    });
})();
