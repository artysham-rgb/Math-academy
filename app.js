// MATH ACADEMY — навигация по учебной программе
const app = document.createElement("div");
app.id = "academyApp";
app.className = "academy-app";
document.querySelector("main").appendChild(app);
let currentFaculty = null;
let currentLevel = null;
// Главная страница факультетов
function showFaculties() {
    app.innerHTML = `
        <div class="academy-header">
            <button class="back-button" onclick="showHome()">← На главную</button>
            <p class="eyebrow">ОБРАЗОВАТЕЛЬНАЯ ПРОГРАММА</p>
            <h2>Выбери факультет</h2>
            <p>Каждое направление содержит последовательную программу обучения.</p>
        </div>
        <div class="academy-grid">
            ${academyData.map(faculty => `
                <article class="academy-card">
                    <h3>${faculty.name}</h3>
                    <p>${faculty.description}</p>
                    <button onclick="showFaculty('${faculty.id}')">
                        Перейти →
                    </button>
                </article>
            `).join("")}
        </div>
    `;
    app.scrollIntoView({ behavior: "smooth" });
}
// Открытие факультета
function showFaculty(id) {
    currentFaculty = academyData.find(item => item.id === id);
    if (!currentFaculty) return;
    app.innerHTML = `
        <button class="back-button" onclick="showFaculties()">← Факультеты</button>
        <div class="academy-header">
            <p class="eyebrow">ФАКУЛЬТЕТ</p>
            <h2>${currentFaculty.name}</h2>
            <p>${currentFaculty.description}</p>
        </div>
        <h3 class="subheading">Уровни обучения</h3>
        <div class="level-list">
            ${currentFaculty.levels.map((level, index) => `
                <button class="level-card"
                    onclick="showLevel(${index})">
                    <span>${level.name}</span>
                    <span>Открыть →</span>
                </button>
            `).join("")}
        </div>
    `;
    app.scrollIntoView({ behavior: "smooth" });
}
// Открытие уровня
function showLevel(index) {
    currentLevel = currentFaculty.levels[index];
    app.innerHTML = `
        <button class="back-button"
            onclick="showFaculty('${currentFaculty.id}')">
            ← Назад
        </button>
        <div class="academy-header">
            <p class="eyebrow">${currentFaculty.name}</p>
            <h2>${currentLevel.name}</h2>
            <p>Выбери тему для изучения.</p>
        </div>
        <div class="topic-list">
            ${currentLevel.topics.map((topic, index) => `
                <button class="topic-card"
                    onclick="openTopic(${index})">
                    <span class="topic-number">
                        ${String(index + 1).padStart(2, "0")}
                    </span>
                    <span>${topic}</span>
                    <span>→</span>
                </button>
            `).join("")}
        </div>
    `;
    app.scrollIntoView({ behavior: "smooth" });
}
// Пока показываем страницу-заготовку урока
function openTopic(index) {
    const topic = currentLevel.topics[index];
    app.innerHTML = `
        <button class="back-button"
            onclick="showLevel(${currentFaculty.levels.indexOf(currentLevel)})">
            ← К темам
        </button>
        <div class="academy-header">
            <p class="eyebrow">${currentFaculty.name} / ${currentLevel.name}</p>
            <h2>${topic}</h2>
            <p>Учебный материал этого урока скоро появится.</p>
        </div>
        <div class="lesson-placeholder">
            <h3>Учебный модуль</h3>
            <p>Здесь будут размещены:</p>
            <ul>
                <li>Теория и подробные объяснения</li>
                <li>Основные формулы</li>
                <li>Решённые примеры</li>
                <li>Практические задания</li>
                <li>Проверка знаний</li>
            </ul>
        </div>
    `;
    app.scrollIntoView({ behavior: "smooth" });
}
// Возвращение на главную
function showHome() {
    app.innerHTML = "";
    document.getElementById("home").scrollIntoView({
        behavior: "smooth"
    });
}
// Подключаем переходы с главной страницы
document.querySelectorAll(".faculty-card button").forEach((button, index) => {
    button.onclick = () => showFaculty(academyData[index].id);
});
// Заменяем старые заглушки
window.openFaculty = function(name) {
    const faculty = academyData.find(item => item.name === name);
    if (faculty) showFaculty(faculty.id);
};
