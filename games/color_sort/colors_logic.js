// games/color_sort/colors_logic.js
import { updateGameDatabase } from '../../features/db_aggregator.js';

export function startColorSortGame(container, adEngine) {
    let db = JSON.parse(localStorage.getItem('color_sort.db'));
    let tubes = [['red', 'blue', 'red', 'blue'], ['blue', 'red', 'blue', 'red'], []];
    let selectedTube = null;

    function render() {
        container.innerHTML = `<p>المستوى ${db.level}: اجمع كل لون في أنبوب واحد</p><div id="tubes-box" style="display:flex; justify-content:center; gap:20px; margin-top:20px;"></div>`;
        const box = document.getElementById('tubes-box');

        tubes.forEach((tube, idx) => {
            const div = document.createElement('div');
            div.style.cssText = `width:50px; height:160px; border:3px solid ${selectedTube === idx ? '#ffd700' : '#fff'}; border-top:none; border-radius:0 0 15px 15px; display:flex; flex-direction:column-reverse; padding:4px; cursor:pointer;`;
            tube.forEach(color => {
                const ball = document.createElement('div');
                ball.style.cssText = `height:35px; background:${color}; margin-top:3px; border-radius:5px;`;
                div.appendChild(ball);
            });
            div.onclick = () => handleTubeClick(idx);
            box.appendChild(div);
        });
    }

    function handleTubeClick(idx) {
        if (selectedTube === null) {
            if (tubes[idx].length > 0) selectedTube = idx;
        } else {
            if (selectedTube !== idx && tubes[idx].length < 4) {
                const color = tubes[selectedTube].pop();
                tubes[idx].push(color);
                checkWin();
            }
            selectedTube = null;
        }
        render();
    }

    function checkWin() {
        const won = tubes.every(t => t.length === 0 || (t.length === 4 && t.every(c => c === t[0])));
        if (won) {
            db.level++;
            adEngine.onLevelComplete('تجميع الألوان', db.level);
            updateGameDatabase('color_sort.db', db.level, db.level * 15, 0.125);
            alert(`أحسنت! اكتمل فرز الألوان. انتقلت للمستوى ${db.level}`);
            tubes = [['red', 'blue', 'red', 'blue'], ['blue', 'red', 'blue', 'red'], []];
        }
    }
    render();
}

