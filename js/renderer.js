/* ==========================================================
   renderer.js
   Desenho do cenário parallax, plataformas, personagens,
   demônios, mimics, projéteis e efeitos.
   ========================================================== */

// --- DESENHO DO FUNDO PARALLAX ---
function drawBackground() {
    const grad = ctx.createLinearGradient(0, 0, 0, INTERNAL_H);
    if (currentStageIndex === 0) {
        // Fase 1: Ruínas ao Pôr do Sol
        grad.addColorStop(0, '#1e1b4b');
        grad.addColorStop(0.45, '#7c3aed');
        grad.addColorStop(0.75, '#f97316');
        grad.addColorStop(1, '#fde68a');
    } else {
        // Fase 2: Floresta Encantada
        grad.addColorStop(0, '#022c22');
        grad.addColorStop(0.5, '#065f46');
        grad.addColorStop(0.85, '#047857');
        grad.addColorStop(1, '#34d399');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, INTERNAL_W, INTERNAL_H);

    // Sol / Lua
    ctx.fillStyle = currentStageIndex === 0 ? '#fef3c7' : '#e0f2fe';
    ctx.fillRect(360 - Math.floor(cameraX * 0.03), 38, 34, 34);
    ctx.fillStyle = currentStageIndex === 0 ? 'rgba(253,230,138,0.25)' : 'rgba(186,230,253,0.25)';
    ctx.fillRect(352 - Math.floor(cameraX * 0.03), 30, 50, 50);

    // Montanhas / Pilares distantes (parallax)
    ctx.fillStyle = currentStageIndex === 0 ? 'rgba(30,27,75,0.55)' : 'rgba(6,78,59,0.65)';
    for (let i = -1; i < 8; i++) {
        const mx = i * 95 - Math.floor(cameraX * 0.18) % 95;
        ctx.fillRect(mx, 145, 70, 125);
        ctx.fillRect(mx + 14, 120, 42, 25);
    }

    // Árvores / Ruínas intermediárias
    ctx.fillStyle = currentStageIndex === 0 ? '#312e81' : '#064e3b';
    for (let i = -1; i < 12; i++) {
        const rx = i * 64 - Math.floor(cameraX * 0.35) % 64;
        if (currentStageIndex === 0) {
            ctx.fillRect(rx, 165, 16, 105);
            ctx.fillRect(rx - 4, 160, 24, 6);
        } else {
            ctx.fillRect(rx + 6, 165, 10, 105);
            ctx.fillStyle = '#10b981';
            ctx.fillRect(rx - 8, 130, 38, 38);
            ctx.fillStyle = '#064e3b';
        }
    }
}

// --- DESENHO DO PERSONAGEM ---
function drawPlayer(p) {
    if (p.invuln > 0 && Math.floor(p.invuln / 4) % 2 === 0) return;
    const x = Math.floor(p.x - cameraX);
    const y = Math.floor(p.y);
    const walkOffset = p.grounded && Math.abs(p.vx) > 0.2 ? Math.sin(p.animTimer * 0.35) * 2 : 0;

    ctx.save();
    if (p.facing === -1) {
        ctx.translate(x + p.w, y);
        ctx.scale(-1, 1);
    } else {
        ctx.translate(x, y);
    }

    if (currentChar === 'frieren') {
        ctx.fillStyle = '#dbeafe';
        ctx.fillRect(1, 9, 11, 10);
        ctx.fillStyle = '#93c5fd';
        ctx.fillRect(1, 16, 11, 3);
        ctx.fillStyle = '#334155';
        ctx.fillRect(3, 19, 3, 3 + (walkOffset > 0 ? 1 : 0));
        ctx.fillRect(8, 19, 3, 3 + (walkOffset < 0 ? 1 : 0));
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(3, 9, 8, 10);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(3, 16, 8, 2);
        ctx.fillRect(6, 9, 2, 3);
        ctx.fillStyle = '#fde6d2';
        ctx.fillRect(3, 3, 8, 6);
        ctx.fillStyle = '#10b981';
        ctx.fillRect(8, 5, 2, 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(2, 1, 10, 3);
        ctx.fillRect(2, 2, 2, 5);
        ctx.fillRect(-2, 4, 4, 7 + Math.round(Math.abs(walkOffset) * 0.5));
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(-2, 9, 4, 2);
        const staffX = p.attackTimer > 0 ? 14 : 11;
        const staffY = p.attackTimer > 0 ? 1 : 3;
        ctx.fillStyle = '#92400e';
        ctx.fillRect(staffX, staffY, 2, 19);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(staffX - 2, staffY - 2, 6, 3);
        ctx.fillStyle = p.attackTimer > 0 ? '#7dd3fc' : '#ef4444';
        ctx.fillRect(staffX, staffY - 3, 2, 2);
    } else if (currentChar === 'fern') {
        ctx.fillStyle = '#4c1d95';
        ctx.fillRect(0, 3, 4, 15 + Math.round(Math.abs(walkOffset) * 0.4));
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(3, 19, 3, 3 + (walkOffset > 0 ? 1 : 0));
        ctx.fillRect(8, 19, 3, 3 + (walkOffset < 0 ? 1 : 0));
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(4, 10, 6, 9);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(2, 9, 3, 10);
        ctx.fillRect(9, 9, 3, 10);
        ctx.fillStyle = '#fde6d2';
        ctx.fillRect(3, 3, 8, 6);
        ctx.fillStyle = '#7e22ce';
        ctx.fillRect(8, 5, 2, 2);
        ctx.fillStyle = '#6b21a8';
        ctx.fillRect(2, 1, 10, 3);
        ctx.fillRect(2, 2, 2, 6);
        const staffX = p.attackTimer > 0 ? 14 : 11;
        const staffY = p.attackTimer > 0 ? 2 : 4;
        ctx.fillStyle = '#713f12';
        ctx.fillRect(staffX, staffY, 2, 18);
        ctx.fillStyle = p.attackTimer > 0 ? '#e879f9' : '#c084fc';
        ctx.fillRect(staffX - 1, staffY - 2, 4, 3);
    } else {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(3, 18, 3, 4 + (walkOffset > 0 ? 1 : 0));
        ctx.fillRect(8, 18, 3, 4 + (walkOffset < 0 ? 1 : 0));
        ctx.fillStyle = '#b91c1c';
        ctx.fillRect(2, 9, 10, 9);
        ctx.fillStyle = '#1f2937';
        ctx.fillRect(4, 9, 6, 9);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(2, 16, 10, 2);
        ctx.fillStyle = '#fde6d2';
        ctx.fillRect(3, 3, 8, 6);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(8, 5, 2, 2);
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(2, 0, 10, 4);
        ctx.fillStyle = '#111827';
        ctx.fillRect(2, 3, 9, 2);
        const axeX = p.attackTimer > 0 ? 14 : 10;
        const axeY = p.attackTimer > 0 ? 6 : 2;
        ctx.fillStyle = '#78350f';
        ctx.fillRect(axeX, axeY, 2, 16);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(axeX + 1, axeY - 1, 5, 7);
    }

    if (currentChar === 'frieren' && !p.grounded && p.vy > 0 && keys.jump) {
        ctx.fillStyle = 'rgba(125, 211, 252, 0.5)';
        ctx.fillRect(-1, 20, 16, 3);
    }

    ctx.restore();
}

// --- DESENHO DAS PLATAFORMAS ---
function drawPlatforms() {
    for (const p of platforms) {
        const px = Math.floor(p.x - cameraX);
        ctx.fillStyle = currentStageIndex === 0 ? '#475569' : '#3f3f46';
        ctx.fillRect(px, p.y, p.w, p.h);
        ctx.fillStyle = currentStageIndex === 0 ? '#94a3b8' : '#22c55e';
        ctx.fillRect(px, p.y, p.w, 5);
        ctx.fillStyle = currentStageIndex === 0 ? '#334155' : '#166534';
        ctx.fillRect(px, p.y + 5, p.w, 3);
    }
}

// --- DESENHO DO PORTAL ---
function drawPortal() {
    if (portal) {
        const px = Math.floor(portal.x - cameraX);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(px, portal.y, portal.w, portal.h);
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(px + 6, portal.y + 6, portal.w - 12, portal.h - 12);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(px - 2, portal.y - 4, portal.w + 4, 4);
    }
}

// --- DESENHO DOS COLECIONÁVEIS ---
function drawCollectibles() {
    for (const c of collectibles) {
        const cx = Math.floor(c.x - cameraX);
        const bob = Math.sin(time * 0.08 + c.x * 0.1) * 2;
        const cy = Math.floor(c.y + bob);
        if (c.type === 'grimoire') {
            ctx.fillStyle = '#fbbf24';
            ctx.fillRect(cx, cy, 12, 12);
            ctx.fillStyle = '#fef3c7';
            ctx.fillRect(cx + 2, cy + 2, 8, 8);
            ctx.fillStyle = '#92400e';
            ctx.fillRect(cx + 5, cy + 2, 2, 8);
        } else {
            ctx.fillStyle = '#7dd3fc';
            ctx.fillRect(cx + 3, cy, 4, 4);
            ctx.fillRect(cx, cy + 3, 10, 4);
            ctx.fillRect(cx + 3, cy + 7, 4, 4);
            ctx.fillStyle = '#fef08a';
            ctx.fillRect(cx + 4, cy + 4, 2, 2);
        }
    }
}

// --- DESENHO DOS INIMIGOS (Demônios e Mimics) ---
function drawEnemy(e) {
    const ex = Math.floor(e.x - cameraX);
    const ey = Math.floor(e.y);
    if (e.hitTimer > 0) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ex, ey, e.w, e.h);
    } else if (e.type === 'demon_warrior') {
        // Aura sombria
        ctx.fillStyle = 'rgba(127, 29, 29, 0.25)';
        ctx.fillRect(ex - 2, ey - 2, e.w + 4, e.h + 4);
        // Chifres escuros
        ctx.fillStyle = '#1e1b4b';
        ctx.fillRect(ex + 3, ey - 3, 3, 5);
        ctx.fillRect(ex + 14, ey - 3, 3, 5);
        // Cabeça pálida / sombra
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(ex + 5, ey + 2, 10, 7);
        // Olhos vermelhos brilhantes
        ctx.fillStyle = '#ef4444';
        if (e.facing >= 0) ctx.fillRect(ex + 10, ey + 4, 3, 2);
        else ctx.fillRect(ex + 7, ey + 4, 3, 2);
        // Capa escura e armadura
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(ex + 2, ey + 9, 16, 17);
        ctx.fillStyle = '#4c1d95';
        ctx.fillRect(ex + 4, ey + 10, 12, 12);
        // Espada/Lança sombria
        ctx.fillStyle = '#dc2626';
        const sx = e.facing >= 0 ? ex + 18 : ex - 4;
        ctx.fillRect(sx, ey + 6, 4, 15);
        ctx.fillStyle = '#fca5a5';
        ctx.fillRect(sx + 1, ey + 7, 1, 13);
    } else if (e.type === 'demon_mage') {
        // Aura roxa flutuante
        ctx.fillStyle = 'rgba(168, 85, 247, 0.28)';
        ctx.fillRect(ex - 3, ey - 2, e.w + 6, e.h + 4);
        // Chifres curvados
        ctx.fillStyle = '#3b0764';
        ctx.fillRect(ex + 2, ey - 4, 3, 6);
        ctx.fillRect(ex + 15, ey - 4, 3, 6);
        // Capuz e manto escuro
        ctx.fillStyle = '#1e1b4b';
        ctx.fillRect(ex + 3, ey + 1, 14, 24);
        ctx.fillStyle = '#581c87';
        ctx.fillRect(ex + 5, ey + 9, 10, 13);
        // Olhos violeta brilhantes
        ctx.fillStyle = '#f0abfc';
        ctx.fillRect(ex + 6, ey + 5, 2, 2);
        ctx.fillRect(ex + 12, ey + 5, 2, 2);
        // Orbe mágico flutuando
        ctx.fillStyle = '#e879f9';
        ctx.fillRect(e.facing >= 0 ? ex + 18 : ex - 3, ey + 10 + Math.sin(time * 0.2) * 2, 4, 4);
    } else {
        // Mimic (baú de madeira, ferro e ouro)
        ctx.fillStyle = '#451a03';
        ctx.fillRect(ex, ey + 4, e.w, e.h - 4);
        ctx.fillStyle = '#92400e';
        ctx.fillRect(ex + 2, ey + 6, e.w - 4, e.h - 8);
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(ex, ey + 11, e.w, 3);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(ex + 9, ey + 10, 4, 5);
        if (e.open) {
            const chomp = Math.floor(time / 5) % 2;
            ctx.fillStyle = '#7f1d1d';
            ctx.fillRect(ex + 1, ey - chomp, e.w - 2, 9);
            ctx.fillStyle = '#fef08a';
            ctx.fillRect(ex + 4, ey + 2 - chomp, 3, 2);
            ctx.fillRect(ex + 15, ey + 2 - chomp, 3, 2);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(ex + 4, ey + 7 - chomp, 2, 3);
            ctx.fillRect(ex + 10, ey + 7 - chomp, 2, 3);
            ctx.fillRect(ex + 16, ey + 7 - chomp, 2, 3);
        }
    }

    // Barra de vida acima do inimigo quando atingido
    if (e.hp < e.maxHp) {
        const bw = e.w;
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(ex, ey - 7, bw, 4);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(ex + 1, ey - 6, Math.max(0, Math.floor((e.hp / e.maxHp) * (bw - 2))), 2);
    }
}

// --- DESENHO DOS FEITIÇOS E PROJÉTEIS ---
function drawProjectiles() {
    for (const b of projectiles) {
        const bx = Math.floor(b.x - cameraX);
        const by = Math.floor(b.y);

        if (b.owner === 'frieren') {
            // Frieren: Feixe largo dourado/branco original
            ctx.fillStyle = 'rgba(254, 240, 138, 0.45)';
            ctx.fillRect(bx - 3, by - 3, b.w + 6, b.h + 6);
            ctx.fillStyle = '#fbbf24';
            ctx.fillRect(bx, by, b.w, b.h);
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(bx + 2, by + 2, b.w - 4, b.h - 4);
        } else if (b.owner === 'fern_barrage') {
            // Fern (Barragem X/Shift): seu estilo rotacionado
            const ang = Math.atan2(b.vy || 0, b.vx);
            ctx.save();
            ctx.translate(bx + b.w / 2, by + b.h / 2);
            ctx.rotate(ang);
            // Halo azul-escuro / ciano
            ctx.fillStyle = 'rgba(59, 130, 246, 0.55)';
            ctx.fillRect(-14, -4, 28, 8);
            // Feixe branco brilhante no centro
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(-11, -2, 22, 4);
            ctx.restore();
        } else {
            // Fern (Tiro normal Z): feixe fino branco com aura azul-ciano
            ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
            ctx.fillRect(bx - 3, by - 2, b.w + 6, b.h + 4);
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(bx - 1, by - 1, b.w + 2, b.h + 2);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(bx + 1, by, b.w - 2, b.h);
        }
    }
}

function drawEnemyProjectiles() {
    for (const ep of enemyProjectiles) {
        const epx = Math.floor(ep.x - cameraX);
        const epy = Math.floor(ep.y);
        ctx.fillStyle = 'rgba(220, 38, 38, 0.35)';
        ctx.fillRect(epx - 2, epy - 2, ep.w + 4, ep.h + 4);
        ctx.fillStyle = '#9333ea';
        ctx.fillRect(epx, epy, ep.w, ep.h);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(epx + 2, epy + 2, ep.w - 4, ep.h - 4);
    }
}

function drawSlashes() {
    for (const s of meleeSlashes) {
        const sx = Math.floor(s.x - cameraX);
        const sy = Math.floor(s.y);
        ctx.fillStyle = `rgba(244, 63, 94, ${s.life / 12})`;
        ctx.fillRect(sx, sy + 2, s.w, s.h - 4);
        ctx.fillStyle = `rgba(251, 191, 36, ${s.life / 10})`;
        if (s.dir === 1) ctx.fillRect(sx + s.w - 9, sy, 9, s.h);
        else ctx.fillRect(sx, sy, 9, s.h);
    }
}

// --- DESENHO DE PARTÍCULAS E TEXTOS ---
function drawParticles() {
    for (const pt of particles) {
        ctx.fillStyle = pt.color;
        ctx.fillRect(Math.floor(pt.x - cameraX), Math.floor(pt.y), pt.size, pt.size);
    }
}

function drawFloatingTexts() {
    ctx.font = '8px "Press Start 2P", monospace';
    for (const ft of floatingTexts) {
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, Math.floor(ft.x - cameraX), Math.floor(ft.y));
    }
}

// --- CÍRCULOS MÁGICOS DO ZOLTRAAK (ESTILO ANIME) ---
function drawMagicCircles() {
    for (const mc of magicCircles) {
        const cx = Math.floor(mc.x - cameraX);
        const cy = Math.floor(mc.y);
        const alpha = mc.life / mc.maxLife;
        const rot = time * 0.1 + (mc.seed || 0);

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        ctx.globalAlpha = alpha;

        // Brilho de fundo azul-royal
        const glow = ctx.createRadialGradient(0, 0, mc.r * 0.1, 0, 0, mc.r * 1.45);
        glow.addColorStop(0, 'rgba(186, 230, 253, 0.55)');
        glow.addColorStop(0.6, 'rgba(37, 99, 235, 0.25)');
        glow.addColorStop(1, 'rgba(30, 58, 138, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, mc.r * 1.45, 0, Math.PI * 2);
        ctx.fill();

        // Anel externo azul-claro
        ctx.strokeStyle = '#93c5fd';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, mc.r, 0, Math.PI * 2);
        ctx.stroke();

        // Anel interno branco
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.arc(0, 0, mc.r * 0.72, 0, Math.PI * 2);
        ctx.stroke();

        // Geometria hexagonal / estrela de 6 pontas
        ctx.strokeStyle = '#e0f2fe';
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3;
            const x = Math.cos(a) * mc.r * 0.92;
            const y = Math.sin(a) * mc.r * 0.92;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();

        // Pequenos círculos nos vértices (como na imagem 1)
        ctx.fillStyle = '#ffffff';
        for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3;
            ctx.beginPath();
            ctx.arc(Math.cos(a) * mc.r * 0.5, Math.sin(a) * mc.r * 0.5, 1.3, 0, Math.PI * 2);
            ctx.fill();
        }

        // Clarão central nos primeiros frames (como na imagem 2)
        if (alpha > 0.55) {
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(0, 0, mc.r * 0.38 * alpha, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    }
}

// --- RAIOS DE JUDRADJIM (ESTILO ANIME) ---
function drawLightningPath(pts, color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    pts.forEach((p, i) => {
        const px = Math.floor(p.x - cameraX);
        const py = Math.floor(p.y);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    });
    ctx.stroke();
}

function drawJudradjim() {
    for (const l of lightnings) {
        const alpha = l.life / l.maxLife;
        ctx.save();
        ctx.globalAlpha = alpha;

        // Camada 1: Brilho externo azul-escuro/índigo
        drawLightningPath(l.mainPts, '#4338ca', 14);
        drawLightningPath(l.branchPts, '#4338ca', 9);

        // Camada 2: Aura roxa/magenta vibrante
        drawLightningPath(l.mainPts, '#d946ef', 8);
        drawLightningPath(l.branchPts, '#d946ef', 5);

        // Camada 3: Núcleo branco puro
        drawLightningPath(l.mainPts, '#ffffff', 3);
        drawLightningPath(l.branchPts, '#ffffff', 2);

        ctx.restore();
    }
}
function drawBoss() {
    if (!boss) return;
    const bx = Math.floor(boss.x - cameraX);
    const by = Math.floor(boss.y);

    if (boss.hitTimer > 0) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(bx, by, boss.w, boss.h);
        return;
    }

    // Aura violeta
    ctx.fillStyle = boss.castingScale ? 'rgba(239, 68, 68, 0.35)' : 'rgba(168, 85, 247, 0.28)';
    ctx.fillRect(bx - 5, by - 5, boss.w + 10, boss.h + 10);

    // Chifres brancos/escuros da Aura
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(bx + 2, by - 5, 4, 7);
    ctx.fillRect(bx + 18, by - 5, 4, 7);

    // Cabelo rosa/roxo claro
    ctx.fillStyle = '#e879f9';
    ctx.fillRect(bx + 4, by, 16, 10);

    // Rosto
    ctx.fillStyle = '#fde6d2';
    ctx.fillRect(bx + 6, by + 5, 12, 7);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(bx + 8, by + 7, 2, 2);
    ctx.fillRect(bx + 14, by + 7, 2, 2);

    // Vestido nobre escuro
    ctx.fillStyle = '#3b0764';
    ctx.fillRect(bx + 2, by + 12, 20, 20);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(bx + 10, by + 12, 4, 18);

    // Balança da Obediência (quando está conjurando)
    if (boss.castingScale) {
        const sy = by - 14;
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(bx - 4, sy, 32, 3);
        ctx.fillRect(bx + 11, sy - 4, 2, 10);
        ctx.fillRect(bx - 6, sy + 5, 8, 2);
        ctx.fillRect(bx + 22, sy + 5, 8, 2);
    }
}

function drawSpecialEffects() {
    // Onda de Zoltraak Ancestral da Frieren
    if (specialBeam && player) {
        const alpha = specialBeam.life / specialBeam.maxLife;
        const bx = specialBeam.dir === 1 ? Math.floor(player.x + player.w - cameraX) : 0;
        const bw = specialBeam.dir === 1 ? INTERNAL_W - bx : Math.floor(player.x - cameraX);
        const by = Math.floor(player.y - 4);

        ctx.save();
        ctx.globalAlpha = Math.min(1, alpha * 1.4);
        ctx.fillStyle = 'rgba(37, 99, 235, 0.55)';
        ctx.fillRect(bx, by - 6, bw, 40);
        ctx.fillStyle = '#7dd3fc';
        ctx.fillRect(bx, by, bw, 28);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(bx, by + 5, bw, 18);
        ctx.restore();
    }

    // Ondas de choque do Stark
    for (const sw of shockwaves) {
        const sx = Math.floor(sw.x - cameraX);
        const sy = Math.floor(sw.y - 6);
        const alpha = sw.life / sw.maxLife;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = '#fb7185';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.ellipse(sx, sy, sw.r, sw.r * 0.25, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(sx, sy, sw.r * 0.85, sw.r * 0.2, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }
}

// --- RENDERIZAÇÃO PRINCIPAL ---
// --- RENDERIZAÇÃO PRINCIPAL ---
function draw() {
    ctx.save();
    if (screenShake > 0) {
        ctx.translate((Math.random() - 0.5) * 4, (Math.random() - 0.5) * 4);
    }

    drawBackground();
    drawPlatforms();
    drawPortal();
    drawCollectibles();
    for (const e of enemies) drawEnemy(e);
    drawBoss();
    if (player) drawPlayer(player);
    drawProjectiles();
    drawMagicCircles();
    drawJudradjim();
    drawSpecialEffects();
    drawEnemyProjectiles();
    drawSlashes();
    drawParticles();
    drawFloatingTexts();

    ctx.restore();
}
