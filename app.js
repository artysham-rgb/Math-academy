
// ============================================================
// MATH ACADEMY — ГЛАВНОЕ ПРИЛОЖЕНИЕ
// Версия 2.0
// Курсы • Уроки • Практика • Экзамены • Прогресс • Поиск
// ============================================================

(() => {
    "use strict";

    // --------------------------------------------------------
    // 1. ПОДКЛЮЧЕНИЕ ДАННЫХ
    // --------------------------------------------------------

    const DATA = window.MathAcademyData;
    const COURSES = Array.isArray(window.MATH_COURSES)
        ? window.MATH_COURSES
        : [];

    let root = document.getElementById("academyApp");

    if (!root) {
        root = document.createElement("div");
        root.id = "academyApp";
        document.body.appendChild(root);
    }

    if (!COURSES.length) {
        root.innerHTML = `
            <div style="padding:30px;font-family:Arial">
                <h2>Не удалось загрузить курсы</h2>
                <p>Проверь, что lessons.js подключён перед app.js.</p>
            </div>
        `;
        return;
    }

    // --------------------------------------------------------
    // 2. СОСТОЯНИЕ ПРИЛОЖЕНИЯ
    // --------------------------------------------------------

    const STORAGE_KEYS = {
        progress: "mathAcademyProgress",
        drafts: "mathAcademyDrafts",
        settings: "mathAcademySettings"
    };

    function readStorage(key, fallback) {
        try {
            const value = localStorage.getItem(key);
            return value ? JSON.parse(value) : fallback;
        } catch {
            return fallback;
        }
    }

    function writeStorage(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            console.warn("Не удалось сохранить данные:", error);
        }
    }

    const state = {
        page: "home",
        courseId: null,
        lessonId: null,
        search: "",
        grade: "all",
        menuOpen: false,
        showAnswers: {},
        feedback: {},
        progress: readStorage(STORAGE_KEYS.progress, {
            completed: [],
            attempts: 0,
            correct: 0,
            exams: []
        }),
        drafts: readStorage(STORAGE_KEYS.drafts, {}),
        exam: null,
        examResult: null
    };

    function saveProgress() {
        writeStorage(STORAGE_KEYS.progress, state.progress);
    }

    function saveDrafts() {
        writeStorage(STORAGE_KEYS.drafts, state.drafts);
    }

    // --------------------------------------------------------
    // 3. ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
    // --------------------------------------------------------

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);
    }

    function getCourse(id) {
        if (DATA && typeof DATA.getCourse === "function") {
            return DATA.getCourse(id);
        }

        return COURSES.find(course => course.id === id);
    }

    function getLesson(courseId, lessonId) {
        if (DATA && typeof DATA.getLesson === "function") {
            return DATA.getLesson(courseId, lessonId);
        }

        const course = getCourse(courseId);
        return course?.lessons?.find(lesson => lesson.id === lessonId);
    }

    function getAllLessons() {
        if (DATA && typeof DATA.getAllLessons === "function") {
            return DATA.getAllLessons();
        }

        return COURSES.flatMap(course =>
            (course.lessons || []).map(lesson => ({
                ...lesson,
                courseId: course.id,
                courseTitle: course.title
            }))
        );
    }

    function getTotalLessons() {
        return COURSES.reduce(
            (total, course) => total + (course.lessons || []).length,
            0
        );
    }

    function isCompleted(courseId, lessonId) {
        return state.progress.completed.includes(
            `${courseId}:${lessonId}`
        );
    }

    function completeLesson(courseId, lessonId) {
        const key = `${courseId}:${lessonId}`;

        if (!state.progress.completed.includes(key)) {
            state.progress.completed.push(key);
            saveProgress();
            render();
        }
    }

    function getCompletedCount() {
        return state.progress.completed.length;
    }

    function getPercent() {
        const total = getTotalLessons();

        if (!total) return 0;

        return Math.min(
            100,
            Math.round(getCompletedCount() / total * 100)
        );
    }

    function normalizeAnswer(value) {
        return String(value ?? "")
            .trim()
            .toLowerCase()
            .replace(/,/g, ".")
            .replace(/\s+/g, "")
            .replace(/−/g, "-")
            .replace(/×/g, "*")
            .replace(/·/g, "*");
    }

    function answersMatch(userAnswer, correctAnswer) {
        const user = normalizeAnswer(userAnswer);
        const correct = normalizeAnswer(correctAnswer);

        if (!user || !correct) return false;
        if (user === correct) return true;

        // Сравнение чисел.
        const userNumber = Number(user);
        const correctNumber = Number(correct);

        if (
            Number.isFinite(userNumber) &&
            Number.isFinite(correctNumber) &&
            Math.abs(userNumber - correctNumber) < 0.000001
        ) {
            return true;
        }

        // Сравнение простых дробей.
        function fraction(value) {
            const match = value.match(/^(-?\d+)\/(-?\d+)$/);
            if (!match) return null;

            const denominator = Number(match[2]);
            if (!denominator) return null;

            return Number(match[1]) / denominator;
        }

        const a = fraction(user);
        const b = fraction(correct);

        if (a !== null && b !== null) {
            return Math.abs(a - b) < 0.000001;
        }

        return false;
    }

    function getTaskQuestion(task) {
        if (typeof task === "string") return task;

        return task?.question ||
            task?.text ||
            task?.problem ||
            task?.title ||
            "Задание";
    }

    function getTaskAnswer(task) {
        if (typeof task === "string") return "";

        return task?.answer ??
            task?.correctAnswer ??
            task?.correct ??
            "";
    }

    function getTaskSolution(task) {
        if (typeof task === "string") return "";

        return task?.solution ||
            task?.explanation ||
            task?.hint ||
            "";
    }

    function getLessonKey(courseId, lessonId, index) {
        return `${courseId}:${lessonId}:task:${index}`;
    }

    function getDraft(key) {
        return state.drafts[key] || "";
    }

    function setDraft(key, value) {
        state.drafts[key] = value;
        saveDrafts();
    }

    function getCourseIcon(course) {
        const icons = {
            algebra: "∑",
            geometry: "△",
            trigonometry: "sin",
            analysis: "ƒ",
            "linear-algebra": "↗",
            probability: "◉",
            olympiad: "★",
            applied: "%"
        };

        return icons[course.id] || "π";
    }

    function getCourseDescription(course) {
        return course.description ||
            course.subtitle ||
            "Изучай теорию, разбирай примеры и решай задачи.";
    }

    function getCourseGrades(course) {
        if (Array.isArray(course.levels)) {
            return course.levels.join(", ");
        }

        return course.grade || "Разные уровни";
    }

    function getCourseLessonCount(course) {
        return (course.lessons || []).length;
    }

    // --------------------------------------------------------
    // 4. СТИЛИ ПРИЛОЖЕНИЯ
    // --------------------------------------------------------

    const style = document.createElement("style");

    style.textContent = `
        #academyApp {
            --ma-bg: #08090d;
            --ma-panel: #11131a;
            --ma-panel-2: #171a23;
            --ma-border: #292d39;
            --ma-text: #f3f4f8;
            --ma-muted: #9298a8;
            --ma-accent: #a7b8ff;
            --ma-accent-dark: #657fdb;
            --ma-green: #79d6a0;
            --ma-red: #ff8585;
            color: var(--ma-text);
            font-family: Inter, -apple-system, BlinkMacSystemFont,
                "Segoe UI", sans-serif;
            min-height: 100vh;
            background: var(--ma-bg);
            box-sizing: border-box;
        }

        #academyApp * {
            box-sizing: border-box;
        }

        #academyApp button,
        #academyApp input,
        #academyApp textarea,
        #academyApp select {
            font: inherit;
        }

        #academyApp button {
            cursor: pointer;
        }

        .ma-layout {
            display: grid;
            grid-template-columns: 260px minmax(0, 1fr);
            min-height: 100vh;
        }

        .ma-sidebar {
            background: #101219;
            border-right: 1px solid var(--ma-border);
            padding: 25px 17px;
            display: flex;
            flex-direction: column;
            gap: 25px;
            z-index: 20;
        }

        .ma-logo {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 3px 8px;
        }

        .ma-logo-icon {
            width: 43px;
            height: 43px;
            border-radius: 14px;
            background: #e7ebff;
            color: #141a32;
            display: grid;
            place-items: center;
            font-size: 24px;
            font-weight: 900;
        }

        .ma-logo-title {
            font-size: 17px;
            font-weight: 800;
            letter-spacing: .3px;
        }

        .ma-logo-subtitle {
            font-size: 11px;
            color: var(--ma-muted);
            margin-top: 3px;
        }

        .ma-nav-label {
            color: #747b8d;
            font-size: 10px;
            font-weight: 800;
            letter-spacing: 1.5px;
            padding: 0 11px;
            margin-bottom: 8px;
        }

        .ma-nav {
            display: flex;
            flex-direction: column;
            gap: 5px;
        }

        .ma-nav button {
            width: 100%;
            text-align: left;
            border: 0;
            background: transparent;
            color: #aeb4c3;
            border-radius: 11px;
            padding: 12px 13px;
            display: flex;
            align-items: center;
            gap: 12px;
            font-size: 13px;
            transition: .18s;
        }

        .ma-nav button:hover,
        .ma-nav button.active {
            color: white;
            background: #222735;
        }

        .ma-nav button.active {
            box-shadow: inset 3px 0 #a7b8ff;
        }

        .ma-nav-icon {
            width: 20px;
            text-align: center;
            font-size: 17px;
        }

        .ma-sidebar-bottom {
            margin-top: auto;
            padding: 15px;
            border: 1px solid var(--ma-border);
            border-radius: 15px;
            background: #171a23;
        }

        .ma-sidebar-bottom strong {
            font-size: 13px;
        }

        .ma-sidebar-bottom p {
            color: var(--ma-muted);
            font-size: 11px;
            line-height: 1.5;
            margin: 8px 0 12px;
        }

        .ma-main {
            min-width: 0;
            padding: 0 36px 55px;
        }

        .ma-topbar {
            height: 75px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            border-bottom: 1px solid var(--ma-border);
            gap: 15px;
            margin-bottom: 30px;
        }

        .ma-topbar-left {
            display: flex;
            align-items: center;
            gap: 13px;
        }

        .ma-breadcrumb {
            color: var(--ma-muted);
            font-size: 12px;
        }

        .ma-topbar-right {
            display: flex;
            align-items: center;
            gap: 12px;
        }

        .ma-menu-button {
            display: none;
            border: 1px solid var(--ma-border);
            color: white;
            background: var(--ma-panel);
            border-radius: 10px;
            width: 40px;
            height: 40px;
            font-size: 20px;
        }

        .ma-profile {
            width: 36px;
            height: 36px;
            border-radius: 50%;
            background: #dce3ff;
            color: #202945;
            display: grid;
            place-items: center;
            font-weight: 800;
        }

        .ma-container {
            max-width: 1250px;
            margin: 0 auto;
        }

        .ma-eyebrow {
            color: var(--ma-accent);
            text-transform: uppercase;
            font-size: 10px;
            letter-spacing: 2px;
            font-weight: 800;
            margin-bottom: 10px;
        }

        .ma-title {
            font-size: clamp(26px, 4vw, 39px);
            line-height: 1.15;
            letter-spacing: -1.2px;
            font-weight: 850;
            margin: 0;
        }

        .ma-subtitle {
            color: var(--ma-muted);
            font-size: 14px;
            line-height: 1.7;
            max-width: 650px;
            margin-top: 12px;
        }

        .ma-hero {
            padding: 31px;
            border-radius: 22px;
            border: 1px solid #34394a;
            background:
                radial-gradient(circle at 90% 15%, #35436a 0, transparent 35%),
                linear-gradient(120deg, #1a2030, #12151e 75%);
            margin-bottom: 25px;
            overflow: hidden;
        }

        .ma-hero .ma-title {
            max-width: 650px;
        }

        .ma-hero-bottom {
            display: flex;
            align-items: center;
            flex-wrap: wrap;
            gap: 12px;
            margin-top: 25px;
        }

        .ma-button {
            border: 1px solid var(--ma-border);
            background: #202431;
            color: white;
            padding: 11px 16px;
            border-radius: 10px;
            font-size: 12px;
            font-weight: 700;
            transition: .18s;
        }

        .ma-button:hover {
            background: #30374a;
            transform: translateY(-1px);
        }

        .ma-button.primary {
            background: #e4e9ff;
            color: #141a30;
            border-color: #e4e9ff;
        }

        .ma-button.primary:hover {
            background: white;
        }

        .ma-button.success {
            color: #0b2417;
            background: #9ce5b8;
            border-color: #9ce5b8;
        }

        .ma-button.small {
            padding: 8px 11px;
            font-size: 11px;
        }

        .ma-stats {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 13px;
            margin-bottom: 33px;
        }

        .ma-stat {
            border: 1px solid var(--ma-border);
            background: var(--ma-panel);
            padding: 18px;
            border-radius: 15px;
        }

        .ma-stat-label {
            color: var(--ma-muted);
            font-size: 11px;
        }

        .ma-stat-value {
            font-size: 25px;
            font-weight: 850;
            margin-top: 9px;
        }

        .ma-progress {
            height: 7px;
            background: #292e3b;
            border-radius: 10px;
            overflow: hidden;
            margin-top: 13px;
        }

        .ma-progress-fill {
            height: 100%;
            background: #a7b8ff;
            border-radius: inherit;
        }

        .ma-section-heading {
            display: flex;
            align-items: end;
            justify-content: space-between;
            gap: 15px;
            margin: 30px 0 17px;
        }

        .ma-section-heading h2 {
            font-size: 19px;
            margin: 0;
            font-weight: 800;
        }

        .ma-section-heading p {
            color: var(--ma-muted);
            font-size: 11px;
            margin: 6px 0 0;
        }

        .ma-course-grid {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 14px;
        }

        .ma-course-card {
            border: 1px solid var(--ma-border);
            background: var(--ma-panel);
            padding: 20px;
            border-radius: 16px;
            transition: .2s;
            cursor: pointer;
            min-width: 0;
        }

        .ma-course-card:hover {
            border-color: #626e91;
            background: #171b26;
            transform: translateY(-2px);
        }

        .ma-course-card-top {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 12px;
        }

        .ma-course-icon {
            width: 43px;
            height: 43px;
            display: grid;
            place-items: center;
            border-radius: 13px;
            background: #252d43;
            color: #dce4ff;
            font-size: 19px;
            font-weight: 800;
        }

        .ma-tag {
            background: #252a36;
            color: #b6bfd3;
            padding: 6px 9px;
            border-radius: 7px;
            font-size: 10px;
        }

        .ma-course-card h3 {
            font-size: 16px;
            margin: 17px 0 7px;
        }

        .ma-course-card p {
            color: var(--ma-muted);
            font-size: 12px;
            line-height: 1.6;
            min-height: 38px;
            margin: 0;
        }

        .ma-course-footer {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 10px;
            color: var(--ma-muted);
            font-size: 10px;
            margin-top: 17px;
            padding-top: 13px;
            border-top: 1px solid var(--ma-border);
        }

        .ma-search {
            width: 100%;
            max-width: 360px;
            border: 1px solid var(--ma-border);
            background: var(--ma-panel);
            color: white;
            border-radius: 10px;
            padding: 12px 14px;
            outline: none;
            font-size: 12px;
        }

        .ma-search:focus,
        .ma-input:focus,
        .ma-textarea:focus {
            border-color: #879bdc;
            box-shadow: 0 0 0 3px #879bdc22;
        }

        .ma-filter-row {
            display: flex;
            gap: 10px;
            flex-wrap: wrap;
            margin: 20px 0;
        }

        .ma-select {
            border: 1px solid var(--ma-border);
            background: var(--ma-panel);
            color: white;
            padding: 10px 12px;
            border-radius: 9px;
            font-size: 12px;
        }

        .ma-lesson-list {
            display: flex;
            flex-direction: column;
            gap: 10px;
        }

        .ma-lesson-card {
            display: flex;
            align-items: center;
            gap: 15px;
            padding: 17px;
            background: var(--ma-panel);
            border: 1px solid var(--ma-border);
            border-radius: 13px;
            cursor: pointer;
            transition: .18s;
        }

        .ma-lesson-card:hover {
            border-color: #69779f;
            background: #191d28;
        }

        .ma-lesson-number {
            width: 39px;
            height: 39px;
            flex: 0 0 39px;
            display: grid;
            place-items: center;
            border-radius: 11px;
            background: #252c40;
            color: #dce4ff;
            font-weight: 800;
        }

        .ma-lesson-info {
            flex: 1;
            min-width: 0;
        }

        .ma-lesson-info h3 {
            font-size: 13px;
            margin: 0 0 5px;
        }

        .ma-lesson-info p {
            font-size: 10px;
            color: var(--ma-muted);
            margin: 0;
        }

        .ma-check {
            color: var(--ma-green);
            font-size: 19px;
        }

        .ma-lesson-layout {
            display: grid;
            grid-template-columns: minmax(0, 1fr) 235px;
            gap: 20px;
            align-items: start;
        }

        .ma-lesson-content,
        .ma-lesson-aside {
            background: var(--ma-panel);
            border: 1px solid var(--ma-border);
            border-radius: 16px;
            padding: 22px;
        }

        .ma-lesson-aside {
            position: sticky;
            top: 20px;
        }

        .ma-aside-title {
            font-size: 12px;
            font-weight: 800;
            margin-bottom: 14px;
        }

        .ma-aside-link {
            display: block;
            color: var(--ma-muted);
            font-size: 11px;
            padding: 9px 0;
            text-decoration: none;
            border-bottom: 1px solid var(--ma-border);
        }

        .ma-aside-link:hover {
            color: white;
        }

        .ma-content-section {
            margin-bottom: 30px;
            scroll-margin-top: 20px;
        }

        .ma-content-section h2 {
            font-size: 18px;
            margin: 0 0 15px;
        }

        .ma-content-section h3 {
            font-size: 14px;
            margin: 15px 0 8px;
        }

        .ma-theory {
            color: #cbd0dc;
            font-size: 13px;
            line-height: 1.85;
        }

        .ma-theory p {
            margin: 0 0 12px;
        }

        .ma-theory ul,
        .ma-theory ol {
            padding-left: 22px;
        }

        .ma-formula {
            padding: 14px;
            background: #1b2030;
            border: 1px solid #343d57;
            border-radius: 10px;
            margin: 9px 0;
            color: #e1e7ff;
            font-size: 13px;
            line-height: 1.6;
        }

        .ma-example {
            padding: 15px;
            background: #151923;
            border: 1px solid var(--ma-border);
            border-radius: 11px;
            margin: 10px 0;
        }

        .ma-example strong {
            display: block;
            font-size: 12px;
            margin-bottom: 8px;
        }

        .ma-example p {
            color: #bfc5d2;
            font-size: 12px;
            line-height: 1.7;
            margin: 5px 0;
        }

        .ma-task {
            padding: 17px;
            border: 1px solid var(--ma-border);
            background: #151821;
            border-radius: 12px;
            margin: 12px 0;
        }

        .ma-task-top {
            display: flex;
            justify-content: space-between;
            gap: 10px;
            margin-bottom: 11px;
        }

        .ma-task-number {
            color: var(--ma-accent);
            font-size: 10px;
            font-weight: 800;
        }

        .ma-task-question {
            font-size: 13px;
            line-height: 1.7;
            margin-bottom: 13px;
        }

        .ma-input,
        .ma-textarea {
            width: 100%;
            color: white;
            background: #0d1017;
            border: 1px solid #343a49;
            border-radius: 9px;
            padding: 11px 12px;
            outline: none;
            font-size: 12px;
        }

        .ma-textarea {
            resize: vertical;
            min-height: 105px;
            line-height: 1.6;
            margin-top: 9px;
        }

        .ma-solution-label {
            display: block;
            color: var(--ma-muted);
            font-size: 10px;
            margin-top: 13px;
        }

        .ma-task-actions {
            display: flex;
            align-items: center;
            flex-wrap: wrap;
            gap: 9px;
            margin-top: 12px;
        }

        .ma-feedback {
            font-size: 11px;
            margin-top: 10px;
            line-height: 1.6;
        }

        .ma-feedback.correct {
            color: var(--ma-green);
        }

        .ma-feedback.incorrect {
            color: var(--ma-red);
        }

        .ma-solution {
            margin-top: 12px;
            border-left: 3px solid #879bdc;
            padding: 10px 13px;
            color: #c5ccdd;
            background: #1a2030;
            border-radius: 0 8px 8px 0;
            font-size: 11px;
            line-height: 1.7;
        }

        .ma-empty {
            padding: 35px;
            border: 1px dashed #3a4050;
            border-radius: 14px;
            text-align: center;
            color: var(--ma-muted);
            font-size: 13px;
        }

        .ma-exam-question {
            margin: 13px 0;
            padding: 16px;
            border: 1px solid var(--ma-border);
            background: var(--ma-panel);
            border-radius: 12px;
        }

        .ma-exam-question p {
            font-size: 13px;
            line-height: 1.6;
        }

        .ma-result {
            border: 1px solid #465b50;
            background: #15241d;
            padding: 22px;
            border-radius: 15px;
            margin: 20px 0;
        }

        .ma-result h2 {
            color: #a7e8bd;
        }

        .ma-overlay {
            display: none;
        }

        @media (max-width: 900px) {
            .ma-layout {
                grid-template-columns: 220px minmax(0, 1fr);
            }

            .ma-main {
                padding-left: 22px;
                padding-right: 22px;
            }

            .ma-lesson-layout {
                grid-template-columns: 1fr;
            }

            .ma-lesson-aside {
                position: static;
            }
        }

        @media (max-width: 680px) {
            .ma-layout {
                display: block;
            }

            .ma-sidebar {
                position: fixed;
                left: -285px;
                top: 0;
                bottom: 0;
                width: 265px;
                transition: left .22s ease;
                box-shadow: 15px 0 40px #0008;
            }

            .ma-sidebar.open {
                left: 0;
            }

            .ma-overlay.open {
                display: block;
                position: fixed;
                inset: 0;
                background: #0009;
                z-index: 15;
            }

            .ma-menu-button {
                display: block;
            }

            .ma-main {
                padding: 0 15px 35px;
            }

            .ma-topbar {
                height: 65px;
                margin-bottom: 20px;
            }

            .ma-course-grid {
                grid-template-columns: 1fr;
            }

            .ma-stats {
                grid-template-columns: 1fr;
            }

            .ma-hero {
                padding: 23px;
            }

            .ma-title {
                font-size: 27px;
            }

            .ma-lesson-content,
            .ma-lesson-aside {
                padding: 16px;
            }

            .ma-section-heading {
                align-items: start;
                flex-direction: column;
            }

            .ma-search {
                max-width: 100%;
            }
        }
    `;

    document.head.appendChild(style);

    // --------------------------------------------------------
    // 5. ОСНОВНАЯ РАЗМЕТКА
    // --------------------------------------------------------

    function renderShell() {
        root.innerHTML = `
            <div class="ma-overlay" id="maOverlay"
                data-action="close-menu"></div>

            <div class="ma-layout">
                <aside class="ma-sidebar" id="maSidebar">

                    <div class="ma-logo">
                        <div class="ma-logo-icon">∑</div>
                        <div>
                            <div class="ma-logo-title">MATH ACADEMY</div>
                            <div class="ma-logo-subtitle">
                                Твоя математическая платформа
                            </div>
                        </div>
                    </div>

                    <div>
                        <div class="ma-nav-label">ОБУЧЕНИЕ</div>
                        <nav class="ma-nav">
                            <button data-action="home">
                                <span class="ma-nav-icon">⌂</span>
                                Главная
                            </button>

                            <button data-action="courses">
                                <span class="ma-nav-icon">▦</span>
                                Все курсы
                            </button>

                            <button data-action="practice">
                                <span class="ma-nav-icon">✎</span>
                                Практика
                            </button>

                            <button data-action="exam">
                                <span class="ma-nav-icon">▤</span>
                                Экзамен
                            </button>
                        </nav>
                    </div>

                    <div>
                        <div class="ma-nav-label">МОЙ РЕЗУЛЬТАТ</div>
                        <nav class="ma-nav">
                            <button data-action="progress">
                                <span class="ma-nav-icon">◷</span>
                                Мой прогресс
                            </button>
                        </nav>
                    </div>

                    <div>
                        <div class="ma-nav-label">ФАКУЛЬТЕТЫ</div>
                        <nav class="ma-nav">
                            ${COURSES.map(course => `
                                <button data-course="${escapeHTML(course.id)}">
                                    <span class="ma-nav-icon">
                                        ${escapeHTML(getCourseIcon(course))}
                                    </span>
                                    ${escapeHTML(course.title)}
                                </button>
                            `).join("")}
                        </nav>
                    </div>

                    <div class="ma-sidebar-bottom">
                        <strong>Учись каждый день</strong>
                        <p>
                            Регулярная практика помогает лучше понимать
                            математику и увереннее решать задачи.
                        </p>
                        <div class="ma-progress">
                            <div class="ma-progress-fill"
                                style="width:${getPercent()}%">
                            </div>
                        </div>
                    </div>
                </aside>

                <main class="ma-main">
                    <header class="ma-topbar">
                        <div class="ma-topbar-left">
                            <button class="ma-menu-button"
                                data-action="toggle-menu"
                                aria-label="Открыть меню">☰</button>
                            <div class="ma-breadcrumb" id="maBreadcrumb">
                                MATH ACADEMY / ГЛАВНАЯ
                            </div>
                        </div>

                        <div class="ma-topbar-right">
                            <div class="ma-profile">M</div>
                        </div>
                    </header>

                    <div class="ma-container" id="maContent"></div>
                </main>
            </div>
        `;

        render();
    }

    // --------------------------------------------------------
    // 6. НАВИГАЦИЯ
    // --------------------------------------------------------

    function navigate(page) {
        state.page = page;
        state.courseId = null;
        state.lessonId = null;
        state.exam = null;
        state.examResult = null;
        closeMenu();
        render();
    }

    function openCourse(courseId) {
        const course = getCourse(courseId);
        if (!course) return;

        state.page = "course";
        state.courseId = courseId;
        state.lessonId = null;
        closeMenu();
        render();
    }

    function openLesson(courseId, lessonId) {
        const lesson = getLesson(courseId, lessonId);
        if (!lesson) return;

        state.page = "lesson";
        state.courseId = courseId;
        state.lessonId = lessonId;
        closeMenu();
        render();
    }

    function closeMenu() {
        state.menuOpen = false;

        document.getElementById("maSidebar")
            ?.classList.remove("open");

        document.getElementById("maOverlay")
            ?.classList.remove("open");
    }

    function toggleMenu() {
        state.menuOpen = !state.menuOpen;

        document.getElementById("maSidebar")
            ?.classList.toggle("open", state.menuOpen);

        document.getElementById("maOverlay")
            ?.classList.toggle("open", state.menuOpen);
    }

    function updateBreadcrumb() {
        const element = document.getElementById("maBreadcrumb");
        if (!element) return;

        const course = getCourse(state.courseId);
        const lesson = getLesson(state.courseId, state.lessonId);

        const labels = {
            home: "ГЛАВНАЯ",
            courses: "ВСЕ КУРСЫ",
            course: course?.title || "КУРС",
            lesson: lesson?.title || "УРОК",
            practice: "ПРАКТИКА",
            exam: "ЭКЗАМЕН",
            progress: "МОЙ ПРОГРЕСС"
        };

        element.textContent = `MATH ACADEMY / ${labels[state.page]}`;
    }

    // --------------------------------------------------------
    // 7. ГЛАВНАЯ СТРАНИЦА
    // --------------------------------------------------------

    function renderHome() {
        return `
            <section class="ma-hero">
                <div class="ma-eyebrow">ТВОЯ МАТЕМАТИЧЕСКАЯ ПЛАТФОРМА</div>
                <h1 class="ma-title">
                    Математика начинается<br>
                    с понимания.
                </h1>
                <p class="ma-subtitle">
                    Изучай темы последовательно, разбирай решения,
                    тренируйся и отслеживай свой прогресс.
                </p>

                <div class="ma-hero-bottom">
                    <button class="ma-button primary"
                        data-action="courses">
                        Перейти к курсам →
                    </button>

                    <button class="ma-button"
                        data-action="practice">
                        Начать практику
                    </button>
                </div>
            </section>

            <div class="ma-stats">
                <div class="ma-stat">
                    <div class="ma-stat-label">Завершено уроков</div>
                    <div class="ma-stat-value">
                        ${getCompletedCount()}
                    </div>
                </div>

                <div class="ma-stat">
                    <div class="ma-stat-label">Всего уроков сейчас</div>
                    <div class="ma-stat-value">
                        ${getTotalLessons()}
                    </div>
                </div>

                <div class="ma-stat">
                    <div class="ma-stat-label">Общий прогресс</div>
                    <div class="ma-stat-value">${getPercent()}%</div>
                    <div class="ma-progress">
                        <div class="ma-progress-fill"
                            style="width:${getPercent()}%">
                        </div>
                    </div>
                </div>
            </div>

            <div class="ma-section-heading">
                <div>
                    <h2>Твои факультеты</h2>
                    <p>Выбери направление обучения</p>
                </div>

                <button class="ma-button small"
                    data-action="courses">
                    Все курсы →
                </button>
            </div>

            <div class="ma-course-grid">
                ${COURSES.map(renderCourseCard).join("")}
            </div>
        `;
    }

    // --------------------------------------------------------
    // 8. КАРТОЧКА КУРСА
    // --------------------------------------------------------

    function renderCourseCard(course) {
        return `
            <article class="ma-course-card"
                data-course="${escapeHTML(course.id)}"
                role="button"
                tabindex="0">

                <div class="ma-course-card-top">
                    <div class="ma-course-icon">
                        ${escapeHTML(getCourseIcon(course))}
                    </div>

                    <span class="ma-tag">
                        ${getCourseLessonCount(course)} уроков
                    </span>
                </div>

                <h3>${escapeHTML(course.title)}</h3>

                <p>${escapeHTML(getCourseDescription(course))}</p>

                <div class="ma-course-footer">
                    <span>Уровни: ${escapeHTML(getCourseGrades(course))}</span>
                    <span>Открыть →</span>
                </div>
            </article>
        `;
    }

    // --------------------------------------------------------
    // 9. ВСЕ КУРСЫ И ПОИСК
    // --------------------------------------------------------

    function renderCourses() {
        const query = state.search.toLowerCase().trim();

        const filtered = COURSES.filter(course => {
            const text = [
                course.title,
                getCourseDescription(course),
                getCourseGrades(course)
            ].join(" ").toLowerCase();

            return !query || text.includes(query);
        });

        return `
            <div class="ma-eyebrow">ОБУЧЕНИЕ</div>
            <h1 class="ma-title">Все курсы</h1>
            <p class="ma-subtitle">
                Выбирай направление и переходи к изучению тем.
            </p>

            <div class="ma-filter-row">
                <input class="ma-search"
                    id="maSearch"
                    type="search"
                    placeholder="Поиск по курсам..."
                    value="${escapeHTML(state.search)}">
            </div>

            <div class="ma-course-grid">
                ${filtered.map(renderCourseCard).join("")}
            </div>

            ${filtered.length ? "" : `
                <div class="ma-empty">
                    По твоему запросу ничего не найдено.
                </div>
            `}
        `;
    }

    // --------------------------------------------------------
    // 10. СТРАНИЦА КУРСА
    // --------------------------------------------------------

    function renderCourse() {
        const course = getCourse(state.courseId);

        if (!course) {
            return `<div class="ma-empty">Курс не найден.</div>`;
        }

        const lessons = course.lessons || [];

        return `
            <div class="ma-eyebrow">ФАКУЛЬТЕТ</div>
            <h1 class="ma-title">${escapeHTML(course.title)}</h1>
            <p class="ma-subtitle">
                ${escapeHTML(getCourseDescription(course))}
            </p>

            <div class="ma-stats" style="margin-top:25px">
                <div class="ma-stat">
                    <div class="ma-stat-label">Количество уроков</div>
                    <div class="ma-stat-value">${lessons.length}</div>
                </div>

                <div class="ma-stat">
                    <div class="ma-stat-label">Уровни</div>
                    <div class="ma-stat-value"
                        style="font-size:18px">
                        ${escapeHTML(getCourseGrades(course))}
                    </div>
                </div>

                <div class="ma-stat">
                    <div class="ma-stat-label">Завершено</div>
                    <div class="ma-stat-value">
                        ${lessons.filter(lesson =>
                            isCompleted(course.id, lesson.id)
                        ).length}
                    </div>
                </div>
            </div>

            <div class="ma-section-heading">
                <div>
                    <h2>Программа курса</h2>
                    <p>Выбери урок для начала обучения</p>
                </div>
            </div>

            <div class="ma-lesson-list">
                ${lessons.map((lesson, index) => {
                    const done = isCompleted(course.id, lesson.id);

                    return `
                        <article class="ma-lesson-card"
                            data-lesson="${escapeHTML(lesson.id)}"
                            data-course="${escapeHTML(course.id)}"
                            role="button"
                            tabindex="0">

                            <div class="ma-lesson-number">
                                ${index + 1}
                            </div>

                            <div class="ma-lesson-info">
                                <h3>${escapeHTML(lesson.title)}</h3>
                                <p>
                                    ${escapeHTML(lesson.difficulty || "Урок")}
                                    · ${escapeHTML(lesson.duration || 25)} минут
                                    ${lesson.grade
                                        ? ` · Класс ${escapeHTML(lesson.grade)}`
                                        : ""}
                                </p>
                            </div>

                            ${done
                                ? `<span class="ma-check">✓</span>`
                                : `<span style="color:#858da0">→</span>`
                            }
                        </article>
                    `;
                }).join("")}
            </div>
        `;
    }

    // --------------------------------------------------------
    // 11. ТЕОРИЯ И ФОРМУЛЫ
    // --------------------------------------------------------

    function renderTheory(lesson) {
        const theory = lesson.theory || lesson.description ||
            "Материал этого урока пока не добавлен.";

        return `
            <section class="ma-content-section" id="theory">
                <h2>1. Теория</h2>
                <div class="ma-theory">${theory}</div>
            </section>
        `;
    }

    function renderFormulas(lesson) {
        const formulas = lesson.formulas || [];

        if (!formulas.length) return "";

        return `
            <section class="ma-content-section" id="formulas">
                <h2>2. Формулы и обозначения</h2>

                ${formulas.map(formula => {
                    if (typeof formula === "string") {
                        return `
                            <div class="ma-formula">
                                ${escapeHTML(formula)}
                            </div>
                        `;
                    }

                    return `
                        <div class="ma-formula">
                            <strong>
                                ${escapeHTML(formula.title || formula.name || "")}
                            </strong>
                            <div>
                                ${escapeHTML(formula.formula || formula.text || "")}
                            </div>
                            ${formula.description
                                ? `<p>${escapeHTML(formula.description)}</p>`
                                : ""}
                        </div>
                    `;
                }).join("")}
            </section>
        `;
    }

    // --------------------------------------------------------
    // 12. ПРИМЕРЫ С РЕШЕНИЯМИ
    // --------------------------------------------------------

    function renderExamples(lesson) {
        const examples = lesson.examples || [];

        if (!examples.length) return "";

        return `
            <section class="ma-content-section" id="examples">
                <h2>3. Разобранные примеры</h2>

                ${examples.map((example, index) => {
                    if (typeof example === "string") {
                        return `
                            <div class="ma-example">
                                <strong>Пример ${index + 1}</strong>
                                <p>${escapeHTML(example)}</p>
                            </div>
                        `;
                    }

                    return `
                        <div class="ma-example">
                            <strong>
                                ${escapeHTML(example.title || `Пример ${index + 1}`)}
                            </strong>

                            ${example.question
                                ? `<p><b>Задача:</b> ${escapeHTML(example.question)}</p>`
                                : ""}

                            ${example.solution
                                ? `<p><b>Решение:</b> ${escapeHTML(example.solution)}</p>`
                                : ""}

                            ${example.answer !== undefined
                                ? `<p><b>Ответ:</b> ${escapeHTML(example.answer)}</p>`
                                : ""}
                        </div>
                    `;
                }).join("")}
            </section>
        `;
    }

    // --------------------------------------------------------
    // 13. ПРАКТИЧЕСКИЕ ЗАДАНИЯ
    // --------------------------------------------------------

    function renderTasks(lesson, courseId) {
        const tasks = lesson.tasks || [];

        if (!tasks.length) {
            return `
                <section class="ma-content-section" id="practice">
                    <h2>4. Практика</h2>
                    <div class="ma-empty">
                        Задания для этого урока пока не добавлены.
                    </div>
                </section>
            `;
        }

        return `
            <section class="ma-content-section" id="practice">
                <h2>4. Практика</h2>

                <p class="ma-subtitle">
                    Реши задачу самостоятельно. Запиши ход решения
                    в большое поле, а итоговый ответ — отдельно.
                </p>

                ${tasks.map((task, index) => {
                    const key = getLessonKey(courseId, lesson.id, index);
                    const answerKey = `${key}:answer`;
                    const solutionKey = `${key}:solution`;
                    const feedback = state.feedback[key];

                    return `
                        <div class="ma-task">
                            <div class="ma-task-top">
                                <span class="ma-task-number">
                                    ЗАДАНИЕ ${index + 1}
                                </span>

                                <span class="ma-tag">
                                    ${task.difficulty
                                        ? escapeHTML(task.difficulty)
                                        : "Практика"}
                                </span>
                            </div>

                            <div class="ma-task-question">
                                ${escapeHTML(getTaskQuestion(task))}
                            </div>

                            <label class="ma-solution-label">
                                Твоё решение
                            </label>

                            <textarea
                                class="ma-textarea"
                                data-draft="${escapeHTML(solutionKey)}"
                                placeholder="Распиши решение по шагам..."
                            >${escapeHTML(getDraft(solutionKey))}</textarea>

                            <label class="ma-solution-label">
                                Итоговый ответ
                            </label>

                            <input
                                class="ma-input"
                                data-draft="${escapeHTML(answerKey)}"
                                placeholder="Введи ответ..."
                                value="${escapeHTML(getDraft(answerKey))}">

                            <div class="ma-task-actions">
                                <button class="ma-button primary small"
                                    data-action="check-answer"
                                    data-task-index="${index}"
                                    data-course="${escapeHTML(courseId)}"
                                    data-lesson="${escapeHTML(lesson.id)}">
                                    Проверить ответ
                                </button>

                                <button class="ma-button small"
                                    data-action="show-solution"
                                    data-task-index="${index}"
                                    data-course="${escapeHTML(courseId)}"
                                    data-lesson="${escapeHTML(lesson.id)}">
                                    Показать решение
                                </button>
                            </div>

                            ${feedback ? `
                                <div class="ma-feedback ${feedback.correct
                                    ? "correct" : "incorrect"}">
                                    ${escapeHTML(feedback.message)}
                                </div>
                            ` : ""}

                            ${state.showAnswers[key] ? `
                                <div class="ma-solution">
                                    <strong>Разбор:</strong><br>
                                    ${escapeHTML(getTaskSolution(task) ||
                                        "Подробное решение пока не добавлено.")}
                                    ${getTaskAnswer(task) !== ""
                                        ? `<br><br><b>Ответ:</b> ${escapeHTML(getTaskAnswer(task))}`
                                        : ""}
                                </div>
                            ` : ""}
                        </div>
                    `;
                }).join("")}
            </section>
        `;
    }

    // --------------------------------------------------------
    // 14. ДОПОЛНИТЕЛЬНАЯ СЛОЖНАЯ ЗАДАЧА
    // --------------------------------------------------------

    function renderAdvanced(lesson, courseId) {
        const advanced = lesson.advanced;

        if (!advanced) return "";

        const question = typeof advanced === "string"
            ? advanced
            : advanced.question || advanced.title || "";

        const solution = typeof advanced === "string"
            ? ""
            : advanced.solution || advanced.explanation || "";

        const answer = typeof advanced === "string"
            ? ""
            : advanced.answer ?? "";

        const key = `${courseId}:${lesson.id}:advanced`;

        return `
            <section class="ma-content-section" id="advanced">
                <h2>5. Задача повышенной сложности</h2>

                <div class="ma-task">
                    <div class="ma-task-number">
                        ADVANCED
                    </div>

                    <p class="ma-task-question">
                        ${escapeHTML(question)}
                    </p>

                    <label class="ma-solution-label">
                        Подробное решение
                    </label>

                    <textarea
                        class="ma-textarea"
                        data-draft="${escapeHTML(key + ":solution")}"
                        placeholder="Попробуй решить самостоятельно..."
                    >${escapeHTML(getDraft(key + ":solution"))}</textarea>

                    <label class="ma-solution-label">
                        Ответ
                    </label>

                    <input class="ma-input"
                        data-draft="${escapeHTML(key + ":answer")}"
                        placeholder="Итоговый ответ"
                        value="${escapeHTML(getDraft(key + ":answer"))}">

                    <div class="ma-task-actions">
                        <button class="ma-button primary small"
                            data-action="check-advanced"
                            data-course="${escapeHTML(courseId)}"
                            data-lesson="${escapeHTML(lesson.id)}">
                            Проверить
                        </button>

                        <button class="ma-button small"
                            data-action="show-advanced"
                            data-course="${escapeHTML(courseId)}"
                            data-lesson="${escapeHTML(lesson.id)}">
                            Разбор решения
                        </button>
                    </div>

                    ${state.feedback[key] ? `
                        <div class="ma-feedback ${state.feedback[key].correct
                            ? "correct" : "incorrect"}">
                            ${escapeHTML(state.feedback[key].message)}
                        </div>
                    ` : ""}

                    ${state.showAnswers[key] ? `
                        <div class="ma-solution">
                            ${escapeHTML(solution || "Решение пока не добавлено.")}
                            ${answer !== ""
                                ? `<br><br><b>Ответ:</b> ${escapeHTML(answer)}`
                                : ""}
                        </div>
                    ` : ""}
                </div>
            </section>
        `;
    }

    // --------------------------------------------------------
    // 15. СТРАНИЦА УРОКА
    // --------------------------------------------------------

    function renderLesson() {
        const course = getCourse(state.courseId);
        const lesson = getLesson(state.courseId, state.lessonId);

        if (!course || !lesson) {
            return `<div class="ma-empty">Урок не найден.</div>`;
        }

        const done = isCompleted(course.id, lesson.id);

        return `
            <div class="ma-eyebrow">
                ${escapeHTML(course.title)}
            </div>

            <h1 class="ma-title">
                ${escapeHTML(lesson.title)}
            </h1>

            <p class="ma-subtitle">
                ${escapeHTML(lesson.description ||
                    "Изучи теорию, разбери примеры и закрепи материал практикой.")}
            </p>

            <div class="ma-hero-bottom" style="margin:20px 0">
                <button class="ma-button"
                    data-action="back-course">
                    ← Назад к курсу
                </button>

                <button class="ma-button ${done ? "success" : "primary"}"
                    data-action="complete-lesson"
                    data-course="${escapeHTML(course.id)}"
                    data-lesson="${escapeHTML(lesson.id)}">
                    ${done ? "✓ Урок завершён" : "Отметить как завершённый"}
                </button>
            </div>

            <div class="ma-lesson-layout">
                <div class="ma-lesson-content">
                    ${renderTheory(lesson)}
                    ${renderFormulas(lesson)}
                    ${renderExamples(lesson)}
                    ${renderTasks(lesson, course.id)}
                    ${renderAdvanced(lesson, course.id)}
                </div>

                <aside class="ma-lesson-aside">
                    <div class="ma-aside-title">
                        Содержание урока
                    </div>

                    <a class="ma-aside-link" href="#theory">1. Теория</a>
                    <a class="ma-aside-link" href="#formulas">2. Формулы</a>
                    <a class="ma-aside-link" href="#examples">3. Примеры</a>
                    <a class="ma-aside-link" href="#practice">4. Практика</a>
                    <a class="ma-aside-link" href="#advanced">5. Сложная задача</a>

                    <div class="ma-progress">
                        <div class="ma-progress-fill"
                            style="width:${done ? 100 : 0}%">
                        </div>
                    </div>

                    <p style="font-size:10px;color:var(--ma-muted)">
                        ${done ? "Урок завершён" : "Урок ещё не завершён"}
                    </p>
                </aside>
            </div>
        `;
    }

    // --------------------------------------------------------
    // 16. ПРОВЕРКА ОТВЕТОВ
    // --------------------------------------------------------

    function checkTask(courseId, lessonId, index) {
        const lesson = getLesson(courseId, lessonId);
        const task = lesson?.tasks?.[index];

        if (!task) return;

        const key = getLessonKey(courseId, lessonId, index);
        const answerKey = `${key}:answer`;
        const userAnswer = getDraft(answerKey);
        const correctAnswer = getTaskAnswer(task);

        if (correctAnswer === "") {
            state.feedback[key] = {
                correct: false,
                message: "Для этого задания пока не задан правильный ответ."
            };
            render();
            return;
        }

        const correct = answersMatch(userAnswer, correctAnswer);

        state.progress.attempts++;

        if (correct) {
            state.progress.correct++;
        }

        saveProgress();

        state.feedback[key] = {
            correct,
            message: correct
                ? "Верно! Отличная работа."
                : "Пока неверно. Проверь вычисления и попробуй ещё раз."
        };

        render();
    }

    function checkAdvanced(courseId, lessonId) {
        const lesson = getLesson(courseId, lessonId);
        const advanced = lesson?.advanced;

        if (!advanced || typeof advanced === "string") return;

        const key = `${courseId}:${lessonId}:advanced`;
        const userAnswer = getDraft(`${key}:answer`);
        const correctAnswer = advanced.answer;

        if (correctAnswer === undefined || correctAnswer === "") {
            state.feedback[key] = {
                correct: false,
                message: "Правильный ответ для этой задачи ещё не задан."
            };
            render();
            return;
        }

        const correct = answersMatch(userAnswer, correctAnswer);

        state.progress.attempts++;

        if (correct) state.progress.correct++;

        saveProgress();

        state.feedback[key] = {
            correct,
            message: correct
                ? "Верно! Ты справился с задачей повышенной сложности."
                : "Ответ не совпадает. Попробуй проверить решение."
        };

        render();
    }

    // --------------------------------------------------------
    // 17. РЕЖИМ ПРАКТИКИ
    // --------------------------------------------------------

    function renderPractice() {
        const allLessons = getAllLessons();

        return `
            <div class="ma-eyebrow">ТРЕНИРОВКА</div>
            <h1 class="ma-title">Практика</h1>

            <p class="ma-subtitle">
                Выбери урок и закрепи материал с помощью задач.
            </p>

            <div class="ma-lesson-list" style="margin-top:25px">
                ${allLessons.map(item => {
                    const courseId = item.courseId ||
                        COURSES.find(course =>
                            course.lessons?.some(lesson =>
                                lesson.id === item.id
                            )
                        )?.id;

                    const course = getCourse(courseId);

                    return `
                        <article class="ma-lesson-card"
                            data-course="${escapeHTML(courseId || "")}"
                            data-lesson="${escapeHTML(item.id)}"
                            role="button"
                            tabindex="0">

                            <div class="ma-lesson-number">✎</div>

                            <div class="ma-lesson-info">
                                <h3>${escapeHTML(item.title)}</h3>
                                <p>${escapeHTML(course?.title || "Математика")}</p>
                            </div>

                            <span>→</span>
                        </article>
                    `;
                }).join("")}
            </div>
        `;
    }

    // --------------------------------------------------------
    // 18. ЭКЗАМЕН
    // --------------------------------------------------------

    function collectExamTasks() {
        const pool = [];

        COURSES.forEach(course => {
            (course.lessons || []).forEach(lesson => {
                (lesson.tasks || []).forEach(task => {
                    if (getTaskAnswer(task) !== "") {
                        pool.push({
                            courseId: course.id,
                            lessonId: lesson.id,
                            lessonTitle: lesson.title,
                            question: getTaskQuestion(task),
                            answer: getTaskAnswer(task),
                            solution: getTaskSolution(task)
                        });
                    }
                });
            });
        });

        return pool.sort(() => Math.random() - 0.5).slice(0, 10);
    }

    function startExam() {
        const questions = collectExamTasks();

        if (!questions.length) {
            state.page = "exam";
            state.exam = null;
            render();
            return;
        }

        state.exam = {
            questions,
            answers: {}
        };

        state.examResult = null;
        state.page = "exam";
        render();
    }

    function renderExam() {
        if (state.examResult) {
            const result = state.examResult;

            return `
                <div class="ma-eyebrow">РЕЗУЛЬТАТ</div>
                <h1 class="ma-title">Экзамен завершён</h1>

                <div class="ma-result">
                    <h2>${result.score} из ${result.total}</h2>
                    <p>
                        Правильных ответов:
                        ${Math.round(result.score / result.total * 100)}%
                    </p>
                    <p>
                        ${result.score === result.total
                            ? "Отличный результат!"
                            : "Разбери ошибки и попробуй ещё раз."}
                    </p>
                </div>

                <button class="ma-button primary"
                    data-action="start-exam">
                    Пройти ещё раз
                </button>

                <button class="ma-button"
                    data-action="home">
                    На главную
                </button>
            `;
        }

        if (!state.exam) {
            return `
                <div class="ma-eyebrow">ПРОВЕРКА ЗНАНИЙ</div>
                <h1 class="ma-title">Экзамен</h1>

                <p class="ma-subtitle">
                    Проверь знания по темам, которые уже добавлены
                    в учебную программу.
                </p>

                <div class="ma-hero" style="margin-top:25px">
                    <h2>Тренировочный экзамен</h2>
                    <p class="ma-subtitle">
                        До 10 вопросов из доступных практических заданий.
                        После завершения ты увидишь результат.
                    </p>

                    <button class="ma-button primary"
                        data-action="start-exam">
                        Начать экзамен →
                    </button>
                </div>
            `;
        }

        return `
            <div class="ma-eyebrow">ЭКЗАМЕН</div>
            <h1 class="ma-title">Ответь на вопросы</h1>

            <p class="ma-subtitle">
                Вопросов: ${state.exam.questions.length}.
                Введи ответ в каждое поле и заверши экзамен.
            </p>

            ${state.exam.questions.map((question, index) => `
                <div class="ma-exam-question">
                    <div class="ma-task-number">
                        ВОПРОС ${index + 1}
                    </div>

                    <p>${escapeHTML(question.question)}</p>

                    <input class="ma-input"
                        data-exam-answer="${index}"
                        placeholder="Твой ответ..."
                        value="${escapeHTML(
                            state.exam.answers[index] || ""
                        )}">
                </div>
            `).join("")}

            <button class="ma-button primary"
                data-action="finish-exam">
                Завершить экзамен
            </button>
        `;
    }

    function finishExam() {
        if (!state.exam) return;

        let score = 0;

        state.exam.questions.forEach((question, index) => {
            if (answersMatch(
                state.exam.answers[index],
                question.answer
            )) {
                score++;
            }
        });

        const result = {
            score,
            total: state.exam.questions.length,
            date: new Date().toISOString()
        };

        state.examResult = result;

        state.progress.exams.push(result);
        state.progress.attempts += result.total;
        state.progress.correct += result.score;

        saveProgress();
        render();
    }

    // --------------------------------------------------------
    // 19. СТРАНИЦА ПРОГРЕССА
    // --------------------------------------------------------

    function renderProgress() {
        const accuracy = state.progress.attempts
            ? Math.round(
                state.progress.correct /
                state.progress.attempts * 100
            )
            : 0;

        return `
            <div class="ma-eyebrow">ТВОИ РЕЗУЛЬТАТЫ</div>
            <h1 class="ma-title">Мой прогресс</h1>

            <p class="ma-subtitle">
                Здесь сохраняются завершённые уроки и результаты проверок.
            </p>

            <div class="ma-stats" style="margin-top:25px">
                <div class="ma-stat">
                    <div class="ma-stat-label">Завершено уроков</div>
                    <div class="ma-stat-value">
                        ${getCompletedCount()}
                    </div>
                </div>

                <div class="ma-stat">
                    <div class="ma-stat-label">Всего попыток</div>
                    <div class="ma-stat-value">
                        ${state.progress.attempts}
                    </div>
                </div>

                <div class="ma-stat">
                    <div class="ma-stat-label">Точность ответов</div>
                    <div class="ma-stat-value">${accuracy}%</div>
                </div>
            </div>

            <div class="ma-section-heading">
                <div>
                    <h2>Общий прогресс</h2>
                    <p>${getPercent()}% программы завершено</p>
                </div>
            </div>

            <div class="ma-progress" style="height:12px">
                <div class="ma-progress-fill"
                    style="width:${getPercent()}%">
                </div>
            </div>

            <div class="ma-section-heading">
                <div>
                    <h2>Завершённые уроки</h2>
                    <p>Твои достижения</p>
                </div>
            </div>

            <div class="ma-lesson-list">
                ${state.progress.completed.length
                    ? state.progress.completed.map(key => {
                        const [courseId, lessonId] = key.split(":");
                        const course = getCourse(courseId);
                        const lesson = getLesson(courseId, lessonId);

                        if (!course || !lesson) return "";

                        return `
                            <div class="ma-lesson-card">
                                <div class="ma-lesson-number">✓</div>
                                <div class="ma-lesson-info">
                                    <h3>${escapeHTML(lesson.title)}</h3>
                                    <p>${escapeHTML(course.title)}</p>
                                </div>
                                <span class="ma-check">✓</span>
                            </div>
                        `;
                    }).join("")
                    : `
                        <div class="ma-empty">
                            Пока нет завершённых уроков.
                            Открой курс и отметь первый урок как завершённый.
                        </div>
                    `
                }
            </div>

            <div style="margin-top:25px">
                <button class="ma-button"
                    data-action="reset-progress">
                    Сбросить прогресс
                </button>
            </div>
        `;
    }

    // --------------------------------------------------------
    // 20. ГЛАВНЫЙ РЕНДЕР
    // --------------------------------------------------------

    function render() {
        const content = document.getElementById("maContent");

        if (!content) return;

        updateBreadcrumb();

        switch (state.page) {
            case "home":
                content.innerHTML = renderHome();
                break;

            case "courses":
                content.innerHTML = renderCourses();
                break;

            case "course":
                content.innerHTML = renderCourse();
                break;

            case "lesson":
                content.innerHTML = renderLesson();
                break;

            case "practice":
                content.innerHTML = renderPractice();
                break;

            case "exam":
                content.innerHTML = renderExam();
                break;

            case "progress":
                content.innerHTML = renderProgress();
                break;

            default:
                state.page = "home";
                content.innerHTML = renderHome();
        }

        root.querySelectorAll(".ma-nav button").forEach(button => {
            const action = button.dataset.action;
            const courseId = button.dataset.course;

            const active =
                (action === state.page) ||
                (courseId && courseId === state.courseId);

            button.classList.toggle("active", Boolean(active));
        });
    }

    // --------------------------------------------------------
    // 21. ОБРАБОТКА КЛИКОВ
    // --------------------------------------------------------

    root.addEventListener("click", event => {
        const button = event.target.closest("[data-action]");
        const courseCard = event.target.closest("[data-course]");
        const lessonCard = event.target.closest("[data-lesson]");

        if (button) {
            const action = button.dataset.action;

            switch (action) {
                case "home":
                    navigate("home");
                    return;

                case "courses":
                    navigate("courses");
                    return;

                case "practice":
                    navigate("practice");
                    return;

                case "progress":
                    navigate("progress");
                    return;

                case "exam":
                    navigate("exam");
                    return;

                case "toggle-menu":
                    toggleMenu();
                    return;

                case "close-menu":
                    closeMenu();
                    return;

                case "back-course":
                    openCourse(state.courseId);
                    return;

                case "complete-lesson":
                    completeLesson(
                        button.dataset.course,
                        button.dataset.lesson
                    );
                    return;

                case "check-answer":
                    checkTask(
                        button.dataset.course,
                        button.dataset.lesson,
                        Number(button.dataset.taskIndex)
                    );
                    return;

                case "show-solution": {
                    const key = getLessonKey(
                        button.dataset.course,
                        button.dataset.lesson,
                        Number(button.dataset.taskIndex)
                    );

                    state.showAnswers[key] = !state.showAnswers[key];
                    render();
                    return;
                }

                case "check-advanced":
                    checkAdvanced(
                        button.dataset.course,
                        button.dataset.lesson
                    );
                    return;

                case "show-advanced": {
                    const key =
                        `${button.dataset.course}:${button.dataset.lesson}:advanced`;

                    state.showAnswers[key] = !state.showAnswers[key];
                    render();
                    return;
                }

                case "start-exam":
                    startExam();
                    return;

                case "finish-exam":
                    finishExam();
                    return;

                case "reset-progress":
                    if (confirm(
                        "Точно сбросить весь прогресс? Это действие нельзя отменить."
                    )) {
                        state.progress = {
                            completed: [],
                            attempts: 0,
                            correct: 0,
                            exams: []
                        };

                        saveProgress();
                        render();
                    }
                    return;
            }
        }

        if (lessonCard) {
            openLesson(
                lessonCard.dataset.course,
                lessonCard.dataset.lesson
            );
            return;
        }

        if (courseCard) {
            openCourse(courseCard.dataset.course);
        }
    });

    // --------------------------------------------------------
    // 22. СОХРАНЕНИЕ РЕШЕНИЙ И ОТВЕТОВ
    // --------------------------------------------------------

    root.addEventListener("input", event => {
        const draftField = event.target.closest("[data-draft]");

        if (draftField) {
            setDraft(
                draftField.dataset.draft,
                draftField.value
            );
        }

        if (event.target.id === "maSearch") {
            const position = event.target.selectionStart;
            state.search = event.target.value;

            const content = document.getElementById("maContent");

            if (content && state.page === "courses") {
                content.innerHTML = renderCourses();

                const search = document.getElementById("maSearch");
                if (search) {
                    search.focus();
                    search.setSelectionRange(position, position);
                }
            }
        }

        if (event.target.hasAttribute("data-exam-answer")) {
            const index = Number(
                event.target.dataset.examAnswer
            );

            if (state.exam) {
                state.exam.answers[index] = event.target.value;
            }
        }
    });

    // --------------------------------------------------------
    // 23. ПЕРЕХОДЫ С КЛАВИАТУРЫ
    // --------------------------------------------------------

    root.addEventListener("keydown", event => {
        if (
            event.key !== "Enter" &&
            event.key !== " "
        ) return;

        const card = event.target.closest(
            ".ma-course-card, .ma-lesson-card"
        );

        if (!card || event.target.tagName === "BUTTON") return;

        event.preventDefault();
        card.click();
    });

    // --------------------------------------------------------
    // 24. ЗАПУСК
    // --------------------------------------------------------

    renderShell();

    console.log("MATH ACADEMY запущена.");
    console.log("Курсов:", COURSES.length);
    console.log("Уроков:", getTotalLessons());

})();
