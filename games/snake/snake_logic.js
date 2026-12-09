// games/snake/snake_logic.js
import { updateGameDatabase } from '../../features/db_aggregator.js';

export function startSnakeGame(container, adEngine) {
    let db = JSON.parse(localStorage.getItem('snake_game.db'));
    container.innerHTML = `
        <p>المستوى الحالي: ${db.level} | اجمع 3 تفاحات للانتقال للمستوى التالي</p>
        <canvas id="snakeCanvas" width="300" height="300"></canvas>
        <div style="margin-top:10px;">
            <button class="btn" onclick="window.moveSnake('UP')">⬆️</button><br>
            <button class="btn" onclick="window.moveSnake('LEFT')">⬅️</button>
            <button class="btn" onclick="window.moveSnake('DOWN')">⬇️</button>
            <button class="btn" onclick="window.moveSnake('RIGHT')">➡️</button>
        </div>
    `;

    const ctx = document.getElementById('snakeCanvas').getContext('2d');
    let snake = [{x: 150, y: 150}], food = {x: 90, y: 90}, dir = 'RIGHT', apples = 0;

    window.moveSnake = (newDir) => { dir = newDir; };

    const loop = setInterval(() => {
        if (!document.getElementById('snakeCanvas')) return clearInterval(loop);
        let head = { ...snake[0] };
        if (dir === 'RIGHT') head.x += 15;
        if (dir === 'LEFT') head.x -= 15;
        if (dir === 'UP') head.y -= 15;
        if (dir === 'DOWN') head.y += 15;

        // تجاوز الحواف بسلاسة
        if (head.x >= 300) head.x = 0; if (head.x < 0) head.x = 285;
        if (head.y >= 300) head.y = 0; if (head.y < 0) head.y = 285;

        snake.unshift(head);
        if (Math.abs(head.x - food.x) < 15 && Math.abs(head.y - food.y) < 15) {
            apples++;
            food = { x: Math.floor(Math.random() * 18) * 15, y: Math.floor(Math.random() * 18) * 15 };
            if (apples >= 3) {
                apples = 0;
                db.level++;
                adEngine.onLevelComplete('الثعبان', db.level);
                updateGameDatabase('snake_game.db', db.level, db.level * 10, 0.125); // 25% من 50 قرش
                alert(`مبروك! انتقلت للمستوى ${db.level} وتمت إضافة أرباح الإعلان لمحفظتك.`);
            }
        } else {
            snake.pop();
        }

        ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 300, 300);
        ctx.fillStyle = '#ff0055'; ctx.fillRect(food.x, food.y, 14, 14);
        ctx.fillStyle = '#00ff88'; snake.forEach(p => ctx.fillRect(p.x, p.y, 14, 14));
    }, 200);
}

