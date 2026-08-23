(() => {
    'use strict';

    // Fix mobile viewport height (100vh includes browser UI on mobile browsers)
    function setViewportHeight() {
        document.documentElement.style.setProperty('--vh', `${window.innerHeight * 0.01}px`);
    }
    setViewportHeight();
    window.addEventListener('resize', setViewportHeight);
    window.addEventListener('orientationchange', setViewportHeight);

    // 1. Lenis smooth scroll
    const lenis = new Lenis({ duration: 1.2, touchMultiplier: 1.5 });
    function raf(time) {
        lenis.raf(time * 1000);
        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // 2. Video scrubbing (with ScrollTrigger)
    const video = document.getElementById('bg-video');
    const CLIP_START = 0;
    const CLIP_END = 7; // set to your video's duration

    video.muted = true;
    video.play().then(() => video.pause()).catch(() => {});

    video.addEventListener('loadedmetadata', () => {
        video.currentTime = CLIP_START;
        video.pause();
    });

    // ScrollTrigger maps scroll progress to video time
    ScrollTrigger.create({
        trigger: '#scroll-container',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1,
        onUpdate: (self) => {
            const progress = self.progress;
            const targetTime = CLIP_START + progress * (CLIP_END - CLIP_START);
            // Smoothly update video time
            video.currentTime += (targetTime - video.currentTime) * 0.15;
        }
    });

    // 3. Layer visibility based on scroll progress (no ScrollTrigger needed)
    const heroLayer = document.getElementById('hero-layer');
    const techLayer = document.getElementById('tech-layer');
    const reserveLayer = document.getElementById('reserve-layer');

    function setActiveLayer(layer) {
        [heroLayer, techLayer, reserveLayer].forEach(l => {
            if (l === layer) {
                l.classList.add('active');
            } else {
                l.classList.remove('active');
            }
        });
    }

    function updateLayers() {
        const scrollY = window.scrollY;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const progress = maxScroll > 0 ? scrollY / maxScroll : 0;

        // Thresholds based on video timeline:
        // 0–2s => 0–28.57%
        // 2–4.3s => 28.57%–61.43%
        // 4.3–7s => 61.43%–100%
        const heroEnd = 2 / 7;      // ≈ 0.2857
        const reserveStart = 4.3 / 7; // ≈ 0.6143

        if (progress < heroEnd) {
            setActiveLayer(heroLayer);
        } else if (progress < reserveStart) {
            setActiveLayer(techLayer);
        } else {
            setActiveLayer(reserveLayer);
        }
    }

    // Listen to scroll events (Lenis fires native scroll events)
    window.addEventListener('scroll', updateLayers, { passive: true });
    window.addEventListener('resize', updateLayers);

    // Initial state
    updateLayers();
    setActiveLayer(heroLayer); // ensure hero is active at start

})();