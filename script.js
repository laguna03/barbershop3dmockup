(() => {
    'use strict';

    const video = document.getElementById('bg-video');
    const progressBar = document.getElementById('progress-bar');
    const heroLayer = document.getElementById('hero-layer');
    const techLayer = document.getElementById('tech-layer');
    const reserveLayer = document.getElementById('reserve-layer');

    // ===== 1. Mobile Viewport Height Fix =====
    function setViewportHeight() {
        document.documentElement.style.setProperty('--vh', `${window.innerHeight * 0.01}px`);
    }
    setViewportHeight();
    window.addEventListener('resize', setViewportHeight, { passive: true });
    window.addEventListener('orientationchange', setViewportHeight, { passive: true });

    // ===== 2. Lenis Smooth Scroll =====
    const lenis = new Lenis({
        duration: 1.0,
        touchMultiplier: 1.2,
        wheelMultiplier: 1.0,
        smoothWheel: true,
        smoothTouch: true
    });

    // ===== 3. Layer Management =====
    let currentActiveLayer = null;

    function setActiveLayer(layer) {
        if (currentActiveLayer === layer) return;
        currentActiveLayer = layer;
        [heroLayer, techLayer, reserveLayer].forEach((l) => {
            if (l === layer) {
                l.classList.add('active');
            } else {
                l.classList.remove('active');
            }
        });
    }

    function updateLayers(progress) {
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

    // ===== 4. High-Performance Video Scrubbing =====
    const CLIP_START = 0;
    const CLIP_END = 7;
    const CLIP_DURATION = CLIP_END - CLIP_START;

    let targetTime = CLIP_START;
    let isSeeking = false;
    let pendingTime = null;
    let scrollProgress = 0;

    if (video) {
        video.muted = true;
        video.defaultMuted = true;
        video.playsInline = true;
        video.controls = false;
        video.setAttribute('webkit-playsinline', 'true');
        video.setAttribute('playsinline', 'true');
        video.setAttribute('x5-playsinline', 'true');
        video.setAttribute('disablepictureinpicture', 'true');
        video.setAttribute('disableremoteplayback', 'true');
        video.setAttribute('controlslist', 'nodownload nofullscreen noremoteplayback noplaybackrate');
    }

    function applyVideoTime(time) {
        if (!video || video.readyState < 1) return;

        if (video.seeking) {
            pendingTime = time;
            return;
        }

        if (Math.abs(video.currentTime - time) > 0.012) {
            if (typeof video.fastSeek === 'function') {
                video.fastSeek(time);
            } else {
                video.currentTime = time;
            }
        }
    }

    if (video) {
        video.addEventListener('loadedmetadata', () => {
            video.pause();
            video.currentTime = CLIP_START;
        });

        video.addEventListener('seeked', () => {
            isSeeking = false;
            if (pendingTime !== null) {
                const nextTime = pendingTime;
                pendingTime = null;
                applyVideoTime(nextTime);
            }
        });

        video.addEventListener('seeking', () => {
            isSeeking = true;
        });

        // Prevent any autoplay/native playback; video should only advance via scroll.
        video.addEventListener('play', () => video.pause());
        video.pause();
    }

    // ===== 5. Synchronized Render Loop =====
    lenis.on('scroll', (e) => {
        scrollProgress = e.progress;
        if (progressBar) {
            progressBar.style.transform = `scaleX(${scrollProgress})`;
        }
        updateLayers(scrollProgress);
    });

    let lastTime = 0;

    function renderLoop(time) {
        lenis.raf(time);

        if (lastTime === 0) lastTime = time;
        const delta = Math.min((time - lastTime) / 1000, 0.1);
        lastTime = time;

        const desiredTime = CLIP_START + scrollProgress * CLIP_DURATION;
        const diff = desiredTime - targetTime;

        if (Math.abs(diff) > 0.002) {
            const lerpFactor = Math.min(1, delta * 12);
            targetTime += diff * lerpFactor;
            applyVideoTime(targetTime);
        }

        requestAnimationFrame(renderLoop);
    }

    requestAnimationFrame(renderLoop);

    // Initial setup
    setActiveLayer(heroLayer);
    updateLayers(0);
    if (progressBar) {
        progressBar.style.transform = 'scaleX(0)';
    }
})();