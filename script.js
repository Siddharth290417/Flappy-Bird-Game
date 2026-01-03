const bird = document.getElementById("bird");
const pipeTop = document.getElementById("pipe-top");
const pipeBottom = document.getElementById("pipe-bottom");
const startScreen = document.getElementById("startScreen");

const scoreText = document.getElementById("score");
const speedText = document.getElementById("speed");
const bestScoreText = document.getElementById("bestScore");

/* AUDIO (AUTO GENERATED) */
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playSound(freq, duration, type="sine"){
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
}

const jumpSound  = () => playSound(600, 0.15, "square");
const scoreSound = () => playSound(900, 0.1);
const hitSound   = () => playSound(200, 0.4, "sawtooth");

/* GAME VARIABLES */
let birdY = 200;
let gravity = 2;
let jump = 50;

let pipeX = 400;
let gap = 160;

let score = 0;
let speed = 3;
let passed = false;

let started = false;
let gameOver = false;

/* HIGH SCORE */
let bestScore = localStorage.getItem("bestScore") || 0;
bestScoreText.innerText = "Best: " + bestScore;

/* START + JUMP */
function flap(){
    audioCtx.resume();

    if (!started) {
        started = true;
        startScreen.style.display = "none";
    }

    birdY -= jump;
    jumpSound();
}

document.addEventListener("keydown", e => {
    if (e.code === "Space") flap();
});

document.addEventListener("touchstart", flap);

/* GRAVITY */
setInterval(() => {
    if (started && !gameOver) {
        birdY += gravity;
        bird.style.top = birdY + "px";

        if (birdY > 455 || birdY < 0) {
            endGame();
        }
    }
}, 20);

/* PIPE LOOP */
setInterval(() => {
    if (started && !gameOver) {
        pipeX -= speed;

        if (pipeX < -70) {
            pipeX = 400;
            passed = false;

            let topHeight = Math.random() * 220 + 40;
            pipeTop.style.height = topHeight + "px";
            pipeBottom.style.height = (500 - topHeight - gap) + "px";
        }

        /* SCORE + SPEED INCREASE */
        if (!passed && pipeX < 60) {
            passed = true;
            score++;
            speed += 0.3;
            scoreSound();

            scoreText.innerText = "Score: " + score;
            speedText.innerText = "Speed: " + speed.toFixed(1);
        }

        pipeTop.style.left = pipeX + "px";
        pipeBottom.style.left = pipeX + "px";

        /* COLLISION */
        if (
            pipeX < 130 && pipeX > 20 &&
            (birdY < pipeTop.offsetHeight ||
             birdY + 45 > 500 - pipeBottom.offsetHeight)
        ) {
            endGame();
        }
    }
}, 20);

/* GAME OVER */
function endGame(){
    if (!gameOver) {
        gameOver = true;
        hitSound();

        if (score > bestScore) {
            bestScore = score;
            localStorage.setItem("bestScore", bestScore);
        }

        setTimeout(() => {
            alert(`Game Over!\nScore: ${score}\nBest: ${bestScore}`);
            location.reload();
        }, 400);
    }
}
