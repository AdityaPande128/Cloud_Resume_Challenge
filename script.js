(function initIntro() {
    const screen = document.getElementById('intro-screen');
    if (!screen) return;

    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
        screen.classList.add('is-done');
        return;
    }

    document.body.classList.add('intro-active');
    let dismissed = false;

    function dismiss() {
        if (dismissed) return;
        dismissed = true;
        screen.classList.add('is-exiting');
        document.body.classList.remove('intro-active');
        setTimeout(() => {
            screen.classList.add('is-done');
        }, 920);
    }

    const timer = setTimeout(dismiss, 2850);

    screen.addEventListener('click', () => {
        clearTimeout(timer);
        dismiss();
    });

    window.addEventListener('keydown', () => {
        clearTimeout(timer);
        dismiss();
    }, { once: true });
})();

(function initSnowSystem() {
    const bgCanvas = document.getElementById('particle-canvas');
    const fgCanvas = document.getElementById('snow-overlay-canvas');
    if (!bgCanvas || !fgCanvas) return;

    const bgCtx = bgCanvas.getContext('2d');
    const fgCtx = fgCanvas.getContext('2d');
    const toggleBtn = document.getElementById('snow-toggle');
    const toggleLabel = document.getElementById('snow-toggle-label');
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;
    let snowEnabled = !prefersReduced;

    const cardEls = Array.from(document.querySelectorAll('.apple-panel, .cert-tile'));
    const cardDrifts = [];

    function createDriftForCard(el) {
        const rect = el.getBoundingClientRect();
        const isTile = el.classList.contains('cert-tile');
        const inset = isTile ? 14 : 20;
        const usableW = Math.max(40, rect.width - inset * 2);
        const binSize = 7;
        const binsCount = Math.max(12, Math.floor(usableW / binSize));
        const heights = new Float32Array(binsCount);
        const maxH = isTile ? 7.5 : 11.5;

        for (let i = 0; i < binsCount; i++) {
            const t = i / (binsCount - 1);
            const edgeTaper = Math.sin(t * Math.PI);
            const wave = Math.sin(i * 0.42) * 0.35 + Math.cos(i * 0.19) * 0.25;
            heights[i] = Math.max(0, (3.2 + wave * 2.2) * Math.pow(edgeTaper, 0.45));
        }

        return {
            el,
            inset,
            binsCount,
            heights,
            maxH,
            isTile
        };
    }

    function rebuildDrifts() {
        cardDrifts.length = 0;
        cardEls.forEach(el => {
            cardDrifts.push(createDriftForCard(el));
        });
    }

    function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;

        [bgCanvas, fgCanvas].forEach(c => {
            c.width = Math.floor(width * dpr);
            c.height = Math.floor(height * dpr);
            c.style.width = width + 'px';
            c.style.height = height + 'px';
        });

        bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        fgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        rebuildDrifts();
    }

    resize();
    window.addEventListener('resize', resize);

    const scaleFactor = Math.min(width / 1280, 1.15);
    const bgFlakes = [];
    const fgFlakes = [];
    const puffParticles = [];

    const bgCount = Math.max(24, Math.floor(62 * scaleFactor));
    for (let i = 0; i < bgCount; i++) {
        bgFlakes.push({
            x: Math.random() * width,
            y: Math.random() * height,
            r: 0.55 + Math.random() * 0.95,
            vy: 0.18 + Math.random() * 0.32,
            swayAmp: 0.12 + Math.random() * 0.3,
            swayPhase: Math.random() * Math.PI * 2,
            swaySpeed: 0.004 + Math.random() * 0.01,
            baseAlpha: 0.15 + Math.random() * 0.28,
            shimmerPhase: Math.random() * Math.PI * 2,
            shimmerSpeed: 0.01 + Math.random() * 0.02,
            parallax: 0.08,
            tint: Math.random() > 0.72 ? '186, 230, 253' : '248, 250, 252'
        });
    }

    const fgCount = Math.max(30, Math.floor(72 * scaleFactor));
    for (let i = 0; i < fgCount; i++) {
        const isBokeh = i < Math.floor(fgCount * 0.2);
        fgFlakes.push({
            x: Math.random() * width,
            y: Math.random() * height,
            r: isBokeh ? (2.2 + Math.random() * 1.4) : (1.1 + Math.random() * 1.1),
            vy: isBokeh ? (0.68 + Math.random() * 0.5) : (0.45 + Math.random() * 0.45),
            vx: 0,
            swayAmp: 0.18 + Math.random() * 0.42,
            swayPhase: Math.random() * Math.PI * 2,
            swaySpeed: 0.006 + Math.random() * 0.012,
            baseAlpha: isBokeh ? (0.2 + Math.random() * 0.2) : (0.4 + Math.random() * 0.38),
            shimmerPhase: Math.random() * Math.PI * 2,
            shimmerSpeed: 0.012 + Math.random() * 0.02,
            parallax: isBokeh ? 0.34 : 0.2,
            bokeh: isBokeh,
            tint: Math.random() > 0.7 ? '186, 230, 253' : '248, 250, 252'
        });
    }

    function spawnPuff(x, y, vxBase, vyBase, count) {
        for (let i = 0; i < count; i++) {
            if (puffParticles.length > 220) break;
            const angle = Math.random() * Math.PI * 2;
            const speed = 0.6 + Math.random() * 2.1;
            puffParticles.push({
                x: x + (Math.random() - 0.5) * 8,
                y: y + (Math.random() - 0.5) * 4,
                vx: Math.cos(angle) * speed + vxBase * 0.35,
                vy: -Math.abs(Math.sin(angle) * speed) - 0.4 + vyBase * 0.2,
                r: 0.9 + Math.random() * 1.6,
                alpha: 0.75 + Math.random() * 0.25,
                life: 1,
                decay: 0.016 + Math.random() * 0.016,
                tint: Math.random() > 0.5 ? '224, 242, 254' : '255, 255, 255'
            });
        }
    }

    let mouse = { x: -1000, y: -1000, vx: 0, vy: 0 };
    let lastScrollY = window.scrollY;
    let scrollDelta = 0;
    let time = 0;

    window.addEventListener('mousemove', (e) => {
        if (mouse.x > -500) {
            mouse.vx = Math.max(-18, Math.min(18, (e.clientX - mouse.x) * 0.45));
            mouse.vy = Math.max(-18, Math.min(18, (e.clientY - mouse.y) * 0.35));
        }
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
        if (!e.touches || !e.touches.length) return;
        const t = e.touches[0];
        if (mouse.x > -500) {
            mouse.vx = Math.max(-18, Math.min(18, (t.clientX - mouse.x) * 0.45));
            mouse.vy = Math.max(-18, Math.min(18, (t.clientY - mouse.y) * 0.35));
        }
        mouse.x = t.clientX;
        mouse.y = t.clientY;
    }, { passive: true });

    window.addEventListener('touchend', () => {
        mouse.x = -1000;
        mouse.y = -1000;
        mouse.vx = 0;
        mouse.vy = 0;
    }, { passive: true });

    window.addEventListener('mouseleave', () => {
        mouse.x = -1000;
        mouse.y = -1000;
        mouse.vx = 0;
        mouse.vy = 0;
    });

    window.addEventListener('click', (e) => {
        if (!snowEnabled) return;
        if (e.target.closest('#intro-screen') || e.target.closest('#cert-modal-card')) return;
        spawnPuff(e.clientX, e.clientY, 0, -0.6, 12);
    });

    window.addEventListener('scroll', () => {
        const currentY = window.scrollY;
        scrollDelta += (currentY - lastScrollY);
        lastScrollY = currentY;
    }, { passive: true });

    if (toggleBtn && toggleLabel) {
        toggleBtn.addEventListener('click', () => {
            snowEnabled = !snowEnabled;
            const op = snowEnabled ? '1' : '0';
            bgCanvas.style.opacity = op;
            fgCanvas.style.opacity = op;
            toggleLabel.textContent = snowEnabled ? 'Snow: On' : 'Snow: Off';
            toggleBtn.classList.toggle('is-off', !snowEnabled);
        });
    }

    function depositSnow(drift, binIdx, amount) {
        const n = drift.binsCount;
        for (let k = -2; k <= 2; k++) {
            const idx = binIdx + k;
            if (idx >= 1 && idx < n - 1) {
                const weight = k === 0 ? 1 : (Math.abs(k) === 1 ? 0.65 : 0.25);
                const t = idx / (n - 1);
                const cap = drift.maxH * Math.pow(Math.sin(t * Math.PI), 0.35);
                drift.heights[idx] = Math.min(cap, drift.heights[idx] + amount * weight);
            }
        }
    }

    function brushSnow(drift, rect, mx, my, mvx, mvy) {
        const left = rect.left + drift.inset;
        const right = rect.right - drift.inset;
        const usableW = right - left;
        if (usableW <= 0) return;
        if (mx < left - 24 || mx > right + 24) return;
        if (my < rect.top - 28 || my > rect.top + 20) return;

        const centerBin = Math.floor(((mx - left) / usableW) * drift.binsCount);
        const radiusBins = 4;
        let brushedTotal = 0;

        for (let k = -radiusBins; k <= radiusBins; k++) {
            const idx = centerBin + k;
            if (idx >= 0 && idx < drift.binsCount) {
                const distRatio = 1 - Math.abs(k) / (radiusBins + 1);
                const removed = Math.min(drift.heights[idx], distRatio * 2.1);
                if (removed > 0.15) {
                    drift.heights[idx] -= removed;
                    brushedTotal += removed;
                }
            }
        }

        if (brushedTotal > 0.6) {
            const puffCount = Math.min(7, Math.ceil(brushedTotal * 0.9));
            spawnPuff(mx, rect.top - 2, mvx, mvy - 1.2, puffCount);
        }
    }

    function relaxDrift(drift) {
        const h = drift.heights;
        const n = drift.binsCount;
        for (let i = 1; i < n - 1; i++) {
            const avg = (h[i - 1] + h[i] * 2 + h[i + 1]) * 0.25;
            h[i] += (avg - h[i]) * 0.04;
        }
    }

    function drawDrift(drift, rect) {
        const left = rect.left + drift.inset;
        const right = rect.right - drift.inset;
        const usableW = right - left;
        const topY = rect.top + 1;
        const n = drift.binsCount;
        const h = drift.heights;

        if (usableW <= 10) return;

        let maxPresent = 0;
        for (let i = 0; i < n; i++) {
            if (h[i] > maxPresent) maxPresent = h[i];
        }
        if (maxPresent < 0.25) return;

        fgCtx.save();
        fgCtx.beginPath();
        fgCtx.moveTo(left, topY);

        for (let i = 0; i < n; i++) {
            const px = left + (i / (n - 1)) * usableW;
            const py = topY - h[i];
            if (i === 0) {
                fgCtx.lineTo(px, py);
            } else {
                const prevX = left + ((i - 1) / (n - 1)) * usableW;
                const prevY = topY - h[i - 1];
                const midX = (prevX + px) * 0.5;
                const midY = (prevY + py) * 0.5;
                fgCtx.quadraticCurveTo(prevX, prevY, midX, midY);
            }
        }

        fgCtx.lineTo(right, topY);
        fgCtx.closePath();

        const grad = fgCtx.createLinearGradient(0, topY - drift.maxH - 2, 0, topY + 2);
        grad.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
        grad.addColorStop(0.55, 'rgba(226, 240, 255, 0.9)');
        grad.addColorStop(1, 'rgba(186, 230, 253, 0.65)');

        fgCtx.shadowColor = 'rgba(186, 230, 253, 0.35)';
        fgCtx.shadowBlur = 8;
        fgCtx.fillStyle = grad;
        fgCtx.fill();
        fgCtx.restore();
    }

    function animate() {
        if (!snowEnabled) {
            requestAnimationFrame(animate);
            return;
        }

        time += 0.008;
        const globalWind = Math.sin(time * 0.65) * 0.26 + Math.sin(time * 0.23) * 0.16;
        const frameScroll = scrollDelta * 0.32;
        scrollDelta *= 0.65;
        mouse.vx *= 0.86;
        mouse.vy *= 0.86;

        bgCtx.clearRect(0, 0, width, height);
        fgCtx.clearRect(0, 0, width, height);

        for (let i = 0; i < bgFlakes.length; i++) {
            const f = bgFlakes[i];
            f.swayPhase += f.swaySpeed;
            f.shimmerPhase += f.shimmerSpeed;
            f.x += Math.sin(f.swayPhase) * f.swayAmp + globalWind * 0.45;
            f.y += f.vy - frameScroll * f.parallax;

            if (f.y > height + 8) { f.y = -8; f.x = Math.random() * width; }
            else if (f.y < -10) { f.y = height + 6; f.x = Math.random() * width; }
            if (f.x > width + 8) f.x = -8;
            if (f.x < -8) f.x = width + 8;

            const alpha = Math.max(0.05, f.baseAlpha + Math.sin(f.shimmerPhase) * 0.07);
            bgCtx.fillStyle = `rgba(${f.tint}, ${alpha})`;
            bgCtx.beginPath();
            bgCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            bgCtx.fill();
        }

        const navBarEl = document.getElementById('apple-nav');
        const navBottom = navBarEl ? navBarEl.getBoundingClientRect().bottom : 52;
        const visibleDrifts = [];
        const modalOpen = document.getElementById('cert-modal-backdrop')?.classList.contains('active');
        if (!modalOpen) {
            for (let i = 0; i < cardDrifts.length; i++) {
                const d = cardDrifts[i];
                const rect = d.el.getBoundingClientRect();
                if (rect.top > navBottom && rect.top < height + 20 && rect.width > 0) {
                    visibleDrifts.push({ drift: d, rect });
                    brushSnow(d, rect, mouse.x, mouse.y, mouse.vx, mouse.vy);
                    relaxDrift(d);
                }
            }
        }

        fgCtx.save();
        fgCtx.beginPath();
        fgCtx.rect(0, navBottom, width, height - navBottom);
        fgCtx.clip();

        for (let i = 0; i < visibleDrifts.length; i++) {
            drawDrift(visibleDrifts[i].drift, visibleDrifts[i].rect);
        }

        fgCtx.restore();

        for (let i = 0; i < fgFlakes.length; i++) {
            const f = fgFlakes[i];
            f.swayPhase += f.swaySpeed;
            f.shimmerPhase += f.shimmerSpeed;

            const dx = f.x - mouse.x;
            const dy = f.y - mouse.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < 19600 && distSq > 1) {
                const dist = Math.sqrt(distSq);
                const influence = 1 - dist / 140;
                f.vx += ((dx / dist) * 0.14 + mouse.vx * 0.045) * influence;
            }

            f.vx *= 0.95;
            f.x += Math.sin(f.swayPhase) * f.swayAmp + globalWind * (0.45 + f.parallax) + f.vx;
            f.y += f.vy - frameScroll * f.parallax;

            let landed = false;
            if (!f.bokeh && f.y > 54) {
                for (let j = 0; j < visibleDrifts.length; j++) {
                    const { drift, rect } = visibleDrifts[j];
                    const left = rect.left + drift.inset;
                    const right = rect.right - drift.inset;
                    if (f.x >= left && f.x <= right) {
                        const binIdx = Math.min(
                            drift.binsCount - 1,
                            Math.max(0, Math.floor(((f.x - left) / (right - left)) * drift.binsCount))
                        );
                        const surfaceY = rect.top - drift.heights[binIdx];
                        if (f.y >= surfaceY - 2 && f.y <= rect.top + 5) {
                            depositSnow(drift, binIdx, 0.42);
                            landed = true;
                            break;
                        }
                    }
                }
            }

            if (landed || f.y > height + 10) {
                f.y = -8 - Math.random() * 20;
                f.x = Math.random() * width;
                f.vx = 0;
            } else if (f.y < -25) {
                f.y = height + 8;
                f.x = Math.random() * width;
            }
            if (f.x > width + 10) f.x = -10;
            if (f.x < -10) f.x = width + 10;

            const alpha = Math.max(0.06, f.baseAlpha + Math.sin(f.shimmerPhase) * 0.08);
            if (f.bokeh) {
                const grad = fgCtx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 2.2);
                grad.addColorStop(0, `rgba(${f.tint}, ${alpha})`);
                grad.addColorStop(0.5, `rgba(${f.tint}, ${alpha * 0.4})`);
                grad.addColorStop(1, `rgba(${f.tint}, 0)`);
                fgCtx.fillStyle = grad;
                fgCtx.beginPath();
                fgCtx.arc(f.x, f.y, f.r * 2.2, 0, Math.PI * 2);
                fgCtx.fill();
            } else {
                fgCtx.fillStyle = `rgba(${f.tint}, ${alpha})`;
                fgCtx.beginPath();
                fgCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
                fgCtx.fill();
            }
        }

        for (let i = puffParticles.length - 1; i >= 0; i--) {
            const p = puffParticles[i];
            p.vy += 0.045;
            p.vx *= 0.97;
            p.x += p.vx;
            p.y += p.vy;
            p.life -= p.decay;

            if (p.life <= 0) {
                puffParticles.splice(i, 1);
                continue;
            }

            fgCtx.fillStyle = `rgba(${p.tint}, ${(p.alpha * p.life).toFixed(3)})`;
            fgCtx.beginPath();
            fgCtx.arc(p.x, p.y, p.r * (0.5 + p.life * 0.5), 0, Math.PI * 2);
            fgCtx.fill();
        }

        requestAnimationFrame(animate);
    }

    animate();
})();

(function initCursorAndCardInteractions() {
    const frostEl = document.getElementById('cursor-frost');
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (frostEl) {
        window.addEventListener('mousemove', (e) => {
            frostEl.style.setProperty('--cx', e.clientX + 'px');
            frostEl.style.setProperty('--cy', e.clientY + 'px');
        }, { passive: true });
    }

    if (prefersReduced) return;

    const panels = document.querySelectorAll('.apple-panel');
    panels.forEach(panel => {
        panel.addEventListener('mousemove', (e) => {
            if (window.innerWidth <= 640) return;
            const rect = panel.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            panel.style.setProperty('--mx', x + 'px');
            panel.style.setProperty('--my', y + 'px');

            const rx = ((y / rect.height) - 0.5) * -2.6;
            const ry = ((x / rect.width) - 0.5) * 2.6;
            panel.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-2px)`;
        });

        panel.addEventListener('mouseleave', () => {
            panel.style.transform = '';
        });
    });
})();

(function initScrollChoreography() {
    const bar = document.getElementById('scroll-progress');
    const heroStage = document.getElementById('hero-stage');
    const scrollCue = document.getElementById('scroll-cue');
    const scalePanels = document.querySelectorAll('[data-scroll-scale]');
    const chapters = Array.from(document.querySelectorAll('.chapter'));
    const navLinks = document.querySelectorAll('.nav-link[href^="#"]');
    const dotLinks = document.querySelectorAll('.chapter-dot[href^="#"]');
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let ticking = false;

    function updateScroll() {
        ticking = false;
        const scrollY = window.scrollY;
        const vh = window.innerHeight;
        const totalHeight = document.documentElement.scrollHeight - vh;

        if (bar) {
            const progress = totalHeight > 0 ? (scrollY / totalHeight) * 100 : 0;
            bar.style.width = Math.min(progress, 100) + '%';
        }

        if (!prefersReduced && heroStage) {
            const heroProgress = Math.min(Math.max(scrollY / (vh * 0.75), 0), 1);
            const scale = 1 - heroProgress * 0.08;
            const translateY = -heroProgress * 60;
            const opacity = 1 - heroProgress * 1.15;
            heroStage.style.transform = `translateY(${translateY}px) scale(${scale})`;
            heroStage.style.opacity = Math.max(0, opacity);
        }

        if (scrollCue) {
            scrollCue.style.opacity = scrollY > 60 ? '0' : '1';
        }

        if (!prefersReduced && window.innerWidth > 640) {
            scalePanels.forEach(panel => {
                if (!panel.classList.contains('is-visible') || panel.matches(':hover')) return;
                const rect = panel.getBoundingClientRect();
                const centerOffset = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
                const clamped = Math.min(Math.abs(centerOffset), 1);
                const scale = 1 - clamped * 0.025;
                panel.style.transform = `scale(${scale.toFixed(4)})`;
            });
        }

        let currentId = chapters[0] ? chapters[0].id : 'hero';
        chapters.forEach(sec => {
            const rect = sec.getBoundingClientRect();
            if (rect.top <= vh * 0.4) {
                currentId = sec.id;
            }
        });
        if (vh + scrollY >= document.body.scrollHeight - 60 && chapters.length) {
            currentId = chapters[chapters.length - 1].id;
        }

        navLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === '#' + currentId);
        });
        dotLinks.forEach(dot => {
            dot.classList.toggle('active', dot.getAttribute('href') === '#' + currentId);
        });
    }

    window.addEventListener('scroll', () => {
        if (!ticking) {
            ticking = true;
            requestAnimationFrame(updateScroll);
        }
    }, { passive: true });

    updateScroll();
})();

(function initRevealsAndCounters() {
    const revealEls = document.querySelectorAll('[data-reveal]');

    function animateCounter(el) {
        const target = parseFloat(el.getAttribute('data-count'));
        if (isNaN(target)) return;
        const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
        const suffix = el.getAttribute('data-suffix') || '';
        const useComma = el.getAttribute('data-comma') === 'true';
        const duration = 1100;
        const startTime = performance.now();

        function step(now) {
            const progress = Math.min((now - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 4);
            const current = target * eased;
            let formatted = decimals > 0 ? current.toFixed(decimals) : Math.round(current).toString();
            if (useComma) {
                formatted = Number(formatted).toLocaleString();
            }
            el.textContent = formatted + suffix;
            if (progress < 1) {
                requestAnimationFrame(step);
            }
        }

        requestAnimationFrame(step);
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                const counters = entry.target.querySelectorAll('[data-count]');
                counters.forEach(c => {
                    if (!c.dataset.counted) {
                        c.dataset.counted = 'true';
                        animateCounter(c);
                    }
                });
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.14 });

    revealEls.forEach(el => observer.observe(el));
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
