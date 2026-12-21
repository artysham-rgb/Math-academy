// MATH ACADEMY — основной JavaScript
// Бургер-меню
const menuButton = document.getElementById("menuButton");
const sidebar = document.getElementById("sidebar");
if (menuButton && sidebar) {
    menuButton.addEventListener("click", () => {
        sidebar.classList.toggle("active");
    });
}
// Закрытие меню после перехода
document.querySelectorAll(".sidebar a").forEach(link => {
    link.addEventListener("click", () => {
        sidebar?.classList.remove("active");
    });
});
// Прогресс пользователя
function updateProgress() {
    const completedTopics = JSON.parse(
        localStorage.getItem("completedTopics") || "[]"
    );
    const totalTopics = 100;
    const progress = Math.min(
        100,
        Math.round(completedTopics.length / totalTopics * 100)
    );
    const progressFill = document.getElementById("progressFill");
    const progressText = document.getElementById("progressText");
    if (progressFill) {
        progressFill.style.width = progress + "%";
    }
    if (progressText) {
        progressText.textContent =
            `Изучено тем: ${completedTopics.length}`;
    }
}
// Отметить тему как изученную
function completeTopic(topic) {
    const completedTopics = JSON.parse(
        localStorage.getItem("completedTopics") || "[]"
    );
    if (!completedTopics.includes(topic)) {
        completedTopics.push(topic);
        localStorage.setItem(
            "completedTopics",
            JSON.stringify(completedTopics)
        );
    }
    updateProgress();
}
updateProgress();
console.log("MATH ACADEMY: script.js загружен");
