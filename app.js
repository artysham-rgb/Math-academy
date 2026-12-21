
// ==========================================
// MATH ACADEMY — ОСНОВНОЕ ПРИЛОЖЕНИЕ
// ==========================================

const app = document.getElementById("academyApp") ||
    document.createElement("div");

app.id = "academyApp";
app.className = "academy-app";

if (!app.parentElement) {
    document.querySelector("main")?.appendChild(app);
}

let currentFaculty = null;
let currentLevel = null;
let currentLessonTopic = null;
let currentLessonMode = null;
let currentLesson = null;

const loadedLessonFiles = {};

const gradeFiles = {
    "5 класс": "grade5.js",
    "6 класс": "grade6.js",
    "7 класс": "grade7.js",
    "8 класс": "grade8.js",
    "9 класс": "grade9.js",
    "10 класс": "grade10.js",
    "11 класс": "grade11.js"
};

// ==========================================
// ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
// ==========================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function scrollToApp() {
    app.scrollIntoView({ behavior: "smooth", block: "start" });
}

function getLevelIndex() {
    if (!currentFaculty || !currentLevel) return 0;
    return currentFaculty.levels.indexOf(currentLevel);
}

function getStorage(key) {
    try {
        return localStorage.getItem(key);
    } catch (error) {
        console.error(error);
        return null;
    }
}

function setStorage(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch (error) {
        console.error(error);
    }
}

function getCurrentLessonPack() {
    if (!window.mathAcademyLessonPacks) return {};
    return window.mathAcademyLessonPacks[currentLevel?.name] || {};
}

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
// ЗАГРУЗКА ФАЙЛОВ КЛАССОВ
// ==========================================

function loadGradeLessons(levelName) {
    const fileName = gradeFiles[levelName];

    if (!fileName || currentFaculty?.id !== "algebra") {
        return Promise.resolve();
    }

    if (loadedLessonFiles[levelName]) {
        return loadedLessonFiles[levelName];
    }

    loadedLessonFiles[levelName] = new Promise((resolve, reject) => {
        const script = document.createElement("script");

        script.src = `./lessons/algebra/${fileName}`;
        script.onload = resolve;

        script.onerror = () => {
            delete loadedLessonFiles[levelName];
            reject(new Error(`Не удалось загрузить ${fileName}`));
        };

        document.head.appendChild(script);
    });

    return loadedLessonFiles[levelName];
}

// ==========================================
// ПОЛУЧЕНИЕ УРОКА
// ==========================================

function getLesson(topic) {
    const pack = getCurrentLessonPack();

    // Сначала ищем урок в отдельном файле класса.
    if (pack && pack[topic]) {
        return pack[topic];
    }

    // Затем проверяем старую базу lessons.js.
    if (typeof lessonsData !== "undefined" && lessonsData[topic]) {
        return lessonsData[topic];
    }

    return null;
}

// ==========================================
// ФАКУЛЬТЕТЫ
// ==========================================

function showFaculties() {
    if (!checkData()) return;

    currentFaculty = null;
    currentLevel = null;
    currentLessonTopic = null;
    currentLessonMode = null;
    currentLesson = null;

    app.innerHTML = `
        <div class="academy-header">
            <p class="eyebrow">ОБРАЗОВАТЕЛЬНАЯ ПРОГРАММА</p>
            <h2>Факультеты</h2>
            <p>Выбери направление обучения.</p>
        </div>

        <div class="academy-grid faculty-list">
            ${academyData.map(faculty => `
                <article class="academy-card faculty-item">
                    <h3>${escapeHTML(faculty.name)}</h3>
                    <p>${escapeHTML(faculty.description)}</p>
                    <button class="primary-button"
                        onclick="showFaculty('${escapeHTML(faculty.id)}')">
                        Открыть →
                    </button>
                </article>
            `).join("")}
        </div>
    `;

    scrollToApp();
}

// ==========================================
// ФАКУЛЬТЕТ
// ==========================================

function showFaculty(value) {
    if (!checkData()) return;

    currentFaculty = academyData.find(item =>
        item.id === value || item.name === value
    );

    if (!currentFaculty) return;

    currentLevel = null;
    currentLessonTopic = null;
    currentLessonMode = null;
    currentLesson = null;

    app.innerHTML = `
        <button class="back-button" onclick="showFaculties()">
            ← Факультеты
        </button>

        <div class="academy-header">
            <p class="eyebrow">ФАКУЛЬТЕТ</p>
            <h2>${escapeHTML(currentFaculty.name)}</h2>
            <p>${escapeHTML(currentFaculty.description)}</p>
        </div>

        <div class="level-list">
            ${currentFaculty.levels.map((level, index) => `
                <button class="level-card level-item"
                    onclick="showLevel(${index})">
                    <span>${escapeHTML(level.name)}</span>
                    <span>Открыть →</span>
                </button>
            `).join("")}
        </div>
    `;

    scrollToApp();
}

// ==========================================
// КЛАСС / УРОВЕНЬ
// ==========================================

function showLevel(index) {
    if (!currentFaculty) return;

    currentLevel = currentFaculty.levels[index];

    if (!currentLevel) return;

    currentLessonTopic = null;
    currentLessonMode = null;
    currentLesson = null;

    app.innerHTML = `
        <button class="back-button"
            onclick="showFaculty('${escapeHTML(currentFaculty.id)}')">
            ← Назад
        </button>

        <div class="academy-header">
            <p class="eyebrow">${escapeHTML(currentFaculty.name)}</p>
            <h2>${escapeHTML(currentLevel.name)}</h2>
            <p>Выбери тему для изучения.</p>
        </div>

        <div class="topic-list">
            ${currentLevel.topics.map((topic, index) => `
                <button class="topic-card topic-item"
                    onclick="openTopic(${index})">
                    <span class="topic-number">
                        ${String(index + 1).padStart(2, "0")}
                    </span>
                    <span>${escapeHTML(topic)}</span>
                    <span>→</span>
                </button>
            `).join("")}
        </div>
    `;

    scrollToApp();
}

// ==========================================
// ОТКРЫТИЕ ТЕМЫ
// ==========================================

async function openTopic(index) {
    if (!currentLevel) return;

    const topic = currentLevel.topics[index];
    if (!topic) return;

    currentLessonTopic = topic;
    currentLessonMode = null;
    currentLesson = null;

    app.innerHTML = `
        <div class="academy-header">
            <p class="eyebrow">ЗАГРУЗКА</p>
            <h2>${escapeHTML(topic)}</h2>
            <p>Подготавливаем учебные материалы...</p>
        </div>
    `;

    try {
        await loadGradeLessons(currentLevel.name);

        const lesson = getLesson(topic);

        if (!lesson) {
            app.innerHTML = `
                <button class="back-button"
                    onclick="showLevel(${getLevelIndex()})">
                    ← К темам
                </button>

                <div class="academy-header">
                    <h2>${escapeHTML(topic)}</h2>
                    <div class="empty-state">
                        <h3>Материалы готовятся</h3>
                        <p>Урок пока находится в разработке.</p>
                    </div>
                </div>
            `;

            scrollToApp();
            return;
        }

        currentLesson = lesson;
        renderLesson(lesson);

    } catch (error) {
        console.error(error);

        app.innerHTML = `
            <button class="back-button"
                onclick="showLevel(${getLevelIndex()})">
                ← К темам
            </button>

            <div class="empty-state">
                <h3>Не удалось загрузить урок</h3>
                <p>Проверь, создан ли файл класса в папке lessons/algebra.</p>
                <p>${escapeHTML(error.message)}</p>
            </div>
        `;
    }
}

// ==========================================
// ГЛАВНАЯ СТРАНИЦА УРОКА
// ==========================================

function renderLesson(lesson) {
    currentLessonMode = null;

    app.innerHTML = `
        <button class="back-button"
            onclick="showLevel(${getLevelIndex()})">
            ← К темам
        </button>

        <div class="academy-header lesson-title">
            <p class="eyebrow">
                ${escapeHTML(currentFaculty.name)}
                / ${escapeHTML(currentLevel.name)}
            </p>
            <h2>${escapeHTML(lesson.title)}</h2>
            <p>${escapeHTML(lesson.description)}</p>
        </div>

        <div class="mode-grid">
            <button class="mode-card" onclick="openLessonMode('theory')">
                <h3>📖 Теория</h3>
                <p>Правила, формулы и разобранные примеры.</p>
            </button>

            <button class="mode-card" onclick="openLessonMode('practice')">
                <h3>✏️ Практика</h3>
                <p>Самостоятельные задания.</p>
            </button>

            <button class="mode-card" onclick="openLessonMode('exam')">
                <h3>🎓 Экзамен</h3>
                <p>Проверка знаний без подсказок.</p>
            </button>

            <button class="mode-card" onclick="openLessonMode('advanced')">
                <h3>🚀 Продвинутый</h3>
                <p>Задачи повышенной сложности.</p>
            </button>
        </div>
    `;

    scrollToApp();
}

// ==========================================
// РЕЖИМЫ ОБУЧЕНИЯ
// ==========================================

function openLessonMode(mode) {
    if (!currentLesson) return;

    currentLessonMode = mode;

    if (mode === "theory") renderTheory(currentLesson);
    else if (mode === "practice") renderPractice(currentLesson);
    else if (mode === "exam") renderExam(currentLesson);
    else if (mode === "advanced") renderAdvanced(currentLesson);
    else renderLesson(currentLesson);
}

function renderModeHeader(title, description) {
    return `
        <button class="back-button"
            onclick="renderLesson(currentLesson)">
            ← К режимам обучения
        </button>

        <div class="academy-header">
            <p class="eyebrow">${escapeHTML(currentLesson.title)}</p>
            <h2>${title}</h2>
            <p>${description}</p>
        </div>
    `;
}

// ==========================================
// ТЕОРИЯ
// ==========================================

function renderTheory(lesson) {
    const theory = lesson.theory || [];
    const examples = lesson.examples || [];

    app.innerHTML = `
        ${renderModeHeader("Теория", "Изучи материал и разбери примеры.")}

        <section class="lesson-section">
            <h2>Основной материал</h2>

            ${theory.map(item => `
                <article class="theory-card">
                    <h3>${escapeHTML(item.heading)}</h3>
                    <p>${escapeHTML(item.text).replace(/\n/g, "<br>")}</p>

                    ${item.formula ? `
                        <div class="formula">
                            ${escapeHTML(item.formula).replace(/\n/g, "<br>")}
                        </div>
                    ` : ""}
                </article>
            `).join("") || '<div class="empty-state">Материал готовится.</div>'}
        </section>

        <section class="lesson-section">
            <h2>Разобранные примеры</h2>

            ${examples.map((item, index) => `
                <article class="example-card">
                    <p class="example-number">ПРИМЕР ${index + 1}</p>
                    <h3>${escapeHTML(item.question)}</h3>
                    <details>
                        <summary>Показать решение</summary>
                        <p>${escapeHTML(item.solution).replace(/\n/g, "<br>")}</p>
                        ${item.answer ? `<p>Ответ: ${escapeHTML(item.answer)}</p>` : ""}
                    </details>
                </article>
            `).join("") || '<div class="empty-state">Примеры готовятся.</div>'}
        </section>
    `;

    scrollToApp();
}

// ==========================================
// ЧЕРНОВИКИ
// ==========================================

function getExercises(lesson) {
    return Array.isArray(lesson.exercises) ? lesson.exercises : [];
}

function getDraftKey(mode, index) {
    return `math-academy-${currentLevel?.name}-${currentLessonTopic}-${mode}-${index}`;
}

function saveDraft(index, mode) {
    const solution = document.getElementById(`${mode}-solution-${index}`);
    const answer = document.getElementById(`${mode}-answer-${index}`);

    if (!solution || !answer) return;

    setStorage(getDraftKey(mode, index), JSON.stringify({
        solution: solution.value,
        answer: answer.value
    }));
}

function restoreDrafts(exercises, mode) {
    exercises.forEach((exercise, index) => {
        const saved = getStorage(getDraftKey(mode, index));

        if (saved) {
            try {
                const draft = JSON.parse(saved);

                const solution = document.getElementById(`${mode}-solution-${index}`);
                const answer = document.getElementById(`${mode}-answer-${index}`);

                if (solution) solution.value = draft.solution || "";
                if (answer) answer.value = draft.answer || "";
            } catch (error) {
                console.error(error);
            }
        }

        document.getElementById(`${mode}-solution-${index}`)
            ?.addEventListener("input", () => saveDraft(index, mode));

        document.getElementById(`${mode}-answer-${index}`)
            ?.addEventListener("input", () => saveDraft(index, mode));
    });
}

function normalizeAnswer(value) {
    return String(value ?? "")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "")
        .replace(/,/g, ";");
}

// ==========================================
// КАРТОЧКА ЗАДАНИЯ
// ==========================================

function renderExerciseCard(exercise, index, mode, showCheck = true) {
    return `
        <article class="exercise-card">
            <p class="example-number">ЗАДАНИЕ ${index + 1}</p>
            <h3>${escapeHTML(exercise.question)}</h3>

            <label for="${mode}-solution-${index}">Твоё решение:</label>
            <textarea
                class="solution-input"
                id="${mode}-solution-${index}"
                placeholder="Распиши решение полностью..."
            ></textarea>

            <label for="${mode}-answer-${index}">Итоговый ответ:</label>
            <input
                class="answer-input"
                id="${mode}-answer-${index}"
                type="text"
                placeholder="Введи ответ"
            >

            ${showCheck ? `
                <button class="check-button"
                    onclick="checkAnswer(${index}, '${mode}')">
                    Проверить ответ
                </button>
            ` : ""}

            <p id="${mode}-result-${index}" class="answer-result"></p>

            ${exercise.explanation ? `
                <details>
                    <summary>Посмотреть объяснение</summary>
                    <p>${escapeHTML(exercise.explanation)}</p>
                </details>
            ` : ""}
        </article>
    `;
}

// ==========================================
// ПРАКТИКА
// ==========================================

function renderPractice(lesson) {
    const exercises = getExercises(lesson);

    app.innerHTML = `
        ${renderModeHeader(
            "Практика",
            "Решай самостоятельно. Записывай ход решения и ответ."
        )}

        ${exercises.map((item, index) =>
            renderExerciseCard(item, index, "practice")
        ).join("") || '<div class="empty-state">Задания готовятся.</div>'}
    `;

    restoreDrafts(exercises, "practice");
    scrollToApp();
}

// ==========================================
// ЭКЗАМЕН
// ==========================================

function renderExam(lesson) {
    const exam = Array.isArray(lesson.exam) ? lesson.exam : [];

    if (!exam.length) {
        app.innerHTML = `
            ${renderModeHeader("Экзамен", "Проверь свои знания.")}

            <div class="empty-state">
                <h3>Экзамен готовится</h3>
                <p>Экзаменационные задания появятся здесь позже.</p>
            </div>
        `;

        scrollToApp();
        return;
    }

    app.innerHTML = `
        ${renderModeHeader(
            "Экзамен",
            "Реши задания без подсказок. После завершения получишь результат."
        )}

        <div class="exam-instructions">
            <p>Количество заданий: ${exam.length}</p>
            <p>Каждое задание оценивается в 1 балл.</p>
        </div>

        ${exam.map((item, index) =>
            renderExerciseCard(item, index, "exam", false)
        ).join("")}

        <button class="submit-button" onclick="finishExam()">
            Завершить экзамен
        </button>

        <div id="exam-summary"></div>
    `;

    scrollToApp();
}

function finishExam() {
    const exam = currentLesson?.exam || [];
    if (!exam.length) return;

    let correct = 0;
    let answered = 0;

    exam.forEach((exercise, index) => {
        const input = document.getElementById(`exam-answer-${index}`);
        const result = document.getElementById(`exam-result-${index}`);
        const answer = input?.value || "";

        if (answer.trim()) answered++;

        const isCorrect =
            normalizeAnswer(answer) === normalizeAnswer(exercise.answer);

        if (isCorrect) {
            correct++;
            result.textContent = "✓ Верно";
            result.className = "answer-result correct";
        } else {
            result.textContent = "✗ Неверно";
            result.className = "answer-result incorrect";
        }
    });

    const percentage = Math.round(correct / exam.length * 100);

    document.getElementById("exam-summary").innerHTML = `
        <div class="card exam-result-card">
            <h2>Результат экзамена</h2>
            <p>Правильных ответов: <strong>${correct} из ${exam.length}</strong></p>
            <p>Отвечено заданий: <strong>${answered} из ${exam.length}</strong></p>
            <h3>${percentage}%</h3>
            <p>${percentage >= 90
                ? "Отличный результат!"
                : percentage >= 70
                    ? "Хорошая работа!"
                    : percentage >= 50
                        ? "Есть над чем поработать."
                        : "Стоит повторить теорию и попробовать ещё раз."}</p>
        </div>
    `;

    document.getElementById("exam-summary")
        .scrollIntoView({ behavior: "smooth" });
}

// ==========================================
// ПРОДВИНУТЫЙ УРОВЕНЬ
// ==========================================

function renderAdvanced(lesson) {
    const advanced = Array.isArray(lesson.advanced) ? lesson.advanced : [];

    app.innerHTML = `
        ${renderModeHeader(
            "Продвинутый уровень",
            "Задачи повышенной сложности."
        )}

        ${advanced.map((item, index) =>
            renderExerciseCard(item, index, "advanced")
        ).join("") || '<div class="empty-state">Продвинутые задачи готовятся.</div>'}
    `;

    restoreDrafts(advanced, "advanced");
    scrollToApp();
}

// ==========================================
// ПРОВЕРКА ОТВЕТОВ
// ==========================================

function checkAnswer(index, mode = "practice") {
    if (!currentLesson) return;

    const exercises = mode === "advanced"
        ? (currentLesson.advanced || [])
        : getExercises(currentLesson);

    const exercise = exercises[index];
    if (!exercise) return;

    const input = document.getElementById(`${mode}-answer-${index}`);
    const result = document.getElementById(`${mode}-result-${index}`);

    if (!input || !result) return;

    const correct =
        normalizeAnswer(input.value) === normalizeAnswer(exercise.answer);

    if (correct) {
        result.textContent = "✓ Правильно! Отличная работа.";
        result.className = "answer-result correct";
    } else {
        result.textContent = "✗ Пока неверно. Проверь вычисления и попробуй ещё раз.";
        result.className = "answer-result incorrect";
    }

    saveDraft(index, mode);
}

// ==========================================
// ГЛАВНАЯ СТРАНИЦА
// ==========================================

function showHome() {
    currentFaculty = null;
    currentLevel = null;
    currentLessonTopic = null;
    currentLessonMode = null;
    currentLesson = null;

    app.innerHTML = "";

    document.getElementById("home")
        ?.scrollIntoView({ behavior: "smooth" });
}

// ==========================================
// СОВМЕСТИМОСТЬ С INDEX.HTML
// ==========================================

window.openFaculty = showFaculty;
window.showFaculty = showFaculty;
window.showLevel = showLevel;
window.openTopic = openTopic;
window.showFaculties = showFaculties;
window.showHome = showHome;
window.renderLesson = renderLesson;
window.openLessonMode = openLessonMode;
window.showLessonSection = function() {};
window.checkAnswer = checkAnswer;
window.finishExam = finishExam;

// ==========================================
// ЗАПУСК
// ==========================================

console.log("MATH ACADEMY запущена!");

if (checkData()) {
    console.log("Факультеты и уроки загружены.");
}
