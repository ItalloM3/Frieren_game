/* ==========================================================
   main.js
   HUD / interface, eventos (teclado, mouse, touch) e inicialização.
   ========================================================== */

function updateCharUI() {
    ['frieren', 'fern', 'stark'].forEach(id => {
        document.getElementById(`hud-char-${id}`)?.classList.toggle('active', currentChar === id);
        document.getElementById(`select-${id}`)?.classList.toggle('active', currentChar === id);
    });
    const badge = document.getElementById('char-role-badge');
    if (badge) badge.textContent = CHARACTERS[currentChar].role;
}

function updateHUD() {
    const maxH = player ? player.maxHp : CHARACTERS[currentChar].maxHp;
    const curH = player ? player.hp : maxH;
    document.getElementById('hearts-display').textContent = '♥'.repeat(Math.max(0, curH)) + '♡'.repeat(Math.max(0, maxH - curH));
    document.getElementById('score-display').textContent = score;
    document.getElementById('stage-display').textContent = `${currentStageIndex + 1}/2`;
    document.getElementById('grimoire-display').textContent = grimoiresCollected;
    document.getElementById('flower-display').textContent = flowersCollected;
}

// --- EVENTOS ---
document.getElementById('start-btn').addEventListener('click', startGame);
document.getElementById('retry-btn').addEventListener('click', startGame);
document.getElementById('play-again-btn').addEventListener('click', startGame);
document.getElementById('mute-btn')?.addEventListener('click', () => AudioSys.toggleMute());

['frieren', 'fern', 'stark'].forEach(id => {
    document.getElementById(`select-${id}`)?.addEventListener('click', () => {
        AudioSys.init();
        switchCharacter(id, true);
        AudioSys.switchChar();
    });
    document.getElementById(`hud-char-${id}`)?.addEventListener('click', () => {
        AudioSys.init();
        switchCharacter(id);
    });
});

canvas.addEventListener('mousedown', () => {
    if (gameState === STATE.PLAYING) {
        AudioSys.init();
        performAttack();
    }
});

window.addEventListener('keydown', (e) => {
    AudioSys.init();
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
    }

    if (e.code === 'KeyE' || e.code === 'KeyR') {
        AudioSys.init();
        performSpecial();
    }

    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
    if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') keys.jump = true;
    if (e.code === 'KeyZ' || e.code === 'KeyJ' || e.code === 'KeyK') keys.shoot = true;
    if (e.code === 'KeyX' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') keys.secondary = true;

    if (e.code === 'Digit1') switchCharacter('frieren');
    if (e.code === 'Digit2') switchCharacter('fern');
    if (e.code === 'Digit3') switchCharacter('stark');
});

window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
    if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') keys.jump = false;
    if (e.code === 'KeyZ' || e.code === 'KeyJ' || e.code === 'KeyK') keys.shoot = false;
    if (e.code === 'KeyX' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') keys.secondary = false;
});

// Controles Touch
function bindTouch(id, keyName) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('touchstart', (e) => { e.preventDefault(); AudioSys.init(); keys[keyName] = true; }, { passive: false });
    el.addEventListener('touchend', (e) => { e.preventDefault(); keys[keyName] = false; }, { passive: false });
    el.addEventListener('touchcancel', () => { keys[keyName] = false; });
}
bindTouch('btn-left', 'left');
bindTouch('btn-right', 'right');
bindTouch('btn-jump', 'jump');
bindTouch('btn-attack', 'shoot');

window.onload = () => {
    buildStage(0);
    gameLoop();
};
