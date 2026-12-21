// MATH ACADEMY — основной JavaScript
// Бургер-меню
const menuButton = document.getElementById("menuButton");
const sidebar = document.getElementById("sidebar");
menuButton.addEventListener("click", () => {
    sidebar.classList.toggle("active");
});
// Закрытие меню после перехода
document.querySelectorAll(".sidebar a").forEach(link => {
    link.addEventListener("click", () => {
        sidebar.classList.remove("active");
    });
});
// Открытие факультетов
function openFaculty(name) {
    alert(`Факультет «${name}» скоро откроется!`);
}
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
    document.getElementById("progressFill").style.width =
        progress + "%";
    document.getElementById("progressText").textContent =
        `Изучено тем: ${completedTopics.length}`;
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
// Запуск
updateProgress();
