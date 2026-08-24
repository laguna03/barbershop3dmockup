(() => {
    'use strict';

    // ===== 1. Ajuste de altura móvil =====
    function setViewportHeight() {
        document.documentElement.style.setProperty('--vh', `${window.innerHeight * 0.01}px`);
    }
    setViewportHeight();
    window.addEventListener('resize', setViewportHeight);
    window.addEventListener('orientationchange', setViewportHeight);

    // ===== 2. Lenis smooth scroll =====
    const lenis = new Lenis({ duration: 1.2, touchMultiplier: 1.5 });

    function rafTime(time) {
        lenis.raf(time * 1000);
        requestAnimationFrame(rafTime);
    }
    requestAnimationFrame(rafTime);

    // ===== 3. Video scrubbing avanzado (con bucle RAF) =====
    const video = document.getElementById('bg-video');
    const CLIP_START = 0;
    const CLIP_END = 7; // duración de tu video

    video.muted = true;
    video.play().then(() => video.pause()).catch(() => {});

    let isSeeking = false;
    let lastFrameTime = 0;
    let seekingTimeout = null;

    video.addEventListener('seeking', () => {
        isSeeking = true;
        clearTimeout(seekingTimeout);
        seekingTimeout = setTimeout(() => { isSeeking = false; }, 400);
    });

    video.addEventListener('seeked', () => {
        isSeeking = false;
        clearTimeout(seekingTimeout);
    });

    video.addEventListener('loadedmetadata', () => {
        video.currentTime = CLIP_START;
        video.pause();
    });

    function getScrollProgress() {
        const scrollY = window.scrollY;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        return maxScroll > 0 ? scrollY / maxScroll : 0;
    }

    // Bucle principal de animación (video + capas)
    function animateVideo(timestamp) {
        if (lastFrameTime === 0) lastFrameTime = timestamp;
        let delta = (timestamp - lastFrameTime) / 1000;
        delta = Math.min(delta, 0.1);
        lastFrameTime = timestamp;

        const progress = getScrollProgress();
        const targetTime = CLIP_START + progress * (CLIP_END - CLIP_START);

        if (!isSeeking) {
            const currentTime = video.currentTime;
            const diff = targetTime - currentTime;
            const lerpFactor = Math.min(1, delta * 14);
            video.currentTime = currentTime + diff * lerpFactor;
        }

        updateLayers(progress);
        requestAnimationFrame(animateVideo);
    }

    requestAnimationFrame(animateVideo);

    // ===== 4. Visibilidad de capas =====
    const heroLayer = document.getElementById('hero-layer');
    const techLayer = document.getElementById('tech-layer');
    const reserveLayer = document.getElementById('reserve-layer');

    function setActiveLayer(layer) {
        [heroLayer, techLayer, reserveLayer].forEach(l => {
            if (l === layer) l.classList.add('active');
            else l.classList.remove('active');
        });
    }

    function updateLayers(progress = getScrollProgress()) {
        // Umbrales:
        // Hero: 0% – 28.57% (0–2s)
        // Tech: 28.57% – 80% (2–5.6s) → larga
        // Reserve: 80% – 100% (5.6–7s)

        const heroEnd = 0.2857;       // 2/7 ≈ 0.2857
        const reserveStart = 0.80;    // 5.6/7 = 0.80

        if (progress < heroEnd) {
            setActiveLayer(heroLayer);
        } else if (progress < reserveStart) {
            setActiveLayer(techLayer);
        } else {
            setActiveLayer(reserveLayer);
        }
    }

    // Listeners pasivos
    window.addEventListener('scroll', () => {}, { passive: true });
    window.addEventListener('resize', () => {}, { passive: true });

    // Estado inicial
    setActiveLayer(heroLayer);
    updateLayers(0);
})();