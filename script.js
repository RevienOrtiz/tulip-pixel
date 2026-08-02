/* ==========================================================================
   2D PIXEL ART TULIP SHOP & BIRTHDAY GAME JAVASCRIPT
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // --- TULIP COLOR DATA DEFINITION ---
    const TULIP_TYPES = [
        { id: 'pink', name: 'Pink Rose', petalColor: '#ffb5c2', shadeColor: '#f08097', centerColor: '#fff0f3' },
        { id: 'yellow', name: 'Sunshine', petalColor: '#ffe599', shadeColor: '#e8c458', centerColor: '#fffde7' },
        { id: 'red', name: 'Passion Red', petalColor: '#ff8b94', shadeColor: '#e84a5f', centerColor: '#ffe3e5' },
        { id: 'purple', name: 'Lavender', petalColor: '#d7bce8', shadeColor: '#b18bd3', centerColor: '#f3e8fa' },
        { id: 'white', name: 'Pearl White', petalColor: '#ffffff', shadeColor: '#d6d6d6', centerColor: '#fff7ed' },
        { id: 'peach', name: 'Sweet Peach', petalColor: '#ffcca7', shadeColor: '#f2a474', centerColor: '#fff2e6' },
        { id: 'blue', name: 'Pastel Blue', petalColor: '#b5d8f7', shadeColor: '#7cb3e0', centerColor: '#ebf5fe' }
    ];

    // --- GAME STATE ---
    const state = {
        pickedTulips: [],
        maxTulips: 12,
        wrapperStyle: 'craft',
        ribbonStyle: 'gold',
        cardMessage: 'Happy 20th Birthday! 💕',
        soundEnabled: true,
        bgMusicPlaying: false
    };

    // --- WEB AUDIO API SYNTHESIZER ---
    let audioCtx = null;

    function initAudio() {
        if (!audioCtx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            audioCtx = new AudioContext();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
    }

    function playTone(freq, type = 'square', duration = 0.1, gainVal = 0.15) {
        if (!state.soundEnabled) return;
        try {
            initAudio();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();

            osc.type = type;
            osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

            gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);

            osc.connect(gain);
            gain.connect(audioCtx.destination);

            osc.start();
            osc.stop(audioCtx.currentTime + duration);
        } catch (e) {
            console.log('Audio playback prevented', e);
        }
    }

    function playPickSound() {
        if (!state.soundEnabled) return;
        playTone(523.25, 'square', 0.08, 0.15); // C5
        setTimeout(() => playTone(659.25, 'triangle', 0.12, 0.18), 60); // E5
        setTimeout(() => playTone(783.99, 'sine', 0.15, 0.2), 120); // G5
    }

    function playPopSound() {
        playTone(300, 'square', 0.05, 0.12);
    }

    function playFanfareSound() {
        if (!state.soundEnabled) return;
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
        notes.forEach((freq, idx) => {
            setTimeout(() => playTone(freq, 'triangle', 0.25, 0.2), idx * 120);
        });
    }

    // Sound Toggle Button Logic
    const soundToggleBtn = document.getElementById('soundToggleBtn');
    const soundIcon = document.getElementById('soundIcon');
    const soundLabel = document.getElementById('soundLabel');

    soundToggleBtn.addEventListener('click', () => {
        state.soundEnabled = !state.soundEnabled;
        if (state.soundEnabled) {
            soundIcon.textContent = '🔊';
            soundLabel.textContent = 'Sound ON';
            playPopSound();
        } else {
            soundIcon.textContent = '🔇';
            soundLabel.textContent = 'Muted';
        }
    });

    // --- DOM ELEMENTS ---
    const sceneWelcome = document.getElementById('scene-welcome');
    const scenePicking = document.getElementById('scene-picking');
    const sceneWrapping = document.getElementById('scene-wrapping');
    const sceneBirthday = document.getElementById('scene-birthday');

    const welcomeModal = document.getElementById('welcomeModal');
    const letterModal = document.getElementById('letterModal');

    const enterShopBtn = document.getElementById('enterShopBtn');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const startPickingBtn = document.getElementById('startPickingBtn');

    const pickedCountEl = document.getElementById('pickedCount');
    const basketSlotsEl = document.getElementById('basketSlots');
    const tulipBucketsEl = document.getElementById('tulipBuckets');

    const undoBtn = document.getElementById('undoBtn');
    const resetBtn = document.getElementById('resetBtn');
    const finishPickingBtn = document.getElementById('finishPickingBtn');
    const presentBouquetBtn = document.getElementById('presentBouquetBtn');

    const cardTagInput = document.getElementById('cardTagInput');
    const openLetterBtn = document.getElementById('openLetterBtn');
    const closeLetterBtn = document.getElementById('closeLetterBtn');
    const closeLetterModalBtn = document.getElementById('closeLetterModalBtn');
    const remakeBtn = document.getElementById('remakeBtn');

    // --- SCENE SWITCHER HELPER ---
    function switchScene(activeScene) {
        [sceneWelcome, scenePicking, sceneWrapping, sceneBirthday].forEach(scene => {
            scene.classList.add('hidden');
            scene.classList.remove('active-scene');
        });
        activeScene.classList.remove('hidden');
        activeScene.classList.add('active-scene');
        playPopSound();
    }

    // --- SCENE 1 INITIALIZATION ---
    enterShopBtn.addEventListener('click', () => {
        welcomeModal.classList.remove('hidden');
        playPopSound();
    });

    closeModalBtn.addEventListener('click', () => {
        welcomeModal.classList.add('hidden');
    });

    startPickingBtn.addEventListener('click', () => {
        welcomeModal.classList.add('hidden');
        switchScene(scenePicking);
    });

    // Draw Shop Front Canvas Artwork
    function drawShopFront() {
        const canvas = document.getElementById('shopFrontCanvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = false;

        // Background Glass
        ctx.fillStyle = '#b8ebd0';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Window Frames (Wooden Grid)
        ctx.fillStyle = '#4a3427';
        ctx.fillRect(0, 0, canvas.width, 10);
        ctx.fillRect(0, canvas.height - 10, canvas.width, 10);
        ctx.fillRect(0, 0, 10, canvas.height);
        ctx.fillRect(canvas.width - 10, 0, 10, canvas.height);
        ctx.fillRect(canvas.width / 2 - 4, 0, 8, canvas.height);

        // Glass Glint Highlights
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.beginPath();
        ctx.moveTo(30, 20);
        ctx.lineTo(80, 20);
        ctx.lineTo(20, 140);
        ctx.lineTo(20, 90);
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(210, 20);
        ctx.lineTo(260, 20);
        ctx.lineTo(200, 140);
        ctx.lineTo(200, 90);
        ctx.fill();

        // Indoor Flower Shelves
        ctx.fillStyle = '#d4a373';
        ctx.fillRect(20, 170, 150, 12);
        ctx.fillRect(190, 170, 150, 12);

        // Render Pixel Tulips in Window
        drawPixelTulipIcon(ctx, 50, 125, TULIP_TYPES[0]);
        drawPixelTulipIcon(ctx, 90, 120, TULIP_TYPES[1]);
        drawPixelTulipIcon(ctx, 130, 125, TULIP_TYPES[3]);

        drawPixelTulipIcon(ctx, 220, 120, TULIP_TYPES[2]);
        drawPixelTulipIcon(ctx, 260, 125, TULIP_TYPES[5]);
        drawPixelTulipIcon(ctx, 300, 120, TULIP_TYPES[6]);
    }

    // Draw Character Canvas
    function drawShopkeeper() {
        const canvas = document.getElementById('shopkeeperCanvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = false;

        // Cute Pixel Bear/Shopkeeper Face
        const pSize = 4;
        ctx.fillStyle = '#e6b88a'; // Bear fur
        ctx.fillRect(16, 20, 48, 44); // Head
        ctx.fillRect(12, 12, 16, 16); // Left Ear
        ctx.fillRect(52, 12, 16, 16); // Right Ear

        // Inner Ear
        ctx.fillStyle = '#ffb5c2';
        ctx.fillRect(16, 16, 8, 8);
        ctx.fillRect(56, 16, 8, 8);

        // Snout
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(28, 40, 24, 16);

        // Nose & Eyes
        ctx.fillStyle = '#4a3427';
        ctx.fillRect(36, 40, 8, 6); // Nose
        ctx.fillRect(24, 32, 6, 8); // Left Eye
        ctx.fillRect(50, 32, 6, 8); // Right Eye

        // Blushing Cheeks
        ctx.fillStyle = '#f08097';
        ctx.fillRect(20, 40, 6, 4);
        ctx.fillRect(54, 40, 6, 4);
    }

    // --- PIXEL TULIP CANVAS RENDERER ---
    function drawPixelTulipIcon(ctx, x, y, tulip, scale = 2) {
        ctx.save();
        ctx.translate(x, y);

        const p = scale;

        // Stem
        ctx.fillStyle = '#588157';
        ctx.fillRect(6 * p, 10 * p, 2 * p, 14 * p);

        // Leaves
        ctx.fillStyle = '#3a5a40';
        ctx.fillRect(2 * p, 16 * p, 4 * p, 4 * p);
        ctx.fillRect(8 * p, 14 * p, 4 * p, 4 * p);

        // Tulip Petals Shadow / Outline
        ctx.fillStyle = tulip.shadeColor;
        ctx.fillRect(3 * p, 2 * p, 8 * p, 10 * p);
        ctx.fillRect(2 * p, 4 * p, 10 * p, 6 * p);

        // Main Petal Body
        ctx.fillStyle = tulip.petalColor;
        ctx.fillRect(4 * p, 1 * p, 6 * p, 9 * p);
        ctx.fillRect(3 * p, 3 * p, 8 * p, 6 * p);

        // Petal Highlight / Center Notch
        ctx.fillStyle = tulip.centerColor;
        ctx.fillRect(6 * p, 1 * p, 2 * p, 4 * p);

        ctx.restore();
    }

    // --- SCENE 2: TULIP PICKING LOGIC ---
    function initTulipCounterStand() {
        tulipBucketsEl.innerHTML = '';
        TULIP_TYPES.forEach(tulip => {
            const card = document.createElement('div');
            card.className = 'tulip-bucket-card';
            card.setAttribute('data-id', tulip.id);

            const canvas = document.createElement('canvas');
            canvas.width = 44;
            canvas.height = 54;
            canvas.className = 'bucket-tulip-canvas';
            const ctx = canvas.getContext('2d');
            ctx.imageSmoothingEnabled = false;
            drawPixelTulipIcon(ctx, 4, 2, tulip, 1.6);

            const name = document.createElement('span');
            name.className = 'bucket-name';
            name.textContent = tulip.name;

            card.appendChild(canvas);
            card.appendChild(name);

            card.addEventListener('click', () => {
                pickTulip(tulip);
            });

            tulipBucketsEl.appendChild(card);
        });

        renderBasketSlots();
    }

    function renderBasketSlots() {
        basketSlotsEl.innerHTML = '';
        for (let i = 0; i < state.maxTulips; i++) {
            const slot = document.createElement('div');
            slot.className = 'basket-slot';
            if (i < state.pickedTulips.length) {
                const tulip = state.pickedTulips[i];
                slot.classList.add('filled');

                // Draw mini tulip in slot canvas
                const canvas = document.createElement('canvas');
                canvas.width = 30;
                canvas.height = 34;
                const ctx = canvas.getContext('2d');
                ctx.imageSmoothingEnabled = false;
                drawPixelTulipIcon(ctx, 1, 1, tulip, 1.0);
                slot.appendChild(canvas);
            } else {
                slot.textContent = '🌸';
                slot.style.opacity = '0.35';
            }
            basketSlotsEl.appendChild(slot);
        }

        pickedCountEl.textContent = state.pickedTulips.length;

        // Button states
        undoBtn.disabled = state.pickedTulips.length === 0;
        resetBtn.disabled = state.pickedTulips.length === 0;
        finishPickingBtn.disabled = state.pickedTulips.length !== state.maxTulips;
    }

    function pickTulip(tulip) {
        if (state.pickedTulips.length < state.maxTulips) {
            state.pickedTulips.push(tulip);
            playPickSound();
            renderBasketSlots();
            triggerFloatingText('+1 🌷', event.clientX || window.innerWidth / 2, event.clientY || window.innerHeight / 2);

            // Auto-prompt if basket reaches 12
            if (state.pickedTulips.length === state.maxTulips) {
                playFanfareSound();
                finishPickingBtn.classList.add('glow-btn');
            }
        }
    }

    undoBtn.addEventListener('click', () => {
        if (state.pickedTulips.length > 0) {
            state.pickedTulips.pop();
            playPopSound();
            renderBasketSlots();
        }
    });

    resetBtn.addEventListener('click', () => {
        if (state.pickedTulips.length > 0) {
            state.pickedTulips = [];
            playPopSound();
            renderBasketSlots();
        }
    });

    finishPickingBtn.addEventListener('click', () => {
        if (state.pickedTulips.length === state.maxTulips) {
            switchScene(sceneWrapping);
            renderBouquetPreview(document.getElementById('bouquetCanvas'));
        }
    });

    // --- SCENE 3 & 4: BOUQUET RENDERER (DYNAMIC CANVAS ASSEMBLY) ---
    function renderBouquetPreview(canvas, isFinal = false) {
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2 + 10;

        // 1. Draw Stems Fan
        state.pickedTulips.forEach((tulip, idx) => {
            const angle = ((idx - (state.maxTulips - 1) / 2) * 6) * Math.PI / 180;
            ctx.save();
            ctx.translate(centerX, centerY + 90);
            ctx.rotate(angle);
            ctx.fillStyle = '#588157';
            ctx.fillRect(-3, -130, 6, 140);
            ctx.restore();
        });

        // 2. Draw Lush Flower Heads in Layered Arc
        const positions = [
            { x: -75, y: -70, rot: -0.3 },
            { x: -45, y: -95, rot: -0.18 },
            { x: -15, y: -105, rot: -0.06 },
            { x: 15, y: -105, rot: 0.06 },
            { x: 45, y: -95, rot: 0.18 },
            { x: 75, y: -70, rot: 0.3 },

            { x: -60, y: -35, rot: -0.22 },
            { x: -30, y: -55, rot: -0.12 },
            { x: 0, y: -65, rot: 0 },
            { x: 30, y: -55, rot: 0.12 },
            { x: 60, y: -35, rot: 0.22 },

            { x: 0, y: -25, rot: 0 }
        ];

        state.pickedTulips.forEach((tulip, idx) => {
            const pos = positions[idx % positions.length];
            ctx.save();
            ctx.translate(centerX + pos.x, centerY + pos.y);
            ctx.rotate(pos.rot);
            drawPixelTulipIcon(ctx, -14, -22, tulip, 2.2);
            ctx.restore();
        });

        // 3. Draw Selected Wrapping Paper Cone
        ctx.save();
        ctx.translate(centerX, centerY + 80);

        let wrapColor = '#d4a373'; // Craft default
        let shadowWrap = '#b08253';

        if (state.wrapperStyle === 'pink') {
            wrapColor = '#ffb5c2';
            shadowWrap = '#f08097';
        } else if (state.wrapperStyle === 'lavender') {
            wrapColor = '#d7bce8';
            shadowWrap = '#b18bd3';
        } else if (state.wrapperStyle === 'mint') {
            wrapColor = '#b8ebd0';
            shadowWrap = '#7fc8a3';
        }

        // Wrapper Shadow Edge
        ctx.fillStyle = shadowWrap;
        ctx.beginPath();
        ctx.moveTo(-90, -40);
        ctx.lineTo(90, -40);
        ctx.lineTo(25, 110);
        ctx.lineTo(-25, 110);
        ctx.closePath();
        ctx.fill();

        // Main Wrapper Cone
        ctx.fillStyle = wrapColor;
        ctx.beginPath();
        ctx.moveTo(-85, -45);
        ctx.lineTo(85, -45);
        ctx.lineTo(20, 105);
        ctx.lineTo(-20, 105);
        ctx.closePath();
        ctx.fill();

        // Pixel Crease Details
        ctx.fillStyle = 'rgba(74, 52, 39, 0.15)';
        ctx.fillRect(-20, -45, 8, 150);
        ctx.fillRect(10, -45, 6, 150);
        ctx.restore();

        // 4. Draw Selected Ribbon & Bow
        let ribbonColor = '#ffe599'; // Gold default
        let ribbonDark = '#e8c458';

        if (state.ribbonStyle === 'white') {
            ribbonColor = '#ffffff';
            ribbonDark = '#d6d6d6';
        } else if (state.ribbonStyle === 'red') {
            ribbonColor = '#ff8b94';
            ribbonDark = '#e84a5f';
        } else if (state.ribbonStyle === 'blue') {
            ribbonColor = '#b5d8f7';
            ribbonDark = '#7cb3e0';
        }

        ctx.save();
        ctx.translate(centerX, centerY + 70);

        // Ribbon Band
        ctx.fillStyle = ribbonColor;
        ctx.fillRect(-45, -10, 90, 20);
        ctx.fillStyle = ribbonDark;
        ctx.fillRect(-45, 6, 90, 4);

        // Bow Knots Left & Right
        ctx.fillStyle = ribbonColor;
        ctx.beginPath();
        ctx.ellipse(-25, 0, 22, 14, -0.2, 0, Math.PI * 2);
        ctx.ellipse(25, 0, 22, 14, 0.2, 0, Math.PI * 2);
        ctx.fill();

        // Bow Center Knot
        ctx.fillStyle = ribbonDark;
        ctx.fillRect(-10, -10, 20, 20);
        ctx.restore();
    }

    // Wrapper Selection Buttons Event Handlers
    document.querySelectorAll('#wrapperOptions .option-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('#wrapperOptions .option-btn').forEach(b => b.classList.remove('active'));
            const target = e.currentTarget;
            target.classList.add('active');
            state.wrapperStyle = target.getAttribute('data-wrap');
            playPopSound();
            renderBouquetPreview(document.getElementById('bouquetCanvas'));
        });
    });

    // Ribbon Selection Buttons Event Handlers
    document.querySelectorAll('#ribbonOptions .option-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('#ribbonOptions .option-btn').forEach(b => b.classList.remove('active'));
            const target = e.currentTarget;
            target.classList.add('active');
            state.ribbonStyle = target.getAttribute('data-ribbon');
            playPopSound();
            renderBouquetPreview(document.getElementById('bouquetCanvas'));
        });
    });

    // Present Bouquet Button -> Go to Scene 4
    presentBouquetBtn.addEventListener('click', () => {
        state.cardMessage = cardTagInput.value || 'Happy 20th Birthday! 💕';
        switchScene(sceneBirthday);
        renderBouquetPreview(document.getElementById('finalBouquetCanvas'), true);
        playFanfareSound();
        spawnConfettiBurst();
    });

    // Birthday Letter Modal Handlers
    openLetterBtn.addEventListener('click', () => {
        letterModal.classList.remove('hidden');
        playPopSound();
        spawnHeartBurst();
    });

    closeLetterBtn.addEventListener('click', () => {
        letterModal.classList.add('hidden');
    });

    closeLetterModalBtn.addEventListener('click', () => {
        letterModal.classList.add('hidden');
    });

    // Remake Button
    remakeBtn.addEventListener('click', () => {
        state.pickedTulips = [];
        switchScene(scenePicking);
        renderBasketSlots();
    });

    // --- FLOATING TEXT ANIMATION FX ---
    function triggerFloatingText(text, x, y) {
        const floatEl = document.createElement('div');
        floatEl.textContent = text;
        floatEl.style.position = 'fixed';
        floatEl.style.left = `${x - 15}px`;
        floatEl.style.top = `${y - 20}px`;
        floatEl.style.fontFamily = "'Fredoka', sans-serif";
        floatEl.style.fontWeight = '700';
        floatEl.style.fontSize = '1.3rem';
        floatEl.style.color = '#e65c7b';
        floatEl.style.pointerEvents = 'none';
        floatEl.style.zIndex = '999';
        floatEl.style.transition = 'all 0.8s ease-out';

        document.body.appendChild(floatEl);

        setTimeout(() => {
            floatEl.style.transform = 'translateY(-40px)';
            floatEl.style.opacity = '0';
        }, 30);

        setTimeout(() => {
            floatEl.remove();
        }, 850);
    }

    // --- PARTICLE SYSTEM (SPARKLES, HEARTS, CONFETTI) ---
    const pCanvas = document.getElementById('particleCanvas');
    const pCtx = pCanvas.getContext('2d');
    let particles = [];

    function resizeCanvas() {
        pCanvas.width = window.innerWidth;
        pCanvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    class Particle {
        constructor(x, y, color, type = 'confetti') {
            this.x = x;
            this.y = y;
            this.color = color;
            this.type = type;
            this.size = type === 'heart' ? Math.random() * 12 + 10 : Math.random() * 8 + 4;
            this.vx = (Math.random() - 0.5) * 6;
            this.vy = type === 'heart' ? -Math.random() * 3 - 2 : (Math.random() - 0.5) * 6 - 2;
            this.gravity = type === 'heart' ? -0.02 : 0.15;
            this.alpha = 1;
            this.decay = Math.random() * 0.015 + 0.008;
            this.rotation = Math.random() * Math.PI * 2;
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;
            this.vy += this.gravity;
            this.alpha -= this.decay;
        }

        draw(ctx) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, this.alpha);
            ctx.fillStyle = this.color;
            ctx.translate(this.x, this.y);
            ctx.rotate(this.rotation);

            if (this.type === 'heart') {
                ctx.font = `${this.size}px sans-serif`;
                ctx.fillText('💖', 0, 0);
            } else if (this.type === 'sparkle') {
                ctx.font = `${this.size}px sans-serif`;
                ctx.fillText('✨', 0, 0);
            } else {
                ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
            }
            ctx.restore();
        }
    }

    function spawnConfettiBurst() {
        const colors = ['#ffb5c2', '#ffe599', '#d7bce8', '#b8ebd0', '#ffcca7', '#b5d8f7'];
        for (let i = 0; i < 80; i++) {
            particles.push(new Particle(
                window.innerWidth / 2,
                window.innerHeight / 3,
                colors[Math.floor(Math.random() * colors.length)],
                Math.random() > 0.4 ? 'confetti' : 'sparkle'
            ));
        }
    }

    function spawnHeartBurst() {
        for (let i = 0; i < 25; i++) {
            particles.push(new Particle(
                window.innerWidth / 2 + (Math.random() - 0.5) * 200,
                window.innerHeight / 2 + 100,
                '#ffb5c2',
                'heart'
            ));
        }
    }

    function animateParticles() {
        pCtx.clearRect(0, 0, pCanvas.width, pCanvas.height);
        particles = particles.filter(p => p.alpha > 0);
        particles.forEach(p => {
            p.update();
            p.draw(pCtx);
        });
        requestAnimationFrame(animateParticles);
    }
    animateParticles();

    // --- INITIALIZE ALL COMPONENTS ---
    drawShopFront();
    drawShopkeeper();
    initTulipCounterStand();
});
