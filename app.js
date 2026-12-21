// ==========================================
// MATH ACADEMY — ОСНОВНОЕ ПРИЛОЖЕНИЕ
// ==========================================
const app = document.getElementById("academyApp")
    || document.createElement("div");
app.id = "academyApp";
app.className = "academy-app";
if (!app.parentElement) {
    document.querySelector("main").appendChild(app);
}
let currentFaculty = null;
let currentLevel = null;
// ==========================================
// ФАКУЛЬТЕТЫ
// ==========================================
function showFaculties() {
    app.innerHTML = `
        <div class="academy-header">
            <p class="eyebrow">ОБРАЗОВАТЕЛЬНАЯ ПРОГРАММА</p>
            <h2>Факультеты</h2>
            <p>Выбери направление обучения.</p>
        </div>
        <div class="academy-grid">
            ${academyData.map(faculty => `
                <article class="academy-card">
                    <h3>${faculty.name}</h3>
                    <p>${faculty.description}</p>
                    <button onclick="showFaculty('${faculty.id}')">
                        Открыть →
                    </button>
                </article>
            `).join("")}
        </div>
    `;
    app.scrollIntoView({ behavior: "smooth" });
}
// ==========================================
// ВЫБОР ФАКУЛЬТЕТА
// ==========================================
function showFaculty(id) {
    currentFaculty = academyData.find(item => item.id === id);
    if (!currentFaculty) return;
    app.innerHTML = `
        <button class="back-button" onclick="showFaculties()">
            ← Факультеты
        </button>
        <div class="academy-header">
            <p class="eyebrow">ФАКУЛЬТЕТ</p>
            <h2>${currentFaculty.name}</h2>
            <p>${currentFaculty.description}</p>
        </div>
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
// ==========================================
// ВЫБОР УРОВНЯ
// ==========================================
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
// ==========================================
// ОТКРЫТИЕ УРОКА
// ==========================================
function openTopic(index) {
    const topic = currentLevel.topics[index];
    const lesson = lessonsData[topic];
    if (!lesson) {
        app.innerHTML = `
            <button class="back-button" onclick="showLevel(${currentFaculty.levels.indexOf(currentLevel)})">
                ← К темам
            </button>
            <div class="academy-header">
                <p class="eyebrow">${currentFaculty.name}</p>
                <h2>${topic}</h2>
                <p>Этот урок пока находится в разработке.</p>
            </div>
        `;
        return;
    }
    renderLesson(lesson, index);
}
// ==========================================
// ОТОБРАЖЕНИЕ УРОКА
// ==========================================
function renderLesson(lesson, topicIndex) {
    const theoryHTML = lesson.theory.map(item => `
        <article class="lesson-block">
            <h3>${item.heading}</h3>
            <p>${item.text}</p>
            ${item.formula ? `
                <div class="formula-box">
                    ${item.formula.replace(/\n/g, "<br>")}
                </div>
            ` : ""}
        </article>
    `).join("");
    const examplesHTML = lesson.examples.map((example, index) => `
        <article class="example-card">
            <p class="example-number">ПРИМЕР ${index + 1}</p>
            <h3>${example.question}</h3>
            <details>
                <summary>Показать решение</summary>
                <p class="solution-text">${example.solution}</p>
            </details>
        </article>
    `).join("");
    const exercisesHTML = lesson.exercises.map((exercise, index) => `
        <article class="exercise-card">
            <p class="example-number">ЗАДАНИЕ ${index + 1}</p>
            <h3>${exercise.question}</h3>
            <label>Твоё решение:</label>
            <textarea
                class="solution-input"
                id="solution-${index}"
                placeholder="Распиши решение здесь..."
            ></textarea>
            <label>Итоговый ответ:</label>
            <input
                class="answer-input"
                id="answer-${index}"
                type="text"
                placeholder="Введи ответ"
            >
            <button class="check-button"
                onclick="checkAnswer(${index})">
                Проверить ответ
            </button>
            <p id="result-${index}" class="answer-result"></p>
            <details>
                <summary>Посмотреть объяснение</summary>
                <p>${exercise.explanation}</p>
            </details>
        </article>
    `).join("");
    app.innerHTML = `
        <button class="back-button"
            onclick="showLevel(${currentFaculty.levels.indexOf(currentLevel)})">
            ← К темам
        </button>
        <div class="academy-header lesson-title">
            <p class="eyebrow">${currentFaculty.name} / ${currentLevel.name}</p>
            <h2>${lesson.title}</h2>
            <p>${lesson.description}</p>
        </div>
        <div class="lesson-tabs">
            <button onclick="showLessonSection('theory')">Теория</button>
            <button onclick="showLessonSection('examples')">Примеры</button>
            <button onclick="showLessonSection('practice')">Практика</button>
        </div>
        <section id="theory" class="lesson-section">
            <h2>Теория</h2>
            ${theoryHTML}
        </section>
        <section id="examples" class="lesson-section">
            <h2>Разобранные примеры</h2>
            ${examplesHTML}
        </section>
        <section id="practice" class="lesson-section">
            <h2>Практика</h2>
            <p class="practice-description">
                Реши задания самостоятельно и проверь свои ответы.
            </p>
            ${exercisesHTML}
        </section>
    `;
    restoreDrafts(lesson);
    app.scrollIntoView({ behavior: "smooth" });
}
// ==========================================
// ПЕРЕКЛЮЧЕНИЕ РАЗДЕЛОВ УРОКА
// ==========================================
function showLessonSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({ behavior: "smooth" });
    }
}
// ==========================================
// ПРОВЕРКА ОТВЕТОВ
// ==========================================
function normalizeAnswer(value) {
    return value
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "")
        .replace(/,/g, ";");
}
function checkAnswer(index) {
    const topic = currentLevel.topics.find(
        item => lessonsData[item]
    );
    const lesson = lessonsData[topic];
    const exercise = lesson.exercises[index];
    const userAnswer = document.getElementById(
        `answer-${index}`
    ).value;
    const result = document.getElementById(
        `result-${index}`
    );
    const correct = normalizeAnswer(userAnswer) ===
        normalizeAnswer(exercise.answer);
    if (correct) {
        result.textContent = "✓ Правильно! Отличная работа.";
        result.className = "answer-result correct";
    } else {
        result.textContent = "Пока неверно. Проверь вычисления и попробуй ещё раз.";
        result.className = "answer-result incorrect";
    }
    saveDraft(index);
}
// ==========================================
// СОХРАНЕНИЕ ЧЕРНОВИКОВ
// ==========================================
function saveDraft(index) {
    const topic = currentLevel.topics.find(
        item => lessonsData[item]
    );
    const key = `math-academy-${topic}-${index}`;
    const solution = document.getElementById(
        `solution-${index}`
    ).value;
    const answer = document.getElementById(
        `answer-${index}`
    ).value;
    localStorage.setItem(key, JSON.stringify({
        solution,
        answer
    }));
}
function restoreDrafts(lesson) {
    lesson.exercises.forEach((exercise, index) => {
        const key = `math-academy-${lesson.title}-${index}`;
        const saved = localStorage.getItem(key);
        if (!saved) return;
        const draft = JSON.parse(saved);
        document.getElementById(`solution-${index}`).value =
            draft.solution || "";
        document.getElementById(`answer-${index}`).value =
            draft.answer || "";
    });
    lesson.exercises.forEach((exercise, index) => {
        document.getElementById(`solution-${index}`)
            .addEventListener("input", () => saveDraft(index));
        document.getElementById(`answer-${index}`)
            .addEventListener("input", () => saveDraft(index));
    });
}
// ==========================================
// НАВИГАЦИЯ
// ==========================================
function showHome() {
    app.innerHTML = "";
    document.getElementById("home").scrollIntoView({
        behavior: "smooth"
    });
}
window.openFaculty = function(name) {
    const faculty = academyData.find(item => item.name === name);
    if (faculty) showFaculty(faculty.id);
};
// ==========================================
// ЗАПУСК
// ==========================================
console.log("MATH ACADEMY запущена!");
