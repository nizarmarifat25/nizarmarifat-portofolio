function openModal(cardElement) {
            const imgSrc = cardElement.querySelector('.project-card-image').getAttribute('src');
            const title = cardElement.querySelector('h3').innerText;
            const eyebrow = cardElement.querySelector('.meta-eyebrow').innerHTML;
            const desc = cardElement.querySelector('.meta-desc').innerHTML;
            const features = cardElement.querySelector('.meta-features').innerHTML;

            let tagsHtml = '';
            const metaTags = cardElement.querySelector('.meta-tags');
            if (metaTags) {
                tagsHtml = metaTags.innerHTML;
            } else {
                tagsHtml = cardElement.querySelector('.stack-tags').innerHTML;
            }

            document.getElementById('modal-img').src = imgSrc;
            document.getElementById('modal-title').innerText = title;
            document.getElementById('modal-eyebrow').innerHTML = eyebrow;
            document.getElementById('modal-desc').innerHTML = desc;
            document.getElementById('modal-features').innerHTML = features;
            document.getElementById('modal-tags').innerHTML = tagsHtml;

            document.getElementById('project-modal').classList.add('active');
            document.body.classList.add('modal-open');
        }

        function closeModal(event) {
            if (event) event.stopPropagation();
            document.getElementById('project-modal').classList.remove('active');
            document.body.classList.remove('modal-open');
        }

        document.addEventListener('keydown', function (event) {
            if (event.key === "Escape") {
                closeModal();
            }
        });

        document.addEventListener('DOMContentLoaded', function () {
            const slider = document.getElementById('projectSlider');
            if (slider) {
                const prevBtn = document.getElementById('prevBtn');
                const nextBtn = document.getElementById('nextBtn');

                // Scroll amount (card width + gap approx)
                const scrollAmount = 410;

            if (nextBtn) {
                nextBtn.addEventListener('click', () => {
                    slider.scrollBy({ left: scrollAmount, behavior: 'smooth' });
                });
            }

            if (prevBtn) {
                prevBtn.addEventListener('click', () => {
                    slider.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
                });
            }

            // ── TOUCH SWIPE SUPPORT (Mobile) ──────────────────────────────
            let touchStartX = 0;
            let touchStartScrollLeft = 0;

            slider.addEventListener('touchstart', (e) => {
                touchStartX = e.touches[0].clientX;
                touchStartScrollLeft = slider.scrollLeft;
            }, { passive: true });

            slider.addEventListener('touchmove', (e) => {
                const dx = touchStartX - e.touches[0].clientX;
                slider.scrollLeft = touchStartScrollLeft + dx;
            }, { passive: true });

            // ── CONTINUOUS AUTO-SCROLL SLIDER ────────────────────────
            let isDragging = false;
            let dragStartX = 0;
            let dragStartScrollLeft = 0;
            let dragDistance = 0;
            let autoScrollReq;
            let scrollSpeed = 0.8; // Kecepatan scroll (pixels per frame)
            let scrollDirection = 1; // 1 ke kanan, -1 ke kiri
            let isHovered = false;

            function autoScrollLoop() {
                if (!isDragging && !isHovered) {
                    slider.scrollLeft += scrollSpeed * scrollDirection;

                    // Cek mentok buat putar balik (ping-pong)
                    if (slider.scrollLeft >= (slider.scrollWidth - slider.clientWidth - 1)) {
                        scrollDirection = -1; // Balik kiri
                    } else if (slider.scrollLeft <= 1) {
                        scrollDirection = 1; // Balik kanan
                    }
                }
                autoScrollReq = requestAnimationFrame(autoScrollLoop);
            }

            // Mulai auto scroll
            autoScrollReq = requestAnimationFrame(autoScrollLoop);

            // Pause auto-scroll pas dihover
            slider.addEventListener('mouseenter', () => isHovered = true);
            slider.addEventListener('mouseleave', () => {
                isHovered = false;
                // Pastikan arahnya sinkron sama posisi scroll pas dilepas
                if (slider.scrollLeft <= 1) scrollDirection = 1;
                else if (slider.scrollLeft >= (slider.scrollWidth - slider.clientWidth - 1)) scrollDirection = -1;
            });

            slider.addEventListener('mousedown', (e) => {
                isDragging = true;
                dragStartX = e.clientX;
                dragStartScrollLeft = slider.scrollLeft;
                dragDistance = 0;
                slider.style.cursor = 'grabbing';
                slider.style.userSelect = 'none';
            });

            document.addEventListener('mousemove', (e) => {
                if (!isDragging) return;
                const dx = dragStartX - e.clientX;
                dragDistance = Math.abs(dx);
                slider.scrollLeft = dragStartScrollLeft + dx;
            });

            document.addEventListener('mouseup', (e) => {
                if (!isDragging) return;
                isDragging = false;
                slider.style.cursor = 'grab';
                slider.style.userSelect = '';

                // Kalau jarak drag > 5px, cancel click biar modal gak kepicu pas drag
                if (dragDistance > 5) {
                    e.stopPropagation();
                    const cancelClick = (ev) => {
                        ev.stopPropagation();
                        ev.preventDefault();
                        slider.removeEventListener('click', cancelClick, true);
                    };
                    slider.addEventListener('click', cancelClick, true);
                }
            });

            slider.style.cursor = 'grab';
        }
        });

        // ── SCROLL REVEAL ────────────────────────────────────────────────
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, { threshold: 0.15 });

        document.querySelectorAll('.reveal, .timeline-item-v2').forEach(el => revealObserver.observe(el));

        // ── ANIMATED STAT COUNTERS ───────────────────────────────────────
        function animateCounter(el) {
            const target = parseInt(el.dataset.target, 10);
            const duration = 1200;
            const step = Math.ceil(duration / (target * 16));
            let current = 0;
            const timer = setInterval(() => {
                current++;
                el.textContent = current + '+';
                if (current >= target) {
                    el.textContent = target + '+';
                    clearInterval(timer);
                }
            }, step);
        }

        const statsObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.querySelectorAll('.stat-number').forEach(animateCounter);
                    statsObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.4 });

        const aboutStats = document.querySelector('.about-stats');
        if (aboutStats) statsObserver.observe(aboutStats);

        // ── SCROLL PROGRESS BAR & NAVBAR SCROLL ──────────────────────────
        const progressBar = document.getElementById('scroll-progress');
        const navbar = document.getElementById('navbar');
        window.addEventListener('scroll', () => {
            const total = document.documentElement.scrollHeight - window.innerHeight;
            const progress = (window.scrollY / total) * 100;
            progressBar.style.width = progress + '%';

            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        }, { passive: true });

        // ── NAVBAR ACTIVE LINK HIGHLIGHT ──────────────────────────────────
        const sections = document.querySelectorAll('section');
        const navLinks = document.querySelectorAll('.nav-link');

        const navObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    navLinks.forEach(link => {
                        link.classList.remove('active');
                        if (link.getAttribute('href') === '#' + entry.target.id) {
                            link.classList.add('active');
                        }
                    });
                }
            });
        }, { threshold: 0.3 }); // Adjust threshold as needed based on section height

        sections.forEach(section => {
            if (section.id) navObserver.observe(section);
        });

        // ── MOBILE MENU TOGGLE ────────────────────────────────────────────
        const hamburger = document.getElementById('hamburgerMenu');
        const navLinksContainer = document.querySelector('.nav-links');
        const navbarEl = document.getElementById('navbar');

        if (hamburger) {
            hamburger.addEventListener('click', () => {
                hamburger.classList.toggle('active');
                navbarEl.classList.toggle('menu-open');
                navLinksContainer.classList.toggle('active');
            });

            navLinks.forEach(item => {
                item.addEventListener('click', () => {
                    hamburger.classList.remove('active');
                    navbarEl.classList.remove('menu-open');
                    navLinksContainer.classList.remove('active');
                });
            });
        }

        // ── MOUSE PARALLAX (HERO) ─────────────────────────────────────────
        const hero = document.getElementById('hero');
        const parallaxEls = hero ? hero.querySelectorAll('[data-parallax]') : [];

        hero && hero.addEventListener('mousemove', (e) => {
            const rect = hero.getBoundingClientRect();
            const cx = rect.width / 2;
            const cy = rect.height / 2;
            const dx = e.clientX - rect.left - cx;
            const dy = e.clientY - rect.top - cy;

            parallaxEls.forEach(el => {
                const factor = parseFloat(el.dataset.parallax);
                if (el.classList.contains('hero-image-wrapper')) {
                    // photo: preserve translateX(-50%) centering
                    el.style.transform = `translateX(calc(-50% + ${dx * factor}px)) translateY(${dy * factor}px)`;
                } else if (el.classList.contains('hero-anim-bg-text')) {
                    // NIZAR bg text: only translateY centering, horizontal handled by width:100% + text-align:center
                    el.style.transform = `translateY(calc(-50% + ${dy * factor}px)) translateX(${dx * factor}px)`;
                } else {
                    el.style.transform = `translate(${dx * factor}px, ${dy * factor}px)`;
                }
            });
        }, { passive: true });

        hero && hero.addEventListener('mouseleave', () => {
            parallaxEls.forEach(el => {
                el.style.transition = 'transform 0.8s ease';
                if (el.classList.contains('hero-image-wrapper')) {
                    el.style.transform = 'translateX(-50%)';
                } else if (el.classList.contains('hero-anim-bg-text')) {
                    el.style.transform = 'translateY(-50%)';
                } else {
                    el.style.transform = '';
                }
                setTimeout(() => { el.style.transition = ''; }, 800);
            });
        });

        // ── CURSOR SPOTLIGHT ──────────────────────────────────────────────
        const spotlight = document.getElementById('heroSpotlight');
        hero && hero.addEventListener('mousemove', (e) => {
            const rect = hero.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            spotlight.style.background = `radial-gradient(circle 380px at ${x}px ${y}px,
                rgba(181, 60, 75, 0.15) 0%, transparent 70%)`;
        }, { passive: true });

        hero && hero.addEventListener('mouseleave', () => {
            spotlight.style.background = `radial-gradient(circle 300px at 50% 50%,
                rgba(181, 60, 75, 0.08) 0%, transparent 70%)`;
        });

        // ── CYCLING TEXT HIGHLIGHT ────────────────────────────────────────
        const cycleWords = document.querySelectorAll('.cycle-word');
        let cycleIndex = 0;
        if (cycleWords.length) {
            setInterval(() => {
                cycleWords[cycleIndex].classList.remove('active');
                cycleIndex = (cycleIndex + 1) % cycleWords.length;
                cycleWords[cycleIndex].classList.add('active');
            }, 2000);
        }

        // ── COPY EMAIL ────────────────────────────────────────────────────
        function copyEmail(e) {
            if (e) e.preventDefault();
            const email = "nizarmarifat253@gmail.com";
            navigator.clipboard.writeText(email).then(() => {
                const toast = document.getElementById('toast');
                toast.classList.add('show');
                setTimeout(() => {
                    toast.classList.remove('show');
                }, 3000);
            }).catch(err => {
                console.error('Failed to copy email: ', err);
            });
        }
