(() => {
    'use strict';

    const video = document.getElementById('bg-video');
    const progressBar = document.getElementById('progress-bar');

    // ===== 1. Ajuste de altura móvil =====
    function setViewportHeight() {
        document.documentElement.style.setProperty('--vh', `${window.innerHeight * 0.01}px`);
    }
    setViewportHeight();
    window.addEventListener('resize', setViewportHeight, { passive: true });
    window.addEventListener('orientationchange', setViewportHeight, { passive: true });

    // ===== 2. Lenis smooth scroll =====
    const lenis = new Lenis({ duration: 1.2, touchMultiplier: 1.5 });

    function rafTime(time) {
        lenis.raf(time * 1000);
        requestAnimationFrame(rafTime);
    }
    requestAnimationFrame(rafTime);

    // ===== 3. Video scrubbing con mapeo de scroll =====
    const CLIP_START = 0;
    const CLIP_END = 7;

    function clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    }

    function getScrollProgress() {
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        if (maxScroll <= 0) return 0;
        return clamp(window.scrollY / maxScroll, 0, 1);
    }

    function updateProgressBar(progress) {
        if (!progressBar) return;
        progressBar.style.width = `${(progress * 100).toFixed(2)}%`;
    }

    function handleScroll() {
        const progress = getScrollProgress();
        updateProgressBar(progress);
        updateLayers(progress);
    }

    function handleResize() {
        handleScroll();
    }

    let isSeeking = false;
    let lastFrameTime = 0;
    let seekingTimeout = null;

    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';

    function initializeVideoPosition() {
        if (!video || !video.readyState) return;
        video.pause();
        video.currentTime = CLIP_START;
    }

    video.addEventListener('loadedmetadata', () => {
        initializeVideoPosition();
    });

    video.addEventListener('seeking', () => {
        isSeeking = true;
        clearTimeout(seekingTimeout);
        seekingTimeout = setTimeout(() => {
            isSeeking = false;
        }, 400);
    });

    video.addEventListener('seeked', () => {
        isSeeking = false;
        clearTimeout(seekingTimeout);
    });

    video.addEventListener('canplay', () => {
        video.play().then(() => {
            video.pause();
            initializeVideoPosition();
        }).catch(() => {
            initializeVideoPosition();
        });
    });

    function animateVideo(timestamp) {
        if (lastFrameTime === 0) lastFrameTime = timestamp;

        const delta = Math.min((timestamp - lastFrameTime) / 1000, 0.1);
        lastFrameTime = timestamp;

        const progress = getScrollProgress();
        const targetTime = CLIP_START + progress * (CLIP_END - CLIP_START);

        if (!isSeeking && video && video.readyState >= 2) {
            const diff = targetTime - video.currentTime;
            if (Math.abs(diff) > 0.008) {
                const lerpFactor = Math.min(1, delta * 14);
                video.currentTime += diff * lerpFactor;
            }
        }

        updateProgressBar(progress);
        updateLayers(progress);
        requestAnimationFrame(animateVideo);
    }

    requestAnimationFrame(animateVideo);
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });

    // ===== 4. Visibilidad de capas =====
    const heroLayer = document.getElementById('hero-layer');
    const techLayer = document.getElementById('tech-layer');
    const reserveLayer = document.getElementById('reserve-layer');

    function setActiveLayer(layer) {
        [heroLayer, techLayer, reserveLayer].forEach((l) => {
            if (l === layer) l.classList.add('active');
            else l.classList.remove('active');
        });
    }

    function updateLayers(progress = getScrollProgress()) {
        const heroEnd = 0.36;
        const reserveStart = 0.80;

        if (progress < heroEnd) {
            setActiveLayer(heroLayer);
        } else if (progress < reserveStart) {
            setActiveLayer(techLayer);
        } else {
            setActiveLayer(reserveLayer);
        }
    }

    setActiveLayer(heroLayer);
    updateLayers(0);
    updateProgressBar(0);
})();