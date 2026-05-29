const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const recipeDisplay = document.getElementById("target-item");

let gameActive = true;
let isPaused = false;
let gameSpeed = 3;
let saltCountInLevel = 0;
let gameLayer = 0;

// THE SHOPPING LIST
let inventory = {
    0: ["🥡", "🥚", "🧂", "🧈", "🥚", "🧂", "🥚", "🍋", "🥡", "🍋", "🍎", "🧈", "🧂", "🥚", "🍇", "🥡", "🍊", "🧂", "🥝", "🥭"], 
    1: ["🥡", "🥡", "🥡", "⬜", "⬜", "🍫", "🍫", "🍫", "🥚", "🥚", "🥚", "🥚", "🥑", "🥛", "🥛", "🍦", "🟥", "🥯", "🥯", "🥛"], 
    2: ["⬜", "⬜", "🥡", "🥚", "🥚", "🥚", "🥛", "🥛", "☕", "🍫", "🍬"] 
};

// Emoji Map for reference
const emojiMap = {
    "flour": "🥡", 
    "whiteSugar": "⬜",
    "cocoaPowder": "🍫",
    "eggs": "🥚",
    "vegOil": "🥑",
    "buttermilk": "🥛",
    "sourCream": "🍦",
    "redFoodColor": "🟥",
    "creamCheese": "🥯",
    "milk": "🥛",
    "salt": "🧂",
    "chocolateBar": "🍫",
    "candies": "🍬",
    "boilingWater": "☕"
};

// Initial deck for Layer 0 (Fruit Cake)
let currentNeeded = [
    "🥡", "🥡", "🥡", // 3 Flour
    "🍂", "🍂",       // 2 Cinnamon
    "🌶️",             // 1 Allspice
    "🍃",             // 1 Cloves
    "🍯", "🍯",       // 2 Brown Sugar
    "🧈", "🧈",       // 2 Butter
    "🥚", "🥚", "🥚", "🥚", // 4 Eggs
    "🍋", "🍋",       // 2 Lemon Zest
    "🥛", "🥛", "🥛", // 3 Vanilla
    "🍎", "🫐", "🍇", "🥝", "🥭", "🍊", "🍒" // Assorted Fruits
];

let basket = { x: 165, y: 430, width: 70, height: 50 };
let activeIngredients = [];

canvas.addEventListener("mousemove", (e) => {
    if (!gameActive || isPaused) return;
    let rect = canvas.getBoundingClientRect();
    basket.x = e.clientX - rect.left - basket.width / 2;
});

function spawnIngredient() {
    if (isPaused || currentNeeded.length === 0) return;
    let type;
    const saltEmoji = "🧂";
    
    if (Math.random() < 0.08 && saltCountInLevel < 4) {
        type = saltEmoji;
        saltCountInLevel++;
    } else {
        // Only trigger Chocolate Rain on the TOP layer (Layer 2)
        if (gameLayer === 2 && Math.random() > 0.6) {
            const chocolates = ["🍫", "🍬", "🍫"];
            type = chocolates[Math.floor(Math.random() * chocolates.length)];
        } else {
            type = currentNeeded[Math.floor(Math.random() * currentNeeded.length)];
        }
    }
    
    activeIngredients.push({
        x: Math.random() * (canvas.width - 30),
        y: -30,
        type: type,
        speed: gameSpeed + (Math.random() * 0.5) // Consistent speed for all layers
    });
}

function updateUI() {
    const uniqueIcons = [...new Set(currentNeeded)].join(" ");
    recipeDisplay.innerHTML = `
        <div style="font-size: 1.1rem; margin-bottom: 5px; color: #333;">Catch: ${uniqueIcons}</div>
        <div style="color: #d81b60; font-weight: bold; font-size: 0.9rem;">Watch out for 🧂 at all costs!</div>
    `;
}

function drawWrappedText(text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let currentY = y;
    for (let n = 0; n < words.length; n++) {
        let testLine = line + words[n] + ' ';
        let metrics = ctx.measureText(testLine);
        let testWidth = metrics.width;
        if (testWidth > maxWidth && n > 0) {
            ctx.fillText(line, x, currentY);
            line = words[n] + ' ';
            currentY += lineHeight;
        } else {
            line = testLine;
        }
    }
    ctx.fillText(line, x, currentY);
}

function triggerGameOver(msg) {
    gameActive = false;
    ctx.fillStyle = "rgba(255, 240, 245, 0.95)"; 
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#d81b60";
    ctx.textAlign = "center";
    ctx.font = "bold 22px Arial";
    drawWrappedText(msg, canvas.width / 2, canvas.height / 2 - 20, 320, 30);
    ctx.font = "18px Arial";
    ctx.fillText("Click to start again", canvas.width / 2, canvas.height / 2 + 60);
    canvas.onclick = () => { location.reload(); };
}

function showMilestone(msg, nextItems) {
    isPaused = true;
    activeIngredients = [];
    saltCountInLevel = 0;
    ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#d81b60";
    ctx.textAlign = "center";
    ctx.font = "bold 22px Arial";
    drawWrappedText(msg, canvas.width / 2, canvas.height / 2 - 20, 320, 30);
    ctx.font = "18px Arial";
    ctx.fillText("Click to start next layer", canvas.width / 2, canvas.height / 2 + 60);
    canvas.onclick = () => {
        isPaused = false;
        currentNeeded = nextItems;
        gameLayer++;
        gameSpeed += 0.4;
        canvas.onclick = null;
    };
}

function update() {
    if (!gameActive) return;
    if (isPaused) { requestAnimationFrame(update); return; }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    updateUI();
    ctx.font = "60px Arial";
    ctx.fillText("🧺", basket.x, basket.y + 45);

    for (let i = 0; i < activeIngredients.length; i++) {
        let item = activeIngredients[i];
        item.y += item.speed;
        ctx.font = "32px Arial";
        ctx.fillText(item.type, item.x, item.y);

        if (item.y > basket.y && item.y < basket.y + basket.height &&
            item.x > basket.x - 10 && item.x < basket.x + basket.width) {
            
            if (item.type === "🧂") {
                triggerGameOver("OMG too much salt, the cake is ruined!");
                return;
            } else {
                const index = currentNeeded.indexOf(item.type);
                if (index > -1) currentNeeded.splice(index, 1);
                activeIngredients.splice(i, 1);
                i--;

                if (currentNeeded.length === 0) {
                    if (gameLayer === 0) {
                        // MIDDLE LAYER: Red Velvet (Removed chocolate bars)
                        showMilestone("Congrats, you have made the bottom part!", [
                            "🥡", "🥡", "🥡", // 3 Flour
                            "⬜", "⬜",       // 2 White Sugar
                            "🍫", "🍫", "🍫", // 3 Cocoa Powder
                            "🥚", "🥚", "🥚", "🥚", // 4 Eggs
                            "🥑",             // 1 Veg Oil
                            "🥛", "🥛",       // 2 Buttermilk
                            "🍦",             // 1 Sour Cream
                            "🟥",             // 1 Red Food Color
                            "🥯", "🥯",       // 2 Cream Cheese
                            "🥛"              // 1 Milk
                        ]);
                    } else if (gameLayer === 1) {
                        // TOP LAYER: Chocolate Top
                        showMilestone("Congrats, you have made the middle part!", [
                            "⬜", "⬜",       // 2 Sugar
                            "🥡",             // 1 Flour
                            "🥚", "🥚", "🥚", // 3 Eggs
                            "🥛", "🥛",       // 2 Milk
                            "☕",             // 1 Boiling Water
                            "🍫",             // Chocolate Bar
                            "🍬"              // Candies
                        ]);
                    } else {
                        triggerGameOver("You finished the whole cake! ENJOY! 🎂");
                    }
                }
            }
        } else if (item.y > canvas.height) {
            activeIngredients.splice(i, 1);
            i--;
        }
    }
    
    let spawnRate = gameLayer === 2 ? 0.08 : 0.035;
    if (Math.random() < spawnRate) spawnIngredient();
    
    requestAnimationFrame(update);
}

update();