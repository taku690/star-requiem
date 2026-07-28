const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const player = {
    x: 400,
    y: 520,
    width: 40,
    height: 40,
    speed: 6
};
const bullets = [];
const enemies = [];
const explosions = [];
const enemyBullets = [];
const energyItems = [];
const scorePopups = [];
const bombItems = [];
const playerTrails = [];

const playerLv1Image = new Image();
playerLv1Image.src = "orion1_lv1.png";

const playerLv2Image = new Image();
playerLv2Image.src = "orion1_lv2.png";

const playerLv3Image = new Image();
playerLv3Image.src = "orion1_lv3.png";


let score = 0;
let highScore = Number(
    localStorage.getItem(
        "starRequiemHighScore"
    )
) || 0;
let lastScore = Number(
    localStorage.getItem(
        "starRequiemLastScore"
    )
) || 0;
let stage = 1;
let kills = 0;
let hp = 3;
let lives = 3;
let bombs = 3;
let energy = 0;
let powerLevel = 1;
let usedBombs = 0;
let damageTaken = 0;
let gameState = "title";
let dialogueIndex = 0;
let storyPage = 0;
let eventPage = 0;
let resultEnergy = 0;
let resultBombs = 0;
let stageScore = 0;
let resultBonus = 0;
let continues = 2;

const prologue = [

[
"2489年",
"",
"人類は銀河へ進出した",
"しかし――"
],

[
"辺境宙域にて",
"未知のエネルギー反応を観測",
"",
"調査隊は消息を絶った"
],

[
"無人コロニー",
"通信障害",
"機械暴走",
"異常現象が拡大"
],

[
"宇宙軍は",
"試作戦闘機 ORION-1 を投入",
"",
"最後の調査任務が始まる"
]

];

const dialogue = [
    "司令部：オリオン1、応答せよ",
    "オリオン1：こちらオリオン1",
    "司令部：辺境宙域で異常反応を確認した",
    "司令部：現地へ向かい調査せよ",
    "オリオン1：了解"
];

const stage2Dialogue = [
    "司令部：異常反応は終息していない",
    "司令部：さらに奥の宙域で反応を確認",
    "オリオン1：了解",
    "オリオン1：調査を続行する"
];

const stage3Dialogue = [
    "司令部：敵反応が急増している",
    "司令部：中心宙域への侵攻が始まったようだ",
    "オリオン1：状況を確認",
    "オリオン1：迎撃を開始する"
];

const stage4Dialogue = [
    "司令部：中心反応源を確認",
    "司令部：全異常の発生源だ",
    "オリオン1：これが最後の戦いか",
    "オリオン1：目標を排除する"
];

const stageEvents = {

    1: [
        "回収したデータを解析中...",
        "敵反応は自然発生ではない",
        "さらに奥で巨大反応を確認"
    ],

    2: [
        "敵活動が急激に活発化",
        "中心宙域への侵攻が始まっている",
        "最終作戦を開始する"
    ],

    3: [
    "発生源は停止していない",
    "超大型反応を検出",
    "最終目標へ接近中"
]

};

let currentDialogue = dialogue;
let stageStartTimer = 0;
let clearTimer = 0;
let warningTimer = 0;
let bossIntroTimer = 0;
let missionTimer = 0;
let bossDefeatTimer = 0;
let awakenTimer = 0;
const BOSS_TRIGGER_KILLS = 3;
let boss = null;
let bossDefeated = false;
let bossSpawned = false;
let miniBoss = null;
let miniBossDefeated = false;
let flashTimer = 0;
let bossFireTimer = 0;
let miniBossFireTimer = 0;
let powerUpTimer = 0;
let shootPressed = false;
let shootTimer = 0;
let invincibleTimer = 0;
let playerRotation = 0;


const stars = [];
for (let i = 0; i < 100; i++) {

    stars.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    size: Math.random() * 2 + 1,
    speed: Math.random() * 2 + 0.5
});

}

let rightPressed = false;
let leftPressed = false;
let enemySpawnTimer = 0;

document.addEventListener("keydown", keyDownHandler);
document.addEventListener("keyup", keyUpHandler);
canvas.addEventListener(
    "touchstart",
    function() {

        if (gameState === "title") {

            storyPage = 0;
            gameState = "story";

        } else if (gameState === "story") {

            storyPage++;

            if (
                storyPage >=
                prologue.length
            ) {

                currentDialogue =
                    dialogue;

                dialogueIndex = 0;

                gameState =
                    "dialogue";
            }

        } else if (
            gameState === "dialogue"
        ) {

            dialogueIndex++;

            if (
                dialogueIndex >=
                currentDialogue.length
            ) {

                gameState = "stage";
                stageStartTimer = 0;

            }

        }

    }
);
canvas.addEventListener(
    "touchmove",
    touchMoveHandler
);

canvas.addEventListener(
    "touchstart",
    touchMoveHandler
);

function keyDownHandler(e) {
    if (
    gameState === "title" &&
    e.code === "Space"
) {

    storyPage = 0;

    gameState = "story";

    return;
}
    
if (
    gameState === "continue" &&
    e.code === "Space"
) {

    continues--;

    lives = 3;
    hp = 3;

    player.x = canvas.width / 2;

    enemyBullets.length = 0;
    enemies.length = 0;
bullets.length = 0;

boss = null;
miniBoss = null;

bossSpawned = false;
bossDefeated = false;
miniBossDefeated = false;

kills = 0;

    invincibleTimer = 180;

    gameState = "playing";

    return;
}

if (
    gameState === "continue" &&
    e.code === "Escape"
) {

    gameState = "gameover";

    return;
}

if (
    gameState === "gameover" &&
    e.code === "Space"
) {

    document.location.reload();

    return;
}

if (
    gameState === "ending" &&
    e.code === "Space"
) {

    document.location.reload();

    return;
}

if (
    gameState === "result" &&
    e.code === "Space"
) {

    gameState = "event";

    return;
}

if (
    gameState === "event" &&
    e.code === "Space"
) {

    if (stage >= 4) {

        lastScore = score;

        localStorage.setItem(
            "starRequiemLastScore",
            lastScore
        );

        gameState = "ending";

        return;
    }

    stage++;

    stageScore = score;

    resultEnergy = 0;
    resultBombs = 0;

    hp = Math.min(
        hp + 1,
        3
    );

    kills = 0;

    boss = null;
    miniBoss = null;

    miniBossDefeated = false;
    bossDefeated = false;
    bossSpawned = false;

    explosions.length = 0;
    scorePopups.length = 0;
    enemyBullets.length = 0;
    bullets.length = 0;
    energyItems.length = 0;
    bombItems.length = 0;

    flashTimer = 0;

    bombs = Math.min(
        bombs + 1,
        5
    );

    powerUpTimer = 0;

    enemySpawnTimer = 0;
    clearTimer = 0;
    warningTimer = 0;
    bossFireTimer = 0;
    miniBossFireTimer = 0;

    if (stage === 2) {

    currentDialogue = stage2Dialogue;

} else if (stage === 3) {

    currentDialogue = stage3Dialogue;

} else if (stage === 4) {

    currentDialogue = stage4Dialogue;

}

    dialogueIndex = 0;

    gameState = "dialogue";

    stageStartTimer = 0;

    return;
}
    
if (
    gameState === "story" &&
    e.code === "Space"
) {

    storyPage++;

    if (
        storyPage >=
        prologue.length
    ) {

        currentDialogue = dialogue;

        dialogueIndex = 0;

        gameState = "dialogue";

    }

    return;
}

if (
    gameState === "dialogue" &&
    e.code === "Space"
) {

    dialogueIndex++;

    if (
    dialogueIndex >=
    currentDialogue.length
)
 {

    gameState = "stage";
    stageStartTimer = 0;

}

    return;
}

    if (e.key === "ArrowRight") {
        rightPressed = true;
    }

    if (e.key === "ArrowLeft") {
        leftPressed = true;
    }

    if (e.code === "Space") {
    shootPressed = true;
}

if (
    gameState === "playing" &&
    e.code === "KeyX"
) {

    useBomb();

}

}
function keyUpHandler(e) {
    if (e.key === "ArrowRight") {
        rightPressed = false;
    }

    if (e.key === "ArrowLeft") {
        leftPressed = false;
    }

    if (e.code === "Space") {
    shootPressed = false;
    }
}

function touchMoveHandler(e) {

    e.preventDefault();

    const rect =
        canvas.getBoundingClientRect();

    const touch =
        e.touches[0];

    player.x =
        touch.clientX -
        rect.left;

}

function firePlayerBullet() {

    if (powerLevel === 1) {

        bullets.push({
            x: player.x,
            y: player.y,
            width: 4,
            height: 12,
            speed: 8
        });

    } else if (powerLevel === 2) {

        bullets.push({
            x: player.x - 12,
            y: player.y,
            width: 4,
            height: 12,
            speed: 8
        });

        bullets.push({
            x: player.x + 12,
            y: player.y,
            width: 4,
            height: 12,
            speed: 8
        });

    } else {

        bullets.push({
            x: player.x - 15,
            y: player.y,
            width: 4,
            height: 12,
            speed: 8
        });

        bullets.push({
            x: player.x,
            y: player.y,
            width: 4,
            height: 12,
            speed: 8
        });

        bullets.push({
            x: player.x + 15,
            y: player.y,
            width: 4,
            height: 12,
            speed: 8
        });

    }
}

function drawPlayer() {

    if (
        invincibleTimer > 0 &&
        Math.floor(invincibleTimer / 5) % 2 === 0
    ) {
        return;
    }

    let image;

    if (powerLevel === 1) {

        image = playerLv1Image;

    } else if (powerLevel === 2) {

        image = playerLv2Image;

    } else {

        image = playerLv3Image;

    }

    
ctx.save();

ctx.translate(
    player.x,
    player.y
);

ctx.rotate(playerRotation);


ctx.drawImage(
    image,
    -48,
    -48,
    96,
    96
);

ctx.restore();

}

function drawPlayerTrails() {

    let image;

    if (powerLevel === 1) {

        image = playerLv1Image;

    } else if (powerLevel === 2) {

        image = playerLv2Image;

    } else {

        image = playerLv3Image;

    }

    for (
        let i = 0;
        i < playerTrails.length;
        i++
    ) {

        const trail =
            playerTrails[i];

        ctx.save();

        ctx.globalAlpha =
    trail.life / 40;

        ctx.translate(
            trail.x,
            trail.y
        );

        ctx.rotate(
            trail.rotation
        );

        ctx.drawImage(
            image,
            -48,
            -48,
            96,
            96
        );

        ctx.restore();

    }

}

function drawBullets() {

    ctx.fillStyle = "yellow";

    for (let i = 0; i < bullets.length; i++) {

        const bullet = bullets[i];

        ctx.fillRect(
            bullet.x - bullet.width / 2,
            bullet.y,
            bullet.width,
            bullet.height
        );
    }
}

function spawnEnemy() {

    const type = Math.floor(Math.random() * 5);

    if (type === 0) {

        enemies.push({
            type: "scout",
            x: Math.random() * (canvas.width - 40) + 20,
            y: -40,
            width: 30,
            height: 30,
            speed: 1.0 + stage * 0.3,
            hp: 1
        });

    } else if (type === 1) {

        enemies.push({
            type: "heavy",
            x: Math.random() * (canvas.width - 40) + 20,
            y: -40,
            width: 40,
            height: 40,
            speed: 0.6 + stage * 0.2,
            hp: 3,
            maxHp: 3
        });

    } else if (type === 2) {

    enemies.push({
        type: "infected",
        x: Math.random() * (canvas.width - 40) + 20,
        y: -40,
        width: 30,
        height: 30,
        speed: 0.8 + stage * 0.2,
        hp: 1,
        direction: 1
    });

} else if (type === 3) {

    enemies.push({
        type: "speed",
        x: Math.random() * (canvas.width - 40) + 20,
        y: -40,
        width: 20,
        height: 20,
        speed: 4 + stage,
        hp: 1
    });

} else {

    enemies.push({
        type: "sniper",
        x: Math.random() * (canvas.width - 40) + 20,
        y: -40,
        width: 30,
        height: 30,
        speed: 1,
        hp: 2
    });

}
}

function spawnMiniBoss() {

    enemies.length = 0;
    enemyBullets.length = 0;

    miniBoss = {

        x: canvas.width / 2,
        y: 80,

        width: 100,
        height: 50,

        hp: 10,
        maxHp: 10,

        direction: 1

    };

    miniBossFireTimer = 0;
}

function spawnBoss() {

    miniBoss = null;
    miniBossDefeated = true;

    enemies.length = 0;
    enemyBullets.length = 0;
    bullets.length = 0;
    explosions.length = 0;
    scorePopups.length = 0;
    flashTimer = 0;

    bossSpawned = true;

    boss = {
    x: canvas.width / 2,
    y: 80,
    width: 160,
    height: 60,
    hp:
    stage === 4
    ? 40
    : 10 + stage * 5,

maxHp:
    stage === 4
    ? 40
    : 10 + stage * 5,
    direction: 1,
    phase2: false,
    finalBossAwakened: false,
    name: stage === 1
    ? "DREAD CRUISER"
    : stage === 2
    ? "VOID DESTROYER"
    : stage === 3
    ? "OMEGA CORE"
    : "NEXUS PRIME"
};

}

function fireEnemyBullet(enemy) {

    enemyBullets.push({
    x: enemy.x,
    y: enemy.y + enemy.height,
    width: 4,
    height: 10,
    speed: stage >= 2 ? 4 : 3
});

}

function fireMiniBossBullet() {

    if (!miniBoss) {
        return;
    }

    enemyBullets.push({
        x: miniBoss.x,
        y: miniBoss.y + miniBoss.height,
        width: 6,
        height: 12,
        speed: 4
    });

}

function fireBossBullet() {

    if (!boss) {
        return;
    }

    enemyBullets.push({
        x: boss.x - 40,
        y: boss.y + boss.height,
        width: 6,
        height: 12,
        speed: 4
    });

    enemyBullets.push({
        x: boss.x,
        y: boss.y + boss.height,
        width: 6,
        height: 12,
        speed: 4
    });

    enemyBullets.push({
        x: boss.x + 40,
        y: boss.y + boss.height,
        width: 6,
        height: 12,
        speed: 4
    });

    if (stage >= 2) {

    enemyBullets.push({
        x: boss.x - 80,
        y: boss.y + boss.height,
        width: 6,
        height: 12,
        speed: 4
    });

    enemyBullets.push({
        x: boss.x + 80,
        y: boss.y + boss.height,
        width: 6,
        height: 12,
        speed: 4
    });

}

if (
    boss &&
    boss.phase2
) {

    enemyBullets.push({
        x: boss.x - 120,
        y: boss.y + boss.height,
        width: 6,
        height: 12,
        speed: 5
    });

    enemyBullets.push({
        x: boss.x + 120,
        y: boss.y + boss.height,
        width: 6,
        height: 12,
        speed: 5
    });

    if (
    stage === 4 &&
    boss.phase2
) {

    enemyBullets.push({
        x: boss.x - 160,
        y: boss.y + boss.height,
        width: 6,
        height: 12,
        speed: 6
    });

    enemyBullets.push({
        x: boss.x + 160,
        y: boss.y + boss.height,
        width: 6,
        height: 12,
        speed: 6
    });

}

}

}

function drawEnemies() {

    ctx.fillStyle = "red";

    for (let i = 0; i < enemies.length; i++) {

        const enemy = enemies[i];

        if (enemy.type === "scout") {

    ctx.fillStyle = "red";

} else if (enemy.type === "heavy") {

    ctx.fillStyle = "orange";

} else if (enemy.type === "infected") {

    ctx.fillStyle = "magenta";

} else if (enemy.type === "speed") {

    ctx.fillStyle = "lime";

} else {

    ctx.fillStyle = "cyan";

}
        if (enemy.type === "scout") {

    ctx.beginPath();

    ctx.moveTo(
        enemy.x,
        enemy.y + enemy.height
    );

    ctx.lineTo(
        enemy.x - enemy.width / 2,
        enemy.y
    );

    ctx.lineTo(
        enemy.x + enemy.width / 2,
        enemy.y
    );

    ctx.closePath();

    ctx.fill();

} else if (enemy.type === "heavy") {

    ctx.fillRect(
        enemy.x - enemy.width / 2,
        enemy.y,
        enemy.width,
        enemy.height
    );

} else if (enemy.type === "infected") {

    ctx.beginPath();

    ctx.arc(
        enemy.x,
        enemy.y + enemy.height / 2,
        enemy.width / 2,
        0,
        Math.PI * 2
    );

    ctx.fill();

} else if (enemy.type === "speed") {

    ctx.fillRect(
        enemy.x - 6,
        enemy.y,
        12,
        enemy.height
    );

} else if (enemy.type === "sniper") {

    ctx.beginPath();

    ctx.moveTo(
        enemy.x,
        enemy.y
    );

    ctx.lineTo(
        enemy.x - 15,
        enemy.y + 15
    );

    ctx.lineTo(
        enemy.x,
        enemy.y + 30
    );

    ctx.lineTo(
        enemy.x + 15,
        enemy.y + 15
    );

    ctx.closePath();

    ctx.fill();

}
    }
}

function drawEnemyHPBars() {

    for (let i = 0; i < enemies.length; i++) {

        const enemy = enemies[i];

        if (enemy.maxHp === undefined) {
            continue;
        }

        ctx.fillStyle = "red";

        ctx.fillRect(
            enemy.x - 15,
            enemy.y - 10,
            30,
            4
        );

        ctx.fillStyle = "lime";

        ctx.fillRect(
            enemy.x - 15,
            enemy.y - 10,
            30 * (enemy.hp / enemy.maxHp),
            4
        );
    }
}

function drawMiniBoss() {

    if (!miniBoss) {
        return;
    }

    ctx.fillStyle = "darkred";

    ctx.fillRect(
        miniBoss.x - miniBoss.width / 2,
        miniBoss.y,
        miniBoss.width,
        miniBoss.height
    );
}

function drawMiniBossHP() {

    if (!miniBoss) {
        return;
    }

    ctx.fillStyle = "red";

    ctx.fillRect(
        miniBoss.x - 50,
        miniBoss.y - 15,
        100,
        6
    );

    ctx.fillStyle = "lime";

    ctx.fillRect(
        miniBoss.x - 50,
        miniBoss.y - 15,
        100 * (miniBoss.hp / miniBoss.maxHp),
        6
    );

}

function drawBoss() {

    if (!boss) {
        return;
    }

    if (
    stage === 4 &&
    awakenTimer > 0
) {
    return;
}
    if (
    stage === 4 &&
    boss.phase2
) {

    ctx.fillStyle = "white";

} else if (boss.phase2) {

    ctx.fillStyle = "red";

} else {

    ctx.fillStyle = "purple";

}

    ctx.fillRect(
        boss.x - boss.width / 2,
        boss.y,
        boss.width,
        boss.height
    );

    ctx.fillRect(
    boss.x - boss.width / 2 - 30,
    boss.y + 15,
    30,
    20
);

ctx.fillRect(
    boss.x + boss.width / 2,
    boss.y + 15,
    30,
    20
);

   if (boss.phase2) {

    ctx.fillStyle = "yellow";

} else {

    ctx.fillStyle = "gray";

}

ctx.fillRect(
    boss.x - 15,
    boss.y - 15,
    30,
    15
);

}

function drawBossHP() {

    if (!boss) {
        return;
    }

    if (
        stage === 4 &&
        awakenTimer > 0
    ){
        return;
    }

    ctx.fillStyle = "red";

    ctx.fillRect(
        200,
        20,
        400 * (boss.hp / boss.maxHp),
        20
    );

    ctx.strokeStyle = "white";

    ctx.strokeRect(
        200,
        20,
        400,
        20
    );

    ctx.fillStyle = "white";

ctx.font = "20px Arial";

ctx.fillText(
    "BOSS : " + boss.name,
    200,
    15
);
}

function drawEnemyBullets() {

    ctx.fillStyle = "red";

    for (let i = 0; i < enemyBullets.length; i++) {

        const bullet = enemyBullets[i];

        ctx.fillRect(
            bullet.x,
            bullet.y,
            bullet.width,
            bullet.height
        );
    }
}

function drawEnergyItems() {

    ctx.fillStyle = "cyan";

    for (let i = 0; i < energyItems.length; i++) {

        const item = energyItems[i];

        ctx.beginPath();

        ctx.arc(
            item.x,
            item.y,
            item.size,
            0,
            Math.PI * 2
        );

        ctx.fill();
    }
}

function drawBombItems() {

    ctx.fillStyle = "yellow";

    ctx.font = "20px Arial";

    for (let i = 0; i < bombItems.length; i++) {

        const item = bombItems[i];

        ctx.fillText(
            "B",
            item.x,
            item.y
        );

    }

}

function drawScore() {

    ctx.fillStyle = "white";
    ctx.font = "24px Arial";

    ctx.fillText(
        "SCORE: " +
score.toLocaleString(),
        20,
        40
    );
}

function drawHighScore() {

    ctx.fillStyle = "yellow";

    ctx.font = "20px Arial";

    ctx.fillText(
        "HI SCORE: " +
        highScore.toLocaleString(),
        20,
        160
    );

}

function drawKills() {

    ctx.fillStyle = "white";
    ctx.font = "20px Arial";

    ctx.fillText(
        "KILLS: " +
kills +
"/" +
BOSS_TRIGGER_KILLS,
        20,
        70
    );
}

function drawHP() {

    ctx.fillStyle = "lime";
    ctx.font = "24px Arial";

    ctx.fillText(
        "HP: " + hp,
        680,
        40
    );
}

function drawLives() {

    ctx.fillStyle = "white";

    ctx.font = "24px Arial";

    ctx.fillText(
        "LIVES: " + lives,
        650,
        70
    );

}

function drawBombs() {

    ctx.fillStyle = "yellow";

    ctx.font = "24px Arial";

    ctx.fillText(
        "BOMB: " + bombs,
        650,
        100
    );

}

function drawPowerStatus() {

    ctx.fillStyle = "cyan";

    ctx.font = "20px Arial";

    ctx.fillText(
        "ENERGY: " + energy,
        20,
        100
    );

    ctx.fillText(
        "POWER: Lv" + powerLevel,
        20,
        130
    );
}


function drawPowerUpEffect() {

    if (powerUpTimer <= 0) {
        return;
    }

    ctx.fillStyle = "yellow";

    ctx.textAlign = "center";

    ctx.font = "48px Arial";

    ctx.fillText(
        "POWER UP !!",
        canvas.width / 2,
        canvas.height / 2
    );

    ctx.textAlign = "left";
}

function drawTitleScreen() {

    ctx.fillStyle = "white";

    ctx.textAlign = "center";

    ctx.font = "48px Arial";

    ctx.fillText(
        "STAR REQUIEM",
        canvas.width / 2,
        180
    );

    ctx.font = "24px Arial";

    ctx.fillText(
        "2489年――",
        canvas.width / 2,
        260
    );

    ctx.fillText(
        "人類は銀河へ進出した",
        canvas.width / 2,
        300
    );

    ctx.fillText(
        "Press SPACE To Start",
        canvas.width / 2,
        420
    );

    ctx.fillText(
    "HI SCORE : " + highScore,
    canvas.width / 2,
    480
);

    ctx.fillText(
    "LAST SCORE : " + lastScore,
    canvas.width / 2,
    520
);

    ctx.textAlign = "left";
}

function drawStoryBackground() {

    // 暗い宇宙
    ctx.fillStyle = "#001122";

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    // モニター風ライン
    
    // フレーム
    ctx.strokeStyle = "cyan";

    ctx.lineWidth = 4;

    ctx.strokeRect(
        20,
        20,
        canvas.width - 40,
        canvas.height - 40
    );

}

function drawStoryScreen() {

drawStoryBackground();    

ctx.fillStyle = "rgba(0,255,255,0.15)";

for (let y = 0; y < canvas.height; y += 4) {

    ctx.fillRect(
        0,
        y,
        canvas.width,
        1
    );

}

    ctx.fillStyle = "cyan";

    ctx.textAlign = "center";

    ctx.font = "36px Arial";

    const page =
        prologue[storyPage];

    for (
        let i = 0;
        i < page.length;
        i++
    ) {

        ctx.fillText(
            page[i],
            canvas.width / 2,
            180 + i * 60
        );

    }

    ctx.font = "20px Arial";

    ctx.fillText(
        "SPACE",
        canvas.width / 2,
        520
    );

    ctx.textAlign = "left";
}

function drawDialogueScreen() {

    ctx.fillStyle = "white";

    ctx.font = "28px Arial";

    ctx.fillText(
        "[通信回線接続]",
        200,
        150
    );

    ctx.font = "24px Arial";

    ctx.fillText(
        currentDialogue[dialogueIndex],
        80,
        300
    );

    ctx.fillText(
        "SPACEで次へ",
        80,
        500
    );
}

function drawStageScreen() {

    let stageName = "";
    let stageInfo = "";

    if (stage === 1) {

        stageName = "辺境宙域哨戒任務";
        stageInfo =
    "通常警戒領域";

    } else if (stage === 2) {

        stageName = "異常反応追跡任務";
        stageInfo =
    "敵弾速度上昇";

    } else if (stage === 3) {

        stageName = "中心宙域防衛戦";
        stageInfo =
    "敵増援頻度上昇";

    } else if (stage === 4) {

    stageName = "異常反応源制圧作戦";

    stageInfo =
        "最終決戦";

    } else {

        stageName = "未確認宙域";

    }

    ctx.fillStyle = "white";

    ctx.textAlign = "center";

    ctx.font = "48px Arial";

    ctx.fillText(
        "STAGE " + stage,
        canvas.width / 2,
        220
    );

    ctx.font = "28px Arial";

    ctx.fillText(
        stageName,
        canvas.width / 2,
        300
    );

    ctx.font = "20px Arial";

ctx.fillText(
    stageInfo,
    canvas.width / 2,
    350
);

    ctx.textAlign = "left";
}

function drawWarningScreen() {

    if (
        Math.floor(warningTimer / 10) % 2 === 0
    ) {

        ctx.fillStyle =
            "rgba(255,0,0,0.2)";

        ctx.fillRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

    }

    ctx.fillStyle = "red";

    ctx.textAlign = "center";

    ctx.font = "72px Arial";

    ctx.fillText(
        "WARNING",
        canvas.width / 2,
        250
    );

    if (
        Math.floor(warningTimer / 10) % 2 === 0
    ) {

        ctx.font = "32px Arial";

        ctx.fillStyle = "white";

        ctx.fillText(
            "BOSS APPROACHING",
            canvas.width / 2,
            330
        );

    }

    ctx.textAlign = "left";
}

function drawBossIntroScreen() {

    ctx.fillStyle = "black";

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    ctx.fillStyle = "red";

    ctx.textAlign = "center";

    ctx.font = "28px Arial";

    ctx.fillText(
        "IDENTIFICATION...",
        canvas.width / 2,
        180
    );

    let bossName = "";

    if (stage === 1) {

        bossName = "DREAD CRUISER";

    } else if (stage === 2) {

        bossName = "VOID DESTROYER";

    } else {

        bossName = "OMEGA CORE";

    }

    ctx.font = "56px Arial";

    ctx.fillText(
        bossName,
        canvas.width / 2,
        300
    );

    ctx.font = "28px Arial";

    ctx.fillText(
        "THREAT LEVEL : HIGH",
        canvas.width / 2,
        400
    );

    ctx.textAlign = "left";

}

function drawClearScreen() {

    ctx.fillStyle = "white";

    ctx.textAlign = "center";

    ctx.font = "48px Arial";

    ctx.fillText(
        "AREA SECURED",
        canvas.width / 2,
        250
    );

    ctx.font = "28px Arial";

    ctx.fillText(
        "STAGE " + stage + " CLEAR",
        canvas.width / 2,
        330
    );

    ctx.fillText(
        "SPACE TO NEXT STAGE",
        canvas.width / 2,
        400
    );

    ctx.textAlign = "left";
}

function drawMissionScreen() {

    ctx.fillStyle = "lime";

    ctx.textAlign = "center";

    ctx.font = "64px Arial";

    ctx.fillText(
        "MISSION COMPLETE",
        canvas.width / 2,
        280
    );

    ctx.textAlign = "left";

}

function drawResultScreen() {

    const earnedScore =
    score - stageScore;

    ctx.fillStyle = "white";

    ctx.textAlign = "center";

    ctx.font = "48px Arial";

    ctx.fillText(
        "RESULT",
        canvas.width / 2,
        140
    );

    ctx.font = "28px Arial";

    ctx.fillText(
    "STAGE SCORE : " +
    earnedScore,
    canvas.width / 2,
    220
);

    ctx.fillText(
        "ENERGY FOUND : " +
        resultEnergy,
        canvas.width / 2,
        260
    );

    ctx.fillText(
    "BOMB FOUND : " +
    resultBombs,
    canvas.width / 2,
    300
);

    ctx.fillText(
        "TOTAL ENERGY : " +
        energy,
        canvas.width / 2,
        360
    );

    ctx.fillText(
    "DAMAGE TAKEN : " +
    damageTaken,
    canvas.width / 2,
    420
);    

    ctx.fillText(
    "BONUS : " +
    resultBonus,
    canvas.width / 2,
    480
);    

    ctx.fillText(
    "TOTAL SCORE : " +
    score,
    canvas.width / 2,
    540
);

    ctx.fillText(
    "RANK : " +
    getRank(),
    canvas.width / 2,
    580
);

    ctx.fillText(
        "SPACE TO CONTINUE",
        canvas.width / 2,
        620
    );

    ctx.textAlign = "left";

}

function drawEventScreen() {

    ctx.fillStyle = "white";

    ctx.textAlign = "center";

    ctx.font = "42px Arial";

    ctx.fillText(
        "MISSION REPORT",
        canvas.width / 2,
        140
    );

    ctx.font = "24px Arial";

    const events =
        stageEvents[stage];

    if (events) {

        for (
            let i = 0;
            i < events.length;
            i++
        ) {

            ctx.fillText(
                events[i],
                canvas.width / 2,
                240 + i * 60
            );

        }

    }

    ctx.fillText(
        "SPACE TO CONTINUE",
        canvas.width / 2,
        520
    );

    ctx.textAlign = "left";

}

function drawGameOverScreen() {

    ctx.fillStyle = "red";

    ctx.textAlign = "center";

    ctx.font = "64px Arial";

    ctx.fillText(
        "GAME OVER",
        canvas.width / 2,
        250
    );

    ctx.fillStyle = "white";

    ctx.font = "28px Arial";

    ctx.fillText(
        "SCORE : " + score,
        canvas.width / 2,
        330
    );

    ctx.fillText(
        "SPACE TO RESTART",
        canvas.width / 2,
        420
    );

    ctx.textAlign = "left";
}

function drawContinueScreen() {

    ctx.fillStyle = "yellow";

    ctx.textAlign = "center";

    ctx.font = "48px Arial";

    ctx.fillText(
        "CONTINUE ?",
        canvas.width / 2,
        220
    );

    ctx.font = "28px Arial";

    ctx.fillText(
        "REMAIN : " + continues,
        canvas.width / 2,
        300
    );

    ctx.fillText(
        "SPACE = YES",
        canvas.width / 2,
        380
    );

    ctx.fillText(
        "ESC = NO",
        canvas.width / 2,
        430
    );

    ctx.textAlign = "left";
}

function getMedals() {

    const medals = [];

    if (lives >= 3) {
        medals.push("SURVIVOR");
    }

    if (usedBombs >= 5) {
        medals.push("BOMBER");
    }

    if (damageTaken === 0) {
        medals.push("NO DAMAGE");
    }

    if (score >= 20000) {
        medals.push("ACE PILOT");
    }

    return medals;

}

function getRank() {

    if (damageTaken === 0) {

        return "S";

    }

    if (damageTaken <= 1) {

        return "A";

    }

    if (damageTaken <= 3) {

        return "B";

    }

    return "C";

}

function drawEndingBackground() {

    // 星間空間
    ctx.fillStyle = "#000011";

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    // 大きな惑星
    ctx.beginPath();

    ctx.arc(
        650,
        120,
        120,
        0,
        Math.PI * 2
    );

    ctx.fillStyle = "#2244AA";

    ctx.fill();

    // 恒星
    ctx.beginPath();

    ctx.arc(
        120,
        100,
        40,
        0,
        Math.PI * 2
    );

    ctx.fillStyle = "yellow";

    ctx.fill();

}

function drawEndingScreen() {

drawEndingBackground();    

ctx.fillStyle = "white";

    ctx.textAlign = "center";

    ctx.font = "48px Arial";

    ctx.fillText(
        "THE END",
        canvas.width / 2,
        180
    );

    ctx.font = "28px Arial";

    ctx.fillText(
        "銀河宙域の危機は去った",
        canvas.width / 2,
        270
    );

    ctx.fillText(
        "オリオン1は帰還する",
        canvas.width / 2,
        320
    );

    ctx.fillText(
        "FINAL SCORE : " + score,
        canvas.width / 2,
        420
    );

    const medals = getMedals();

ctx.font = "22px Arial";

for (
    let i = 0;
    i < medals.length;
    i++
) {

    ctx.fillText(
        "★ " + medals[i],
        canvas.width / 2,
        470 + i * 30
    );

}    

ctx.fillText(
    "SPACE TO TITLE",
    canvas.width / 2,
    580
);
    ctx.textAlign = "left";

    ctx.fillStyle = "cyan";

ctx.beginPath();

ctx.moveTo(
    250,
    350
);

ctx.lineTo(
    230,
    390
);

ctx.lineTo(
    270,
    390
);

ctx.closePath();

ctx.fill();
}

function drawBackground() {

    if (stage === 1) {

        ctx.fillStyle = "#001133";

    } else if (stage === 2) {

        ctx.fillStyle = "#220033";

    } else {

        ctx.fillStyle = "#330000";

    }

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

}

function drawStars() {

    ctx.fillStyle = "white";

    for (let i = 0; i < stars.length; i++) {

        const star = stars[i];

        if (star.size < 1.5) {
    ctx.fillStyle = "#666";
} else if (star.size < 2.5) {
    ctx.fillStyle = "#AAA";
} else {

    if (stage === 1) {

        ctx.fillStyle = "white";

    } else if (stage === 2) {

        ctx.fillStyle = "#ff99ff";

    } else {

        ctx.fillStyle = "#ff6666";

    }

}
        ctx.fillRect(
            star.x,
            star.y,
            star.size,
            star.size
        );
    }
}

function updateStars() {

    for (let i = 0; i < stars.length; i++) {

        stars[i].y += stars[i].speed;

        if (stars[i].y > canvas.height) {

            stars[i].y = 0;
            stars[i].x = Math.random() * canvas.width;

        }
    }
}

function createExplosion(
    x,
    y,
    color = "orange"
) {

    explosions.push({
        x: x,
        y: y,
        radius: 8,
        maxRadius: 50,
        color: color
    });

}

function createScorePopup(
    x,
    y,
    value
) {

    scorePopups.push({

        x: x,
        y: y,

        value: value,

        life: 60

    });

}

function spawnEnergy(x, y) {

    energyItems.push({
        x: x,
        y: y,
        size: 12,
        speed: 2
    });

}

function spawnBombItem(x, y) {

    bombItems.push({

        x: x,
        y: y,

        size: 12,

        speed: 2

    });

}

function drawExplosions() {

    for (let i = 0; i < explosions.length; i++) {

        const explosion = explosions[i];

        ctx.beginPath();

        ctx.arc(
            explosion.x,
            explosion.y,
            explosion.radius,
            0,
            Math.PI * 2
        );

        ctx.fillStyle =
    explosion.color;

        ctx.fill();
    }
}

function drawFlash() {

    if (
        flashTimer <= 0 &&
        awakenTimer <= 0
    ) {
        return;
    }

    if (flashTimer > 0) {

    ctx.fillStyle =
        "rgba(255,255,255,0.5)";

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

}

    if (
    stage === 4 &&
    awakenTimer > 0
) {

    if (
    Math.floor(
        awakenTimer / 5
    ) % 2 === 0
) {

    ctx.fillStyle =
        "rgba(255,0,0,0.3)";

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

}

    ctx.fillStyle = "red";

    ctx.textAlign = "center";

    const size =

60 +
Math.sin(
    awakenTimer * 0.2
) * 20;

ctx.font =
    size + "px Arial";

    ctx.fillText(
        "AWAKENING",
        canvas.width / 2,
        250
    );

    ctx.textAlign = "left";

}

}

function updateExplosions() {

    for (let i = explosions.length - 1; i >= 0; i--) {

        explosions[i].radius += 2;

        if (
            explosions[i].radius >
            explosions[i].maxRadius
        ) {
            explosions.splice(i, 1);
        }
    }
        if (flashTimer > 0) {

    flashTimer--;

}
}

function updateScorePopups() {

    for (
        let i = scorePopups.length - 1;
        i >= 0;
        i--
    ) {

        scorePopups[i].y -= 1;

        scorePopups[i].life--;

        if (
            scorePopups[i].life <= 0
        ) {

            scorePopups.splice(i, 1);

        }

    }

}

function drawScorePopups() {

    ctx.fillStyle = "yellow";

    ctx.font = "20px Arial";

    ctx.textAlign = "center";

    for (
        let i = 0;
        i < scorePopups.length;
        i++
    ) {

        const popup =
            scorePopups[i];

        ctx.fillText(

            "+" + popup.value,

            popup.x,
            popup.y

        );

    }

    ctx.textAlign = "left";

}

function bulletEnemyCollision() {

    for (let b = bullets.length - 1; b >= 0; b--) {

        for (let e = enemies.length - 1; e >= 0; e--) {

            const bullet = bullets[b];
            const enemy = enemies[e];

            if (
                bullet.x > enemy.x - enemy.width / 2 &&
                bullet.x < enemy.x + enemy.width / 2 &&
                bullet.y > enemy.y &&
                bullet.y < enemy.y + enemy.height
            ) {

                bullets.splice(b, 1);

enemy.hp--;

if (enemy.hp <= 0) {

    createExplosion(
        enemy.x,
        enemy.y
    );

    enemies.splice(e, 1);

    if (enemy.type === "scout") {

    score += 100;
    createScorePopup(
    enemy.x,
    enemy.y,
    100
);

} else if (enemy.type === "heavy") {

    score += 300;
    createScorePopup(
    enemy.x,
    enemy.y,
    300
);

} else if (enemy.type === "infected") {

    score += 200;
    createScorePopup(
    enemy.x,
    enemy.y,
    200
);

} else if (enemy.type === "speed") {

    score += 400;
    createScorePopup(
    enemy.x,
    enemy.y,
    400
);

} else if (enemy.type === "sniper") {

    score += 500;

    createScorePopup(
        enemy.x,
        enemy.y,
        500
    );

}


kills++;

if (Math.random() < 0.3) {

    spawnEnergy(
        enemy.x,
        enemy.y
    );

}

if (Math.random() < 0.1) {

    spawnBombItem(
        enemy.x,
        enemy.y
    );

}

}
                break;
            }
        }
    }
}

function bulletMiniBossCollision() {

    if (!miniBoss) {
        return;
    }

    for (
        let i = bullets.length - 1;
        i >= 0;
        i--
    ) {

        const bullet = bullets[i];

        if (

            bullet.x >
            miniBoss.x - miniBoss.width / 2 &&

            bullet.x <
            miniBoss.x + miniBoss.width / 2 &&

            bullet.y >
            miniBoss.y &&

            bullet.y <
            miniBoss.y + miniBoss.height

        ) {

            bullets.splice(i, 1);

            miniBoss.hp--;

            if (miniBoss.hp <= 0) {

                const x = miniBoss.x;
                const y = miniBoss.y;

                createExplosion(x, y);

createExplosion(
    miniBoss.x - 30,
    miniBoss.y
);

createExplosion(
    miniBoss.x + 30,
    miniBoss.y
);

                score += 1000;
                createScorePopup(
    x,
    y,
    1000
);

                miniBoss = null;
                miniBossDefeated = true;

                break;
            
                
            }
        }
    }
}

function bulletBossCollision() {

    if (!boss) {
        return;
    }

    for (let i = bullets.length - 1; i >= 0; i--) {

        const bullet = bullets[i];

        if (
            bullet.x > boss.x - boss.width / 2 &&
            bullet.x < boss.x + boss.width / 2 &&
            bullet.y > boss.y &&
            bullet.y < boss.y + boss.height
        ) {

            bullets.splice(i, 1);

            createExplosion(
    bullet.x,
    bullet.y
);
            boss.hp--;


         if (boss.hp <= 0) {

    if (
    stage === 4 &&
    !boss.finalBossAwakened
) {

    boss.finalBossAwakened = true;

    boss.phase2 = true;

    boss.name =
        "NEXUS PRIME AWAKENED";

    boss.hp = 80;
    boss.maxHp = 80;

    awakenTimer = 180;
    enemyBullets.length = 0;

    flashTimer = 60;

    for (let i = 0; i < 20; i++) {

        createExplosion(
            boss.x +
            (Math.random() * 250 - 125),

            boss.y +
            (Math.random() * 120 - 60),

            "white"
        );
    }

    return;
}

    createExplosion(
        boss.x,
        boss.y + boss.height / 2
    );

resultEnergy = 5;
resultBombs = 1;

createExplosion(
    boss.x - 50,
    boss.y,
    "red"
);
createExplosion(
    boss.x + 50,
    boss.y,
    "red"
);

createExplosion(
    boss.x,
    boss.y + 40,
    "red"
);


    enemies.length = 0;
    enemyBullets.length = 0;
    bullets.length = 0;

    const bossX = boss.x;
    const bossY = boss.y;

    miniBoss = null;
    boss = null;

    flashTimer = 20;

    for (let i = 0; i < 10; i++) {

    createExplosion(

        bossX +
        (Math.random() * 200 - 100),

        bossY +
        (Math.random() * 100 - 50),

        "yellow"

    );

}

    score += 5000;
    createScorePopup(
    bossX,
    bossY,
    5000
);
    bossSpawned = false;
    bossDefeated = true;

    gameState = "bossDefeat";
    bossDefeatTimer = 120;

    break;
}
        }
    }
}

function playerEnemyCollision() {

    for (let i = enemies.length - 1; i >= 0; i--) {

        const enemy = enemies[i];

        if (invincibleTimer > 0) {
    continue;
}

        if (
            enemy.x + enemy.width / 2 > player.x - player.width / 2 &&
            enemy.x - enemy.width / 2 < player.x + player.width / 2 &&
            enemy.y + enemy.height > player.y &&
            enemy.y < player.y + player.height
        ) {

            enemies.splice(i, 1);

            hp--;

            damageTaken++;

            if (hp <= 0) {

    playerDestroyed();

}
        }
    }
}

function playerEnemyBulletCollision() {

    for (
        let i = enemyBullets.length - 1;
        i >= 0;
        i--
    ) {

        const bullet = enemyBullets[i];

        if (invincibleTimer > 0) {
    continue;
}

        if (

            bullet.x >
            player.x - player.width / 2 &&

            bullet.x <
            player.x + player.width / 2 &&

            bullet.y >
            player.y &&

            bullet.y <
            player.y + player.height

        ) {

            enemyBullets.splice(i, 1);

            hp--;
            damageTaken++;

            if (hp <= 0) {

    playerDestroyed();

}
        }
    }
}

function playerEnergyCollision() {

    for (
        let i = energyItems.length - 1;
        i >= 0;
        i--
    ) {

        const item = energyItems[i];

        if (

            item.x >
            player.x - player.width / 2 &&

            item.x <
            player.x + player.width / 2 &&

            item.y >
            player.y &&

            item.y <
            player.y + player.height

        ) {

            energyItems.splice(i, 1);

            energy++;
            const oldPowerLevel = powerLevel;

            powerLevel =
    Math.min(
        Math.floor(energy / 5) + 1,
        3
    );

if (powerLevel > oldPowerLevel) {

    powerUpTimer = 60;

}
        }
    }
}

function playerBombItemCollision() {

    for (
        let i = bombItems.length - 1;
        i >= 0;
        i--
    ) {

        const item = bombItems[i];

        if (

            item.x >
            player.x - player.width / 2 &&

            item.x <
            player.x + player.width / 2 &&

            item.y >
            player.y &&

            item.y <
            player.y + player.height

        ) {

            bombItems.splice(i, 1);

            bombs = Math.min(
                bombs + 1,
                5
            );

        }

    }

}

function playerDestroyed() {

    lives--;

    if (lives <= 0) {

    if (continues > 0) {

        gameState = "continue";

    } else {

        lastScore = score;

        localStorage.setItem(
            "starRequiemLastScore",
            lastScore
        );

        gameState = "gameover";

    }

    return;
}

    hp = 3;

    player.x = canvas.width / 2;

    enemyBullets.length = 0;

    invincibleTimer = 180;

}

function useBomb() {

    if (bombs <= 0) {
        return;
    }

    bombs--;

    usedBombs++;


    enemyBullets.length = 0;

    for (let i = 0; i < 20; i++) {

    createExplosion(

        Math.random() * canvas.width,

        Math.random() * canvas.height,

        "yellow"

    );

}

    createExplosion(
        canvas.width / 2,
        canvas.height / 2,
        "white"
    );

    flashTimer = 30;

    if (miniBoss) {

        miniBoss.hp -= 3;

    }

    if (boss) {

        boss.hp -= 5;

    }

}

function update() {

    updateStars();

    if (score > highScore) {

    highScore = score;

    localStorage.setItem(
        "starRequiemHighScore",
        highScore
    );

}
    
    if (invincibleTimer > 0) {

    invincibleTimer--;

}

    if (powerUpTimer > 0) {

    powerUpTimer--;

    }

    if (awakenTimer > 0) {

    awakenTimer--;

}

    if (gameState === "warning") {

    warningTimer++;

    if (warningTimer > 180) {

        warningTimer = 0;

        bossIntroTimer = 180;

        gameState = "bossIntro";

    }

    return;
}

if (gameState === "bossIntro") {

    bossIntroTimer--;

    if (bossIntroTimer <= 0) {

        spawnBoss();

        gameState = "playing";

    }

    return;
}

if (gameState === "bossDefeat") {

    bossDefeatTimer--;

    if (bossDefeatTimer <= 0) {

        gameState = "mission";

        missionTimer = 180;

    }

    return;
}

if (gameState === "mission") {

    missionTimer--;

    if (missionTimer <= 0) {

        energy += resultEnergy;
        bombs = Math.min(
    bombs + resultBombs,
    5
);

        powerLevel =
            Math.min(
                Math.floor(energy / 5) + 1,
                3
            );

        resultBonus = 0;

resultBonus += resultEnergy * 200;

resultBonus += lives * 500;

score += resultBonus;

        gameState = "result";

    }

    return;

}

if (gameState === "clear") {

    clearTimer++;

    return;

}

    if (gameState === "stage") {

    stageStartTimer++;

    if (stageStartTimer > 180) {

        gameState = "playing";

    }

    return;
}

if (
    gameState !== "playing" &&
    gameState !== "bossDefeat"
) {
    return;
}    shootTimer++;

if (
    shootTimer > 10
)
{
    firePlayerBullet();

    shootTimer = 0;

}

    if (rightPressed) {
        player.x += player.speed;
    }

    if (leftPressed) {
        player.x -= player.speed;
    }

    if (player.x < player.width / 2) {
        player.x = player.width / 2;
    }

    if (player.x > canvas.width - player.width / 2) {
        player.x = canvas.width - player.width / 2;
    }

    if (
    leftPressed ||
    rightPressed
) {

    playerTrails.push({

        x: player.x,
        y: player.y,

        rotation: playerRotation,

        life: 10

    });

}

if (playerTrails.length > 3) {

    playerTrails.shift();

}

    if (leftPressed) {

    playerRotation -= 0.03;

} else if (rightPressed) {

    playerRotation += 0.03;

} else {

    playerRotation *= 0.9;

}

if (playerRotation > 0.3) {

    playerRotation = 0.3;

}

if (playerRotation < -0.3) {

    playerRotation = -0.3;

}


    // 弾移動
for (let i = 0; i < bullets.length; i++) {

    bullets[i].y -= bullets[i].speed;

}

    // 敵移動
    for (let i = 0; i < enemies.length; i++) {

    const enemy = enemies[i];

    enemy.y += enemy.speed;

    if (
    enemy.type === "sniper" &&
    Math.random() < 0.02
) {

    fireEnemyBullet(enemy);

}
else if (
    Math.random() < 0.002
) {

    fireEnemyBullet(enemy);

}
    
    if (enemy.type === "infected") {

        enemy.x += 1 * enemy.direction;

        if (
            enemy.x < 20 ||
            enemy.x > canvas.width - 20
        ) {
            enemy.direction *= -1;
        }
    }
}

    for (let i = 0; i < enemyBullets.length; i++) {

    enemyBullets[i].y += enemyBullets[i].speed;

}

for (let i = 0; i < energyItems.length; i++) {

    energyItems[i].y += energyItems[i].speed;

}    

for (let i = 0; i < bombItems.length; i++) {

    bombItems[i].y += bombItems[i].speed;

}

for (
    let i = enemyBullets.length - 1;
    i >= 0;
    i--
) {

    if (
        enemyBullets[i].y >
        canvas.height + 20
    ) {

        enemyBullets.splice(i, 1);

    }
}

    // 画面外の弾削除
    for (let i = bullets.length - 1; i >= 0; i--) {
        if (bullets[i].y < -20) {
            bullets.splice(i, 1);
        }
    }

    // 当たり判定
    bulletEnemyCollision();
    bulletMiniBossCollision();
    bulletBossCollision();
    playerEnemyCollision();
    playerEnemyBulletCollision();
    playerEnergyCollision();
    playerBombItemCollision();

if (
    gameState === "playing" &&
    kills >= 2 &&
    miniBoss === null &&
    !miniBossDefeated &&
    boss === null
) {

    spawnMiniBoss();

}    


if (
    kills >= BOSS_TRIGGER_KILLS &&
    miniBossDefeated &&
    boss === null &&
    !bossDefeated &&
    !bossSpawned &&
    gameState === "playing"
){
    gameState = "warning";
}   
    
    // 敵生成
    enemySpawnTimer++;

    if (
    gameState === "playing" &&
    enemySpawnTimer >
(
    stage >= 3
    ? 80
    : 120
) &&
    boss === null &&
    miniBoss === null &&
    !bossDefeated
) {
    spawnEnemy();
    enemySpawnTimer = 0;
}

    
    // 画面外の敵削除
    for (let i = enemies.length - 1; i >= 0; i--) {
        if (enemies[i].y > canvas.height + 50) {
            enemies.splice(i, 1);
        }
    }
    
    for (
    let i = playerTrails.length - 1;
    i >= 0;
    i--
) {

    playerTrails[i].life--;

    if (
        playerTrails[i].life <= 0
    ) {

        playerTrails.splice(i, 1);

    }

}
    
    updateExplosions();
    updateScorePopups();

if (miniBoss !== null) {

    miniBoss.x +=
        2 * miniBoss.direction;

    if (
        miniBoss.x < 80 ||
        miniBoss.x > canvas.width - 80
    ) {
        miniBoss.direction *= -1;
    }

    miniBossFireTimer++;

    if (miniBossFireTimer > 45) {

        fireMiniBossBullet();
        miniBossFireTimer = 0;

    }
}
if (boss) {

    if (
        !(stage === 4 &&
          awakenTimer > 0)
    ) {

        boss.x +=
            (2 + stage * 0.5)
            * boss.direction;

        if (
            boss.x < 100 ||
            boss.x > canvas.width - 100
        ) {
            boss.direction *= -1;
        }

        bossFireTimer++;

        const fireInterval =
        boss.phase2
            ? (30 - stage * 3)
            : (60 - stage * 5);

        if (
            bossFireTimer >
            fireInterval
        ) {

            fireBossBullet();

            bossFireTimer = 0;

        }

    }

}

}
function gameLoop() {
     
    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    update();

    if (
    gameState === "playing" ||
    gameState === "warning" ||
    gameState === "mission"
) {

    drawBackground();
    drawStars();

}

if (gameState === "title") {

    drawTitleScreen();

} else if (gameState === "story") {

    drawStoryScreen();

} else if (gameState === "dialogue") {

    drawDialogueScreen();
} else if (gameState === "stage") {

    drawStageScreen();

} else if (gameState === "warning") {

    drawWarningScreen();

} else if (gameState === "bossDefeat") {

    drawBackground();
    drawStars();

    drawExplosions();
    drawScorePopups();
    drawFlash();

} else if (gameState === "bossIntro") {

    drawBossIntroScreen();

} else if (gameState === "mission") {
    drawMissionScreen();

} else if (gameState === "result") {

    drawResultScreen();

} else if (gameState === "event") {

    drawEventScreen();

} else if (gameState === "clear") {
    drawClearScreen();

} else if (gameState === "continue") {

    drawContinueScreen();

} else if (gameState === "gameover") {

    drawGameOverScreen();

} else if (gameState === "ending") {
    drawEndingScreen();

} else {    

    drawEnemies();
    drawEnemyHPBars();
    drawMiniBoss();
    drawMiniBossHP();
    drawBoss();
    drawBossHP();
    drawEnemyBullets();
    drawEnergyItems();
    drawBombItems();
    drawBullets();
    drawExplosions();
    drawScorePopups();
    drawFlash();
    //drawPlayerTrails();
    drawPlayer();
    drawScore();
    drawHighScore();
    drawKills();
    drawHP();
    drawLives();
    drawBombs();
    drawPowerStatus();
    drawPowerUpEffect();

}    
    requestAnimationFrame(gameLoop);
}

gameLoop();
