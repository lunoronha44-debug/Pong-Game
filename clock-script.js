// Timezone data with common cities
const timezones = {
    'America/New_York': { name: 'New York', region: 'Eastern Time (ET)' },
    'America/Los_Angeles': { name: 'Los Angeles', region: 'Pacific Time (PT)' },
    'America/Chicago': { name: 'Chicago', region: 'Central Time (CT)' },
    'America/Denver': { name: 'Denver', region: 'Mountain Time (MT)' },
    'America/Anchorage': { name: 'Anchorage', region: 'Alaska Time (AKST)' },
    'Pacific/Honolulu': { name: 'Honolulu', region: 'Hawaii Time (HST)' },
    'Europe/London': { name: 'London', region: 'Greenwich Mean Time (GMT)' },
    'Europe/Paris': { name: 'Paris', region: 'Central European Time (CET)' },
    'Europe/Berlin': { name: 'Berlin', region: 'Central European Time (CET)' },
    'Europe/Moscow': { name: 'Moscow', region: 'Moscow Standard Time (MSK)' },
    'Asia/Dubai': { name: 'Dubai', region: 'Gulf Standard Time (GST)' },
    'Asia/Kolkata': { name: 'India', region: 'India Standard Time (IST)' },
    'Asia/Bangkok': { name: 'Bangkok', region: 'Indochina Time (ICT)' },
    'Asia/Hong_Kong': { name: 'Hong Kong', region: 'Hong Kong Time (HKT)' },
    'Asia/Shanghai': { name: 'Shanghai', region: 'China Standard Time (CST)' },
    'Asia/Tokyo': { name: 'Tokyo', region: 'Japan Standard Time (JST)' },
    'Asia/Seoul': { name: 'Seoul', region: 'Korea Standard Time (KST)' },
    'Australia/Sydney': { name: 'Sydney', region: 'Australian Eastern Time (AEDT)' },
    'Australia/Melbourne': { name: 'Melbourne', region: 'Australian Eastern Time (AEDT)' },
    'Australia/Brisbane': { name: 'Brisbane', region: 'Australian Eastern Standard Time (AEST)' },
    'Pacific/Auckland': { name: 'Auckland', region: 'New Zealand Standard Time (NZST)' },
    'America/Mexico_City': { name: 'Mexico City', region: 'Central Time (CT)' },
    'America/Toronto': { name: 'Toronto', region: 'Eastern Time (ET)' },
    'America/Vancouver': { name: 'Vancouver', region: 'Pacific Time (PT)' },
    'America/Sao_Paulo': { name: 'São Paulo', region: 'Brasília Time (BRT)' },
    'Africa/Cairo': { name: 'Cairo', region: 'Eastern European Time (EET)' },
    'Africa/Johannesburg': { name: 'Johannesburg', region: 'South Africa Standard Time (SAST)' },
};

// Default timezones to display
const defaultTimezones = ['America/New_York', 'Europe/London', 'Asia/Tokyo', 'Australia/Sydney'];

// State
let selectedTimezones = [...defaultTimezones];
const modal = document.getElementById('timezoneModal');
const timezoneSearch = document.getElementById('timezoneSearch');
const timezoneList = document.getElementById('timezoneList');
const clocksContainer = document.getElementById('clocksContainer');
const addZoneBtn = document.getElementById('addZoneBtn');
const resetBtn = document.getElementById('resetBtn');
const closeModal = document.getElementById('closeModal');

// Initialize
function init() {
    renderClocks();
    updateClocks();
    setInterval(updateClocks, 1000);
    setupEventListeners();
    loadFromLocalStorage();
}

function setupEventListeners() {
    addZoneBtn.addEventListener('click', openModal);
    closeModal.addEventListener('click', closeTimezoneModal);
    resetBtn.addEventListener('click', resetToDefault);
    timezoneSearch.addEventListener('input', filterTimezones);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeTimezoneModal();
        }
    });
}

function openModal() {
    modal.style.display = 'block';
    populateTimezoneList();
    timezoneSearch.value = '';
    timezoneSearch.focus();
}

function closeTimezoneModal() {
    modal.style.display = 'none';
}

function populateTimezoneList(filter = '') {
    timezoneList.innerHTML = '';
    const lowerFilter = filter.toLowerCase();

    Object.entries(timezones).forEach(([tz, data]) => {
        const nameMatch = data.name.toLowerCase().includes(lowerFilter);
        const regionMatch = data.region.toLowerCase().includes(lowerFilter);

        if (nameMatch || regionMatch) {
            const item = document.createElement('div');
            item.className = 'timezone-item';
            item.innerHTML = `
                <div class="timezone-item-name">${data.name}</div>
                <div class="timezone-item-offset">${data.region}</div>
            `;
            item.addEventListener('click', () => addTimezone(tz));
            timezoneList.appendChild(item);
        }
    });
}

function filterTimezones() {
    populateTimezoneList(timezoneSearch.value);
}

function addTimezone(timezone) {
    if (!selectedTimezones.includes(timezone)) {
        selectedTimezones.push(timezone);
        renderClocks();
        saveToLocalStorage();
    }
    closeTimezoneModal();
}

function removeTimezone(timezone) {
    selectedTimezones = selectedTimezones.filter(tz => tz !== timezone);
    renderClocks();
    saveToLocalStorage();
}

function resetToDefault() {
    selectedTimezones = [...defaultTimezones];
    renderClocks();
    saveToLocalStorage();
}

function renderClocks() {
    clocksContainer.innerHTML = '';

    selectedTimezones.forEach(tz => {
        const data = timezones[tz];
        const card = document.createElement('div');
        card.className = 'clock-card';
        card.innerHTML = `
            <button class="remove-btn" onclick="removeTimezone('${tz}')">&times;</button>
            <div class="timezone-name">${data.name}</div>
            <div class="region-info">${data.region}</div>
            <div class="digital-time" data-timezone="${tz}">--:--:--</div>
            <div class="time-details">
                <div class="time-detail">
                    <div class="detail-label">Date</div>
                    <div class="detail-value" data-date="${tz}">-</div>
                </div>
                <div class="time-detail">
                    <div class="detail-label">UTC</div>
                    <div class="detail-value" data-utc="${tz}">-</div>
                </div>
            </div>
        `;
        clocksContainer.appendChild(card);
    });
}

function updateClocks() {
    const now = new Date();

    selectedTimezones.forEach(tz => {
        const formatter = new Intl.DateTimeFormat('en-US', {
            timeZone: tz,
            hour12: false,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
        });

        const parts = formatter.formatToParts(now);
        const timeObj = {};

        parts.forEach(part => {
            timeObj[part.type] = part.value;
        });

        const time = `${timeObj.hour}:${timeObj.minute}:${timeObj.second}`;
        const date = `${timeObj.month}/${timeObj.day}/${timeObj.year}`;

        // Calculate UTC offset
        const localDate = new Date(now.toLocaleString('en-US', { timeZone: tz }));
        const utcDate = new Date(now.toLocaleString('en-US', { timeZone: 'UTC' }));
        const offset = (localDate - utcDate) / (1000 * 60 * 60);
        const utcText = offset >= 0 ? `UTC+${offset}` : `UTC${offset}`;

        // Update DOM
        const timeElement = document.querySelector(`[data-timezone="${tz}"]`);
        const dateElement = document.querySelector(`[data-date="${tz}"]`);
        const utcElement = document.querySelector(`[data-utc="${tz}"]`);

        if (timeElement) timeElement.textContent = time;
        if (dateElement) dateElement.textContent = date;
        if (utcElement) utcElement.textContent = utcText;
    });
}

function saveToLocalStorage() {
    localStorage.setItem('selectedTimezones', JSON.stringify(selectedTimezones));
}

function loadFromLocalStorage() {
    const saved = localStorage.getItem('selectedTimezones');
    if (saved) {
        try {
            selectedTimezones = JSON.parse(saved);
            renderClocks();
        } catch (e) {
            console.error('Error loading timezones from storage:', e);
        }
    }
}

// Start the clock
init();