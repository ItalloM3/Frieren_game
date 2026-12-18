/* ==========================================================
   audio.js
   Sistema de áudio procedural (Web Audio API).
   ========================================================== */

// --- SISTEMA DE ÁUDIO (Web Audio API) ---
const AudioSys = {
    ctx: null,
    muted: false,
    init() {
        if (!this.ctx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (AudioContext) this.ctx = new AudioContext();
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
        }
    },
    toggleMute() {
        this.muted = !this.muted;
        const btn = document.getElementById('mute-btn');
        if (btn) btn.textContent = this.muted ? '🔇 SOM: OFF' : '🔊 SOM: ON';
    },
    playTone(freqStart, freqEnd, duration, type = 'square', vol = 0.06) {
        if (this.muted || !this.ctx) return;
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freqStart, this.ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), this.ctx.currentTime + duration);
            gain.gain.setValueAtTime(vol, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + duration);
        } catch (err) {}
    },
    jump() { this.playTone(220, 480, 0.14, 'square', 0.05); },
    doubleJump() { this.playTone(300, 620, 0.12, 'triangle', 0.05); },
    switchChar() {
        this.playTone(440, 660, 0.08, 'triangle', 0.06);
        setTimeout(() => this.playTone(660, 880, 0.09, 'sine', 0.05), 40);
    },
    frierenZoltraak() {
        this.playTone(420, 140, 0.28, 'sawtooth', 0.09);
        setTimeout(() => this.playTone(960, 380, 0.22, 'triangle', 0.06), 25);
    },
    fernZoltraak() {
        this.playTone(1120, 680, 0.08, 'triangle', 0.055);
    },
    starkSlash() {
        this.playTone(190, 55, 0.18, 'sawtooth', 0.1);
        setTimeout(() => this.playTone(310, 95, 0.12, 'square', 0.05), 35);
    },
    collectGrimoire() {
        this.playTone(523, 659, 0.1, 'triangle', 0.07);
        setTimeout(() => this.playTone(659, 784, 0.12, 'triangle', 0.07), 70);
        setTimeout(() => this.playTone(784, 1046, 0.16, 'sine', 0.06), 140);
    },
    collectFlower() {
        this.playTone(660, 990, 0.12, 'sine', 0.06);
    },
    hitEnemy() {
        this.playTone(260, 90, 0.12, 'square', 0.06);
    },
    hurt() {
        this.playTone(160, 60, 0.25, 'sawtooth', 0.09);
    },
    portal() {
        this.playTone(440, 880, 0.25, 'sine', 0.08);
        setTimeout(() => this.playTone(554, 1108, 0.3, 'triangle', 0.07), 120);
    },
    demonDash() {
        this.playTone(180, 90, 0.14, 'sawtooth', 0.07);
    },
    demonCast() {
        this.playTone(320, 160, 0.18, 'triangle', 0.06);
    },
    lightning() {
        this.playTone(900, 120, 0.32, 'sawtooth', 0.08);
        setTimeout(() => this.playTone(620, 80, 0.25, 'square', 0.05), 40);
    },
    dash() {
        this.playTone(260, 520, 0.12, 'triangle', 0.07);
    },
    special() {
        this.playTone(220, 880, 0.35, 'sawtooth', 0.09);
        setTimeout(() => this.playTone(440, 1100, 0.3, 'triangle', 0.07), 80);
    },
    bossSpawn() {
        this.playTone(140, 65, 0.45, 'sawtooth', 0.1);
    }
};
