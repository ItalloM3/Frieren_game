/* ==========================================================
   config.js
   Canvas, constantes, dados dos personagens e estado global.
   ========================================================== */

// --- CONFIGURAÇÃO DO CANVAS ---
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const INTERNAL_W = 480;
const INTERNAL_H = 270;
canvas.width = INTERNAL_W;
canvas.height = INTERNAL_H;

function resizeCanvas() {
    ctx.imageSmoothingEnabled = false;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// --- ESTADO E CONFIGURAÇÃO DOS PERSONAGENS ---
const STATE = {
    START: 0,
    PLAYING: 1,
    GAMEOVER: 2,
    VICTORY: 3
};

const CHARACTERS = {
    frieren: {
        id: 'frieren',
        name: 'Frieren',
        role: 'Zoltraak Dourado • Alto dano • Levitação',
        color: '#7dd3fc',
        speed: 2.25,
        jumpPower: -5.65,
        maxHp: 3,
        maxJumps: 1
    },
    fern: {
        id: 'fern',
        name: 'Fern',
        role: 'Disparo ultra-rápido • Ágil',
        color: '#d8b4fe',
        speed: 2.65,
        jumpPower: -5.85,
        maxHp: 3,
        maxJumps: 1
    },
    stark: {
        id: 'stark',
        name: 'Stark',
        role: 'Relâmpago (Machado) • Pulo Duplo • +HP',
        color: '#fb7185',
        speed: 2.45,
        jumpPower: -5.5,
        maxHp: 5,
        maxJumps: 2
    }
};

let gameState = STATE.START;
let currentStageIndex = 0;
let currentChar = 'frieren';
let score = 0;
let grimoiresCollected = 0;
let flowersCollected = 0;
let time = 0;
let mana = 100;
const MAX_MANA = 100;

let cameraX = 0;
let screenShake = 0;

const keys = {
    left: false,
    right: false,
    jump: false,
    shoot: false,
    secondary: false
};
let jumpPressedLastFrame = false;
let shootCooldown = 0;

let player = null;
let platforms = [];
let enemies = [];
let collectibles = [];
let enemyProjectiles = [];
let projectiles = [];
let meleeSlashes = [];
let particles = [];
let floatingTexts = [];
let portal = null;
let levelWidth = 1800;

let stamina = 100;
const MAX_STAMINA = 100;
let secondaryCooldown = 0;
let lightnings = [];     // Raios do Judradjim da Frieren
let magicCircles = [];   // Círculos mágicos do Zoltraak
let hitstop = 0;

let special = 0;
const MAX_SPECIAL = 100;
let specialBeam = null;     // Onda de Zoltraak Ancestral da Frieren
let fernBarrageTimer = 0;   // Duração da Barragem Infinita da Fern
let shockwaves = [];        // Onda de choque do Stark

let boss = null;            // Chefão atual
let bossActive = false;     // Se a luta já começou
let bossDefeated = false;   // Se já foi derrotado na fase
