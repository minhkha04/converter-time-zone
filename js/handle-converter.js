// Danh sách các múi giờ phổ biến
const timezones = [
    { value: 'UTC', text: 'UTC (Giờ phối hợp quốc tế)' },
    { value: 'Asia/Ho_Chi_Minh', text: 'Việt Nam (GMT+7)' },
    { value: 'Asia/Bangkok', text: 'Thái Lan (GMT+7)' },
    { value: 'Asia/Tokyo', text: 'Nhật Bản (GMT+9)' },
    { value: 'Asia/Seoul', text: 'Hàn Quốc (GMT+9)' },
    { value: 'Asia/Shanghai', text: 'Trung Quốc (GMT+8)' },
    { value: 'Asia/Singapore', text: 'Singapore (GMT+8)' },
    { value: 'Australia/Sydney', text: 'Sydney, Úc (GMT+10/+11)' },
    { value: 'Europe/London', text: 'London, Anh (GMT+0/+1)' },
    { value: 'Europe/Paris', text: 'Paris, Pháp (GMT+1/+2)' },
    { value: 'Europe/Berlin', text: 'Berlin, Đức (GMT+1/+2)' },
    { value: 'America/New_York', text: 'New York, Mỹ (GMT-5/-4)' },
    { value: 'America/Los_Angeles', text: 'Los Angeles, Mỹ (GMT-8/-7)' },
    { value: 'America/Chicago', text: 'Chicago, Mỹ (GMT-6/-5)' },
    { value: 'Pacific/Auckland', text: 'Auckland, New Zealand (GMT+12/+13)' }
];

// Điền các tùy chọn múi giờ vào dropdown
const timezoneSelect = document.getElementById('timezoneSelect');
timezones.forEach(tz => {
    const option = document.createElement('option');
    option.value = tz.value;
    option.textContent = tz.text;
    timezoneSelect.appendChild(option);
});

// Lấy lịch sử từ localStorage
function getHistory() {
    const history = localStorage.getItem('timezoneConversionHistory');
    return history ? JSON.parse(history) : [];
}

// Lưu lịch sử vào localStorage
function saveHistory(history) {
    localStorage.setItem('timezoneConversionHistory', JSON.stringify(history));
}

// Hiển thị lịch sử
function displayHistory() {
    const history = getHistory();
    const historyList = document.getElementById('historyList');

    if (history.length === 0) {
        historyList.innerHTML = '<div class="empty-history">Chưa có lịch sử chuyển đổi</div>';
        return;
    }

    historyList.innerHTML = '';

    // Hiển thị tối đa 20 mục gần nhất
    const recentHistory = history.slice(-20).reverse();

    recentHistory.forEach((item, index) => {
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';

        historyItem.innerHTML = `
			<div class="history-tag">${item.tag || 'Không có tag'}</div>
			<div class="history-time">${item.convertedTime}</div>
			<div class="history-details">
				<strong>Thời gian gốc:</strong> ${item.originalTime}<br>
				<strong>Múi giờ đích:</strong> ${item.timezone}<br>
				<strong>Thời điểm chuyển đổi:</strong> ${new Date(item.timestamp).toLocaleString('vi-VN')}
			</div>
			<div class="history-actions">
				<button onclick="deleteHistoryItem(${history.length - 1 - index})" class="btn-danger">Xóa</button>
			</div>
		`;

        historyList.appendChild(historyItem);
    });
}

// Xóa một mục lịch sử
function deleteHistoryItem(index) {
    const history = getHistory();
    history.splice(index, 1);
    saveHistory(history);
    displayHistory();
}

// Đưa deleteHistoryItem ra phạm vi global để dùng trong HTML
window.deleteHistoryItem = deleteHistoryItem;

// Xóa toàn bộ lịch sử
document.getElementById('clearHistoryBtn').addEventListener('click', function () {
    if (confirm('Bạn có chắc chắn muốn xóa toàn bộ lịch sử?')) {
        localStorage.removeItem('timezoneConversionHistory');
        displayHistory();
    }
});

// Xử lý sự kiện khi nhấn nút chuyển đổi
document.getElementById('convertBtn').addEventListener('click', function () {
    const tagInput = document.getElementById('tagInput').value.trim();
    const timeInput = document.getElementById('timeInput').value.trim();
    const selectedTimezone = timezoneSelect.value;
    const resultDiv = document.getElementById('result');
    const convertedTimeDiv = document.getElementById('convertedTime');
    const timezoneInfoDiv = document.getElementById('timezoneInfo');

    // Kiểm tra đầu vào
    if (!timeInput) {
        alert('Vui lòng nhập chuỗi thời gian!');
        return;
    }

    try {
        // Phân tích chuỗi thời gian
        const inputDate = new Date(timeInput);

        if (isNaN(inputDate.getTime())) {
            throw new Error('Định dạng thời gian không hợp lệ');
        }

        // Chuyển đổi sang múi giờ đã chọn
        const options = {
            timeZone: selectedTimezone,
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            timeZoneName: 'short'
        };

        const formatter = new Intl.DateTimeFormat('vi-VN', options);
        const convertedTime = formatter.format(inputDate);

        // Hiển thị kết quả
        convertedTimeDiv.textContent = convertedTime;
        timezoneInfoDiv.textContent = `Múi giờ: ${timezoneSelect.options[timezoneSelect.selectedIndex].text}`;
        resultDiv.style.display = 'block';

        // Lưu vào lịch sử
        const history = getHistory();
        history.push({
            tag: tagInput || 'Không có tag',
            originalTime: timeInput,
            convertedTime: convertedTime,
            timezone: timezoneSelect.options[timezoneSelect.selectedIndex].text,
            timestamp: new Date().toISOString()
        });

        saveHistory(history);
        displayHistory();

    } catch (error) {
        alert('Lỗi: ' + error.message);
        resultDiv.style.display = 'none';
    }
});

// Tự động điền ví dụ
document.getElementById('timeInput').value = '2025-09-26T15:52:56.921+00:00';

// Hiển thị lịch sử khi trang được tải
displayHistory();
