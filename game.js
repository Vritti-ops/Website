let score = 0;
let timeLeft = 10;
let gameActive = false;

const scoreDisplay = document.getElementById('score-display');
const timerDisplay = document.getElementById('timer-display');
const clickBtn = document.getElementById('click-me');
const startBtn = document.getElementById('start-btn');

startBtn.addEventListener('click', () => {
    score = 0;
    timeLeft = 10;
    gameActive = true;
    scoreDisplay.innerText = "Score: 0";
    timerDisplay.innerText = "Time: 10s";
    
    // Start the countdown
    const timer = setInterval(() => {
        timeLeft--;
        timerDisplay.innerText = `Time: ${timeLeft}s`;
        
        if (timeLeft <= 0) {
            clearInterval(timer);
            gameActive = false;
            alert(`Game Over! Your final score is: ${score}`);
        }
    }, 1000);
});

clickBtn.addEventListener('click', () => {
    if (gameActive) {
        score++;
        scoreDisplay.innerText = `Score: ${score}`;
    }
});