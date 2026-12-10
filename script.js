(function initSnow() {
    const canvas = document.getElementById('particle-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const toggleBtn = document.getElementById('snow-toggle');
    const toggleLabel = document.getElementById('snow-toggle-label');

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;
    let snowEnabled = true;

    function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = width + 'px';
        canvas.style.height = height + 'px';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener('resize', resize);

    const layerConfigs = [
        { count: 55, rMin: 0.5, rMax: 1.0, vyMin: 0.16, vyMax: 0.34, alphaMin: 0.14, alphaMax: 0.3, parallax: 0.08, bokeh: false },
        { count: 45, rMin: 1.1, rMax: 1.9, vyMin: 0.38, vyMax: 0.72, alphaMin: 0.32, alphaMax: 0.6, parallax: 0.2, bokeh: false },
        { count: 16, rMin: 2.3, rMax: 3.8, vyMin: 0.65, vyMax: 1.15, alphaMin: 0.18, alphaMax: 0.36, parallax: 0.38, bokeh: true }
    ];

    const scaleFactor = Math.min(width / 1280, 1.15);
    const flakes = [];

    layerConfigs.forEach(cfg => {
        const count = Math.max(8, Math.floor(cfg.count * scaleFactor));
        for (let i = 0; i < count; i++) {
            flakes.push({
                x: Math.random() * width,
                y: Math.random() * height,
                r: cfg.rMin + Math.random() * (cfg.rMax - cfg.rMin),
                vy: cfg.vyMin + Math.random() * (cfg.vyMax - cfg.vyMin),
                vx: 0,
                swayAmp: 0.15 + Math.random() * 0.45,
                swayPhase: Math.random() * Math.PI * 2,
                swaySpeed: 0.004 + Math.random() * 0.012,
                baseAlpha: cfg.alphaMin + Math.random() * (cfg.alphaMax - cfg.alphaMin),
                shimmerPhase: Math.random() * Math.PI * 2,
                shimmerSpeed: 0.01 + Math.random() * 0.02,
                parallax: cfg.parallax,
                bokeh: cfg.bokeh,
                tint: Math.random() > 0.72 ? '186, 230, 253' : '248, 250, 252'
            });
        }
    });

    let mouse = { x: -1000, y: -1000, vx: 0, vy: 0 };
    let lastScrollY = window.scrollY;
    let scrollDelta = 0;
    let time = 0;

    window.addEventListener('mousemove', (e) => {
        if (mouse.x > -500) {
            mouse.vx = (e.clientX - mouse.x) * 0.12;
            mouse.vy = (e.clientY - mouse.y) * 0.08;
        }
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    }, { passive: true });

    window.addEventListener('mouseleave', () => {
        mouse.x = -1000;
        mouse.y = -1000;
        mouse.vx = 0;
        mouse.vy = 0;
    });

    window.addEventListener('scroll', () => {
        const currentY = window.scrollY;
        scrollDelta += (currentY - lastScrollY);
        lastScrollY = currentY;
    }, { passive: true });

    if (toggleBtn && toggleLabel) {
        toggleBtn.addEventListener('click', () => {
            snowEnabled = !snowEnabled;
            canvas.style.opacity = snowEnabled ? '1' : '0';
            toggleLabel.textContent = snowEnabled ? 'Snow: On' : 'Snow: Off';
            toggleBtn.classList.toggle('is-off', !snowEnabled);
        });
    }

    function animate() {
        if (!snowEnabled) {
            requestAnimationFrame(animate);
            return;
        }

        time += 0.008;
        const globalWind = Math.sin(time * 0.65) * 0.28 + Math.sin(time * 0.23) * 0.18;
        const frameScroll = scrollDelta * 0.35;
        scrollDelta *= 0.65;
        mouse.vx *= 0.88;
        mouse.vy *= 0.88;

        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < flakes.length; i++) {
            const f = flakes[i];
            f.swayPhase += f.swaySpeed;
            f.shimmerPhase += f.shimmerSpeed;

            const dx = f.x - mouse.x;
            const dy = f.y - mouse.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < 19600 && distSq > 1) {
                const dist = Math.sqrt(distSq);
                const influence = (1 - dist / 140);
                f.vx += ((dx / dist) * 0.14 + mouse.vx * 0.04) * influence;
            }

            f.vx *= 0.96;
            f.x += Math.sin(f.swayPhase) * f.swayAmp + globalWind * (0.4 + f.parallax) + f.vx;
            f.y += f.vy - frameScroll * f.parallax;

            if (f.y > height + 10) {
                f.y = -10;
                f.x = Math.random() * width;
            } else if (f.y < -12) {
                f.y = height + 8;
                f.x = Math.random() * width;
            }
            if (f.x > width + 10) f.x = -10;
            if (f.x < -10) f.x = width + 10;

            const alpha = Math.max(0.05, f.baseAlpha + Math.sin(f.shimmerPhase) * 0.08);

            if (f.bokeh) {
                const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 2.2);
                grad.addColorStop(0, `rgba(${f.tint}, ${alpha})`);
                grad.addColorStop(0.5, `rgba(${f.tint}, ${alpha * 0.45})`);
                grad.addColorStop(1, `rgba(${f.tint}, 0)`);
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.arc(f.x, f.y, f.r * 2.2, 0, Math.PI * 2);
                ctx.fill();
            } else {
                ctx.fillStyle = `rgba(${f.tint}, ${alpha})`;
                ctx.beginPath();
                ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        requestAnimationFrame(animate);
    }

    animate();
})();

(function initCursorFrost() {
    const el = document.getElementById('cursor-frost');
    if (!el) return;

    window.addEventListener('mousemove', (e) => {
        el.style.setProperty('--cx', e.clientX + 'px');
        el.style.setProperty('--cy', e.clientY + 'px');
    }, { passive: true });
})();

(function initScrollProgress() {
    const bar = document.getElementById('scroll-progress');
    if (!bar) return;

    window.addEventListener('scroll', () => {
        const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = totalHeight > 0 ? (window.scrollY / totalHeight) * 100 : 0;
        bar.style.width = Math.min(progress, 100) + '%';
    }, { passive: true });
})();

(function initNav() {
    const links = document.querySelectorAll('.nav-link[href^="#"]');
    const sectionMap = new Map();

    links.forEach(link => {
        const href = link.getAttribute('href');
        if (!sectionMap.has(href)) {
            const target = document.querySelector(href);
            if (target) sectionMap.set(href, target);
        }
    });

    const sections = Array.from(sectionMap.values());

    function update() {
        let current = sections[0] ? sections[0].id : '';
        sections.forEach(sec => {
            const rect = sec.getBoundingClientRect();
            if (rect.top <= window.innerHeight * 0.35) {
                current = sec.id;
            }
        });

        if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 50) {
            current = sections[sections.length - 1].id;
        }

        links.forEach(link => {
            const href = link.getAttribute('href');
            const isActive = href === '#' + current;
            const wasActive = link.classList.contains('active');
            link.classList.toggle('active', isActive);
            if (isActive && !wasActive && window.innerWidth <= 960 && link.closest('.mobile-nav')) {
                const navInner = document.querySelector('.mobile-nav-inner');
                if (navInner) {
                    navInner.scrollTo({
                        left: link.offsetLeft - (navInner.offsetWidth / 2) + (link.offsetWidth / 2),
                        behavior: 'smooth'
                    });
                }
            }
        });
    }

    window.addEventListener('scroll', update, { passive: true });
    update();
})();

(function initReveal() {
    const items = document.querySelectorAll('.fade-in');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08 });

    items.forEach(el => observer.observe(el));
})();

(function initCertModal() {
    const certData = {
        cka: {
            title: 'Certified Kubernetes Administrator (CKA)',
            issuer: 'Cloud Native Computing Foundation (CNCF)',
            issued: 'Aug 2025',
            expires: 'Aug 2027',
            credId: 'LF-qbgrceh5fy',
            verifyUrl: 'https://training.linuxfoundation.org/certification/verify/'
        },
        aws: {
            title: 'AWS Certified Cloud Practitioner (CLF-C02)',
            issuer: 'Amazon Web Services (AWS)',
            issued: 'May 2024',
            expires: 'May 2027',
            credId: '3cf3ef0fff794607a329cd61e8b793fd',
            verifyUrl: 'https://cp.certmetrics.com/amazon/en/public/verify/credential'
        }
    };

    const backdrop = document.getElementById('cert-modal-backdrop');
    const closeBtn = document.getElementById('modal-close-btn');
    const titleEl = document.getElementById('modal-cert-title');
    const issuerEl = document.getElementById('modal-cert-issuer');
    const issueDateEl = document.getElementById('modal-issue-date');
    const expiryDateEl = document.getElementById('modal-expiry-date');
    const credIdEl = document.getElementById('modal-cred-id');
    const verifyLinkEl = document.getElementById('modal-verify-link');
    const verifyLinkTextEl = document.getElementById('modal-verify-link-text');
    const copyBtn = document.getElementById('modal-copy-btn');
    const copyBtnText = document.getElementById('copy-btn-text');

    if (!backdrop || !titleEl) return;

    function openModal(key) {
        const data = certData[key];
        if (!data) return;

        titleEl.textContent = data.title;
        issuerEl.textContent = data.issuer;
        issueDateEl.textContent = data.issued;
        expiryDateEl.textContent = data.expires;
        credIdEl.textContent = data.credId;

        verifyLinkEl.href = data.verifyUrl;
        verifyLinkTextEl.textContent = data.verifyUrl;

        copyBtnText.textContent = 'Copy';
        backdrop.classList.add('active');
        backdrop.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function closeModal() {
        backdrop.classList.remove('active');
        backdrop.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    document.querySelectorAll('.cert-clickable').forEach(item => {
        item.addEventListener('click', () => {
            const key = item.getAttribute('data-cert');
            openModal(key);
        });

        item.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                const key = item.getAttribute('data-cert');
                openModal(key);
            }
        });
    });

    if (closeBtn) {
        closeBtn.addEventListener('click', closeModal);
    }

    backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) {
            closeModal();
        }
    });

    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && backdrop.classList.contains('active')) {
            closeModal();
        }
    });

    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            const code = credIdEl.textContent;
            navigator.clipboard.writeText(code).then(() => {
                copyBtnText.textContent = 'Copied!';
                setTimeout(() => {
                    copyBtnText.textContent = 'Copy';
                }, 2000);
            }).catch(() => {
                copyBtnText.textContent = 'Copied!';
            });
        });
    }
})();

(function initVisitorCounter() {
    const el = document.getElementById('visitor-count');
    if (!el) return;

    fetch('https://slmsw6wyo2.execute-api.eu-north-1.amazonaws.com/count')
        .then(res => {
            if (!res.ok) throw new Error(res.status);
            return res.json();
        })
        .then(data => {
            el.textContent = Number(data.count).toLocaleString();
        })
        .catch(() => {
            el.textContent = '1,420+';
        });
})();
