/* ==========================================================
   engine.js
   Fluxo do jogo, física, combate, poderes dos personagens,
   IA dos inimigos, colecionáveis, portal e loop principal.
   ========================================================== */

function startGame() {
    AudioSys.init();
    score = 0;
    grimoiresCollected = 0;
    flowersCollected = 0;
    currentStageIndex = 0;
    gameState = STATE.PLAYING;
    document.getElementById('start-screen').classList.add('hidden');
    document.getElementById('gameover-screen').classList.add('hidden');
    document.getElementById('victory-screen').classList.add('hidden');
    document.getElementById('hud').classList.remove('hidden');
    buildStage(currentStageIndex);
}

function takeDamage(fellInPit = false, amount = 1) {
    if (!player || (player.invuln > 0 && !fellInPit)) return;
    AudioSys.hurt();
    player.hp -= amount;
    player.invuln = 65;
    screenShake = 7;
    spawnParticles(player.x + 8, player.y + 14, '#fb7185', 14);
    if (amount > 1) addFloatingText(player.x - 4, player.y - 10, `-${amount} HP`, '#fb7185');
    if (fellInPit && player.hp > 0) {
        player.x = Math.max(40, player.x - 90);
        player.y = 135;
        player.vy = 0;
        player.vx = 0;
    }
    updateHUD();

    if (player.hp <= 0) {
        gameState = STATE.GAMEOVER;
        document.getElementById('hud').classList.add('hidden');
        document.getElementById('gameover-screen').classList.remove('hidden');
        document.getElementById('go-score').textContent = score;
        document.getElementById('go-grimoires').textContent = grimoiresCollected;
        document.getElementById('go-flowers').textContent = flowersCollected;
    }
}

// --- PARTÍCULAS E TEXTOS FLUTUANTES ---
function spawnParticles(x, y, color, count = 8) {
    for (let i = 0; i < count; i++) {
        particles.push({
            x, y,
            vx: (Math.random() - 0.5) * 3.2,
            vy: (Math.random() - 0.5) * 3.2 - 0.6,
            life: 16 + Math.random() * 14,
            color,
            size: Math.random() > 0.5 ? 3 : 2
        });
    }
}

function addFloatingText(x, y, text, color = '#fef08a') {
    floatingTexts.push({ x, y, text, color, life: 42 });
}

function switchCharacter(charId, silent = false) {
    if (!CHARACTERS[charId] || currentChar === charId) return;
    const prevMax = player ? player.maxHp : 3;
    currentChar = charId;

    if (player) {
        const cfg = CHARACTERS[charId];
        const hpRatio = player.hp / prevMax;
        player.maxHp = cfg.maxHp;
        player.hp = Math.max(1, Math.min(cfg.maxHp, Math.round(hpRatio * cfg.maxHp)));
        player.jumpsRemaining = player.grounded ? cfg.maxJumps : Math.min(player.jumpsRemaining, cfg.maxJumps);
        if (!silent) {
            AudioSys.switchChar();
            spawnParticles(player.x + 7, player.y + 11, cfg.color, 14);
            addFloatingText(player.x - 6, player.y - 8, cfg.name.toUpperCase(), cfg.color);
        }
    }
    updateCharUI();
    updateHUD();
}

function performAttack() {
    if (shootCooldown > 0 || gameState !== STATE.PLAYING || !player) return;
    const dir = player.facing;

    if (currentChar === 'frieren') {
        // Frieren (Z): Feixe largo branco-dourado de Zoltraak + círculo mágico
        if (mana < 20) {
            addFloatingText(player.x, player.y - 8, 'SEM MP!', '#94a3b8');
            shootCooldown = 12;
            return;
        }
        mana -= 20;
        shootCooldown = 30;
        player.attackTimer = 14;
        screenShake = 4;
        AudioSys.frierenZoltraak();

        magicCircles.push({
            x: dir === 1 ? player.x + player.w + 4 : player.x - 4,
            y: player.y + 9,
            r: 14,
            life: 24,
            maxLife: 24,
            color: '#7dd3fc'
        });

        projectiles.push({
            x: dir === 1 ? player.x + player.w + 2 : player.x - 36,
            y: player.y + 4,
            w: 36,
            h: 10,
            vx: dir * 6.0,
            vy: 0,
            life: 65,
            damage: 3,
            pierce: true,
            owner: 'frieren',
            hitSet: new Set()
        });
        spawnParticles(dir === 1 ? player.x + 16 : player.x - 2, player.y + 9, '#fef08a', 8);
        spawnParticles(dir === 1 ? player.x + 16 : player.x - 2, player.y + 9, '#7dd3fc', 6);

    } else if (currentChar === 'fern') {
        // Fern (Z): Rajada simples ultra-rápida para a frente
        if (mana < 5) {
            addFloatingText(player.x, player.y - 8, 'SEM MP!', '#94a3b8');
            shootCooldown = 8;
            return;
        }
        mana -= 5;
        shootCooldown = 8;
        player.attackTimer = 6;
        AudioSys.fernZoltraak();
        if (!player.grounded) {
            player.vx -= dir * 0.4;
        }

        projectiles.push({
            x: dir === 1 ? player.x + player.w + 2 : player.x - 14,
            y: player.y + 8 + (Math.random() - 0.5) * 3,
            w: 14,
            h: 4,
            vx: dir * 8.4,
            vy: 0,
            life: 48,
            damage: 1,
            pierce: false,
            owner: 'fern',
            hitSet: new Set()
        });
        magicCircles.push({
            x: dir === 1 ? player.x + player.w + 2 : player.x - 2,
            y: player.y + 10,
            r: 7,
            life: 10,
            maxLife: 10,
            color: '#7dd3fc'
        });

        spawnParticles(dir === 1 ? player.x + 14 : player.x, player.y + 10, '#bae6fd', 4);

    } else {
        // Stark (Z): Corte amplo de machado ("Relâmpago"), sem custo de ST
        shootCooldown = 20;
        player.attackTimer = 12;
        screenShake = 5;
        AudioSys.starkSlash();

        const slashX = dir === 1 ? player.x + player.w - 2 : player.x - 32;
        const slashY = player.y - 4;
        const slashW = 34;
        const slashH = 28;

        meleeSlashes.push({ x: slashX, y: slashY, w: slashW, h: slashH, dir, life: 11 });

        for (let j = enemies.length - 1; j >= 0; j--) {
            const e = enemies[j];
            if (
                slashX < e.x + e.w &&
                slashX + slashW > e.x &&
                slashY < e.y + e.h &&
                slashY + slashH > e.y
            ) {
                damageEnemy(e, j, 3, dir, true);
            }
        }
        if (
            boss && bossActive &&
            slashX < boss.x + boss.w &&
            slashX + slashW > boss.x &&
            slashY < boss.y + boss.h &&
            slashY + slashH > boss.y
        ) {
            damageBoss(3);
        }
        spawnParticles(slashX + slashW / 2, slashY + slashH / 2, '#fb7185', 8);
        spawnParticles(slashX + slashW / 2, slashY + slashH / 2, '#fbbf24', 6);
    }
}

function performSecondary() {
    if (secondaryCooldown > 0 || gameState !== STATE.PLAYING || !player) return;
    const dir = player.facing;

    if (currentChar === 'frieren') {
        // Frieren: Judradjim (Raio em área à frente)
        if (mana < 30) {
            addFloatingText(player.x, player.y - 8, 'SEM MP!', '#94a3b8');
            secondaryCooldown = 12;
            return;
        }
        mana -= 30;
        secondaryCooldown = 55;
        player.attackTimer = 18;
        screenShake = 6;
        AudioSys.lightning();

        const strikeX = dir === 1 ? player.x + 68 : player.x - 84;
        const strikeW = 28;
        const startX = dir === 1 ? player.x + player.w + 6 : player.x - 6;
        const startY = player.y + 6;
        const endX = dir === 1 ? player.x + 150 : player.x - 150;
        const endY = player.y + 10;

        // Cria os pontos do raio principal em zigue-zague
        function createBoltPoints(x1, y1, x2, y2, segs = 9, amp = 16) {
            const pts = [{ x: x1, y: y1 }];
            for (let i = 1; i < segs; i++) {
                const t = i / segs;
                pts.push({
                    x: x1 + (x2 - x1) * t + (Math.random() - 0.5) * amp * 0.6,
                    y: y1 + (y2 - y1) * t + (Math.random() - 0.5) * amp
                });
            }
            pts.push({ x: x2, y: y2 });
            return pts;
        }

        const mainPts = createBoltPoints(startX, startY, endX, endY, 10, 22);
        const branchPts = createBoltPoints(
            mainPts[4].x, mainPts[4].y,
            endX - dir * 18, endY - 38,
            5, 14
        );

        lightnings.push({
            mainPts,
            branchPts,
            life: 18,
            maxLife: 18
        });

        spawnParticles(endX, endY, '#e879f9', 14);
        spawnParticles(endX, endY, '#ffffff', 10);

        // Checa dano em toda a faixa do raio
        const minX = Math.min(startX, endX);
        const maxX = Math.max(startX, endX);
        for (let j = enemies.length - 1; j >= 0; j--) {
            const e = enemies[j];
            if (e.x + e.w > minX && e.x < maxX && Math.abs(e.y - startY) < 48) {
                damageEnemy(e, j, 5, dir, true);
            }
        }
        spawnParticles(strikeX + strikeW / 2, player.y + 10, '#fde047', 16);
    } else if (currentChar === 'fern') {
        // Fern: Leque de Zoltraak (3 projéteis)
        if (mana < 18) {
            addFloatingText(player.x, player.y - 8, 'SEM MP!', '#94a3b8');
            secondaryCooldown = 10;
            return;
        }
        mana -= 18;
        secondaryCooldown = 28;
        player.attackTimer = 10;
        AudioSys.fernZoltraak();

        const cx = player.x + player.w / 2;
    const cy = player.y + player.h / 2;
    // 7 ângulos em leque SÓ para a frente
    const angles = [-0.95, -0.62, -0.32, -0.05, 0.22, 0.5, 0.78].map(a =>
        dir === 1 ? a : Math.PI - a
    );

    angles.forEach((ang, idx) => {
        const dist = 24 + (idx % 2) * 10;
        const ox = cx + Math.cos(ang) * dist;
        const oy = cy + Math.sin(ang) * dist - 4;

        magicCircles.push({
            x: ox,
            y: oy,
            r: 10 + (idx % 2) * 2,
            life: 24,
            maxLife: 24,
            seed: idx * 0.9
        });

        const spd = 9.0;
        projectiles.push({
            x: ox,
            y: oy - 2,
            w: 18,
            h: 4,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            life: 40,
            damage: 1,
            pierce: false,
            owner: 'fern_barrage',
            hitSet: new Set()
        });
    });

    spawnParticles(cx + dir * 12, cy, '#bae6fd', 14);
    } else {
        // Stark: Dash com Estamina e invulnerabilidade (i-frames)
        if (stamina < 35) {
            addFloatingText(player.x, player.y - 8, 'SEM ST!', '#94a3b8');
            secondaryCooldown = 10;
            return;
        }
        stamina -= 35;
        secondaryCooldown = 20;
        player.dashTimer = 11;
        player.dashDir = dir;
        player.invuln = Math.max(player.invuln, 14);
        screenShake = 3;
        AudioSys.dash();
        spawnParticles(player.x + 7, player.y + 12, '#34d399', 10);
    }
}

function performSpecial() {
    if (special < MAX_SPECIAL || gameState !== STATE.PLAYING || !player) {
        if (gameState === STATE.PLAYING && player && special < MAX_SPECIAL) {
            addFloatingText(player.x - 10, player.y - 10, 'SP INSUFICIENTE', '#94a3b8');
        }
        return;
    }

    special = 0;
    screenShake = 8;
    AudioSys.special();

    if (currentChar === 'frieren') {
        // Onda de Zoltraak Ancestral
        addFloatingText(player.x - 12, player.y - 14, 'ZOLTRAAK ANCESTRAL!', '#fde047');
        specialBeam = {
            dir: player.facing,
            life: 65,
            maxLife: 65
        };
        magicCircles.push({
            x: player.x + (player.facing === 1 ? 18 : -4),
            y: player.y + 9,
            r: 22,
            life: 60,
            maxLife: 60,
            seed: 0
        });
    } else if (currentChar === 'fern') {
        // Barragem Infinita sem gastar MP
        addFloatingText(player.x - 12, player.y - 14, 'BARRAGEM INFINITA!', '#7dd3fc');
        fernBarrageTimer = 180; // ~3 segundos
    } else {
        // Relâmpago do Stark (onda de choque dupla)
        addFloatingText(player.x - 12, player.y - 14, 'RELÂMPAGO!', '#fb7185');
        player.vy = 4.5;
        shockwaves.push({
            x: player.x + player.w / 2,
            y: player.y + player.h,
            r: 10,
            maxR: 130,
            life: 24,
            maxLife: 24
        });
        // Dano e atordoamento nos inimigos e no chefão
        for (let j = enemies.length - 1; j >= 0; j--) {
            const e = enemies[j];
            if (Math.abs(e.x - player.x) < 130) {
                damageEnemy(e, j, 7, e.x >= player.x ? 1 : -1, true);
            }
        }
        if (boss && bossActive && Math.abs(boss.x - player.x) < 140) {
            damageBoss(8);
        }
    }
}

function damageBoss(dmg) {
    if (!boss || !bossActive) return;
    boss.hp -= dmg;
    boss.hitTimer = 6;
    AudioSys.hitEnemy();
    spawnParticles(boss.x + boss.w / 2, boss.y + boss.h / 2, '#f0abfc', 8);

    // Dar dano suficiente cancela a Balança da Obediência
    if (boss.castingScale && dmg >= 3) {
        boss.castingScale = false;
        boss.scaleTimer = 0;
        addFloatingText(boss.x - 16, boss.y - 14, 'CONJURAÇÃO QUEBRADA!', '#7dd3fc');
    }

    if (boss.hp <= 0) {
        score += 1000;
        addFloatingText(boss.x - 14, boss.y - 12, 'AURA DERROTADA! +1000', '#fbbf24');
        spawnParticles(boss.x + boss.w / 2, boss.y + boss.h / 2, '#f0abfc', 28);
        spawnParticles(boss.x + boss.w / 2, boss.y + boss.h / 2, '#fbbf24', 20);
        boss = null;
        bossActive = false;
        bossDefeated = true;
        document.getElementById('boss-hud')?.classList.add('hidden');
        updateHUD();
    }
}

function damageEnemy(e, index, dmg, dir = 1, knockback = false) {
    e.hp -= dmg;
    e.hitTimer = 7;
    if (dmg >= 3) { screenShake = Math.max(screenShake, 4); }
    AudioSys.hitEnemy();
    spawnParticles(e.x + e.w / 2, e.y + e.h / 2, dmg >= 3 ? '#fbbf24' : '#7dd3fc', 10);
    if (knockback && e.type === 'demon_warrior') {
        e.x += dir * 16;
        e.x = Math.max(e.minX, Math.min(e.maxX - e.w, e.x));
    }
    if (e.hp <= 0) {
        special = Math.min(MAX_SPECIAL, special + 20);
        const pts = e.type === 'mimic' ? 200 : e.type === 'demon_mage' ? 220 : 250;
        score += pts;
        addFloatingText(e.x, e.y - 6, `+${pts}`, '#fbbf24');
        spawnParticles(e.x + e.w / 2, e.y + e.h / 2, '#c084fc', 16);
        enemies.splice(index, 1);
        updateHUD();
    }
}

// --- UPDATE ---
function update() {
    time++;
    if (gameState !== STATE.PLAYING || !player) return;

    if (shootCooldown > 0) shootCooldown--;
    if (secondaryCooldown > 0) secondaryCooldown--;
    stamina = Math.min(MAX_STAMINA, stamina + (currentChar === 'stark' ? 0.52 : 0.35));
    if (screenShake > 0) screenShake--;
    if (player.invuln > 0) player.invuln--;
    if (player.attackTimer > 0) player.attackTimer--;

    mana = Math.min(MAX_MANA, mana + (currentChar === 'fern' ? 0.22 : 0.16));

    const cfg = CHARACTERS[currentChar];
    if (keys.left) {
        player.vx = -cfg.speed;
        player.facing = -1;
    } else if (keys.right) {
        player.vx = cfg.speed;
        player.facing = 1;
    } else {
        player.vx *= 0.72;
        if (Math.abs(player.vx) < 0.1) player.vx = 0;
    }

    if (player.dashTimer > 0) {
        player.dashTimer--;
        player.vx = player.dashDir * 7.2;
        player.vy = 0;

        // Rastro de silhueta/faíscas do Stark
        if (time % 2 === 0) {
            spawnParticles(player.x + 7, player.y + 10, '#e11d48', 2);
            spawnParticles(player.x + 7, player.y + 18, '#fbbf24', 1);
        }

        // Dano ao atravessar inimigos durante a investida
        for (let j = enemies.length - 1; j >= 0; j--) {
            const e = enemies[j];
            if (player.dashHitSet && player.dashHitSet.has(e)) continue;
            if (
                player.x + player.w > e.x &&
                player.x < e.x + e.w &&
                player.y + player.h > e.y &&
                player.y < e.y + e.h
            ) {
                if (player.dashHitSet) player.dashHitSet.add(e);
                damageEnemy(e, j, 2, player.dashDir, true);
                screenShake = Math.max(screenShake, 4);
            }
        }
    }

    // Pulo / Pulo duplo (Stark)
    if (keys.jump && !jumpPressedLastFrame) {
        if (player.grounded) {
            player.vy = cfg.jumpPower;
            player.grounded = false;
            player.jumpsRemaining = cfg.maxJumps - 1;
            AudioSys.jump();
            spawnParticles(player.x + 7, player.y + 22, '#e2e8f0', 4);
        } else if (player.jumpsRemaining > 0) {
            player.vy = cfg.jumpPower * 0.94;
            player.jumpsRemaining--;
            AudioSys.doubleJump();
            spawnParticles(player.x + 7, player.y + 22, '#fbbf24', 6);
        }
    }
    jumpPressedLastFrame = keys.jump;

    if (keys.shoot) {
        performAttack();
    }

    if (keys.secondary) performSecondary();

    // Gravidade + Levitação suave da Frieren
    const isLevitation = currentChar === 'frieren' && keys.jump && player.vy > 0 && !player.grounded;
    player.vy += isLevitation ? 0.08 : 0.25;
    const maxFall = isLevitation ? 1.35 : 6.5;
    if (player.vy > maxFall) player.vy = maxFall;

    player.x += player.vx;
    if (player.x < 0) player.x = 0;
    if (player.x + player.w > levelWidth) player.x = levelWidth - player.w;

    player.y += player.vy;
    player.grounded = false;
    for (const p of platforms) {
        if (
            player.x + player.w > p.x + 2 &&
            player.x < p.x + p.w - 2 &&
            player.y + player.h >= p.y &&
            player.y + player.h <= p.y + p.h + 6 &&
            player.vy >= 0
        ) {
            player.y = p.y - player.h;
            player.vy = 0;
            player.grounded = true;
            player.jumpsRemaining = cfg.maxJumps;
        }
    }

    if (player.y > INTERNAL_H + 30) {
        takeDamage(true);
    }

    if (Math.abs(player.vx) > 0.2) player.animTimer++;

    const targetCamX = Math.max(0, Math.min(levelWidth - INTERNAL_W, player.x - INTERNAL_W * 0.38));
    cameraX += (targetCamX - cameraX) * 0.1;

    // Projéteis
    for (let i = projectiles.length - 1; i >= 0; i--) {
        const b = projectiles[i];
        b.x += b.vx;
        b.y += b.vy || 0;
        b.life--;
        let removeBullet = false;

        for (let j = enemies.length - 1; j >= 0; j--) {
            const e = enemies[j];
            if (b.hitSet.has(e)) continue;
            if (
                b.x < e.x + e.w &&
                b.x + b.w > e.x &&
                b.y < e.y + e.h &&
                b.y + b.h > e.y
            ) {
                b.hitSet.add(e);
                damageEnemy(e, j, b.damage, b.vx > 0 ? 1 : -1, b.owner === 'frieren');
                if (!b.pierce) {
                    removeBullet = true;
                    break;
                }
            }
        }

        if (boss && bossActive && !b.hitSet.has(boss) && b.x < boss.x + boss.w && b.x + b.w > boss.x && b.y < boss.y + boss.h && b.y + b.h > boss.y) {
            b.hitSet.add(boss);
            damageBoss(b.damage);
            if (!b.pierce) removeBullet = true;
        }
        
        if (removeBullet || b.life <= 0) projectiles.splice(i, 1);
    }

    

    const staminaBar = document.getElementById('stamina-bar');
    if (staminaBar) staminaBar.style.width = `${Math.max(0, Math.min(100, (stamina / MAX_STAMINA) * 100))}%`;

    // Cortes do Stark
    for (let i = meleeSlashes.length - 1; i >= 0; i--) {
        meleeSlashes[i].life--;
        if (meleeSlashes[i].life <= 0) meleeSlashes.splice(i, 1);
    }

    // Feixe Ancestral da Frieren
    if (specialBeam) {
        specialBeam.life--;
        const by = player.y - 4;
        const bh = 28;
        const bx = specialBeam.dir === 1 ? player.x + player.w : 0;
        const bw = specialBeam.dir === 1 ? INTERNAL_W + cameraX - bx : player.x;

        // Destrói projéteis inimigos
        for (let i = enemyProjectiles.length - 1; i >= 0; i--) {
            const ep = enemyProjectiles[i];
            if (ep.x + ep.w > bx && ep.x < bx + bw && ep.y + ep.h > by && ep.y < by + bh) {
                spawnParticles(ep.x, ep.y, '#7dd3fc', 4);
                enemyProjectiles.splice(i, 1);
            }
        }
        // Dano contínuo nos inimigos e no chefão
        if (specialBeam.life % 8 === 0) {
            for (let j = enemies.length - 1; j >= 0; j--) {
                const e = enemies[j];
                if (e.x + e.w > bx && e.x < bx + bw && e.y + e.h > by && e.y < by + bh) {
                    damageEnemy(e, j, 2, specialBeam.dir, false);
                }
            }
            if (boss && bossActive && boss.x + boss.w > bx && boss.x < bx + bw && boss.y + boss.h > by && boss.y < by + bh) {
                damageBoss(2);
            }
        }
        if (specialBeam.life <= 0) specialBeam = null;
    }

    // Barragem Infinita da Fern
    if (fernBarrageTimer > 0 && currentChar === 'fern') {
        fernBarrageTimer--;
        if (fernBarrageTimer % 5 === 0) {
            const dir = player.facing;
            const spread = (Math.random() - 0.5) * 0.25;
            projectiles.push({
                x: dir === 1 ? player.x + player.w + 2 : player.x - 14,
                y: player.y + 6 + (Math.random() - 0.5) * 10,
                w: 16, h: 4,
                vx: Math.cos(spread) * 9.2 * dir,
                vy: Math.sin(spread) * 9.2,
                life: 44, damage: 1, pierce: false,
                owner: 'fern_barrage', hitSet: new Set()
            });
            AudioSys.fernZoltraak();
        }
    }

    // Ondas de choque do Stark
    for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.life--;
        sw.r = sw.maxR * (1 - sw.life / sw.maxLife);
        if (sw.life <= 0) shockwaves.splice(i, 1);
    }

    // Atualiza barra de SP
    const spBar = document.getElementById('sp-bar');
    if (spBar) spBar.style.width = `${Math.max(0, Math.min(100, (special / MAX_SPECIAL) * 100))}%`;

    // Raios do Judradjim
    for (let i = lightnings.length - 1; i >= 0; i--) {
        lightnings[i].life--;
        if (lightnings[i].life <= 0) lightnings.splice(i, 1);
    }
    // CIrculos mágicos do Zoltraak
    for (let i = magicCircles.length - 1; i >= 0; i--) {
        magicCircles[i].life--;
        if (magicCircles[i].life <= 0) magicCircles.splice(i, 1);
    }

    // Inimigos
    for (const e of enemies) {
        if (e.hitTimer > 0) e.hitTimer--;
        const dx = (player.x + player.w / 2) - (e.x + e.w / 2);
        const dy = (player.y + player.h / 2) - (e.y + e.h / 2);
        const dist = Math.hypot(dx, dy);

        if (e.type === 'demon_warrior') {
            if (e.dashCooldown > 0) e.dashCooldown--;
            if (e.dashTimer > 0) {
                e.dashTimer--;
                e.x += e.facing * 2.9;
                if (Math.random() > 0.4) spawnParticles(e.x + 10, e.y + 18, '#ef4444', 1);
            } else {
                e.x += e.vx;
                e.facing = e.vx >= 0 ? 1 : -1;
                if (Math.abs(dx) < 120 && Math.abs(dy) < 42 && e.dashCooldown <= 0) {
                    e.facing = dx >= 0 ? 1 : -1;
                    e.dashTimer = 18;
                    e.dashCooldown = 95;
                    AudioSys.demonDash();
                    addFloatingText(e.x - 4, e.y - 8, '!', '#ef4444');
                }
            }
            if (e.x <= e.minX) { e.x = e.minX; e.vx = Math.abs(e.vx); }
            if (e.x + e.w >= e.maxX) { e.x = e.maxX - e.w; e.vx = -Math.abs(e.vx); }
        } else if (e.type === 'demon_mage') {
            e.y = e.baseY + Math.sin(time * 0.08 + e.x * 0.05) * 3;
            e.facing = dx >= 0 ? 1 : -1;
            if (e.shootCooldown > 0) e.shootCooldown--;
            if (dist < 250 && e.shootCooldown <= 0) {
                e.shootCooldown = 105;
                const angle = Math.atan2(dy, dx);
                const spd = 2.65;
                enemyProjectiles.push({
                    x: e.x + e.w / 2 - 4,
                    y: e.y + 10,
                    w: 8, h: 8,
                    vx: Math.cos(angle) * spd,
                    vy: Math.sin(angle) * spd,
                    life: 110
                });
                AudioSys.demonCast();
                spawnParticles(e.x + e.w / 2, e.y + 12, '#a855f7', 6);
            }
        } else {
            const near = Math.abs(dx) < 95 && Math.abs(dy) < 45;
            e.open = near;
            if (near) {
                e.lungeTimer = (e.lungeTimer || 0) + 1;
                if (e.lungeTimer % 36 === 0 && Math.abs(dx) > 16) {
                    e.x += Math.sign(dx) * 8;
                    spawnParticles(e.x + 11, e.y + 18, '#fbbf24', 4);
                }
            }
        }

        if (player.invuln <= 0 && player.x + player.w - 2 > e.x && player.x + 2 < e.x + e.w && player.y + player.h > e.y + 2 && player.y < e.y + e.h) {
            takeDamage(false, e.damage || 1);
        }
    }

    if (boss) {
        if (!bossActive && player.x > 1360) {
            bossActive = true;
            AudioSys.bossSpawn();
            document.getElementById('boss-hud')?.classList.remove('hidden');
            addFloatingText(boss.x - 30, boss.y - 16, 'AURA, A GUILHOTINA', '#f0abfc');
        }

        if (bossActive) {
            if (boss.hitTimer > 0) boss.hitTimer--;
            boss.y = boss.baseY + Math.sin(time * 0.05) * 14;
            boss.facing = player.x >= boss.x ? 1 : -1;

            const bossHpBar = document.getElementById('boss-hp-bar');
            if (bossHpBar) bossHpBar.style.width = `${Math.max(0, (boss.hp / boss.maxHp) * 100)}%`;
            const bossStatus = document.getElementById('boss-status');
            if (bossStatus) bossStatus.classList.toggle('hidden', !boss.castingScale);

            if (boss.castingScale) {
                boss.scaleTimer++;
                if (boss.scaleTimer >= 120) {
                    boss.castingScale = false;
                    boss.scaleTimer = 0;
                    screenShake = 8;
                    addFloatingText(boss.x - 20, boss.y - 12, 'BALANÇA DA OBEDIÊNCIA!', '#ef4444');
                    for (let a = 0; a < 8; a++) {
                        const ang = (a / 8) * Math.PI * 2;
                        enemyProjectiles.push({
                            x: boss.x + boss.w / 2, y: boss.y + boss.h / 2,
                            w: 9, h: 9,
                            vx: Math.cos(ang) * 2.4, vy: Math.sin(ang) * 2.4,
                            life: 110
                        });
                    }
                }
            } else {
                boss.attackTimer--;
                if (boss.attackTimer <= 0) {
                    if (Math.random() < 0.32) {
                        boss.castingScale = true;
                        boss.scaleTimer = 0;
                        boss.attackTimer = 150;
                    } else {
                        boss.attackTimer = 85;
                        const dx = (player.x + player.w / 2) - (boss.x + boss.w / 2);
                        const dy = (player.y + player.h / 2) - (boss.y + boss.h / 2);
                        const ang = Math.atan2(dy, dx);
                        enemyProjectiles.push({
                            x: boss.x + boss.w / 2, y: boss.y + boss.h / 2,
                            w: 9, h: 9,
                            vx: Math.cos(ang) * 3.0, vy: Math.sin(ang) * 3.0,
                            life: 120
                        });
                        AudioSys.demonCast();
                    }
                }
            }
        }
    }

    // Projéteis sombrios dos Demônios Magos
    for (let i = enemyProjectiles.length - 1; i >= 0; i--) {
        const ep = enemyProjectiles[i];
        ep.x += ep.vx;
        ep.y += ep.vy;
        ep.life--;
        if (player.invuln <= 0 && ep.x < player.x + player.w && ep.x + ep.w > player.x && ep.y < player.y + player.h && ep.y + ep.h > player.y) {
            takeDamage(false, 1);
            spawnParticles(ep.x + 4, ep.y + 4, '#ef4444', 8);
            enemyProjectiles.splice(i, 1);
            continue;
        }
        if (ep.life <= 0) enemyProjectiles.splice(i, 1);
    }

    // Colecionáveis
    for (let i = collectibles.length - 1; i >= 0; i--) {
        const c = collectibles[i];
        if (
            player.x + player.w > c.x &&
            player.x < c.x + 12 &&
            player.y + player.h > c.y &&
            player.y < c.y + 12
        ) {
            if (c.type === 'grimoire') {
                special = Math.min(MAX_SPECIAL, special + 35);
                score += 200;
                grimoiresCollected++;
                mana = Math.min(MAX_MANA, mana + 40);
                AudioSys.collectGrimoire();
                addFloatingText(c.x, c.y - 6, '+200 MP+', '#fbbf24');
                spawnParticles(c.x + 6, c.y + 6, '#fbbf24', 10);
            } else {
                score += 100;
                flowersCollected++;
                AudioSys.collectFlower();
                addFloatingText(c.x, c.y - 6, '+100', '#7dd3fc');
                spawnParticles(c.x + 6, c.y + 6, '#7dd3fc', 8);
            }
            collectibles.splice(i, 1);
            updateHUD();
        }
    }

    // Portal de saída
    if (
        portal && 
        (!boss || bossDefeated) &&
        portal &&
        player.x + player.w > portal.x &&
        player.x < portal.x + portal.w &&
        player.y + player.h > portal.y &&
        player.y < portal.y + portal.h
    ) {
        AudioSys.portal();
        if (currentStageIndex === 0) {
            currentStageIndex = 1;
            buildStage(1);
            addFloatingText(60, 140, 'FASE 2: FLORESTA ENCANTADA', '#a7f3d0');
        } else {
            gameState = STATE.VICTORY;
            document.getElementById('hud').classList.add('hidden');
            document.getElementById('victory-screen').classList.remove('hidden');
            document.getElementById('vic-score').textContent = score;
            document.getElementById('vic-grimoires').textContent = grimoiresCollected;
            document.getElementById('vic-flowers').textContent = flowersCollected;
        }
    } 

    // Partículas
    for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.vy += 0.08;
        pt.life--;
        if (pt.life <= 0) particles.splice(i, 1);
    }

    // Textos flutuantes
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
        const ft = floatingTexts[i];
        ft.y -= 0.45;
        ft.life--;
        if (ft.life <= 0) floatingTexts.splice(i, 1);
    }

    const manaBar = document.getElementById('mana-bar');
    if (manaBar) manaBar.style.width = `${Math.max(0, Math.min(100, (mana / MAX_MANA) * 100))}%`;
}

// --- LOOP PRINCIPAL ---
function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}
