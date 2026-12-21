// ==========================================
// MATH ACADEMY — ОСНОВНОЕ ПРИЛОЖЕНИЕ
// ==========================================
const app = document.getElementById("academyApp") ||
    document.createElement("div");
app.id = "academyApp";
app.className = "academy-app";
if (!app.parentElement) {
    document.querySelector("main").appendChild(app);
}
let currentFaculty = null;
let currentLevel = null;
let currentLessonTopic = null;
// ==========================================
// ПРОВЕРКА ДАННЫХ
// ==========================================
function checkData() {
    if (typeof academyData === "undefined") {
        app.innerHTML = "<h2>Ошибка: не загружен data.js</h2>";
        return false;
    }
    if (typeof lessonsData === "undefined") {
        app.innerHTML = "<h2>Ошибка: не загружен lessons.js</h2>";
        return false;
    }
    return true;
}
// ==========================================
// ФАКУЛЬТЕТЫ
// ==========================================
function showFaculties() {
    if (!checkData()) return;
    currentFaculty = null;
    currentLevel = null;
    currentLessonTopic = null;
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
function showFaculty(value) {
    if (!checkData()) return;
    // Поддерживаем и ID, и русское название
    currentFaculty = academyData.find(item =>
        item.id === value || item.name === value
    );
    if (!currentFaculty) {
        app.innerHTML = `
            <h2>Факультет не найден</h2>
            <button onclick="showFaculties()">Назад</button>
        `;
        return;
    }
    currentLevel = null;
    currentLessonTopic = null;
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
// ВЫБОР КЛАССА / УРОВНЯ
// ==========================================
function showLevel(index) {
    if (!currentFaculty) return;
    currentLevel = currentFaculty.levels[index];
    if (!currentLevel) return;
    currentLessonTopic = null;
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
// ОТКРЫТИЕ ТЕМЫ
// ==========================================
function openTopic(index) {
    if (!currentLevel) return;
    const topic = currentLevel.topics[index];
    if (!topic) return;
    currentLessonTopic = topic;
    const lesson = lessonsData[topic];
    if (!lesson) {
        app.innerHTML = `
            <button class="back-button"
                onclick="showLevel(${currentFaculty.levels.indexOf(currentLevel)})">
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
    renderLesson(lesson);
}
// ==========================================
// ОТОБРАЖЕНИЕ УРОКА
// ==========================================
function renderLesson(lesson) {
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
            <p class="eyebrow">
                ${currentFaculty.name} / ${currentLevel.name}
            </p>
            <h2>${lesson.title}</h2>
            <p>${lesson.description}</p>
        </div>
        <div class="lesson-tabs">
            <button onclick="showLessonSection('theory')">
                Теория
            </button>
            <button onclick="showLessonSection('examples')">
                Примеры
            </button>
            <button onclick="showLessonSection('practice')">
                Практика
            </button>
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
// ПЕРЕКЛЮЧЕНИЕ РАЗДЕЛОВ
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
    if (!currentLessonTopic) return;
    const lesson = lessonsData[currentLessonTopic];
    if (!lesson) return;
    const exercise = lesson.exercises[index];
    if (!exercise) return;
    const answerInput = document.getElementById(`answer-${index}`);
    const result = document.getElementById(`result-${index}`);
    const correct =
        normalizeAnswer(answerInput.value) ===
        normalizeAnswer(exercise.answer);
    if (correct) {
        result.textContent = "✓ Правильно! Отличная работа.";
        result.className = "answer-result correct";
    } else {
        result.textContent =
            "Пока неверно. Проверь вычисления и попробуй ещё раз.";
        result.className = "answer-result incorrect";
    }
    saveDraft(index);
}
// ==========================================
// СОХРАНЕНИЕ РЕШЕНИЙ
// ==========================================
function saveDraft(index) {
    if (!currentLessonTopic) return;
    const lesson = lessonsData[currentLessonTopic];
    if (!lesson) return;
    const key = `math-academy-${lesson.title}-${index}`;
    const solutionInput = document.getElementById(`solution-${index}`);
    const answerInput = document.getElementById(`answer-${index}`);
    if (!solutionInput || !answerInput) return;
    const solution = solutionInput.value;
    const answer = answerInput.value;
    localStorage.setItem(key, JSON.stringify({
        solution,
        answer
    }));
}
// ==========================================
// ВОССТАНОВЛЕНИЕ ЧЕРНОВИКОВ
// ==========================================
function restoreDrafts(lesson) {
    lesson.exercises.forEach((exercise, index) => {
        const key = `math-academy-${lesson.title}-${index}`;
        const saved = localStorage.getItem(key);
        if (!saved) return;
        try {
            const draft = JSON.parse(saved);
            document.getElementById(`solution-${index}`).value =
                draft.solution || "";
            document.getElementById(`answer-${index}`).value =
                draft.answer || "";
        } catch (error) {
            console.error("Ошибка восстановления черновика:", error);
        }
    });
    lesson.exercises.forEach((exercise, index) => {
        document.getElementById(`solution-${index}`)
            .addEventListener("input", () => saveDraft(index));
        document.getElementById(`answer-${index}`)
            .addEventListener("input", () => saveDraft(index));
    });
}
// ==========================================
// ГЛАВНАЯ СТРАНИЦА
// ==========================================
function showHome() {
    app.innerHTML = "";
    document.getElementById("home").scrollIntoView({
        behavior: "smooth"
    });
}
// ==========================================
// СОВМЕСТИМОСТЬ С КНОПКАМИ INDEX.HTML
// ==========================================
window.openFaculty = function(value) {
    showFaculty(value);
};
window.showFaculty = showFaculty;
window.showLevel = showLevel;
window.openTopic = openTopic;
window.showFaculties = showFaculties;
window.showLessonSection = showLessonSection;
window.checkAnswer = checkAnswer;
window.showHome = showHome;
// ==========================================
// ЗАПУСК
// ==========================================
console.log("MATH ACADEMY запущена!");
if (checkData()) {
    console.log("Факультеты и уроки загружены.");
}
