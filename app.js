
// =============================================
// MATH ACADEMY — APP.JS
// Основная логика приложения
// =============================================

(() => {
    "use strict";

    const app = document.getElementById("pageContainer");
    const sidebar = document.getElementById("sidebar");
    const menuButton = document.getElementById("menuButton");
    const breadcrumbs = document.getElementById("breadcrumbs");
    const streakValue = document.getElementById("streakValue");

    if (!app || typeof MATH_COURSES === "undefined") {
        console.error("MATH ACADEMY: не найдена учебная база или контейнер приложения.");
        return;
    }

    const STORAGE_KEY = "mathAcademyProgress_v1";

    let currentPage = "home";
    let currentCourse = null;
    let currentLesson = null;
    let examQuestions = [];
    let examAnswers = {};

    function loadProgress() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
                completed: [],
                answers: {},
                drafts: {},
                streak: 0,
                lastVisit: null,
                totalCorrect: 0
            };
        } catch {
            return {
                completed: [],
                answers: {},
                drafts: {},
                streak: 0,
                lastVisit: null,
                totalCorrect: 0
            };
        }
    }

    let progress = loadProgress();

    function saveProgress() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
        updateStreak();
    }

    function updateStreak() {
        const today = new Date().toISOString().slice(0, 10);
        const yesterday = new Date(Date.now() - 86400000)
            .toISOString().slice(0, 10);

        if (progress.lastVisit !== today) {
            if (progress.lastVisit !== yesterday) {
                progress.streak = 0;
            }

            progress.streak++;
            progress.lastVisit = today;
            localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
        }

        if (streakValue) {
            streakValue.textContent = progress.streak || 0;
        }
    }

    updateStreak();

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);
    }

    function normalizeAnswer(value) {
        return String(value ?? "")
            .toLowerCase()
            .replace(/ё/g, "е")
            .replace(/\s+/g, "")
            .replace(/,/g, ".")
            .replace(/−/g, "-")
            .replace(/[°]/g, "")
            .replace(/[()]/g, "")
            .replace(/×/g, "*")
            .replace(/·/g, "*")
            .replace(/²/g, "^2")
            .replace(/√/g, "sqrt");
    }

    function answersMatch(userAnswer, correctAnswer) {
        const user = normalizeAnswer(userAnswer);
        const correct = normalizeAnswer(correctAnswer);

        if (!user || !correct) return false;
        if (user === correct) return true;

        const userParts = user.split(/[;|]/).sort();
        const correctParts = correct.split(/[;|]/).sort();

        return userParts.length === correctParts.length &&
            userParts.every((part, index) => part === correctParts[index]);
    }

    function getAllLessons() {
        return MATH_COURSES.flatMap(course =>
            course.lessons.map(lesson => ({
                ...lesson,
                courseId: course.id,
                courseTitle: course.title
            }))
        );
    }

    function getLesson(courseId, lessonId) {
        const course = MATH_COURSES.find(item => item.id === courseId);
        if (!course) return null;

        const lesson = course.lessons.find(item => item.id === lessonId);
        if (!lesson) return null;

        return { course, lesson };
    }

    function isCompleted(lessonId) {
        return progress.completed.includes(lessonId);
    }

    function markCompleted(lessonId) {
        if (!isCompleted(lessonId)) {
            progress.completed.push(lessonId);
            saveProgress();
        }
    }

    function getTotalLessons() {
        return getAllLessons().length;
    }

    function getCompletionPercent() {
        const total = getTotalLessons();
        if (!total) return 0;

        return Math.round(
            progress.completed.length / total * 100
        );
    }

    function setPage(page) {
        currentPage = page;

        document.querySelectorAll(".nav-item").forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.page === page
            );
        });

        if (sidebar) sidebar.classList.remove("active");

        const names = {
            home: "Главная",
            courses: "Все курсы",
            progress: "Мой прогресс",
            exam: "Экзамен",
            advanced: "Продвинутый уровень"
        };

        if (breadcrumbs) {
            breadcrumbs.textContent = names[page] || "Обучение";
        }

        if (page === "home") renderHome();
        if (page === "courses") renderCourses();
        if (page === "progress") renderProgress();
        if (page === "exam") renderExam();
        if (page === "advanced") renderAdvanced();
    }

    function renderHome() {
        const completed = progress.completed.length;
        const total = getTotalLessons();
        const percent = getCompletionPercent();

        const recommended = getAllLessons()
            .find(lesson => !isCompleted(lesson.id));

        app.innerHTML = `
            <section class="hero">
                <div class="hero-content">
                    <span class="hero-label">ТВОЯ МАТЕМАТИЧЕСКАЯ АКАДЕМИЯ</span>
                    <h1>Математика начинается здесь.</h1>
                    <p>
                        Изучай теорию, решай задачи, проверяй свои знания
                        и постепенно выходи на новый уровень.
                    </p>
                    <button class="btn" id="startLearning">
                        Начать обучение →
                    </button>
                </div>
            </section>

            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-label">Завершено уроков</div>
                    <div class="stat-value">${completed}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">Всего уроков в базе</div>
                    <div class="stat-value">${total}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">Общий прогресс</div>
                    <div class="stat-value">${percent}%</div>
                </div>
            </div>

            <div class="section-heading">
                <h2>Продолжить обучение</h2>
            </div>

            ${recommended ? `
                <div class="card">
                    <span class="badge">Рекомендуемый урок</span>
                    <h3 style="margin-top:12px">
                        ${escapeHTML(recommended.title)}
                    </h3>
                    <p style="margin:7px 0 17px">
                        ${escapeHTML(recommended.courseTitle)}
                        · ${escapeHTML(recommended.level)}
                    </p>
                    <button class="btn" id="continueLesson">
                        Открыть урок →
                    </button>
                </div>
            ` : `
                <div class="card">
                    <h3>Все доступные уроки завершены!</h3>
                    <p>Можешь повторить материалы или перейти к продвинутым задачам.</p>
                </div>
            `}

            <div class="section-heading">
                <h2>Факультеты</h2>
                <button class="btn btn-secondary" id="allCourses">
                    Все курсы →
                </button>
            </div>

            <div class="grid">
                ${MATH_COURSES.slice(0, 6).map(course =>
                    courseCard(course)
                ).join("")}
            </div>
        `;

        document.getElementById("startLearning")
            .addEventListener("click", () => setPage("courses"));

        document.getElementById("allCourses")
            .addEventListener("click", () => setPage("courses"));

        const continueButton = document.getElementById("continueLesson");

        if (continueButton && recommended) {
            continueButton.addEventListener("click", () => {
                openLesson(recommended.courseId, recommended.id);
            });
        }

        bindCourseCards();
    }

    function courseCard(course) {
        const completed = course.lessons.filter(lesson =>
            isCompleted(lesson.id)
        ).length;

        const total = course.lessons.length;

        return `
            <div class="card course-card"
                 data-course="${escapeHTML(course.id)}">
                <div class="course-icon">${escapeHTML(course.icon)}</div>
                <h3>${escapeHTML(course.title)}</h3>
                <p>${escapeHTML(course.description)}</p>
                <div class="course-count">
                    ${total ? `${completed} / ${total} уроков завершено` : "Материалы готовятся"}
                </div>
            </div>
        `;
    }

    function bindCourseCards() {
        document.querySelectorAll("[data-course]").forEach(card => {
            card.addEventListener("click", () => {
                openCourse(card.dataset.course);
            });
        });
    }

    function renderCourses() {
        app.innerHTML = `
            <h1>Все курсы</h1>
            <p class="page-description">
                Выбери факультет и изучай математику по темам.
            </p>

            <div class="toolbar">
                <input class="search-input"
                       id="courseSearch"
                       placeholder="Поиск факультета или урока...">
            </div>

            <div class="grid" id="courseGrid">
                ${MATH_COURSES.map(course => courseCard(course)).join("")}
            </div>
        `;

        bindCourseCards();

        document.getElementById("courseSearch")
            .addEventListener("input", event => {
                const query = event.target.value.toLowerCase();

                document.querySelectorAll(".course-card")
                    .forEach(card => {
                        const course = MATH_COURSES.find(item =>
                            item.id === card.dataset.course
                        );

                        const searchable = [
                            course.title,
                            course.description,
                            ...course.lessons.map(lesson => lesson.title)
                        ].join(" ").toLowerCase();

                        card.style.display =
                            searchable.includes(query) ? "" : "none";
                    });
            });
    }

    function openCourse(courseId) {
        const course = MATH_COURSES.find(item => item.id === courseId);
        if (!course) return;

        currentCourse = course;
        currentPage = "course";

        if (breadcrumbs) {
            breadcrumbs.textContent = course.title;
        }

        app.innerHTML = `
            <button class="btn btn-secondary" id="backCourses">
                ← Все курсы
            </button>

            <div class="lesson-header" style="margin-top:25px">
                <div class="course-icon">${escapeHTML(course.icon)}</div>
                <h1>${escapeHTML(course.title)}</h1>
                <p class="page-description">
                    ${escapeHTML(course.description)}
                </p>
            </div>

            <div class="section-heading">
                <h2>Программа обучения</h2>
                <span class="badge">${course.lessons.length} уроков</span>
            </div>

            ${course.lessons.length ? `
                <div class="lesson-list">
                    ${course.lessons.map((lesson, index) => `
                        <div class="lesson-item"
                             data-lesson="${escapeHTML(lesson.id)}">
                            <div>
                                <h3>
                                    <span class="lesson-number">${index + 1}.</span>
                                    ${escapeHTML(lesson.title)}
                                </h3>
                                <p>${escapeHTML(lesson.level)}</p>
                            </div>
                            <span class="lesson-status">
                                ${isCompleted(lesson.id) ? "✓ Завершён" : "Открыть →"}
                            </span>
                        </div>
                    `).join("")}
                </div>
            ` : `
                <div class="empty-state">
                    <h3>Учебная программа в разработке</h3>
                    <p>В этом факультете пока нет опубликованных уроков.</p>
                </div>
            `}
        `;

        document.getElementById("backCourses")
            .addEventListener("click", () => setPage("courses"));

        document.querySelectorAll("[data-lesson]").forEach(item => {
            item.addEventListener("click", () => {
                openLesson(courseId, item.dataset.lesson);
            });
        });
    }

    function openLesson(courseId, lessonId) {
        const result = getLesson(courseId, lessonId);
        if (!result) return;

        currentCourse = result.course;
        currentLesson = result.lesson;
        currentPage = "lesson";

        if (breadcrumbs) {
            breadcrumbs.textContent =
                `${result.course.title} / ${result.lesson.title}`;
        }

        renderLesson();
    }

    function renderLesson() {
        const lesson = currentLesson;
        const course = currentCourse;

        app.innerHTML = `
            <div class="lesson-header">
                <button class="btn btn-secondary" id="backToCourse">
                    ← ${escapeHTML(course.title)}
                </button>

                <div style="margin-top:24px">
                    <span class="badge">${escapeHTML(lesson.level)}</span>
                    <span class="badge badge-green">
                        ${isCompleted(lesson.id) ? "Завершён" : "В процессе"}
                    </span>
                </div>

                <h1>${escapeHTML(lesson.title)}</h1>
                <p class="page-description">
                    Изучи теорию, посмотри примеры и реши задания.
                </p>
            </div>

            <div class="lesson-section">
                <h2>1. Теория</h2>

                ${lesson.theory.map(section => `
                    <div style="margin-bottom:20px">
                        <h3>${escapeHTML(section.heading)}</h3>
                        <p>${escapeHTML(section.text)}</p>
                    </div>
                `).join("")}
            </div>

            <div class="lesson-section">
                <h2>2. Формулы</h2>

                ${lesson.formulas.map(formula => `
                    <div class="formula">${escapeHTML(formula)}</div>
                `).join("")}
            </div>

            <div class="lesson-section">
                <h2>3. Разобранные примеры</h2>

                ${lesson.examples.map((example, index) => `
                    <div class="example">
                        <strong>Пример ${index + 1}</strong>
                        <p>${escapeHTML(example.question)}</p>
                        <p><strong>Решение:</strong></p>
                        <p>${escapeHTML(example.solution)}</p>
                        <p><strong>Ответ:</strong> ${escapeHTML(example.answer)}</p>
                    </div>
                `).join("")}
            </div>

            <div class="lesson-section">
                <h2>4. Практика</h2>
                <p>Записывай полное решение и отдельно вводи ответ.</p>

                <div id="tasksContainer">
                    ${lesson.tasks.map((task, index) =>
                        taskHTML(task, index, lesson.id)
                    ).join("")}
                </div>

                <div style="margin-top:20px">
                    <button class="btn" id="checkAll">
                        Проверить все ответы
                    </button>
                </div>

                <div id="practiceResult" style="margin-top:15px"></div>
            </div>

            <div class="lesson-section">
                <h2>5. Продвинутые задачи</h2>

                ${lesson.advanced.map((task, index) => `
                    <div class="task">
                        <span class="badge badge-yellow">
                            Повышенная сложность
                        </span>

                        <p class="task-question" style="margin-top:12px">
                            ${escapeHTML(task.q)}
                        </p>

                        <textarea class="advanced-solution"
                            placeholder="Распиши решение задачи..."></textarea>

                        <button class="btn btn-secondary advanced-toggle"
                            data-index="${index}"
                            style="margin-top:12px">
                            Показать объяснение
                        </button>

                        <div class="advanced-explanation"
                             id="advanced-${index}"
                             hidden>
                            <p style="margin-top:13px">
                                ${escapeHTML(task.explanation)}
                            </p>
                            <p><strong>Ответ: ${escapeHTML(task.a)}</strong></p>
                        </div>
                    </div>
                `).join("")}
            </div>

            <div style="display:flex;gap:10px;flex-wrap:wrap">
                <button class="btn btn-success" id="completeLesson">
                    ✓ Завершить урок
                </button>

                <button class="btn btn-secondary" id="returnCourse">
                    Вернуться к программе
                </button>
            </div>
        `;

        document.getElementById("backToCourse")
            .addEventListener("click", () => openCourse(course.id));

        document.getElementById("returnCourse")
            .addEventListener("click", () => openCourse(course.id));

        document.getElementById("checkAll")
            .addEventListener("click", checkAllTasks);

        document.getElementById("completeLesson")
            .addEventListener("click", () => {
                markCompleted(lesson.id);
                renderLesson();
            });

        document.querySelectorAll(".advanced-toggle")
            .forEach(button => {
                button.addEventListener("click", () => {
                    const target = document.getElementById(
                        `advanced-${button.dataset.index}`
                    );

                    target.hidden = !target.hidden;
                    button.textContent = target.hidden
                        ? "Показать объяснение"
                        : "Скрыть объяснение";
                });
            });

        restoreDrafts();
        bindDraftSaving();
    }

    function taskHTML(task, index, lessonId) {
        const key = `${lessonId}_${index}`;
        const draft = progress.drafts[key] || "";
        const savedAnswer = progress.answers[key] || "";

        return `
            <div class="task" data-task-index="${index}">
                <p class="task-question">
                    Задание ${index + 1}. ${escapeHTML(task.q)}
                </p>

                <label class="stat-label">
                    Твоё решение:
                </label>

                <textarea class="solution-area"
                    data-draft="${key}"
                    placeholder="Распиши решение по шагам...">${escapeHTML(draft)}</textarea>

                <label class="stat-label"
                    style="display:block;margin-top:12px">
                    Итоговый ответ:
                </label>

                <input class="answer-input"
                    data-answer="${key}"
                    value="${escapeHTML(savedAnswer)}"
                    placeholder="Введи ответ">

                <div class="answer-feedback" id="feedback-${index}"></div>
            </div>
        `;
    }

    function restoreDrafts() {
        const lessonId = currentLesson.id;

        document.querySelectorAll("[data-answer]").forEach(input => {
            const key = input.dataset.answer;
            input.value = progress.answers[key] || "";
        });

        document.querySelectorAll("[data-draft]").forEach(area => {
            const key = area.dataset.draft;
            area.value = progress.drafts[key] || "";
        });
    }

    function bindDraftSaving() {
        document.querySelectorAll("[data-draft]").forEach(area => {
            area.addEventListener("input", () => {
                progress.drafts[area.dataset.draft] = area.value;
                localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
            });
        });

        document.querySelectorAll("[data-answer]").forEach(input => {
            input.addEventListener("input", () => {
                progress.answers[input.dataset.answer] = input.value;
                localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
            });
        });
    }

    function checkAllTasks() {
        const lesson = currentLesson;
        let correct = 0;

        lesson.tasks.forEach((task, index) => {
            const key = `${lesson.id}_${index}`;
            const input = document.querySelector(
                `[data-answer="${key}"]`
            );

            const feedback = document.getElementById(`feedback-${index}`);
            const userAnswer = input.value;

            if (answersMatch(userAnswer, task.a)) {
                correct++;

                feedback.textContent = "✓ Правильно!";
                feedback.className = "answer-feedback correct";
            } else {
                feedback.textContent = "✗ Пока неверно. Проверь вычисления.";
                feedback.className = "answer-feedback incorrect";
            }
        });

        progress.totalCorrect = (progress.totalCorrect || 0) + correct;
        saveProgress();

        const result = document.getElementById("practiceResult");

        result.innerHTML = `
            <div class="card">
                <h3>Результат проверки</h3>
                <p style="margin-top:8px">
                    Правильных ответов: ${correct} из ${lesson.tasks.length}
                </p>
                <div class="progress-track" style="margin-top:13px">
                    <div class="progress-fill"
                         style="width:${correct / lesson.tasks.length * 100}%">
                    </div>
                </div>
            </div>
        `;
    }

    function renderProgress() {
        const lessons = getAllLessons();
        const completed = progress.completed.length;
        const percent = getCompletionPercent();

        app.innerHTML = `
            <h1>Мой прогресс</h1>
            <p class="page-description">
                Здесь отображаются результаты твоего обучения.
            </p>

            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-label">Завершено уроков</div>
                    <div class="stat-value">${completed}</div>
                </div>

                <div class="stat-card">
                    <div class="stat-label">Общий прогресс</div>
                    <div class="stat-value">${percent}%</div>
                </div>

                <div class="stat-card">
                    <div class="stat-label">Верных ответов при проверках</div>
                    <div class="stat-value">${progress.totalCorrect || 0}</div>
                </div>
            </div>

            <div class="section-heading">
                <h2>Прогресс по факультетам</h2>
            </div>

            ${MATH_COURSES.map(course => {
                const count = course.lessons.filter(lesson =>
                    isCompleted(lesson.id)
                ).length;

                const total = course.lessons.length;
                const percent = total ? Math.round(count / total * 100) : 0;

                return `
                    <div class="card" style="margin-bottom:12px">
                        <div style="display:flex;justify-content:space-between;gap:10px">
                            <strong>${escapeHTML(course.title)}</strong>
                            <span>${count}/${total}</span>
                        </div>

                        <div class="progress-track" style="margin-top:13px">
                            <div class="progress-fill"
                                 style="width:${percent}%">
                            </div>
                        </div>
                    </div>
                `;
            }).join("")}

            <div style="margin-top:25px">
                <button class="btn btn-secondary" id="resetProgress">
                    Сбросить весь прогресс
                </button>
            </div>
        `;

        document.getElementById("resetProgress")
            .addEventListener("click", () => {
                const confirmed = confirm(
                    "Точно сбросить весь прогресс и сохранённые решения?"
                );

                if (!confirmed) return;

                progress = {
                    completed: [],
                    answers: {},
                    drafts: {},
                    streak: 0,
                    lastVisit: null,
                    totalCorrect: 0
                };

                saveProgress();
                renderProgress();
            });
    }

    function renderAdvanced() {
        const tasks = getAllLessons().flatMap(lesson =>
            lesson.advanced.map(task => ({
                ...task,
                lessonTitle: lesson.title,
                courseTitle: lesson.courseTitle,
                courseId: lesson.courseId,
                lessonId: lesson.id
            }))
        );

        app.innerHTML = `
            <h1>Продвинутый уровень</h1>
            <p class="page-description">
                Задачи повышенной сложности из доступных курсов.
                Сначала попробуй решить самостоятельно.
            </p>

            ${tasks.length ? tasks.map((task, index) => `
                <div class="task">
                    <span class="badge badge-yellow">
                        ${escapeHTML(task.courseTitle)}
                    </span>

                    <p class="task-question" style="margin-top:13px">
                        ${index + 1}. ${escapeHTML(task.q)}
                    </p>

                    <p class="stat-label">
                        Тема: ${escapeHTML(task.lessonTitle)}
                    </p>

                    <textarea class="solution-area"
                        placeholder="Запиши ход решения..."></textarea>

                    <button class="btn btn-secondary advanced-global"
                        data-index="${index}"
                        style="margin-top:12px">
                        Открыть объяснение
                    </button>

                    <div id="global-advanced-${index}" hidden>
                        <p style="margin-top:13px">
                            ${escapeHTML(task.explanation)}
                        </p>
                        <strong>Ответ: ${escapeHTML(task.a)}</strong>
                    </div>
                </div>
            `).join("") : `
                <div class="empty-state">
                    <h3>Пока нет продвинутых задач</h3>
                </div>
            `}
        `;

        document.querySelectorAll(".advanced-global")
            .forEach(button => {
                button.addEventListener("click", () => {
                    const target = document.getElementById(
                        `global-advanced-${button.dataset.index}`
                    );

                    target.hidden = !target.hidden;

                    button.textContent = target.hidden
                        ? "Открыть объяснение"
                        : "Скрыть объяснение";
                });
            });
    }

    function renderExam() {
        const lessons = getAllLessons();

        examQuestions = lessons.flatMap(lesson =>
            lesson.tasks.map(task => ({
                ...task,
                lessonTitle: lesson.title,
                courseTitle: lesson.courseTitle
            }))
        );

        if (!examQuestions.length) {
            app.innerHTML = `
                <div class="empty-state">
                    <h3>Недостаточно заданий для экзамена</h3>
                </div>
            `;
            return;
        }

        examQuestions = examQuestions
            .sort(() => Math.random() - 0.5)
            .slice(0, Math.min(10, examQuestions.length));

        examAnswers = {};

        app.innerHTML = `
            <h1>Экзамен</h1>
            <p class="page-description">
                Проверь знания по разным разделам математики.
                В экзамене ${examQuestions.length} вопросов.
            </p>

            <div id="examContainer">
                ${examQuestions.map((question, index) => `
                    <div class="task">
                        <span class="badge">
                            ${escapeHTML(question.courseTitle)}
                        </span>

                        <p class="task-question" style="margin-top:12px">
                            ${index + 1}. ${escapeHTML(question.q)}
                        </p>

                        <input class="answer-input"
                            data-exam="${index}"
                            placeholder="Твой ответ">
                    </div>
                `).join("")}
            </div>

            <button class="btn" id="finishExam">
                Завершить экзамен
            </button>

            <div id="examResult" style="margin-top:20px"></div>
        `;

        document.querySelectorAll("[data-exam]").forEach(input => {
            input.addEventListener("input", () => {
                examAnswers[input.dataset.exam] = input.value;
            });
        });

        document.getElementById("finishExam")
            .addEventListener("click", finishExam);
    }

    function finishExam() {
        let correct = 0;

        examQuestions.forEach((question, index) => {
            if (answersMatch(examAnswers[index], question.a)) {
                correct++;
            }
        });

        const percent = Math.round(
            correct / examQuestions.length * 100
        );

        const result = document.getElementById("examResult");

        result.innerHTML = `
            <div class="card">
                <h2>Экзамен завершён</h2>
                <div class="stat-value">${correct}/${examQuestions.length}</div>
                <p style="margin-top:8px">
                    Результат: ${percent}%
                </p>

                <div class="progress-track" style="margin-top:15px">
                    <div class="progress-fill" style="width:${percent}%"></div>
                </div>

                <p style="margin-top:15px">
                    ${
                        percent >= 90 ? "Отличный результат!" :
                        percent >= 70 ? "Хорошая работа!" :
                        percent >= 50 ? "Есть хороший фундамент. Повтори ошибки." :
                        "Повтори теорию и попробуй ещё раз."
                    }
                </p>

                <button class="btn" id="newExam" style="margin-top:15px">
                    Новый экзамен
                </button>
            </div>
        `;

        progress.totalCorrect = (progress.totalCorrect || 0) + correct;
        saveProgress();

        document.getElementById("newExam")
            .addEventListener("click", renderExam);

        document.getElementById("finishExam").disabled = true;
    }

    // =============================================
    // НАВИГАЦИЯ
    // =============================================

    document.querySelectorAll(".nav-item").forEach(button => {
        button.addEventListener("click", () => {
            setPage(button.dataset.page);
        });
    });

    if (menuButton && sidebar) {
        menuButton.addEventListener("click", () => {
            sidebar.classList.toggle("active");
        });
    }

    // =============================================
    // ЗАПУСК
    // =============================================

    renderHome();

    console.log("MATH ACADEMY успешно запущена.");
})();
