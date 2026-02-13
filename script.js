(function() {
    const nick = "Артем";
    document.getElementById('nameTag').innerText = nick;

    const deathMessages = [
        "цвет глаз: зеленый",
        "любимый цвет: черный",
        "др: 24.06.2007",
        "любимый спорт: бег и настольный теннис",
        "хобби: в случайный момент делать что-то, что может понадобится завтра: писать тг бота, делать игру, учить язык программирования и тд",
        "домашний питомец: кошка",
        "есть брат",
        "любимое животное: муфлоны",
        "любимое время года: весна",
        "любимое время суток: сумерки",
    ];
    
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const obstacleCountElement = document.getElementById('obstacleCount');
    const gameOverMessage = document.getElementById('gameOverMessage');
    
    canvas.width = 1200;
    canvas.height = 400;
    const groundY = 340;
    
    const playerWidth = 44;
    const playerHight = 58;
    const cactusWidth = 20;
    const cactusHight = 48;
    const cactusSpeed = 5;
    const gravity = 0.8;
    const jumpForse = -15;
    
    let player = {
        x: 80,
        y: groundY - playerHight,
        width: playerWidth,
        height: playerHight,
        vy: 0,
        gravity: gravity,
        jumpPower: jumpForse,
        onGround: true
    };

    let obstacles = [];
    let groundOffset = 0;
    let frame = 0;
    let passedObstacles = 0;
    let gameOver = false;
    let gameStarted = false;

    obstacleCountElement.innerText = passedObstacles;
    
    function getRandomDeathMessage() {
        const randomIndex = Math.floor(Math.random() * deathMessages.length);
        return deathMessages[randomIndex];
    }
    
    function jump() {
        if (!gameOver && player.onGround) {
            player.vy = player.jumpPower;
            player.onGround = false;
            gameStarted = true;
        }
    }

    document.addEventListener('keydown', (e) => {
        if (e.code === 'Space' || e.key === 'ArrowUp') {
            e.preventDefault();
            jump();
        }
        if (gameOver && (e.code === 'Space' || e.key === 'ArrowUp')) {
            resetGame();
        }
    });

    document.addEventListener('touchstart', (e) => {
        e.preventDefault();
        if (gameOver) {
            resetGame();
        } else {
            jump();
        }
    });
    
    function resetGame() {
        gameOver = false;
        gameStarted = true;
        passedObstacles = 0;
        obstacles = [];
        player.y = groundY - playerHight;
        player.vy = 0;
        player.onGround = true;
        frame = 0;
        groundOffset = 0;
        gameOverMessage.classList.remove('show');
        gameOverMessage.innerText = '';
        obstacleCountElement.innerText = passedObstacles;
    }
    
    function spawnObstacle() {
        let cactus = {
            x: canvas.width,
            y: groundY - cactusHight,
            width: cactusWidth,
            height: cactusHight,
            speed: cactusSpeed,
            counted: false
        };
        obstacles.push(cactus);
    }
    
    function updateScore() {
        obstacleCountElement.innerText = passedObstacles;
    }
    
    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = '#f7f7f7';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = '#535353';
        ctx.fillRect(0, groundY, canvas.width, 3);
        ctx.fillStyle = '#e0e0e0';
        ctx.fillRect(0, groundY + 3, canvas.width, 2);

        ctx.fillStyle = '#8a8a8a';
        for (let i = 0; i < 25; i++) {
            let x = (i * 60 - groundOffset) % (canvas.width + 100);
            if (x > -20) {
                ctx.fillRect(x, groundY + 5, 2, 4);
                ctx.fillRect(x + 30, groundY + 7, 2, 3);
            }
        }

        ctx.fillStyle = '#535353';
        ctx.fillRect(player.x, player.y, playerWidth, playerHight);
        ctx.fillRect(player.x - 8, player.y + playerHight - 12, 8, 8);
        ctx.fillRect(player.x + 5, player.y + playerHight, 6, 6);
        ctx.fillRect(player.x + 20, player.y + playerHight, 6, 6);

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(player.x + playerWidth - 8, player.y + 15, 4, 0, 2 * Math.PI);
        ctx.fill();
        ctx.fillStyle = '#2b2b2b';
        ctx.beginPath();
        ctx.arc(player.x + playerWidth - 8, player.y + 15, 2, 0, 2 * Math.PI);
        ctx.fill();

        ctx.fillStyle = '#4a6a4a';
        obstacles.forEach(cactus => {
            ctx.fillRect(cactus.x, cactus.y, cactus.width, cactus.height);
            ctx.fillStyle = '#3a5a3a';
            ctx.fillRect(cactus.x - 4, cactus.y + 10, 4, 8);
            ctx.fillRect(cactus.x + cactus.width, cactus.y + 25, 4, 8);
            ctx.fillRect(cactus.x - 3, cactus.y + 35, 4, 6);
            ctx.fillStyle = '#4a6a4a';
        });

        if (!gameStarted && !gameOver) {
            ctx.fillStyle = '#535353';
            ctx.font = '22px "Courier New", Courier, monospace';
            ctx.fillText('НАЖМИ ПРОБЕЛ', canvas.width / 2 - 110, canvas.height / 2 - 30);
            ctx.font = '16px "Courier New", Courier, monospace';
            ctx.fillText('↑ ПРЫЖОК', canvas.width / 2 - 60, canvas.height / 2 + 30);
        }
    }
    
    function update() {
        if (gameOver) return;

        player.vy += player.gravity;
        player.y += player.vy;

        if (player.y >= groundY - playerHight) {
            player.y = groundY - playerHight;
            player.vy = 0;
            player.onGround = true;
        }

        if (gameStarted && !gameOver) {
            groundOffset = (groundOffset + cactusSpeed) % 120;
        }

        obstacles.forEach((cactus, index) => {
            cactus.x -= cactus.speed;

            if (cactus.x + cactus.width < player.x - 20 && !cactus.counted) {
                cactus.counted = true;
                passedObstacles++;
                updateScore();
            }

            if (cactus.x + cactus.width < 0) {
                obstacles.splice(index, 1);
            }
        });

        if (gameStarted && !gameOver) {
            if (frame % 70 === 0 && obstacles.length < 2) {
                if (Math.random() < 0.7) spawnObstacle();
            }
        }

        obstacles.forEach(cactus => {
            if (player.x < cactus.x + cactus.width - 5 &&
                player.x + player.width - 5 > cactus.x &&
                player.y < cactus.y + cactus.height - 5 &&
                player.y + player.height - 5 > cactus.y) {

                gameOver = true;
                gameStarted = false;
                
                gameOverMessage.innerText = getRandomDeathMessage();
                gameOverMessage.classList.add('show');
            }
        });

        frame++;
    }
    
    function gameLoop() {
        if (!gameOver) {
            update();
        }
        draw();
        requestAnimationFrame(gameLoop);
    }

    gameLoop();
})();