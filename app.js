
// ==========================================
// MATH ACADEMY — ОСНОВНОЕ ПРИЛОЖЕНИЕ
// ==========================================

const app = document.getElementById("academyApp") ||
    document.createElement("div");

app.id = "academyApp";
app.className = "academy-app";

if (!app.parentElement) {
    const main = document.querySelector("main");

    if (main) {
        main.appendChild(app);
    }
}

let currentFaculty = null;
let currentLevel = null;
let currentLessonTopic = null;
let currentLessonMode = null;
let currentLesson = null;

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
        console.error("Ошибка чтения localStorage:", error);
        return null;
    }
}

function setStorage(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch (error) {
        console.error("Ошибка сохранения:", error);
    }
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

                    <button
                        class="primary-button"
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
// ВЫБОР ФАКУЛЬТЕТА
// ==========================================

function showFaculty(value) {
    if (!checkData()) return;

    currentFaculty = academyData.find(item =>
        item.id === value || item.name === value
    );

    if (!currentFaculty) {
        app.innerHTML = `
            <h2>Факультет не найден</h2>
            <button class="back-button" onclick="showFaculties()">
                ← Назад
            </button>
        `;
        return;
    }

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
                <button
                    class="level-card level-item"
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
// ВЫБОР КЛАССА / УРОВНЯ
// ==========================================

function showLevel(index) {
    if (!currentFaculty) return;

    currentLevel = currentFaculty.levels[index];

    if (!currentLevel) return;

    currentLessonTopic = null;
    currentLessonMode = null;
    currentLesson = null;

    app.innerHTML = `
        <button
            class="back-button"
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
                <button
                    class="topic-card topic-item"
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

function openTopic(index) {
    if (!currentLevel) return;

    const topic = currentLevel.topics[index];

    if (!topic) return;

    currentLessonTopic = topic;
    currentLessonMode = null;

    const lesson = lessonsData[topic];

    if (!lesson) {
        app.innerHTML = `
            <button
                class="back-button"
                onclick="showLevel(${getLevelIndex()})">
                ← К темам
            </button>

            <div class="academy-header">
                <p class="eyebrow">${escapeHTML(currentFaculty.name)}</p>
                <h2>${escapeHTML(topic)}</h2>

                <div class="empty-state">
                    <h3>Материалы готовятся</h3>
                    <p>
                        Этот урок пока находится в разработке.
                        Он появится здесь после подготовки материалов.
                    </p>
                </div>
            </div>
        `;

        scrollToApp();
        return;
    }

    currentLesson = lesson;
    renderLesson(lesson);
}

// ==========================================
// ГЛАВНАЯ СТРАНИЦА УРОКА
// ==========================================

function renderLesson(lesson) {
    currentLessonMode = null;

    app.innerHTML = `
        <button
            class="back-button"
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

            <button
                class="mode-card"
                onclick="openLessonMode('theory')">

                <h3>📖 Теория</h3>
                <p>Изучай правила, формулы и разобранные примеры.</p>
            </button>

            <button
                class="mode-card"
                onclick="openLessonMode('practice')">

                <h3>✏️ Практика</h3>
                <p>Решай задачи и проверяй свои ответы.</p>
            </button>

            <button
                class="mode-card"
                onclick="openLessonMode('exam')">

                <h3>🎓 Экзамен</h3>
                <p>Проверь свои знания без подсказок.</p>
            </button>

            <button
                class="mode-card"
                onclick="openLessonMode('advanced')">

                <h3>🚀 Продвинутый</h3>
                <p>Попробуй более сложные математические задачи.</p>
            </button>

        </div>
    `;

    scrollToApp();
}

// ==========================================
// ОТКРЫТИЕ РЕЖИМА
// ==========================================

function openLessonMode(mode) {
    if (!currentLesson) return;

    currentLessonMode = mode;

    switch (mode) {
        case "theory":
            renderTheory(currentLesson);
            break;

        case "practice":
            renderPractice(currentLesson);
            break;

        case "exam":
            renderExam(currentLesson);
            break;

        case "advanced":
            renderAdvanced(currentLesson);
            break;

        default:
            renderLesson(currentLesson);
    }
}

// ==========================================
// ШАПКА РЕЖИМА
// ==========================================

function renderModeHeader(title, description) {
    return `
        <button
            class="back-button"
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
// РЕЖИМ 1 — ТЕОРИЯ
// ==========================================

function renderTheory(lesson) {
    const theory = Array.isArray(lesson.theory)
        ? lesson.theory
        : [];

    const examples = Array.isArray(lesson.examples)
        ? lesson.examples
        : [];

    const theoryHTML = theory.map(item => `
        <article class="theory-card">
            <h3>${escapeHTML(item.heading)}</h3>

            <p>${escapeHTML(item.text).replace(/\n/g, "<br>")}</p>

            ${item.formula ? `
                <div class="formula">
                    ${escapeHTML(item.formula).replace(/\n/g, "<br>")}
                </div>
            ` : ""}
        </article>
    `).join("");

    const examplesHTML = examples.map((example, index) => `
        <article class="example-card">
            <p class="example-number">ПРИМЕР ${index + 1}</p>

            <h3>${escapeHTML(example.question)}</h3>

            <details>
                <summary>Показать решение</summary>
                <p class="example-solution">
                    ${escapeHTML(example.solution).replace(/\n/g, "<br>")}
                </p>

                ${example.answer ? `
                    <p class="example-answer">
                        Ответ: ${escapeHTML(example.answer)}
                    </p>
                ` : ""}
            </details>
        </article>
    `).join("");

    app.innerHTML = `
        ${renderModeHeader(
            "Теория",
            "Изучи материал и разбери примеры."
        )}

        <section class="lesson-section">
            <h2>Основной материал</h2>

            ${theoryHTML || `
                <div class="empty-state">
                    <p>Теоретический материал пока не добавлен.</p>
                </div>
            `}
        </section>

        <section class="lesson-section">
            <h2>Разобранные примеры</h2>

            ${examplesHTML || `
                <div class="empty-state">
                    <p>Примеры пока не добавлены.</p>
                </div>
            `}
        </section>
    `;

    scrollToApp();
}

// ==========================================
// ПОЛУЧЕНИЕ ЗАДАНИЙ
// ==========================================

function getExercises(lesson) {
    return Array.isArray(lesson.exercises)
        ? lesson.exercises
        : [];
}

// ==========================================
// СОХРАНЕНИЕ ЧЕРНОВИКОВ
// ==========================================

function getDraftKey(mode, index) {
    return `math-academy-${currentLessonTopic}-${mode}-${index}`;
}

function saveDraft(index, mode = "practice") {
    if (!currentLessonTopic || !currentLesson) return;

    const solutionInput = document.getElementById(
        `${mode}-solution-${index}`
    );

    const answerInput = document.getElementById(
        `${mode}-answer-${index}`
    );

    if (!solutionInput || !answerInput) return;

    const draft = {
        solution: solutionInput.value,
        answer: answerInput.value
    };

    setStorage(
        getDraftKey(mode, index),
        JSON.stringify(draft)
    );
}

function restoreDrafts(exercises, mode) {
    exercises.forEach((exercise, index) => {
        const saved = getStorage(getDraftKey(mode, index));

        if (saved) {
            try {
                const draft = JSON.parse(saved);

                const solutionInput = document.getElementById(
                    `${mode}-solution-${index}`
                );

                const answerInput = document.getElementById(
                    `${mode}-answer-${index}`
                );

                if (solutionInput) {
                    solutionInput.value = draft.solution || "";
                }

                if (answerInput) {
                    answerInput.value = draft.answer || "";
                }
            } catch (error) {
                console.error("Ошибка восстановления:", error);
            }
        }

        const solutionInput = document.getElementById(
            `${mode}-solution-${index}`
        );

        const answerInput = document.getElementById(
            `${mode}-answer-${index}`
        );

        if (solutionInput) {
            solutionInput.addEventListener("input", () => {
                saveDraft(index, mode);
            });
        }

        if (answerInput) {
            answerInput.addEventListener("input", () => {
                saveDraft(index, mode);
            });
        }
    });
}

// ==========================================
// НОРМАЛИЗАЦИЯ ОТВЕТОВ
// ==========================================

function normalizeAnswer(value) {
    return String(value ?? "")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "")
        .replace(/,/g, ";");
}

// ==========================================
// РЕЖИМ 2 — ПРАКТИКА
// ==========================================

function renderPractice(lesson) {
    const exercises = getExercises(lesson);

    const exercisesHTML = exercises.map((exercise, index) => `
        <article class="exercise-card">

            <p class="example-number">
                ЗАДАНИЕ ${index + 1}
            </p>

            <h3>${escapeHTML(exercise.question)}</h3>

            <label for="practice-solution-${index}">
                Твоё решение:
            </label>

            <textarea
                class="solution-input"
                id="practice-solution-${index}"
                placeholder="Распиши решение полностью..."
            ></textarea>

            <label for="practice-answer-${index}">
                Итоговый ответ:
            </label>

            <input
                class="answer-input"
                id="practice-answer-${index}"
                type="text"
                placeholder="Введи ответ"
            >

            <button
                class="check-button"
                onclick="checkAnswer(${index}, 'practice')">
                Проверить ответ
            </button>

            <p
                id="practice-result-${index}"
                class="answer-result">
            </p>

            <details>
                <summary>Посмотреть объяснение</summary>
                <p>
                    ${escapeHTML(exercise.explanation || "Объяснение пока не добавлено.")}
                </p>
            </details>

        </article>
    `).join("");

    app.innerHTML = `
        ${renderModeHeader(
            "Практика",
            "Решай самостоятельно. Записывай ход решения и итоговый ответ."
        )}

        ${exercises.length ? exercisesHTML : `
            <div class="empty-state">
                <h3>Задания пока не добавлены</h3>
                <p>Практические материалы появятся здесь позже.</p>
            </div>
        `}
    `;

    restoreDrafts(exercises, "practice");
    scrollToApp();
}

// ==========================================
// РЕЖИМ 3 — ЭКЗАМЕН
// ==========================================

function renderExam(lesson) {
    const exam = Array.isArray(lesson.exam)
        ? lesson.exam
        : [];

    if (!exam.length) {
        app.innerHTML = `
            ${renderModeHeader(
                "Экзамен",
                "Проверь, насколько хорошо ты усвоил тему."
            )}

            <div class="empty-state">
                <h3>Экзамен готовится</h3>
                <p>
                    Для этой темы пока нет отдельного экзамена.
                    Мы добавим задания и систему подсчёта баллов
                    после подготовки экзаменационного материала.
                </p>
            </div>
        `;

        scrollToApp();
        return;
    }

    const examHTML = exam.map((exercise, index) => `
        <article class="exercise-card">

            <p class="example-number">
                ВОПРОС ${index + 1}
            </p>

            <h3>${escapeHTML(exercise.question)}</h3>

            <label for="exam-solution-${index}">
                Решение:
            </label>

            <textarea
                class="solution-input"
                id="exam-solution-${index}"
                placeholder="Запиши ход решения..."
            ></textarea>

            <label for="exam-answer-${index}">
                Ответ:
            </label>

            <input
                class="answer-input"
                id="exam-answer-${index}"
                type="text"
                placeholder="Введи ответ"
            >

            <p
                id="exam-result-${index}"
                class="answer-result">
            </p>

        </article>
    `).join("");

    app.innerHTML = `
        ${renderModeHeader(
            "Экзамен",
            "Реши все задания без подсказок. После завершения получишь результат."
        )}

        <div class="exam-instructions">
            <p>Количество заданий: ${exam.length}</p>
            <p>Каждое задание оценивается в 1 балл.</p>
        </div>

        ${examHTML}

        <button
            class="submit-button"
            onclick="finishExam()">
            Завершить экзамен
        </button>

        <div id="exam-summary"></div>
    `;

    scrollToApp();
}

// ==========================================
// ЗАВЕРШЕНИЕ ЭКЗАМЕНА
// ==========================================

function finishExam() {
    if (!currentLesson) return;

    const exam = Array.isArray(currentLesson.exam)
        ? currentLesson.exam
        : [];

    if (!exam.length) return;

    let correct = 0;
    let answered = 0;

    exam.forEach((exercise, index) => {
        const answerInput = document.getElementById(
            `exam-answer-${index}`
        );

        const result = document.getElementById(
            `exam-result-${index}`
        );

        const userAnswer = answerInput
            ? answerInput.value
            : "";

        const isCorrect =
            normalizeAnswer(userAnswer) ===
            normalizeAnswer(exercise.answer);

        if (userAnswer.trim()) {
            answered++;
        }

        if (isCorrect) {
            correct++;

            result.textContent = "✓ Верно";
            result.className = "answer-result correct";
        } else {
            result.textContent = "✗ Неверно";
            result.className = "answer-result incorrect";
        }
    });

    const percentage = Math.round(
        correct / exam.length * 100
    );

    const summary = document.getElementById("exam-summary");

    summary.innerHTML = `
        <div class="card exam-result-card">
            <h2>Результат экзамена</h2>

            <p>
                Правильных ответов:
                <strong>${correct} из ${exam.length}</strong>
            </p>

            <p>
                Отвечено заданий:
                <strong>${answered} из ${exam.length}</strong>
            </p>

            <h3>${percentage}%</h3>

            <p>
                ${percentage >= 90
                    ? "Отличный результат!"
                    : percentage >= 70
                        ? "Хорошая работа!"
                        : percentage >= 50
                            ? "Есть над чем поработать."
                            : "Стоит повторить теорию и попробовать ещё раз."}
            </p>
        </div>
    `;

    summary.scrollIntoView({ behavior: "smooth" });
}

// ==========================================
// РЕЖИМ 4 — ПРОДВИНУТЫЙ
// ==========================================

function renderAdvanced(lesson) {
    const advanced = Array.isArray(lesson.advanced)
        ? lesson.advanced
        : [];

    if (!advanced.length) {
        app.innerHTML = `
            ${renderModeHeader(
                "Продвинутый уровень",
                "Задачи повышенной сложности для углублённого изучения."
            )}

            <div class="empty-state">
                <h3>Продвинутые задачи готовятся</h3>
                <p>
                    Для этой темы пока нет отдельного набора
                    сложных заданий. Он будет добавлен позже.
                </p>
            </div>
        `;

        scrollToApp();
        return;
    }

    const advancedHTML = advanced.map((exercise, index) => `
        <article class="exercise-card">

            <p class="example-number">
                СЛОЖНАЯ ЗАДАЧА ${index + 1}
            </p>

            <h3>${escapeHTML(exercise.question)}</h3>

            <label for="advanced-solution-${index}">
                Полное решение:
            </label>

            <textarea
                class="solution-input"
                id="advanced-solution-${index}"
                placeholder="Распиши решение..."
            ></textarea>

            <label for="advanced-answer-${index}">
                Итоговый ответ:
            </label>

            <input
                class="answer-input"
                id="advanced-answer-${index}"
                type="text"
                placeholder="Введи ответ"
            >

            <button
                class="check-button"
                onclick="checkAnswer(${index}, 'advanced')">
                Проверить ответ
            </button>

            <p
                id="advanced-result-${index}"
                class="answer-result">
            </p>

            ${exercise.explanation ? `
                <details>
                    <summary>Показать решение</summary>
                    <p>${escapeHTML(exercise.explanation)}</p>
                </details>
            ` : ""}

        </article>
    `).join("");

    app.innerHTML = `
        ${renderModeHeader(
            "Продвинутый уровень",
            "Задачи для тех, кто хочет выйти за рамки стандартной программы."
        )}

        ${advancedHTML}
    `;

    restoreDrafts(advanced, "advanced");
    scrollToApp();
}

// ==========================================
// ПРОВЕРКА ОТВЕТОВ
// ==========================================

function checkAnswer(index, mode = "practice") {
    if (!currentLesson) return;

    let exercises = [];

    if (mode === "practice") {
        exercises = getExercises(currentLesson);
    } else if (mode === "advanced") {
        exercises = Array.isArray(currentLesson.advanced)
            ? currentLesson.advanced
            : [];
    }

    const exercise = exercises[index];

    if (!exercise) return;

    const answerInput = document.getElementById(
        `${mode}-answer-${index}`
    );

    const result = document.getElementById(
        `${mode}-result-${index}`
    );

    if (!answerInput || !result) return;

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

    const home = document.getElementById("home");

    if (home) {
        home.scrollIntoView({ behavior: "smooth" });
    }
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
