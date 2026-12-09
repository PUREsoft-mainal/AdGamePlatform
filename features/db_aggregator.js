// features/db_aggregator.js

// تهيئة قواعد البيانات المستقلة لكل لعبة إذا لم تكن موجودة
const defaultDatabases = {
    'snake_game.db': { name: 'لعبة الثعبان', level: 1, highScore: 0, earnedEGP: 0.00, icon: '🐍' },
    'color_sort.db': { name: 'تجميع الألوان', level: 1, highScore: 0, earnedEGP: 0.00, icon: '🧪' },
    'arrow_free.db': { name: 'تحرير الأسهم', level: 1, highScore: 0, earnedEGP: 0.00, icon: '🏹' }
};

export function initAllGameDatabases() {
    for (const [dbName, initialData] of Object.entries(defaultDatabases)) {
        if (!localStorage.getItem(dbName)) {
            localStorage.setItem(dbName, JSON.stringify(initialData));
        }
    }
}

// استدعاء جميع قواعد البيانات للعرض والتفاعل في الواجهة
export function loadAllDatabasesSummary() {
    initAllGameDatabases();
    return {
        snake: JSON.parse(localStorage.getItem('snake_game.db')),
        colors: JSON.parse(localStorage.getItem('color_sort.db')),
        arrows: JSON.parse(localStorage.getItem('arrow_free.db'))
    };
}

// تحديث قاعدة بيانات لعبة محددة فقط
export function updateGameDatabase(dbName, newLevel, scoreToAdd, adShareEarned) {
    const db = JSON.parse(localStorage.getItem(dbName));
    if (db) {
        db.level = newLevel;
        db.highScore = Math.max(db.highScore, scoreToAdd);
        db.earnedEGP += adShareEarned;
        localStorage.setItem(dbName, JSON.stringify(db));
    }
}

