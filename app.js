// ============================================
// MATH ACADEMY 2.0 — ОСНОВНОЕ ПРИЛОЖЕНИЕ
// ============================================
(() => {
    "use strict";
    const app = document.getElementById("academyApp");
    const sidebar = document.getElementById("sidebar");
    const menuButton = document.getElementById("menuButton");
    const pageContainer = document.getElementById("pageContainer");
    if (!app || !sidebar || !pageContainer || !Array.isArray(window.MATH_COURSES) && typeof MATH_COURSES === "undefined") {
        console.error("MATH ACADEMY: не удалось загрузить необходимые элементы.");
        return;
    }
    const courses = MATH_COURSES;
    const STORAGE_KEY = "mathAcademy_v2_progress";
    let currentPage = "home";
    let currentCourse = null;
    let currentLesson = null;
    let examQuestions = [];
    let examFinished = false;
    let progress = loadProgress();
    // ========================================
    // СОХРАНЕНИЕ
    // ========================================
    function loadProgress() {
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
            return saved && typeof saved === "object"
                ? saved
                : { completed: [], answers: {}, solutions: {}, exams: 0 };
        } catch {
            return { completed: [], answers: {}, solutions: {}, exams: 0 };
        }
    }
    function saveProgress() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
        } catch (error) {
            console.error("Не удалось сохранить прогресс:", error);
        }
    }
    function isCompleted(id) {
        return progress.completed.includes(id);
    }
    function completeLesson(id) {
        if (!isCompleted(id)) {
            progress.completed.push(id);
            saveProgress();
        }
    }
    function totalLessons() {
        return courses.reduce((sum, course) => sum + course.lessons.length, 0);
    }
    function completedLessons() {
        return progress.completed.length;
    }
    function completionPercent() {
        const total = totalLessons();
        return total ? Math.round(completedLessons() / total * 100) : 0;
    }
    // ========================================
    // УТИЛИТЫ
    // ========================================
    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }
    function normalizeAnswer(value) {
        return String(value ?? "")
            .toLowerCase()
            .replace(/ё/g, "е")
            .replace(/\s+/g, "")
            .replace(/,/g, ".")
            .replace(/[−–]/g, "-")
            .replace(/×/g, "*")
            .replace(/·/g, "*")
            .replace(/²/g, "^2")
            .replace(/³/g, "^3")
            .replace(/−/g, "-")
            .replace(/°/g, "");
    }
    function answersMatch(userAnswer, correctAnswer) {
        const user = normalizeAnswer(userAnswer);
        const correct = normalizeAnswer(correctAnswer);
        if (!user || !correct) return false;
        if (user === correct) return true;
        const userParts = user.split(";").sort();
        const correctParts = correct.split(";").sort();
        return userParts.length === correctParts.length &&
            userParts.every((part, index) => part === correctParts[index]);
    }
    function allLessons() {
        return courses.flatMap(course =>
            course.lessons.map(lesson => ({
                ...lesson,
                courseId: course.id,
                courseTitle: course.title
            }))
        );
    }
    function findCourse(id) {
        return courses.find(course => course.id === id);
    }
    function findLesson(courseId, lessonId) {
        const course = findCourse(courseId);
        return course?.lessons.find(lesson => lesson.id === lessonId);
    }
    function button(label, action, className = "primary-button") {
        return `<button class="${className}" data-action="${escapeHTML(action)}">${escapeHTML(label)}</button>`;
    }
    function backButton(label = "Назад") {
        return `<button class="back-button" data-action="back">← ${escapeHTML(label)}</button>`;
    }
    function setPage(page) {
        currentPage = page;
        currentCourse = null;
        currentLesson = null;
        render();
    }
    // ========================================
    // НАВИГАЦИЯ
    // ========================================
    function updateNavigation() {
        document.querySelectorAll(".nav-link").forEach(link => {
            link.classList.toggle("active", link.dataset.page === currentPage);
        });
        sidebar.classList.remove("active");
    }
    if (menuButton) {
        menuButton.addEventListener("click", () => {
            sidebar.classList.toggle("active");
        });
    }
    document.querySelectorAll(".nav-link").forEach(link => {
        link.addEventListener("click", () => {
            setPage(link.dataset.page);
        });
    });
    document.querySelectorAll(".brand").forEach(link => {
        link.addEventListener("click", event => {
            event.preventDefault();
            setPage("home");
        });
    });
    // ========================================
    // ГЛАВНАЯ
    // ========================================
    function renderHome() {
        const courseCards = courses.map(course => {
            const count = course.lessons.length;
            const completed = course.lessons.filter(lesson => isCompleted(lesson.id)).length;
            const percent = count ? Math.round(completed / count * 100) : 0;
            return `
                <article class="course-card" data-action="course" data-id="${escapeHTML(course.id)}">
                    <div class="course-icon">${escapeHTML(course.icon)}</div>
                    <h3>${escapeHTML(course.title)}</h3>
                    <p>${escapeHTML(course.description)}</p>
                    <div class="course-meta">
                        <span>${count} уроков</span>
                        <span>${percent}%</span>
                    </div>
                    <div class="progress-track">
                        <div class="progress-fill" style="width:${percent}%"></div>
                    </div>
                </article>
            `;
        }).join("");
        pageContainer.innerHTML = `
            <section class="hero">
                <div class="hero-content">
                    <span class="hero-tag">ТВОЯ МАТЕМАТИЧЕСКАЯ ПЛАТФОРМА</span>
                    <h1>Математика.<br><span>На твоих условиях.</span></h1>
                    <p>
                        Изучай теорию, разбирай решения, тренируйся
                        и постепенно переходи к более сложным задачам.
                    </p>
                    <div class="hero-actions">
                        ${button("Открыть курсы", "courses")}
                        ${button("Мой прогресс", "progress", "secondary-button")}
                    </div>
                </div>
            </section>
            <section class="stats-grid">
                <div class="stat-card">
                    <div class="stat-label">Всего уроков</div>
                    <div class="stat-value">${totalLessons()}</div>
                    <div class="stat-note">В текущей базе</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">Пройдено</div>
                    <div class="stat-value">${completedLessons()}</div>
                    <div class="stat-note">Завершённых уроков</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">Общий прогресс</div>
                    <div class="stat-value">${completionPercent()}%</div>
                    <div class="stat-note">По всем доступным урокам</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">Экзамены</div>
                    <div class="stat-value">${progress.exams || 0}</div>
                    <div class="stat-note">Завершённых попыток</div>
                </div>
            </section>
            <section class="section">
                <div class="section-heading">
                    <div>
                        <h2>Факультеты</h2>
                        <p>Выбери направление обучения</p>
                    </div>
                    ${button("Все курсы →", "courses", "small-button")}
                </div>
                <div class="course-grid">${courseCards}</div>
            </section>
        `;
    }
    // ========================================
    // КУРСЫ
    // ========================================
    function renderCourses() {
        pageContainer.innerHTML = `
            <div class="page-header">
                <div class="eyebrow">ОБУЧЕНИЕ</div>
                <h1 class="page-title">Факультеты</h1>
                <p class="page-description">
                    Выбери математическое направление.
                    В каждом факультете собраны отдельные темы и уроки.
                </p>
            </div>
            <div class="course-grid">
                ${courses.map(course => `
                    <article class="course-card"
                        data-action="course"
                        data-id="${escapeHTML(course.id)}">
                        <div class="course-icon">${escapeHTML(course.icon)}</div>
                        <h3>${escapeHTML(course.title)}</h3>
                        <p>${escapeHTML(course.description)}</p>
                        <div class="course-meta">
                            <span>${course.lessons.length} уроков</span>
                            <span>${course.lessons.filter(lesson => isCompleted(lesson.id)).length} пройдено</span>
                        </div>
                    </article>
                `).join("")}
            </div>
        `;
    }
    function renderCourse(courseId) {
        const course = findCourse(courseId);
        if (!course) {
            setPage("courses");
            return;
        }
        currentCourse = courseId;
        const lessonCards = course.lessons.map((lesson, index) => `
            <article class="lesson-card"
                data-action="lesson"
                data-course="${escapeHTML(course.id)}"
                data-id="${escapeHTML(lesson.id)}">
                <div class="lesson-number">${index + 1}</div>
                <div class="lesson-info">
                    <h3>${escapeHTML(lesson.title)}</h3>
                    <p>${escapeHTML(lesson.level)}</p>
                </div>
                <span class="lesson-status">
                    ${isCompleted(lesson.id) ? "✓ Пройдено" : "Открыть →"}
                </span>
            </article>
        `).join("");
        pageContainer.innerHTML = `
            ${backButton("К факультетам")}
            <div class="page-header">
                <div class="eyebrow">${escapeHTML(course.title)}</div>
                <h1 class="page-title">${escapeHTML(course.title)}</h1>
                <p class="page-description">${escapeHTML(course.description)}</p>
            </div>
            ${
                course.lessons.length
                    ? `<div class="lesson-list">${lessonCards}</div>`
                    : `<div class="empty-state">
                        <h3>Материалы пока не добавлены</h3>
                        <p>В этой версии курса ещё нет уроков.</p>
                    </div>`
            }
        `;
        currentPage = "course";
        updateNavigation();
    }
    // ========================================
    // УРОК
    // ========================================
    function renderLesson(courseId, lessonId) {
        const course = findCourse(courseId);
        const lesson = findLesson(courseId, lessonId);
        if (!course || !lesson) {
            setPage("courses");
            return;
        }
        currentCourse = courseId;
        currentLesson = lessonId;
        currentPage = "lesson";
        const examples = lesson.examples.map((example, index) => `
            <div class="example-box">
                <h4>ПРИМЕР ${index + 1}</h4>
                <p>${escapeHTML(example.question)}</p>
                <div class="example-solution">${escapeHTML(example.solution)}</div>
            </div>
        `).join("");
        const formulas = lesson.formulas.map(formula => `
            <div class="formula-box">${escapeHTML(formula)}</div>
        `).join("");
        const tasks = lesson.tasks.map((task, index) => {
            const savedAnswer = progress.answers[taskKey(lesson.id, index)] || "";
            const savedSolution = progress.solutions[taskKey(lesson.id, index)] || "";
            return `
                <div class="task-card">
                    <h4>ЗАДАНИЕ ${index + 1}</h4>
                    <p>${escapeHTML(task.q)}</p>
                    <label>
                        <span class="stat-label">Твоё решение</span>
                        <textarea
                            class="solution-input"
                            data-solution="${index}"
                            placeholder="Распиши решение здесь...">${escapeHTML(savedSolution)}</textarea>
                    </label>
                    <label>
                        <span class="stat-label">Итоговый ответ</span>
                        <input
                            class="task-input"
                            data-answer="${index}"
                            value="${escapeHTML(savedAnswer)}"
                            placeholder="Введи ответ">
                    </label>
                    <div class="task-actions">
                        ${button("Проверить", `check:${index}`, "small-button")}
                        <span class="feedback" id="feedback-${index}"></span>
                    </div>
                </div>
            `;
        }).join("");
        pageContainer.innerHTML = `
            ${backButton("К списку уроков")}
            <div class="page-header">
                <div class="eyebrow">${escapeHTML(course.title)} · ${escapeHTML(lesson.level)}</div>
                <h1 class="page-title">${escapeHTML(lesson.title)}</h1>
                <p class="page-description">Изучи теорию, разберись в примерах и выполни задания.</p>
            </div>
            <div class="lesson-layout">
                <div>
                    <section class="content-panel">
                        <h2>01. Теория</h2>
                        <div>${lesson.theory}</div>
                    </section>
                    <section class="content-panel section">
                        <h2>02. Основные формулы</h2>
                        ${formulas}
                    </section>
                    <section class="content-panel section">
                        <h2>03. Разобранные примеры</h2>
                        ${examples}
                    </section>
                    <section class="content-panel section">
                        <h2>04. Практика</h2>
                        <p>Записывай ход решения и вводи окончательный ответ отдельно.</p>
                        ${tasks}
                    </section>
                    <section class="content-panel section">
                        <h2>05. Задача повышенной сложности</h2>
                        <div class="task-card">
                            <h4>CHALLENGE</h4>
                            <p>${escapeHTML(lesson.advanced.q)}</p>
                            <textarea class="solution-input" id="advancedSolution"
                                placeholder="Распиши решение...">${escapeHTML(progress.solutions[lesson.id + ":advanced"] || "")}</textarea>
                            <input class="task-input" id="advancedAnswer"
                                placeholder="Итоговый ответ"
                                value="${escapeHTML(progress.answers[lesson.id + ":advanced"] || "")}">
                            <div class="task-actions">
                                ${button("Проверить", "check-advanced", "small-button")}
                                <span id="advancedFeedback" class="feedback"></span>
                            </div>
                            <div id="advancedExplanation" hidden>
                                <div class="notice">${escapeHTML(lesson.advanced.explanation)}</div>
                            </div>
                        </div>
                    </section>
                    <div class="hero-actions">
                        ${button(
                            isCompleted(lesson.id) ? "Урок завершён ✓" : "Отметить урок завершённым",
                            "complete-lesson"
                        )}
                    </div>
                </div>
                <aside class="content-panel">
                    <h2>Прогресс урока</h2>
                    <p>Урок: ${isCompleted(lesson.id) ? "завершён" : "в процессе"}</p>
                    <div class="progress-track">
                        <div class="progress-fill" style="width:${isCompleted(lesson.id) ? 100 : 0}%"></div>
                    </div>
                    <h3>Структура</h3>
                    <p>01 — Теория</p>
                    <p>02 — Формулы</p>
                    <p>03 — Примеры</p>
                    <p>04 — Практика</p>
                    <p>05 — Сложная задача</p>
                </aside>
            </div>
        `;
        updateNavigation();
    }
    function taskKey(lessonId, index) {
        return lessonId + ":" + index;
    }
    // ========================================
    // ПРОВЕРКА ЗАДАНИЙ
    // ========================================
    function saveTaskInputs(lesson) {
        lesson.tasks.forEach((task, index) => {
            const answerInput = document.querySelector(`[data-answer="${index}"]`);
            const solutionInput = document.querySelector(`[data-solution="${index}"]`);
            const key = taskKey(lesson.id, index);
            if (answerInput) {
                progress.answers[key] = answerInput.value;
            }
            if (solutionInput) {
                progress.solutions[key] = solutionInput.value;
            }
        });
        const advancedAnswer = document.getElementById("advancedAnswer");
        const advancedSolution = document.getElementById("advancedSolution");
        if (advancedAnswer) {
            progress.answers[lesson.id + ":advanced"] = advancedAnswer.value;
        }
        if (advancedSolution) {
            progress.solutions[lesson.id + ":advanced"] = advancedSolution.value;
        }
        saveProgress();
    }
    function checkTask(index) {
        const lesson = findLesson(currentCourse, currentLesson);
        if (!lesson) return;
        const task = lesson.tasks[index];
        const input = document.querySelector(`[data-answer="${index}"]`);
        const solution = document.querySelector(`[data-solution="${index}"]`);
        const feedback = document.getElementById(`feedback-${index}`);
        if (!task || !input || !feedback) return;
        const value = input.value.trim();
        if (!value) {
            feedback.textContent = "Сначала введи ответ.";
            feedback.className = "feedback incorrect";
            return;
        }
        progress.answers[taskKey(lesson.id, index)] = value;
        if (solution) {
            progress.solutions[taskKey(lesson.id, index)] = solution.value;
        }
        saveProgress();
        if (answersMatch(value, task.a)) {
            feedback.textContent = "✓ Верно!";
            feedback.className = "feedback correct";
        } else {
            feedback.textContent = "Пока неверно. Проверь вычисления.";
            feedback.className = "feedback incorrect";
        }
    }
    function checkAdvanced() {
        const lesson = findLesson(currentCourse, currentLesson);
        if (!lesson) return;
        const answer = document.getElementById("advancedAnswer");
        const solution = document.getElementById("advancedSolution");
        const feedback = document.getElementById("advancedFeedback");
        const explanation = document.getElementById("advancedExplanation");
        if (!answer || !feedback) return;
        progress.answers[lesson.id + ":advanced"] = answer.value;
        progress.solutions[lesson.id + ":advanced"] = solution?.value || "";
        saveProgress();
        if (answersMatch(answer.value, lesson.advanced.a)) {
            feedback.textContent = "✓ Правильно!";
            feedback.className = "feedback correct";
            explanation.hidden = false;
        } else {
            feedback.textContent = "Ответ не совпадает. Попробуй ещё.";
            feedback.className = "feedback incorrect";
        }
    }
    // ========================================
    // ПРОГРЕСС
    // ========================================
    function renderProgress() {
        const percent = completionPercent();
        const rows = courses.map(course => {
            const total = course.lessons.length;
            const done = course.lessons.filter(lesson => isCompleted(lesson.id)).length;
            const value = total ? Math.round(done / total * 100) : 0;
            return `
                <div class="stat-card">
                    <h3>${escapeHTML(course.icon)} ${escapeHTML(course.title)}</h3>
                    <div class="course-meta">
                        <span>${done} из ${total}</span>
                        <span>${value}%</span>
                    </div>
                    <div class="progress-track">
                        <div class="progress-fill" style="width:${value}%"></div>
                    </div>
                </div>
            `;
        }).join("");
        pageContainer.innerHTML = `
            <div class="page-header">
                <div class="eyebrow">ТВОИ РЕЗУЛЬТАТЫ</div>
                <h1 class="page-title">Мой прогресс</h1>
                <p class="page-description">Следи за тем, как продвигается обучение.</p>
            </div>
            <div class="content-panel">
                <div class="stat-label">ОБЩЕЕ ВЫПОЛНЕНИЕ</div>
                <div class="progress-large">${percent}%</div>
                <div class="progress-track">
                    <div class="progress-fill" style="width:${percent}%"></div>
                </div>
                <p style="margin-top:12px">
                    Пройдено ${completedLessons()} из ${totalLessons()} доступных уроков.
                </p>
            </div>
            <section class="section">
                <div class="section-heading">
                    <h2>По факультетам</h2>
                </div>
                <div class="stats-grid">${rows}</div>
            </section>
            <section class="section">
                ${button("Сбросить прогресс", "reset-progress", "secondary-button")}
            </section>
        `;
    }
    // ========================================
    // ЭКЗАМЕН
    // ========================================
    function renderExam() {
        pageContainer.innerHTML = `
            <div class="page-header">
                <div class="eyebrow">ПРОВЕРКА ЗНАНИЙ</div>
                <h1 class="page-title">Экзамены</h1>
                <p class="page-description">
                    Проверь знания на случайной подборке вопросов из доступных уроков.
                </p>
            </div>
            <div class="content-panel">
                <h2>Тренировочный экзамен</h2>
                <p>Вопросы будут выбраны случайным образом из базы заданий.</p>
                <p style="margin-top:12px">Количество вопросов: 10</p>
                <div class="hero-actions">
                    ${button("Начать экзамен", "start-exam")}
                </div>
            </div>
        `;
    }
    function startExam() {
        const pool = allLessons().flatMap(lesson =>
            lesson.tasks.map(task => ({
                ...task,
                lessonTitle: lesson.title,
                lessonId: lesson.id
            }))
        );
        if (pool.length < 1) {
            pageContainer.innerHTML = `<div class="empty-state">Нет доступных экзаменационных вопросов.</div>`;
            return;
        }
        examQuestions = [...pool]
            .sort(() => Math.random() - 0.5)
            .slice(0, Math.min(10, pool.length));
        examFinished = false;
        pageContainer.innerHTML = `
            ${backButton("К экзаменам")}
            <div class="page-header">
                <div class="eyebrow">ТРЕНИРОВОЧНЫЙ ТЕСТ</div>
                <h1 class="page-title">Экзамен</h1>
                <p class="page-description">Ответь на все вопросы и проверь результат.</p>
            </div>
            <div id="examQuestions">
                ${examQuestions.map((question, index) => `
                    <div class="exam-question">
                        <div class="stat-label">ВОПРОС ${index + 1} · ${escapeHTML(question.lessonTitle)}</div>
                        <p>${escapeHTML(question.q)}</p>
                        <input class="task-input" data-exam-answer="${index}" placeholder="Твой ответ">
                    </div>
                `).join("")}
            </div>
            <div class="hero-actions">
                ${button("Завершить экзамен", "finish-exam")}
            </div>
            <div id="examResult"></div>
        `;
        currentPage = "exam-active";
        updateNavigation();
    }
    function finishExam() {
        if (examFinished) return;
        let correct = 0;
        examQuestions.forEach((question, index) => {
            const input = document.querySelector(`[data-exam-answer="${index}"]`);
            if (input && answersMatch(input.value, question.a)) {
                correct++;
            }
        });
        examFinished = true;
        progress.exams = (progress.exams || 0) + 1;
        saveProgress();
        const result = document.getElementById("examResult");
        if (result) {
            result.innerHTML = `
                <div class="content-panel section">
                    <div class="eyebrow">РЕЗУЛЬТАТ</div>
                    <div class="progress-large">${correct} / ${examQuestions.length}</div>
                    <p>Правильных ответов: ${correct}</p>
                    <p>Результат: ${Math.round(correct / examQuestions.length * 100)}%</p>
                    ${button("Вернуться к экзаменам", "exam", "secondary-button")}
                </div>
            `;
        }
        document.querySelectorAll("[data-exam-answer]").forEach(input => {
            input.disabled = true;
        });
    }
    // ========================================
    // ПРОДВИНУТЫЙ УРОВЕНЬ
    // ========================================
    function renderAdvanced() {
        const lessons = allLessons();
        pageContainer.innerHTML = `
            <div class="page-header">
                <div class="eyebrow">CHALLENGE MODE</div>
                <h1 class="page-title">Продвинутый уровень</h1>
                <p class="page-description">
                    Дополнительные задачи повышенной сложности по изученным темам.
                </p>
            </div>
            ${
                lessons.length
                    ? `<div class="lesson-list">
                        ${lessons.map(lesson => `
                            <article class="lesson-card"
                                data-action="lesson"
                                data-course="${escapeHTML(lesson.courseId)}"
                                data-id="${escapeHTML(lesson.id)}">
                                <div class="lesson-number">✦</div>
                                <div class="lesson-info">
                                    <h3>${escapeHTML(lesson.advanced.q)}</h3>
                                    <p>${escapeHTML(lesson.courseTitle)} · ${escapeHTML(lesson.title)}</p>
                                </div>
                                <span class="lesson-status">Открыть →</span>
                            </article>
                        `).join("")}
                    </div>`
                    : `<div class="empty-state">Пока нет доступных задач.</div>`
            }
        `;
    }
    // ========================================
    // ОБРАБОТЧИКИ ДЕЙСТВИЙ
    // ========================================
    pageContainer.addEventListener("click", event => {
        const target = event.target.closest("[data-action]");
        if (!target) return;
        const action = target.dataset.action;
        const id = target.dataset.id;
        if (action === "home") {
            setPage("home");
        } else if (action === "courses") {
            setPage("courses");
        } else if (action === "progress") {
            setPage("progress");
        } else if (action === "exam") {
            setPage("exam");
        } else if (action === "advanced") {
            setPage("advanced");
        } else if (action === "course") {
            renderCourse(id);
        } else if (action === "lesson") {
            renderLesson(target.dataset.course, id);
        } else if (action === "back") {
            if (currentPage === "lesson" && currentCourse) {
                renderCourse(currentCourse);
            } else {
                setPage("courses");
            }
        } else if (action.startsWith("check:")) {
            checkTask(Number(action.split(":")[1]));
        } else if (action === "check-advanced") {
            checkAdvanced();
        } else if (action === "complete-lesson") {
            if (currentLesson) {
                const lesson = findLesson(currentCourse, currentLesson);
                if (lesson) {
                    saveTaskInputs(lesson);
                    completeLesson(currentLesson);
                    renderLesson(currentCourse, currentLesson);
                }
            }
        } else if (action === "start-exam") {
            startExam();
        } else if (action === "finish-exam") {
            finishExam();
        } else if (action === "reset-progress") {
            if (confirm("Точно сбросить весь прогресс и сохранённые решения?")) {
                progress = {
                    completed: [],
                    answers: {},
                    solutions: {},
                    exams: 0
                };
                saveProgress();
                renderProgress();
            }
        }
    });
    // ========================================
    // СОХРАНЕНИЕ ЧЕРНОВИКОВ
    // ========================================
    pageContainer.addEventListener("input", event => {
        const target = event.target;
        if (target.matches("[data-answer]")) {
            const index = target.dataset.answer;
            const key = taskKey(currentLesson, index);
            progress.answers[key] = target.value;
            saveProgress();
        }
        if (target.matches("[data-solution]")) {
            const index = target.dataset.solution;
            const key = taskKey(currentLesson, index);
            progress.solutions[key] = target.value;
            saveProgress();
        }
        if (target.id === "advancedAnswer") {
            progress.answers[currentLesson + ":advanced"] = target.value;
            saveProgress();
        }
        if (target.id === "advancedSolution") {
            progress.solutions[currentLesson + ":advanced"] = target.value;
            saveProgress();
        }
    });
    // ========================================
    // ОТРИСОВКА
    // ========================================
    function render() {
        updateNavigation();
        switch (currentPage) {
            case "home":
                renderHome();
                break;
            case "courses":
                renderCourses();
                break;
            case "progress":
                renderProgress();
                break;
            case "exam":
                renderExam();
                break;
            case "advanced":
                renderAdvanced();
                break;
            default:
                renderHome();
        }
    }
    // ========================================
    // ЗАПУСК
    // ========================================
    render();
})();
