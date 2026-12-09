// games/arrow_free/arrows_logic.js
import { updateGameDatabase } from '../../features/db_aggregator.js';

export function startArrowGame(container, adEngine) {
    let db = JSON.parse(localStorage.getItem('arrow_free.db'));
    // الأسهم مرتبة بحيث يجب تحرير السهم العلوي أولاً
    let arrows = [
        { id: 1, label: '⬅️ سهم علوي (حر)', blockedBy: null, freed: false },
        { id: 2, label: '⬆️ سهم أوسط (محجوز بالعلوي)', blockedBy: 1, freed: false },
        { id: 3, label: '➡️ سهم سفلي (محجوز بالأوسط)', blockedBy: 2, freed: false }
    ];

    function render() {
        container.innerHTML = `<p>المستوى ${db.level}: اضغط على السهم غير المحجوز لتحريره</p><div id="arrows-box" style="display:flex; flex-direction:column; gap:10px; align-items:center;"></div>`;
        const box = document.getElementById('arrows-box');

        arrows.forEach(arr => {
            if (arr.freed) return;
            const btn = document.createElement('button');
            btn.className = 'btn';
            btn.style.width = '240px';
            btn.innerText = arr.label;
            btn.onclick = () => {
                const blocker = arrows.find(a => a.id === arr.blockedBy && !a.freed);
                if (blocker) {
                    alert('هذا السهم مسدود! حرر السهم الذي يعترض طريقه أولاً.');
                } else {
                    arr.freed = true;
                    if (arrows.every(a => a.freed)) {
                        db.level++;
                        adEngine.onLevelComplete('تحرير الأسهم', db.level);
                        updateGameDatabase('arrow_free.db', db.level, db.level * 20, 0.125);
                        alert(`رائع! تم تحرير جميع الأسهم. المستوى الجديد: ${db.level}`);
                        arrows.forEach(a => a.freed = false);
                    }
                    render();
                }
            };
            box.appendChild(btn);
        });
    }
    render();
}

