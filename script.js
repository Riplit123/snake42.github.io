const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const restartBtn = document.getElementById('restart');

// Кнопки управления
const btnUp = document.getElementById('btn-up');
const btnDown = document.getElementById('btn-down');
const btnLeft = document.getElementById('btn-left');
const btnRight = document.getElementById('btn-right');

// Настройки игры
const gridSize = 20;
let snake = [{x: 10, y: 10}];
// Начальное направление — вправо, чтобы змейка двигалась сразу
let direction = {x: 1, y: 0};
let food = {};
let score = 0;
let gameRunning = true;
let gameSpeed = 100;
let lastRenderTime = 0;
let animationFrameId = null;

// Устанавливаем размер canvas
function resizeCanvas() {
    const size = Math.min(500, window.innerWidth - 60);
    canvas.width = size;
    canvas.height = size;
    generateFood();
}

// Генерация еды
function generateFood() {
    const maxTiles = canvas.width / gridSize;
    let newFood;
    let attempts = 0;
    const maxAttempts = 100;
    
    do {
        newFood = {
            x: Math.floor(Math.random() * maxTiles),
            y: Math.floor(Math.random() * maxTiles)
        };
        attempts++;
        
        // Предотвращаем бесконечный цикл, если все поле занято
        if (attempts > maxAttempts) {
            // Ищем первую свободную клетку
            for (let y = 0; y < maxTiles; y++) {
                for (let x = 0; x < maxTiles; x++) {
                    const isOccupied = snake.some(segment => segment.x === x && segment.y === y);
                    if (!isOccupied) {
                        newFood = {x, y};
                        break;
                    }
                }
            }
            break;
        }
    } while (snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
    
    food = newFood;
}

// Отрисовка игры
function draw() {
    // Очистка canvas
    ctx.fillStyle = '#1a2a32';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    const tileSize = canvas.width / (canvas.width / gridSize);
    
    // Отрисовка змейки
    for (let i = 0; i < snake.length; i++) {
        const segment = snake[i];
        if (i === 0) {
            // Голова
            ctx.fillStyle = '#27ae60';
            ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize - 2, gridSize - 2);
            
            // Глаза (для красоты)
            ctx.fillStyle = 'white';
            if (direction.x === 1) { // вправо
                ctx.fillRect(segment.x * gridSize + gridSize - 6, segment.y * gridSize + 4, 3, 3);
                ctx.fillRect(segment.x * gridSize + gridSize - 6, segment.y * gridSize + gridSize - 7, 3, 3);
            } else if (direction.x === -1) { // влево
                ctx.fillRect(segment.x * gridSize + 3, segment.y * gridSize + 4, 3, 3);
                ctx.fillRect(segment.x * gridSize + 3, segment.y * gridSize + gridSize - 7, 3, 3);
            } else if (direction.y === -1) { // вверх
                ctx.fillRect(segment.x * gridSize + 4, segment.y * gridSize + 3, 3, 3);
                ctx.fillRect(segment.x * gridSize + gridSize - 7, segment.y * gridSize + 3, 3, 3);
            } else if (direction.y === 1) { // вниз
                ctx.fillRect(segment.x * gridSize + 4, segment.y * gridSize + gridSize - 6, 3, 3);
                ctx.fillRect(segment.x * gridSize + gridSize - 7, segment.y * gridSize + gridSize - 6, 3, 3);
            }
        } else {
            // Тело
            ctx.fillStyle = '#2ecc71';
            ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize - 2, gridSize - 2);
        }
    }
    
    // Отрисовка еды
    ctx.fillStyle = '#e74c3c';
    ctx.beginPath();
    ctx.arc(food.x * gridSize + gridSize/2, food.y * gridSize + gridSize/2, gridSize/2 - 2, 0, Math.PI * 2);
    ctx.fill();
    
    // Блики на еде
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(food.x * gridSize + gridSize/3, food.y * gridSize + gridSize/3, 2, 0, Math.PI * 2);
    ctx.fill();
}

// Обновление игры
function update() {
    if (!gameRunning) return;
    
    // Движение головы
    const head = {x: snake[0].x + direction.x, y: snake[0].y + direction.y};
    const maxTiles = canvas.width / gridSize;
    
    // Проверка на стены (телепортация)
    if (head.x < 0) head.x = maxTiles - 1;
    if (head.x >= maxTiles) head.x = 0;
    if (head.y < 0) head.y = maxTiles - 1;
    if (head.y >= maxTiles) head.y = 0;
    
    // Проверка на столкновение с собой
    for (let segment of snake) {
        if (head.x === segment.x && head.y === segment.y) {
            gameOver();
            return;
        }
    }
    
    snake.unshift(head);
    
    // Проверка на еду
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreElement.textContent = score;
        generateFood();
    } else {
        snake.pop();
    }
}

// Game Over
function gameOver() {
    gameRunning = false;
    // Показываем сообщение красивее
    setTimeout(() => {
        alert('Игра окончена! Счет: ' + score);
    }, 50);
}

// Игровой цикл
function gameLoop(currentTime) {
    if (!gameRunning) {
        if (animationFrameId) {
            cancelAnimationFrame(animationFrameId);
            animationFrameId = null;
        }
        return;
    }
    
    animationFrameId = requestAnimationFrame(gameLoop);
    
    if (currentTime - lastRenderTime < gameSpeed) return;
    lastRenderTime = currentTime;
    
    update();
    draw();
}

// Изменение направления
function setDirection(newDirection) {
    if (!gameRunning) return;
    
    // Запрещаем разворот на 180 градусов
    if ((direction.x === 0 && direction.y === -1 && newDirection.y === 1) || // вниз при движении вверх
        (direction.x === 0 && direction.y === 1 && newDirection.y === -1) || // вверх при движении вниз
        (direction.x === -1 && newDirection.x === 1) || // вправо при движении влево
        (direction.x === 1 && newDirection.x === -1)) { // влево при движении вправо
        return;
    }
    
    direction = newDirection;
}

// Перезапуск игры
function restartGame() {
    // Останавливаем текущий игровой цикл
    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
    }
    
    // Сбрасываем все параметры
    snake = [{x: 10, y: 10}];
    direction = {x: 1, y: 0};
    score = 0;
    gameRunning = true;
    lastRenderTime = 0;
    scoreElement.textContent = score;
    
    // Генерируем новую еду
    generateFood();
    
    // Перерисовываем
    draw();
    
    // Запускаем новый игровой цикл
    animationFrameId = requestAnimationFrame(gameLoop);
}

// Обработчики событий для кнопок
btnUp.addEventListener('click', () => setDirection({x: 0, y: -1}));
btnDown.addEventListener('click', () => setDirection({x: 0, y: 1}));
btnLeft.addEventListener('click', () => setDirection({x: -1, y: 0}));
btnRight.addEventListener('click', () => setDirection({x: 1, y: 0}));

// Обработка свайпов для мобильных
let touchStartX = 0;
let touchStartY = 0;

canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
}, {passive: false});

canvas.addEventListener('touchend', (e) => {
    e.preventDefault();
    if (!gameRunning) return;
    
    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;
    
    handleSwipe(touchEndX, touchEndY);
}, {passive: false});

canvas.addEventListener('touchcancel', (e) => {
    e.preventDefault();
}, {passive: false});

function handleSwipe(touchEndX, touchEndY) {
    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;
    
    // Минимальная длина свайпа
    const minSwipeDistance = 30;
    
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
        // Горизонтальный свайп
        if (Math.abs(deltaX) > minSwipeDistance) {
            if (deltaX > 0) {
                setDirection({x: 1, y: 0}); // вправо
            } else {
                setDirection({x: -1, y: 0}); // влево
            }
        }
    } else {
        // Вертикальный свайп
        if (Math.abs(deltaY) > minSwipeDistance) {
            if (deltaY > 0) {
                setDirection({x: 0, y: 1}); // вниз
            } else {
                setDirection({x: 0, y: -1}); // вверх
            }
        }
    }
}

// Клавиатура для отладки на компьютере
window.addEventListener('keydown', (e) => {
    // Игнорируем, если игра не запущена
    if (!gameRunning) return;
    
    switch(e.key) {
        case 'ArrowUp':
            e.preventDefault();
            setDirection({x: 0, y: -1});
            break;
        case 'ArrowDown':
            e.preventDefault();
            setDirection({x: 0, y: 1});
            break;
        case 'ArrowLeft':
            e.preventDefault();
            setDirection({x: -1, y: 0});
            break;
        case 'ArrowRight':
            e.preventDefault();
            setDirection({x: 1, y: 0});
            break;
    }
});

restartBtn.addEventListener('click', restartGame);

// Инициализация
resizeCanvas();
generateFood();
draw();
// Запускаем игровой цикл
animationFrameId = requestAnimationFrame(gameLoop);

// Обработка изменения размера окна
window.addEventListener('resize', () => {
    resizeCanvas();
    draw();
});

// Предотвращаем скролл страницы при свайпах на мобильных
document.body.addEventListener('touchmove', (e) => {
    if (e.target === canvas) {
        e.preventDefault();
    }
}, { passive: false });