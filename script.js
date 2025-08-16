const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// --- Fullscreen otomatis ---
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight - document.getElementById("scoreboard").offsetHeight;
}
resizeCanvas();
window.addEventListener("resize", () => {
    resizeCanvas();
    tileCountX = Math.floor(canvas.width / tileSize);
    tileCountY = Math.floor(canvas.height / tileSize);
});

let tileSize = 32;
let tileCountX = Math.floor(canvas.width / tileSize);
let tileCountY = Math.floor(canvas.height / tileSize);

// --- Gambar ---
const headImg = new Image();
headImg.src = "assets/character.png";

const food1Img = new Image();
food1Img.src = "assets/food1.png";

const food2Img = new Image();
food2Img.src = "assets/food2.png";

// --- Data ular ---
let snake = [{ x: 5, y: 5 }];
let velocity = { x: 1, y: 0 };

// --- Food ---
let food = { x: 0, y: 0, type: 1 };
let food2Timer = null;

// --- Score ---
let score = 0;

// --- Swipe control ---
let touchStartX, touchStartY;
canvas.addEventListener("touchstart", e => {
    const touch = e.touches[0];
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
});
canvas.addEventListener("touchend", e => {
    const touch = e.changedTouches[0];
    let dx = touch.clientX - touchStartX;
    let dy = touch.clientY - touchStartY;

    if (Math.abs(dx) > Math.abs(dy)) {
        if (dx > 0 && velocity.x === 0) velocity = { x: 1, y: 0 };
        else if (dx < 0 && velocity.x === 0) velocity = { x: -1, y: 0 };
    } else {
        if (dy > 0 && velocity.y === 0) velocity = { x: 0, y: 1 };
        else if (dy < 0 && velocity.y === 0) velocity = { x: 0, y: -1 };
    }
});

// --- Spawn food ---
function spawnFood() {
    food.x = Math.floor(Math.random() * tileCountX);
    food.y = Math.floor(Math.random() * tileCountY);
    food.type = Math.random() < 0.7 ? 1 : 2; // 70% food1, 30% food2

    if (food.type === 2) {
        clearTimeout(food2Timer);
        food2Timer = setTimeout(() => spawnFood(), 3000);
    }
}
spawnFood();

// --- Update game ---
function update() {
    let newHead = {
        x: snake[0].x + velocity.x,
        y: snake[0].y + velocity.y
    };

    // Warp tembok
    if (newHead.x < 0) newHead.x = tileCountX - 1;
    if (newHead.x >= tileCountX) newHead.x = 0;
    if (newHead.y < 0) newHead.y = tileCountY - 1;
    if (newHead.y >= tileCountY) newHead.y = 0;

    // Tabrak diri
    if (snake.some(seg => seg.x === newHead.x && seg.y === newHead.y)) {
        snake = [{ x: 5, y: 5 }];
        velocity = { x: 1, y: 0 };
        score = 0;
        document.getElementById("score").textContent = score;
        spawnFood();
        return;
    }

    // Makan food → nambah panjang
    if (newHead.x === food.x && newHead.y === food.y) {
        if (food.type === 1) score += 1;
        else if (food.type === 2) score += 5;
        document.getElementById("score").textContent = score;
        spawnFood();
    } else {
        // Tidak makan → hapus ekor
        snake.pop();
    }

    // Tambah kepala baru
    snake.unshift(newHead);
}

// --- Draw game ---
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Gambar food
    let img = food.type === 1 ? food1Img : food2Img;
    ctx.drawImage(img, food.x * tileSize, food.y * tileSize, tileSize, tileSize);

    // Gambar ular (semua segmen = kepala)
    for (let seg of snake) {
        ctx.drawImage(headImg, seg.x * tileSize, seg.y * tileSize, tileSize, tileSize);
    }
}

// --- Loop ---
function gameLoop() {
    update();
    draw();
    setTimeout(gameLoop, 150);
}
gameLoop();
