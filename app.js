const STORAGE_KEY = 'daily_checkin_data';

function initApp() {
    updateDateDisplay();
    loadData();
}

function updateDateDisplay() {
    const now = new Date();
    const options = {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'long'
    };
    document.getElementById('current-date').textContent = now.toLocaleDateString('zh-CN', options);
}

function getData() {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : {};
}

function saveData(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function loadData() {
    const data = getData();
    updateUI(data);
}

function updateUI(data) {
    const today = new Date().toDateString();
    const todayKey = new Date().toISOString().split('T')[0];
    let todayCount = 0;
    let totalDays = Object.keys(data).length;
    let currentStreak = 0;

    const checkTypes = ['exercise', 'water', 'reading', 'early'];
    const checkBtns = document.querySelectorAll('.check-btn');
    const checkItems = document.querySelectorAll('.check-item');

    checkBtns.forEach((btn, index) => {
        const type = checkTypes[index];
        btn.classList.remove('checked');
        btn.textContent = '打卡';
        checkItems[index].classList.remove('completed');
    });

    if (data[todayKey]) {
        const items = data[todayKey].items || {};
        todayCount = Object.keys(items).length;

        checkTypes.forEach((type, index) => {
            if (items[type]) {
                checkBtns[index].classList.add('checked');
                checkBtns[index].textContent = '✓ 已打卡';
                checkItems[index].classList.add('completed');
            }
        });
    }

    if (totalDays > 0) {
        const sortedDates = Object.keys(data).sort((a, b) => new Date(b) - new Date(a));
        let streak = 0;
        const todayDate = new Date();

        for (let i = 0; i < sortedDates.length; i++) {
            const checkDate = new Date(sortedDates[i]);
            const expectedDate = new Date(todayDate);
            expectedDate.setDate(expectedDate.getDate() - i);

            if (checkDate.toDateString() === expectedDate.toDateString()) {
                streak++;
            } else {
                break;
            }
        }
        currentStreak = streak;
    }

    document.getElementById('total-days').textContent = totalDays;
    document.getElementById('current-streak').textContent = currentStreak;
    document.getElementById('today-count').textContent = todayCount;

    updateHistoryList(data);
}

function updateHistoryList(data) {
    const historyList = document.getElementById('history-list');
    historyList.innerHTML = '';

    const keys = Object.keys(data);

    if (keys.length === 0) {
        historyList.innerHTML = '<div class="empty-history">暂无打卡记录</div>';
        return;
    }

    const sortedRecords = keys
        .sort((a, b) => new Date(b) - new Date(a))
        .slice(0, 30);

    sortedRecords.forEach((date) => {
        const record = data[date];
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';

        const dateObj = new Date(date);
        const dateStr = dateObj.toLocaleDateString('zh-CN', {
            month: 'short',
            day: 'numeric',
            weekday: 'short'
        });

        const items = record.items || {};
        const completedItems = Object.keys(items).map(type => {
            const labels = {
                exercise: '🏃',
                water: '💧',
                reading: '📚',
                early: '🌅'
            };
            return labels[type] || type;
        }).join(' ');

        historyItem.innerHTML = `
            <span class="history-date">${dateStr}</span>
            <span class="history-details">${completedItems || '无'}</span>
        `;

        historyList.appendChild(historyItem);
    });
}

function toggleCheck(button) {
    if (button.classList.contains('checked')) {
        return;
    }

    const checkItem = button.closest('.check-item');
    const type = checkItem.dataset.type;
    const todayKey = new Date().toISOString().split('T')[0];

    const data = getData();

    if (!data[todayKey]) {
        data[todayKey] = { date: todayKey, items: {} };
    }

    data[todayKey].items[type] = true;

    saveData(data);
    updateUI(data);
}

document.addEventListener('DOMContentLoaded', initApp);