// =========================================================
// Школьные кружки — логика приложения
// Данные хранятся в localStorage браузера.
// =========================================================

"use strict";

// ---------- Константы и начальные данные ----------

const STORAGE_CLUBS = "school_clubs_v1";
const STORAGE_RECORDS = "school_records_v1";

const DEFAULT_CLUBS = [
    {
        id: 1,
        name: "Робототехника",
        description: "Сборка и программирование роботов, участие в соревнованиях.",
        teacher: "Каримов Р.Ф.",
        schedule: "Пн, Ср 16:00–17:30",
        maxCapacity: 10
    },
    {
        id: 2,
        name: "Шахматы",
        description: "Обучение игре в шахматы, турниры и разбор партий.",
        teacher: "Каримов Р.Ф.",
        schedule: "Чт 13:30–14:30",
        maxCapacity: 20
    },
    {
        id: 3,
        name: "Баскетбол",
        description: "Школьная секция баскетбола, тренировки и игры.",
        teacher: "Маршева Л.А.",
        schedule: "Пт 17:00–19:00",
        maxCapacity: 15
    }
];

// ---------- Состояние ----------

let clubs = [];
let records = [];

// ---------- Вспомогательные функции ----------

function loadState() {
    try {
        const savedClubs = JSON.parse(localStorage.getItem(STORAGE_CLUBS));
        const savedRecords = JSON.parse(localStorage.getItem(STORAGE_RECORDS));

        clubs = Array.isArray(savedClubs) && savedClubs.length
            ? savedClubs
            : DEFAULT_CLUBS;

        records = Array.isArray(savedRecords) ? savedRecords : [];
    } catch (e) {
        clubs = DEFAULT_CLUBS;
        records = [];
    }
}

function saveState() {
    localStorage.setItem(STORAGE_CLUBS, JSON.stringify(clubs));
    localStorage.setItem(STORAGE_RECORDS, JSON.stringify(records));
}

function takenCount(clubId) {
    return records.filter(r => r.clubId === clubId).length;
}

function showNotification(text, type) {
    const el = document.getElementById("notification");
    el.textContent = text;
    el.className = "notification" + (type ? " " + type : "");
    el.hidden = false;

    clearTimeout(el._timer);
    el._timer = setTimeout(() => {
        el.hidden = true;
    }, 2600);
}

// ---------- Отрисовка карточек кружков ----------

function renderClubs() {
    const list = document.getElementById("clubs-list");
    list.innerHTML = "";

    clubs.forEach(club => {
        const taken = takenCount(club.id);
        const full = taken >= club.maxCapacity;

        const card = document.createElement("article");
        card.className = "club-card";

        card.innerHTML = `
            <h3>${club.name}</h3>
            <p class="desc">${club.description}</p>
            <p class="club-info"><strong>Педагог:</strong> ${club.teacher}</p>
            <p class="club-info"><strong>Расписание:</strong> ${club.schedule}</p>
            <p class="capacity ${full ? "full" : ""}">
                Занято: ${taken} из ${club.maxCapacity}
            </p>
            <button class="btn btn-primary" ${full ? "disabled" : ""}>
                ${full ? "Мест нет" : "Записаться"}
            </button>
        `;

        if (!full) {
            card.querySelector("button").addEventListener("click", () => {
                openModal(club);
            });
        }

        list.appendChild(card);
    });

    const countEl = document.getElementById("clubs-count");
    countEl.textContent = `Всего направлений: ${clubs.length}`;
}

// ---------- Отрисовка списка записей ----------

function renderRecords() {
    const container = document.getElementById("records-list");
    container.innerHTML = "";

    if (records.length === 0) {
        container.innerHTML = `<p class="empty-note">Пока нет ни одной заявки.</p>`;
        return;
    }

    records.forEach((rec, index) => {
        const club = clubs.find(c => c.id === rec.clubId);
        const row = document.createElement("div");
        row.className = "record-row";

        row.innerHTML = `
            <div>
                <div class="who">${rec.studentName}</div>
                <div class="what">${club ? club.name : "Кружок удалён"}</div>
                <div class="phone">${rec.parentPhone}</div>
            </div>
            <button class="remove">Удалить</button>
        `;

        row.querySelector(".remove").addEventListener("click", () => {
            if (confirm("Удалить эту запись?")) {
                records.splice(index, 1);
                saveState();
                renderClubs();
                renderRecords();
                showNotification("Запись удалена", "success");
            }
        });

        container.appendChild(row);
    });
}

// ---------- Модальное окно ----------

function openModal(club) {
    document.getElementById("club-id").value = club.id;
    document.getElementById("modal-club-name").textContent =
        `${club.name} · ${club.teacher} · ${club.schedule}`;
    document.getElementById("modal").hidden = false;
    document.getElementById("student-name").focus();
}

function closeModal() {
    document.getElementById("modal").hidden = true;
    document.getElementById("enroll-form").reset();
}

// ---------- Обработчики ----------

function setupEvents() {
    const form = document.getElementById("enroll-form");

    form.addEventListener("submit", e => {
        e.preventDefault();

        const clubId = Number(document.getElementById("club-id").value);
        const studentName = document.getElementById("student-name").value.trim();
        const parentPhone = document.getElementById("parent-phone").value.trim();

        if (!studentName || !parentPhone) {
            showNotification("Заполните все поля", "error");
            return;
        }

        const club = clubs.find(c => c.id === clubId);
        if (!club) {
            showNotification("Кружок не найден", "error");
            return;
        }

        if (takenCount(clubId) >= club.maxCapacity) {
            showNotification("Мест нет", "error");
            closeModal();
            renderClubs();
            return;
        }

        records.push({
            clubId,
            studentName,
            parentPhone,
            createdAt: new Date().toISOString()
        });

        saveState();
        closeModal();
        renderClubs();
        renderRecords();
        showNotification("Заявка отправлена", "success");
    });

    document.getElementById("modal-close").addEventListener("click", closeModal);
    document.getElementById("modal-cancel").addEventListener("click", closeModal);

    document.getElementById("modal").addEventListener("click", e => {
        if (e.target.id === "modal") closeModal();
    });

    document.getElementById("clear-records").addEventListener("click", () => {
        if (records.length === 0) return;
        if (confirm("Удалить все записи?")) {
            records = [];
            saveState();
            renderClubs();
            renderRecords();
            showNotification("Все записи удалены", "success");
        }
    });
}

// ---------- Инициализация ----------

function init() {
    loadState();
    setupEvents();
    renderClubs();
    renderRecords();

    document.getElementById("current-year").textContent =
        new Date().getFullYear();
}

document.addEventListener("DOMContentLoaded", init);
