// Zakladni nastaveni 
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const LEVEL_LENGTH = 12000;
const colors = ["#00ffff", "#ff00ff", "#ffff00", "#00ff00", "#ff6600"];
const colorPicker = document.getElementById("colorPicker");
const diffText = document.getElementById("diffText");
const BEST_SCORES_KEY = "fw_best_scores";
// Promenne
let gameRunning = false;
let gameState = "menu"; 
let obstacles = [];
let player;
let levelSettings;
let waveColor = colors[0];
let distance = 0;
let diffIndex = 0;
let endWall;
let lastGapY = 150;

// Nacitani a ukladani nejlepsiho skore
function loadBestScores() {
    try {
        const raw = localStorage.getItem(BEST_SCORES_KEY);
        return raw ? JSON.parse(raw) : {};
    } catch {
        return {};
    }
}

function saveBestScores(scores) {
    try {
        localStorage.setItem(BEST_SCORES_KEY, JSON.stringify(scores));
    } catch {}
}

// Obtiznosti, muzeme upravit rychlost a velikost del
const difficulties = [
    { name: "Easy", speed: 1, gap: 250 },
    { name: "Medium", speed: 3, gap: 200 },
    { name: "Hard", speed: 4, gap: 150 }
];

// Generace Levelu
const levelDesign = [
    { x: 900, gapY: 150 }, { x: 1150, gapY: 200 }, { x: 1400, gapY: 120 },
    { x: 1650, gapY: 180 }, { x: 1900, gapY: 100 }, { x: 2150, gapY: 220 },
    { x: 2400, gapY: 140 }, { x: 2650, gapY: 190 }, { x: 2900, gapY: 110 },
    { x: 3150, gapY: 200 }, { x: 3400, gapY: 130 }, { x: 3650, gapY: 170 },
    { x: 3900, gapY: 210 }, { x: 4150, gapY: 90 },  { x: 4400, gapY: 160 },
    { x: 4650, gapY: 195 }, { x: 4900, gapY: 125 }, { x: 5150, gapY: 175 },
    { x: 5400, gapY: 145 }, { x: 5650, gapY: 205 }, { x: 5900, gapY: 115 },
    { x: 6150, gapY: 185 }, { x: 6400, gapY: 155 }, { x: 6650, gapY: 195 }
];

// Barvy na vyber
colors.forEach(color => {
    const div = document.createElement("div"); //vytvori  element div
    div.className = "color";
    div.style.background = color;

    div.onclick = () => { // pri kliknuti nastavi tu barvu a nastavi ji na aktivni, pokud uz je nejaka aktivni tak ji odstrani.
        waveColor = color;
        document.querySelectorAll(".color").forEach(c => c.classList.remove("active"));
        div.classList.add("active");
    };

    if (color === waveColor) div.classList.add("active");
    colorPicker.appendChild(div); // presune element div na konec 
});

// Obtiznost
function changeDifficulty() {
    diffIndex = (diffIndex + 1) % difficulties.length;
    diffText.textContent = difficulties[diffIndex].name;
}

// Start
function startGame() {
    obstacles = [];
    player = new Player(); 
    distance = 0;
    gameRunning = true;
    gameState = "playing";

    levelSettings = difficulties[diffIndex];
    endWall = new EndWall(LEVEL_LENGTH);

    levelDesign.forEach(d => {
        obstacles.push(new Obstacle(d.x, d.gapY, levelSettings.gap));
    });
    const offset = Math.floor(LEVEL_LENGTH / 2);
    levelDesign.forEach(d => {
        obstacles.push(new Obstacle(d.x + offset, d.gapY, levelSettings.gap));
    });

    requestAnimationFrame(gameLoop);
}

// Loop Hry
function gameLoop() {
    if (!gameRunning || gameState !== "playing") return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    let progress = Math.min((distance / LEVEL_LENGTH) * 100, 100);
    ctx.fillStyle = "white";
    ctx.font = "16px Arial";
    ctx.textAlign = "left";
    ctx.fillText(`Progress: ${progress.toFixed(1)} %`, 10, 20);
    const diffNameHUD = difficulties[diffIndex]?.name || levelSettings?.name || "Unknown";
    const bestForDiff = (loadBestScores()[diffNameHUD] ?? 0);
    ctx.fillText(`Best (${diffNameHUD}): ${bestForDiff.toFixed(1)} %`, 10, 40);

    const died = player.update();
    player.draw();

    if (died) {
        gameOver();
        return;
    }

    for (let o of obstacles) {
        o.update();
        o.draw();

        if (o.collision(player)) {
            gameOver();
            return;
        }
    }

    endWall.update();
    endWall.draw();
    endWall.check(player);

    distance += levelSettings.speed;
    requestAnimationFrame(gameLoop);
}


// Vyhra
function win() {
    gameRunning = false;
    gameState = "win";
    
    const diffName = difficulties[diffIndex]?.name || levelSettings?.name || "Unknown";
    const scores = loadBestScores();
    const prev = scores[diffName] ?? 0;
    if (prev < 100) {
        scores[diffName] = 100;
        saveBestScores(scores);
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "rgba(0,0,0,0.9)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "lime";
    ctx.font = "48px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("LEVEL COMPLETE", canvas.width / 2, canvas.height / 2);

    ctx.font = "20px Arial";
    ctx.fillStyle = "white";
    ctx.fillText("Press R to restart", canvas.width / 2, canvas.height / 2 + 45);
}

// Prohra
function gameOver() {
    gameRunning = false;
    gameState = "dead";

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "rgba(0,0,0,0.9)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "red";
    ctx.font = "48px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("YOU DIED", canvas.width / 2, canvas.height / 2);

    ctx.font = "20px Arial";
    ctx.fillStyle = "white";
    const progressAtDeath = Math.min((distance / LEVEL_LENGTH) * 100, 100);

    const diffName = difficulties[diffIndex]?.name || levelSettings?.name || "Unknown";
    const scores = loadBestScores();
    const prevBest = scores[diffName] ?? 0;
    const isNewBest = progressAtDeath > prevBest;
    if (isNewBest) {
        scores[diffName] = progressAtDeath;
        saveBestScores(scores);
    }

    ctx.fillText(`Progress: ${progressAtDeath.toFixed(1)} %`, canvas.width / 2, canvas.height / 2 + 45);
    ctx.fillText(`Best (${diffName}): ${Math.max(prevBest, progressAtDeath).toFixed(1)} %`, canvas.width / 2, canvas.height / 2 + 75);

    if (isNewBest) {
        ctx.fillStyle = "lime";
        ctx.fillText("NEW BEST!", canvas.width / 2, canvas.height / 2 + 105);
        ctx.fillStyle = "white";
        ctx.fillText("Press R to restart", canvas.width / 2, canvas.height / 2 + 135);
    } else {
        ctx.fillText("Press R to restart", canvas.width / 2, canvas.height / 2 + 105);
    }
}

// Ovladani
document.addEventListener("keydown", e => {
    if (!player) return;

    if (e.code === "KeyW" || e.code === "ArrowUp") {
        e.preventDefault();
        player.dirY = -1;
    }

    if (e.code === "KeyR" && (gameState === "dead" || gameState === "win")) {
        startGame();
    }
});


document.addEventListener("keyup", e => {
    if (!player) return;

    if (e.code === "KeyW" || e.code === "ArrowUp") {
        player.dirY = 1;
    }
});








