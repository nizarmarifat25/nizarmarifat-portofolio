// Shortcuts share one window. The full biography and stack stay in page order.
(() => {
    'use strict';

    const desktop = document.querySelector('.os-screen');
    const workspace = desktop.querySelector('.os-workspace');
    const panel = desktop.querySelector('.os-window');
    const bar = panel.querySelector('.title-bar');
    const maximize = bar.querySelector('.maximize');
    const shortcuts = [...desktop.querySelectorAll('[data-panel]')];
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const draggable = matchMedia('(min-width: 901px) and (pointer: fine)');
    const skills = panel.querySelector('.os-skills');
    skills.append(document.querySelector('#stack .stack-tags').cloneNode(true));
    let drag;

    function resetPosition() {
        drag = null;
        panel.style.left = '';
        panel.style.top = '';
    }

    function expand(active) {
        resetPosition();
        panel.classList.toggle('expanded', active);
        panel.scrollTop = 0;
        desktop.querySelector('.os-icons').inert = active;
        maximize.setAttribute('aria-pressed', String(active));
        maximize.setAttribute('aria-label', active ? 'Restore window size' : 'Maximize window');
    }

    function showPanel(name) {
        expand(false);
        panel.hidden = !name;
        shortcuts.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.panel === name)));
        if (!name) return;
        panel.querySelector('.os-profile').hidden = name !== 'profile';
        skills.hidden = name !== 'skills';
        bar.querySelector('.filename').textContent = name === 'skills' ? 'Skills.txt' : 'About.txt';
        if (!motion.matches) panel.animate([
            { opacity: .3, scale: '.94' }, { opacity: 1, scale: '1' }
        ], { duration: 240, easing: 'cubic-bezier(.15,.9,.3,1.2)' });
    }

    shortcuts.forEach(button => button.addEventListener('click', () => showPanel(button.dataset.panel)));
    maximize.addEventListener('click', () => expand(!panel.classList.contains('expanded')));
    bar.querySelector('.minimize').addEventListener('click', () => {
        const last = shortcuts.find(button => button.getAttribute('aria-pressed') === 'true');
        showPanel(null);
        last?.focus({ preventScroll: true });
    });
    document.querySelector('a[href="#about"]').addEventListener('click', () => showPanel('profile'));
    desktop.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            if (panel.classList.contains('expanded')) expand(false);
            else showPanel('profile');
        }
    });
    draggable.addEventListener('change', () => expand(false));
    window.addEventListener('resize', resetPosition);

    bar.addEventListener('pointerdown', event => {
        if (!draggable.matches || event.button || event.target.closest('button') || panel.classList.contains('expanded')) return;
        const frame = workspace.getBoundingClientRect();
        const rect = panel.getBoundingClientRect();
        const left = parseFloat(panel.style.left) || 0;
        const top = parseFloat(panel.style.top) || 0;
        drag = {
            x: event.clientX - left, y: event.clientY - top,
            minX: left + desktop.querySelector('.os-icons').getBoundingClientRect().right + 6 - rect.left,
            maxX: left + frame.right - rect.right - 14,
            minY: top + frame.top - rect.top + 6,
            maxY: top + frame.bottom - rect.bottom - 14
        };
        bar.setPointerCapture(event.pointerId);
    });
    bar.addEventListener('pointermove', event => {
        if (!drag) return;
        panel.style.left = Math.max(drag.minX, Math.min(drag.maxX, event.clientX - drag.x)) + 'px';
        panel.style.top = Math.max(drag.minY, Math.min(drag.maxY, event.clientY - drag.y)) + 'px';
    });
    bar.addEventListener('lostpointercapture', () => { drag = null; });
})();
