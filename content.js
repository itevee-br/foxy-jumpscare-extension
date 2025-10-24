(function() {
    'use strict';
    
    let alreadyTriggered = false;
    let imageLoaded = false;
    let audioLoaded = false;
    let userInteracted = false;
    let tabIsActive = true;
    
    // URLs locais da extensão - TODOS na pasta images
    const FOXY_GIF = chrome.runtime.getURL('images/foxy.webp');
    const FOXY_SOUND = chrome.runtime.getURL('sounds/foxy.mp3');
    
    let foxyImage = new Image();
    let foxyAudio = new Audio();
    
    function checkTabVisibility() {
        tabIsActive = !document.hidden;
    }
    
    function markUserInteraction() {
        if (!userInteracted) {
            userInteracted = true;
            startRandomChecks();
        }
    }
    
    function loadResources() {
        foxyImage.onload = () => imageLoaded = true;
        foxyImage.onerror = () => imageLoaded = true;
        foxyImage.src = FOXY_GIF;
        
        foxyAudio.preload = 'auto';
        foxyAudio.volume = 1.0;
        foxyAudio.addEventListener('canplaythrough', () => audioLoaded = true);
        foxyAudio.addEventListener('error', () => audioLoaded = true);
        foxyAudio.src = FOXY_SOUND;
        foxyAudio.load();
    }
    
    function triggerJumpscare() {
        if (alreadyTriggered || !tabIsActive) return;
        alreadyTriggered = true;
        
        const overlay = document.createElement('div');
        overlay.id = 'jumpscare-overlay';
        overlay.style.cssText = `
            position: fixed !important;
            top: 0 !important;
            left: 0 !important;
            width: 100vw !important;
            height: 100vh !important;
            background: transparent !important;
            z-index: 2147483647 !important;
            display: flex !important;
            justify-content: center !important;
            align-items: center !important;
            margin: 0 !important;
            padding: 0 !important;
            border: none !important;
            pointer-events: none !important;
            overflow: hidden !important;
        `;
        
        const foxyGif = document.createElement('img');
        foxyGif.src = FOXY_GIF;
        foxyGif.style.cssText = `
            min-width: 100% !important;
            min-height: 100% !important;
            width: 100% !important;
            height: 100% !important;
            object-fit: cover !important;
            object-position: center center !important;
            display: block !important;
            margin: 0 !important;
            padding: 0 !important;
            border: none !important;
            background: transparent !important;
            pointer-events: none !important;
            position: absolute !important;
            top: 0 !important;
            left: 0 !important;
        `;
        
        overlay.appendChild(foxyGif);
        document.body.insertBefore(overlay, document.body.firstChild);
        
        if (tabIsActive) {
            foxyAudio.currentTime = 0;
            foxyAudio.play().catch(() => {});
        }
        
        setTimeout(() => {
            if (overlay.parentNode) overlay.remove();
            setTimeout(() => { alreadyTriggered = false; }, 30000);
        }, 1555);
    }
    
    function startRandomChecks() {
        const randomInterval = setInterval(() => {
            if (alreadyTriggered) {
                clearInterval(randomInterval);
                return;
            }
            
            if (Math.random() < 0.01 && tabIsActive) {
                if (imageLoaded && audioLoaded) {
                    triggerJumpscare();
                }
                clearInterval(randomInterval);
            }
        }, 1000);
    }
    
    function setupInteractionListeners() {
        const events = ['click', 'keydown', 'scroll', 'mousemove', 'touchstart'];
        events.forEach(event => {
            document.addEventListener(event, markUserInteraction, { 
                passive: true 
            });
        });
    }
    
    function initialize() {
        loadResources();
        setupInteractionListeners();
        document.addEventListener('visibilitychange', checkTabVisibility);
        window.addEventListener('focus', () => tabIsActive = true);
        window.addEventListener('blur', () => tabIsActive = false);
        checkTabVisibility();
    }
    
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initialize);
    } else {
        initialize();
    }
    
})();