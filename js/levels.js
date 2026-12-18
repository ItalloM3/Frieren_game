/* ==========================================================
   levels.js
   Construção das fases: plataformas, inimigos, colecionáveis,
   portal de saída e criação do jogador.
   ========================================================== */

// --- CONSTRUÇÃO DAS FASES ---
function buildStage(index) {
    specialBeam = null;
    fernBarrageTimer = 0;
    shockwaves = [];
    boss = null;
    bossActive = false;
    bossDefeated = false;
    document.getElementById('boss-hud')?.classList.add('hidden');
    platforms = [];
    enemies = [];
    collectibles = [];
    projectiles = [];
    enemyProjectiles = [];
    meleeSlashes = [];
    particles = [];
    floatingTexts = [];
    cameraX = 0;
    stamina = MAX_STAMINA;
    lightnings = [];
    magicCircles = [];


    if (index === 0) {
        levelWidth = 1720;
        platforms.push(
            { x: 0, y: 220, w: 260, h: 60 },
            { x: 315, y: 220, w: 210, h: 60 },
            { x: 585, y: 196, w: 185, h: 84 },
            { x: 830, y: 220, w: 255, h: 60 },
            { x: 1145, y: 192, w: 205, h: 88 },
            { x: 1410, y: 220, w: 310, h: 60 },
            { x: 165, y: 162, w: 78, h: 14 },
            { x: 390, y: 152, w: 88, h: 14 },
            { x: 645, y: 136, w: 84, h: 14 },
            { x: 915, y: 152, w: 94, h: 14 },
            { x: 1200, y: 132, w: 86, h: 14 }
        );
        enemies.push(
            { type: 'demon_warrior', x: 185, y: 194, w: 20, h: 26, vx: 1.05, minX: 95, maxX: 250, hp: 5, maxHp: 5, damage: 2, hitTimer: 0, dashCooldown: 0, dashTimer: 0, facing: 1 },
            { type: 'mimic', x: 405, y: 200, w: 22, h: 20, vx: 0, minX: 405, maxX: 405, hp: 6, maxHp: 6, damage: 1, open: false, hitTimer: 0, lungeTimer: 0 },
            { type: 'demon_mage', x: 675, y: 110, w: 20, h: 26, vx: 0, baseY: 110, hp: 4, maxHp: 4, damage: 1, hitTimer: 0, shootCooldown: 90, facing: -1 },
            { type: 'demon_warrior', x: 920, y: 194, w: 20, h: 26, vx: 1.2, minX: 838, maxX: 1075, hp: 6, maxHp: 6, damage: 2, hitTimer: 0, dashCooldown: 0, dashTimer: 0, facing: -1 },
            { type: 'demon_mage', x: 1230, y: 106, w: 20, h: 26, vx: 0, baseY: 106, hp: 5, maxHp: 5, damage: 1, hitTimer: 0, shootCooldown: 75, facing: -1 },
            { type: 'mimic', x: 1265, y: 172, w: 22, h: 20, vx: 0, minX: 1265, maxX: 1265, hp: 7, maxHp: 7, damage: 1, open: false, hitTimer: 0, lungeTimer: 0 },
            { type: 'demon_warrior', x: 1495, y: 194, w: 20, h: 26, vx: 1.25, minX: 1420, maxX: 1590, hp: 6, maxHp: 6, damage: 2, hitTimer: 0, dashCooldown: 0, dashTimer: 0, facing: -1 }
        );
        collectibles.push(
            { type: 'flower', x: 130, y: 202 },
            { type: 'grimoire', x: 198, y: 142 },
            { type: 'flower', x: 428, y: 132 },
            { type: 'grimoire', x: 682, y: 116 },
            { type: 'flower', x: 955, y: 132 },
            { type: 'grimoire', x: 1236, y: 112 },
            { type: 'flower', x: 1455, y: 202 }
        );
        portal = { x: 1620, y: 176, w: 28, h: 44 };
        boss = {
            name: 'AURA, A GUILHOTINA',
            type: 'aura',
            x: 1560,
            y: 145,
            baseY: 145,
            w: 24,
            h: 32,
            hp: 36,
            maxHp: 36,
            hitTimer: 0,
            attackTimer: 90,
            scaleTimer: 0,
            castingScale: false,
            facing: -1
        };
    } else {
        levelWidth = 1860;
        platforms.push(
            { x: 0, y: 220, w: 220, h: 60 },
            { x: 280, y: 195, w: 160, h: 85 },
            { x: 500, y: 220, w: 210, h: 60 },
            { x: 770, y: 190, w: 190, h: 90 },
            { x: 1020, y: 220, w: 245, h: 60 },
            { x: 1325, y: 195, w: 185, h: 85 },
            { x: 1570, y: 220, w: 290, h: 60 },
            { x: 140, y: 154, w: 72, h: 14 },
            { x: 340, y: 132, w: 78, h: 14 },
            { x: 560, y: 152, w: 88, h: 14 },
            { x: 825, y: 125, w: 88, h: 14 },
            { x: 1095, y: 148, w: 92, h: 14 },
            { x: 1365, y: 132, w: 82, h: 14 }
        );
        enemies.push(
            { type: 'demon_warrior', x: 325, y: 169, w: 20, h: 26, vx: 1.3, minX: 285, maxX: 432, hp: 6, maxHp: 6, damage: 2, hitTimer: 0, dashCooldown: 0, dashTimer: 0, facing: -1 },
            { type: 'demon_mage', x: 365, y: 106, w: 20, h: 26, vx: 0, baseY: 106, hp: 5, maxHp: 5, damage: 1, hitTimer: 0, shootCooldown: 80, facing: -1 },
            { type: 'mimic', x: 590, y: 200, w: 22, h: 20, vx: 0, minX: 590, maxX: 590, hp: 7, maxHp: 7, damage: 1, open: false, hitTimer: 0, lungeTimer: 0 },
            { type: 'demon_warrior', x: 815, y: 164, w: 20, h: 26, vx: 1.35, minX: 775, maxX: 952, hp: 7, maxHp: 7, damage: 2, hitTimer: 0, dashCooldown: 0, dashTimer: 0, facing: -1 },
            { type: 'demon_mage', x: 855, y: 98, w: 20, h: 26, vx: 0, baseY: 98, hp: 6, maxHp: 6, damage: 1, hitTimer: 0, shootCooldown: 70, facing: -1 },
            { type: 'mimic', x: 1125, y: 200, w: 22, h: 20, vx: 0, minX: 1125, maxX: 1125, hp: 8, maxHp: 8, damage: 1, open: false, hitTimer: 0, lungeTimer: 0 },
            { type: 'demon_warrior', x: 1375, y: 169, w: 20, h: 26, vx: 1.4, minX: 1330, maxX: 1502, hp: 7, maxHp: 7, damage: 2, hitTimer: 0, dashCooldown: 0, dashTimer: 0, facing: -1 },
            { type: 'demon_mage', x: 1630, y: 150, w: 20, h: 26, vx: 0, baseY: 150, hp: 6, maxHp: 6, damage: 1, hitTimer: 0, shootCooldown: 65, facing: -1 }
        );
        collectibles.push(
            { type: 'flower', x: 168, y: 134 },
            { type: 'grimoire', x: 372, y: 112 },
            { type: 'flower', x: 598, y: 132 },
            { type: 'grimoire', x: 860, y: 105 },
            { type: 'flower', x: 1135, y: 128 },
            { type: 'grimoire', x: 1398, y: 112 },
            { type: 'flower', x: 1650, y: 202 }
        );
        portal = { x: 1760, y: 176, w: 28, h: 44 };
    }

    const cfg = CHARACTERS[currentChar];
    player = {
        x: 40,
        y: 190,
        w: 14,
        h: 22,
        vx: 0,
        vy: 0,
        facing: 1,
        grounded: false,
        jumpsRemaining: cfg.maxJumps,
        hp: cfg.maxHp,
        maxHp: cfg.maxHp,
        invuln: 0,
        animTimer: 0,
        attackTimer: 0
    };
    mana = MAX_MANA;

    updateHUD();
    updateCharUI();
}
