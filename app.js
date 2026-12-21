/* MATH ACADEMY — единое приложение. Все данные и функции находятся в этом файле. */
"use strict";

const FACULTIES = [
  {id:"algebra",name:"Алгебра",icon:"∑",desc:"Числа, выражения, уравнения, функции и последовательности."},
  {id:"geometry",name:"Геометрия",icon:"△",desc:"Фигуры, доказательства, площади, объёмы и теоремы."},
  {id:"trigonometry",name:"Тригонометрия",icon:"◒",desc:"Углы, тригонометрические функции и тождества."},
  {id:"analysis",name:"Математический анализ",icon:"∫",desc:"Пределы, производные, интегралы и исследование функций."},
  {id:"linear-algebra",name:"Линейная алгебра",icon:"▦",desc:"Векторы, матрицы, системы и линейные преобразования."},
  {id:"probability",name:"Вероятность и статистика",icon:"◷",desc:"Случайные события, вероятности, данные и статистика."},
  {id:"olympiad",name:"Олимпиадная математика",icon:"♜",desc:"Нестандартные задачи, логика, комбинаторика и числа."},
  {id:"applied",name:"Прикладная математика",icon:"⌁",desc:"Математика в науке, технологиях, финансах и реальных задачах."}
];

const COURSES = {
  algebra: {
    "5 класс":["Натуральные числа","Арифметические действия","Порядок действий","Деление с остатком","Делители и кратные","Обыкновенные дроби","Сравнение дробей","Сложение и вычитание дробей","Десятичные дроби","Действия с десятичными дробями","Проценты","Среднее арифметическое","Положительные и отрицательные числа","Буквенные выражения","Простейшие уравнения"],
    "6 класс":["Делимость чисел","Признаки делимости","Наибольший общий делитель","Наименьшее общее кратное","Обыкновенные дроби","Действия с дробями","Отношения и пропорции","Масштаб","Проценты","Рациональные числа","Координатная прямая","Модуль числа","Сложение и вычитание рациональных чисел","Умножение и деление рациональных чисел","Раскрытие скобок","Подобные слагаемые","Решение уравнений","Координатная плоскость"],
    "7 класс":["Целые числа","Рациональные числа","Линейные уравнения","Степень с натуральным показателем","Одночлены","Многочлены","Формулы сокращённого умножения","Линейная функция","Системы линейных уравнений","Координатная плоскость","Статистика и вероятность","Разложение многочленов на множители","Уравнения и задачи","Функции и графики","Степень с целым показателем","Алгебраические дроби","Тождества","Линейные неравенства","Текстовые задачи","Повторение курса"],
    "8 класс":["Квадратные корни","Квадратные уравнения","Теорема Виета","Рациональные выражения","Алгебраические дроби","Сложение и вычитание дробей","Умножение и деление дробей","Рациональные уравнения","Степень с целым показателем","Функция y = kx²","Функция y = k/x","Квадратичная функция","График квадратичной функции","Неравенства","Системы неравенств","Преобразование выражений","Иррациональные выражения","Модуль числа и выражения","Статистика","Вероятность","Текстовые задачи","Дробно-рациональные уравнения","Повторение квадратных уравнений","Задачи повышенной сложности","Итоговое повторение"],
    "9 класс":["Квадратные неравенства","Функции и графики","Арифметическая прогрессия","Геометрическая прогрессия","Системы уравнений","Подобие треугольников","Теорема Пифагора","Уравнения и неравенства","Рациональные выражения","Степенная функция","Область определения функции","Область значений функции","Графики функций","Элементы комбинаторики","Теория вероятностей","Статистика","Текстовые задачи","Метод интервалов","Задачи ОГЭ","Итоговое повторение","Продвинутые задачи"],
    "10 класс":["Действительные числа","Степенная функция","Показательная функция","Логарифмы","Логарифмическая функция","Тригонометрические функции","Тригонометрические формулы","Тригонометрические уравнения","Тригонометрические неравенства","Производная","Геометрический смысл производной","Применение производной","Исследование функций","Комбинаторика","Вероятность","Многогранники","Векторы","Координаты в пространстве","Уравнения и системы","Итоговое повторение"],
    "11 класс":["Предел функции","Непрерывность функции","Производная сложной функции","Первообразная","Интеграл","Площадь криволинейной трапеции","Показательные уравнения","Логарифмические уравнения","Тригонометрические уравнения","Смешанные уравнения","Смешанные неравенства","Стереометрия","Цилиндр","Конус","Шар и сфера","Объёмы тел","Координаты и векторы","Теория вероятностей","Экономические задачи","Подготовка к ЕГЭ","Итоговое повторение","Продвинутые задачи"]
  },
  geometry: {
    "5–6 классы":["Точки и прямые","Отрезки и углы","Многоугольники","Периметр и площадь","Треугольники","Окружность и круг"],
    "7 класс":["Начальные геометрические сведения","Смежные и вертикальные углы","Параллельные прямые","Треугольники","Признаки равенства треугольников","Медианы, биссектрисы и высоты"],
    "8 класс":["Четырёхугольники","Параллелограмм","Прямоугольник, ромб и квадрат","Площадь многоугольника","Теорема Пифагора","Подобие треугольников"],
    "9 класс":["Окружность","Вписанные и центральные углы","Длина окружности","Площадь круга","Векторы","Координаты"],
    "10–11 классы":["Аксиомы стереометрии","Параллельность в пространстве","Перпендикулярность прямых и плоскостей","Многогранники","Призма и пирамида","Тела вращения","Объёмы и площади поверхностей"]
  },
  trigonometry: {"Базовый курс":["Углы и радианы","Синус и косинус","Тангенс и котангенс","Единичная окружность","Основное тригонометрическое тождество","Формулы приведения","Формулы сложения","Двойной угол","Тригонометрические уравнения","Тригонометрические графики"]},
  analysis: {"Базовый курс":["Числовые последовательности","Предел последовательности","Предел функции","Непрерывность","Производная","Правила дифференцирования","Касательная к графику","Экстремумы функции","Исследование функции","Первообразная","Определённый интеграл","Площадь под графиком"]},
  "linear-algebra":{"Базовый курс":["Координаты и векторы","Линейные комбинации","Матрицы","Операции с матрицами","Определитель матрицы","Обратная матрица","Системы линейных уравнений","Метод Гаусса","Линейные пространства","Собственные значения"]},
  probability:{"Базовый курс":["Случайные события","Классическое определение вероятности","Противоположные события","Сложение вероятностей","Умножение вероятностей","Независимые события","Комбинаторика","Перестановки и сочетания","Среднее и медиана","Дисперсия","Случайные величины","Статистические данные"]},
  olympiad:{"Базовый курс":["Математическая логика","Чётность и делимость","Остатки и сравнения","Инварианты","Принцип Дирихле","Комбинаторика","Графы","Игры и стратегии","Неравенства","Теория чисел","Геометрические конструкции","Оценка и пример"]},
  applied:{"Базовый курс":["Математические модели","Проценты и финансы","Оптимизация","Математика движения","Работа и производительность","Масштабирование","Погрешности измерений","Обработка данных","Математика в физике","Математика в инженерии"]}
};

const LESSONS = {
  "Натуральные числа": {
    description:"Натуральные числа используются для счёта предметов и обозначения количества.",
    theory:[["Натуральный ряд","1, 2, 3, 4, 5… — натуральные числа. В школьной математике ноль обычно рассматривается отдельно."],["Разрядный состав","Каждая цифра занимает разряд: единицы, десятки, сотни, тысячи и так далее."],["Сравнение","Из двух натуральных чисел больше то, которое имеет больше цифр. Если цифр поровну, сравниваем слева направо."]],
    examples:[["Сравни 508 и 580","В сотнях цифры одинаковые. В десятках 0 меньше 8, поэтому 508 < 580.","508 < 580"],["Разложи 4 205 на разрядные слагаемые","4 тысячи, 2 сотни, 0 десятков и 5 единиц.","4000 + 200 + 5"]],
    exercises:[["Сколько сотен в числе 3 481?","4"],["Запиши число из 6 тысяч, 2 сотен и 9 единиц.","6209"],["Сравни 7 099 и 7 101.","7099 < 7101"],["Округли 4 768 до сотен.","4800"],["Найди предыдущее натуральное число для 1000.","999"]],
    advanced:[["Найди наименьшее четырёхзначное число, сумма цифр которого равна 3.","1002"],["Сколько трёхзначных чисел можно составить из цифр 1, 2, 3 без повторений?","6"]]
  },
  "Квадратные корни": {
    description:"Арифметический квадратный корень из неотрицательного числа — неотрицательное число, квадрат которого равен исходному.",
    theory:[["Определение","√a = b, если b² = a и b ≥ 0. Подкоренное выражение должно быть неотрицательным."],["Основные свойства","√(ab) = √a · √b при a ≥ 0 и b ≥ 0. Также √(a²) = |a|."],["Вынесение множителя","Если под корнем есть полный квадрат, его можно вынести: √50 = √(25·2) = 5√2."]],
    examples:[["Вычисли √144","12² = 144, поэтому √144 = 12.","12"],["Упрости √72","√72 = √(36·2) = 6√2.","6√2"]],
    exercises:[["√81","9"],["√196","14"],["√225","15"],["Упрости √48.","4√3"],["Упрости √108.","6√3"],["Вычисли √25 · √36.","30"],["Вычисли √121 + √64.","19"]],
    advanced:[["Упрости √12 + √27.","5√3"],["Вычисли (√5 + 2)(√5 − 2).","1"],["Найди x, если √x = 13.","169"]]
  },
  "Квадратные уравнения": {
    description:"Квадратное уравнение имеет вид ax² + bx + c = 0, где a ≠ 0.",
    theory:[["Дискриминант","D = b² − 4ac. Если D > 0 — два корня; D = 0 — один; D < 0 — действительных корней нет."],["Формула корней","x₁,₂ = (−b ± √D)/(2a). Сначала вычисляем дискриминант, затем подставляем его в формулу."],["Проверка","Подставь найденные корни в исходное уравнение. Левая часть должна стать равной нулю."]],
    examples:[["Реши x² − 5x + 6 = 0","D = 25 − 24 = 1. x₁ = (5−1)/2 = 2; x₂ = (5+1)/2 = 3.","x₁ = 2; x₂ = 3"],["Реши x² − 6x + 9 = 0","D = 36 − 36 = 0. x = 6/2 = 3.","x = 3"]],
    exercises:[["x² − 7x + 12 = 0","x₁ = 3; x₂ = 4"],["x² − 9 = 0","x₁ = −3; x₂ = 3"],["x² − 4x + 4 = 0","x = 2"],["x² + 5x + 6 = 0","x₁ = −3; x₂ = −2"],["2x² − 18 = 0","x₁ = −3; x₂ = 3"],["x² − 2x − 8 = 0","x₁ = −2; x₂ = 4"]],
    advanced:[["Реши 2x² − 7x + 3 = 0.","x₁ = 0,5; x₂ = 3"],["При каком m уравнение x² − 6x + m = 0 имеет один корень?","9"]]
  },
  "Теорема Виета": {
    description:"Теорема Виета связывает сумму и произведение корней приведённого квадратного уравнения с его коэффициентами.",
    theory:[["Формулы Виета","Для x² + px + q = 0: x₁ + x₂ = −p; x₁·x₂ = q."],["Обратная теорема","Если два числа имеют нужную сумму и произведение, они являются корнями соответствующего приведённого квадратного уравнения."],["Составление уравнения","Если корни r и s, то уравнение имеет вид x² − (r+s)x + rs = 0."]],
    examples:[["Найди корни x² − 7x + 12 = 0","Нужны числа с суммой 7 и произведением 12. Это 3 и 4.","x₁ = 3; x₂ = 4"],["Составь уравнение с корнями −2 и 7","Сумма равна 5, произведение −14.","x² − 5x − 14 = 0"]],
    exercises:[["x² − 9x + 20 = 0","x₁ = 4; x₂ = 5"],["x² + 7x + 12 = 0","x₁ = −3; x₂ = −4"],["x² − 2x − 15 = 0","x₁ = −3; x₂ = 5"],["x² − 11x + 30 = 0","x₁ = 5; x₂ = 6"],["x² + x − 20 = 0","x₁ = −5; x₂ = 4"]],
    advanced:[["Корни уравнения имеют сумму 12 и произведение 27. Найди сумму их квадратов.","90"],["Составь уравнение, корни которого −3 и 8.","x² − 5x − 24 = 0"]]
  },
  "Арифметическая прогрессия": {
    description:"Каждый следующий член арифметической прогрессии получается прибавлением постоянной разности d.",
    theory:[["Разность прогрессии","d = aₙ₊₁ − aₙ."],["n-й член","aₙ = a₁ + (n−1)d."],["Сумма первых n членов","Sₙ = n(a₁+aₙ)/2."]],
    examples:[["Найди 10-й член: 2, 5, 8…","a₁ = 2, d = 3. a₁₀ = 2 + 9·3 = 29.","29"],["Найди сумму первых 5 членов: 1, 3, 5, 7, 9","S₅ = (1+9)·5/2 = 25.","25"]],
    exercises:[["Найди разность: 4, 7, 10, 13…","3"],["Найди 8-й член: 3, 6, 9…","24"],["Найди 10-й член: 5, 9, 13…","41"],["Найди сумму первых 6 членов: 2, 4, 6…","42"]],
    advanced:[["Найди количество членов: 5, 8, 11… , последний член 50.","16"],["Найди сумму первых 20 членов, если a₁=3 и d=2.","440"]]
  },
  "Геометрическая прогрессия": {
    description:"Каждый следующий член геометрической прогрессии получается умножением предыдущего на постоянное число q.",
    theory:[["Знаменатель","q = bₙ₊₁ / bₙ при bₙ ≠ 0."],["n-й член","bₙ = b₁·qⁿ⁻¹."],["Сумма","При q ≠ 1: Sₙ = b₁(qⁿ−1)/(q−1)."]],
    examples:[["Найди 5-й член: 2, 6, 18…","q = 3. b₅ = 2·3⁴ = 162.","162"],["Найди знаменатель: 5, 10, 20, 40…","10 : 5 = 2.","2"]],
    exercises:[["Найди q: 3, 12, 48…","4"],["Найди 4-й член: 2, 4, 8…","16"],["Найди 5-й член: 1, 3, 9…","81"],["Найди 4-й член: 81, 27, 9…","3"]],
    advanced:[["Найди сумму первых пяти членов: 1, 2, 4, 8…","31"],["Найди b₁, если b₄=54 и q=3.","2"]]
  },
  "Теорема Пифагора": {
    description:"В прямоугольном треугольнике квадрат гипотенузы равен сумме квадратов катетов.",
    theory:[["Формула","c² = a² + b², где c — гипотенуза."],["Найти гипотенузу","c = √(a²+b²)."],["Найти катет","a = √(c²−b²)."]],
    examples:[["Катеты 3 и 4. Найди гипотенузу.","c² = 9+16 = 25, поэтому c = 5.","5"],["Гипотенуза 13, катет 5. Найди второй катет.","b² = 169−25 = 144, b = 12.","12"]],
    exercises:[["Катеты 6 и 8. Найди гипотенузу.","10"],["Катеты 5 и 12. Найди гипотенузу.","13"],["Гипотенуза 10, катет 6. Найди второй катет.","8"],["Катеты 9 и 12. Найди гипотенузу.","15"]],
    advanced:[["Диагональ прямоугольника 13, одна сторона 5. Найди вторую.","12"],["Найди площадь прямоугольного треугольника с катетами 9 и 12.","54"]]
  }
};

const STORAGE_KEY = "mathAcademyComplete_v1";
let state = loadState();
let current = {page:"home",faculty:null,grade:null,topic:null,mode:null};

function loadState(){
  try{
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
      completed:[],attempts:0,correct:0,drafts:{}
    };
  }catch(e){
    return {completed:[],attempts:0,correct:0,drafts:{}};
  }
}

function saveState(){
  localStorage.setItem(STORAGE_KEY,JSON.stringify(state));
}

function esc(s){
  return String(s??"").replace(/[&<>"']/g,c=>({
    "&":"&amp;",
    "<":"&lt;",
    ">":"&gt;",
    '"':"&quot;",
    "'":"&#39;"
  }[c]));
}

function getLesson(topic){
  if(LESSONS[topic]) return LESSONS[topic];

  return {
    description:`Раздел «${topic}». Здесь собраны основные определения, методы решения и задания для самостоятельной работы.`,
    theory:[
      ["Основная идея",`Разберись с определением темы «${topic}» и выпиши ключевые понятия.`],
      ["Алгоритм работы","1. Определи, что дано. 2. Выбери подходящее правило или формулу. 3. Выполни вычисления. 4. Проверь результат."],
      ["Самопроверка","После решения проверь единицы измерения, знаки и логичность ответа."]
    ],
    examples:[
      ["Разобранный пример","Используй определение и соответствующее правило из теории.","Ответ зависит от условия задачи."]
    ],
    exercises:[
      [`${topic}: сформулируй основное определение.`,`Проверить по теории`],
      [`Приведи один пример применения темы «${topic}».`,`Свой пример`],
      [`Запиши основное правило или формулу темы «${topic}».`,`Формула из теории`]
    ],
    advanced:[
      [`Составь собственную задачу по теме «${topic}» и реши её.`,`Собственное решение`]
    ]
  };
}

function go(page){
  current={page,faculty:null,grade:null,topic:null,mode:null};
  render();
  document.querySelectorAll(".nav-link").forEach(b=>
    b.classList.toggle("active",b.dataset.page===page)
  );
  document.getElementById("sidebar").classList.remove("open");
}

function setCrumb(text){
  document.getElementById("breadcrumb").textContent=text;
}

function render(){
  const view=document.getElementById("view");

  if(current.page==="home") return renderHome(view);
  if(current.page==="faculties") return renderFaculties(view);
  if(current.page==="faculty") return renderFaculty(view);
  if(current.page==="grade") return renderGrade(view);
  if(current.page==="topic") return renderTopic(view);
  if(current.page==="lesson") return renderMode(view);
  if(current.page==="progress") return renderProgress(view);
  if(current.page==="about") return renderAbout(view);
}

function renderHome(v){
  setCrumb("Главная");
  v.innerHTML=`
    <section class="hero">
      <div class="eyebrow">Твоя образовательная среда</div>
      <h1>Математика.<br>Без ограничений.</h1>
      <p>Изучай темы последовательно, тренируй навыки и отслеживай свой прогресс. От школьной программы до продвинутой математики.</p>
      <button class="primary" onclick="go('faculties')">Открыть факультеты →</button>
    </section>
    <div class="section-head">
      <h2>Факультеты академии</h2>
      <span class="muted">8 направлений</span>
    </div>
    <div class="grid">${FACULTIES.map(f=>facultyCard(f)).join("")}</div>
    <div class="section-head">
      <h2>Твой прогресс</h2>
      <button class="ghost" onclick="go('progress')">Подробнее →</button>
    </div>
    ${progressSummary()}
  `;
}

function facultyCard(f){
  return `
    <button class="faculty-card" onclick="openFaculty('${f.id}')">
      <div class="faculty-icon">${f.icon}</div>
      <h3>${esc(f.name)}</h3>
      <p>${esc(f.desc)}</p>
      <div class="card-action">Перейти к курсу →</div>
    </button>
  `;
}

function renderFaculties(v){
  setCrumb("Факультеты");
  v.innerHTML=`
    <h1 class="page-title">Факультеты</h1>
    <p class="page-subtitle">Выбери направление, которое хочешь изучать.</p>
    <div class="grid">${FACULTIES.map(f=>facultyCard(f)).join("")}</div>
  `;
}

function openFaculty(id){
  current={page:"faculty",faculty:id,grade:null,topic:null,mode:null};
  render();
}

function renderFaculty(v){
  const f=FACULTIES.find(x=>x.id===current.faculty);
  if(!f) return go("faculties");

  setCrumb(`Факультеты / ${f.name}`);
  const levels=Object.keys(COURSES[f.id]||{});

  v.innerHTML=`
    <button class="ghost back" onclick="go('faculties')">← Все факультеты</button>
    <h1 class="page-title">${f.icon} ${esc(f.name)}</h1>
    <p class="page-subtitle">${esc(f.desc)}</p>
    <div class="grade-list">
      ${levels.map(g=>`
        <button class="grade-row" onclick="openGrade('${esc(g)}')">
          <span>
            <b>${esc(g)}</b><br>
            <small>${(COURSES[f.id][g]||[]).length} учебных тем</small>
          </span>
          <span>→</span>
        </button>
      `).join("")}
    </div>
  `;
}

function openGrade(grade){
  current.grade=grade;
  current.page="grade";
  current.topic=null;
  render();
}

function renderGrade(v){
  const f=FACULTIES.find(x=>x.id===current.faculty);
  const topics=COURSES[current.faculty]?.[current.grade]||[];

  setCrumb(`${f?.name||""} / ${current.grade}`);

  v.innerHTML=`
    <button class="ghost back" onclick="openFaculty('${current.faculty}')">← Назад к уровням</button>
    <h1 class="page-title">${esc(current.grade)}</h1>
    <p class="page-subtitle">${esc(f?.name||"Курс")}. Выбери тему для изучения.</p>
    <input class="search" id="topicSearch" placeholder="Поиск по темам..." oninput="filterTopics()">
    <div class="topic-list" id="topicList">
      ${topics.map((t,i)=>topicCard(t,i)).join("")}
    </div>
  `;
}

function topicCard(t,i){
  const done=state.completed.includes(`${current.faculty}|${current.grade}|${t}`);

  return `
    <button class="topic-card" data-topic="${esc(t.toLowerCase())}" onclick="openTopic('${esc(t).replace(/'/g,"\\'")}')">
      <span>
        <span class="topic-name">${String(i+1).padStart(2,"0")}. ${esc(t)}</span>
        <div class="topic-meta">${done?"Тема завершена":"Теория · Практика · Экзамен · Продвинутый"}</div>
      </span>
      <span class="tag">${done?"✓ Готово":"Открыть →"}</span>
    </button>
  `;
}

function filterTopics(){
  const q=document.getElementById("topicSearch").value.toLowerCase();

  document.querySelectorAll("#topicList .topic-card").forEach(el=>{
    el.style.display=el.dataset.topic.includes(q)?"flex":"none";
  });
}

function openTopic(topic){
  current.topic=topic;
  current.page="topic";
  render();
}

function renderTopic(v){
  const lesson=getLesson(current.topic);
  setCrumb(`${current.grade} / ${current.topic}`);

  const done=state.completed.includes(`${current.faculty}|${current.grade}|${current.topic}`);

  v.innerHTML=`
    <button class="ghost back" onclick="openGrade('${esc(current.grade)}')">← К списку тем</button>
    <h1 class="page-title">${esc(current.topic)}</h1>
    <p class="page-subtitle">${esc(lesson.description)}</p>
    <div class="mode-grid">
      ${modeCard("theory","📘","Теория","Объяснения, формулы и примеры")}
      ${modeCard("practice","✍️","Практика","Решай и проверяй ответы")}
      ${modeCard("exam","🎯","Экзамен","Проверь знания без подсказок")}
      ${modeCard("advanced","🚀","Продвинутый","Задачи повышенной сложности")}
    </div>
    <div class="notice">
      ${done?"✓ Эта тема уже отмечена как завершённая.":"Совет: сначала изучи теорию, затем переходи к практике."}
      Прогресс сохраняется на этом устройстве.
    </div>
  `;
}

function modeCard(mode,icon,title,desc){
  return `
    <button class="mode-card" onclick="openMode('${mode}')">
      <div>${icon}</div>
      <b>${title}</b>
      <small>${desc}</small>
    </button>
  `;
}

function openMode(mode){
  current.mode=mode;
  current.page="lesson";
  render();
}

function renderMode(v){
  const l=getLesson(current.topic);
  setCrumb(`${current.topic} / ${current.mode}`);

  let html=`
    <button class="ghost back" onclick="openTopic('${esc(current.topic).replace(/'/g,"\\'")}')">← К теме</button>
    <h1 class="page-title">${esc(current.topic)}</h1>
  `;

  if(current.mode==="theory"){
    html+=`<p class="page-subtitle">Теория и разобранные примеры</p>`;

    html+=l.theory.map(([h,t])=>`
      <section class="lesson-card">
        <h3>${esc(h)}</h3>
        <p>${esc(t)}</p>
      </section>
    `).join("");

    html+=`
      <section class="lesson-card">
        <h3>Разобранные примеры</h3>
        ${l.examples.map(([q,s,a])=>`
          <div class="example">
            <strong>${esc(q)}</strong>
            <p>${esc(s)}</p>
            <div class="formula">${esc(a)}</div>
          </div>
        `).join("")}
      </section>
      <button class="primary" onclick="openMode('practice')">Перейти к практике →</button>
    `;
  }else{
    const list=current.mode==="advanced"
      ?l.advanced
      :(current.mode==="exam"
        ?[...l.exercises.slice(0,4),...l.advanced.slice(0,1)]
        :l.exercises);

    html+=`
      <p class="page-subtitle">
        ${current.mode==="exam"?"Экзаменационный режим":current.mode==="advanced"?"Задачи повышенной сложности":"Самостоятельная практика"}
      </p>
      <div class="notice">
        В каждом задании есть отдельные поля для записи решения и итогового ответа.
        Для проверки учитывается итоговый ответ.
      </div>
    `;

    html+=list.map((task,i)=>taskMarkup(task,i)).join("");
    html+=`<button class="primary" onclick="finishTopic()">Завершить тему</button>`;
  }

  v.innerHTML=html;
}

function taskMarkup(task,i){
  const [q,a]=task;
  const key=`${current.faculty}|${current.grade}|${current.topic}|${current.mode}|${i}`;
  const draft=state.drafts[key]||{};

  return `
    <section class="task"
      data-index="${i}"
      data-answer="${encodeURIComponent(a)}"
      data-key="${encodeURIComponent(key)}">
      <h3>Задание ${i+1}. ${esc(q)}</h3>

      <label>Твоё решение</label>
      <textarea
        placeholder="Распиши решение по шагам..."
        oninput="saveDraft(this)"
      >${esc(draft.solution||"")}</textarea>

      <label>Итоговый ответ</label>
      <input
        value="${esc(draft.answer||"")}"
        placeholder="Введи ответ..."
        oninput="saveDraft(this)"
      >

      <div class="task-actions">
        <button class="secondary" onclick="checkTask(this)">Проверить ответ</button>
        <button class="ghost" onclick="showHint(this)">Показать ответ</button>
      </div>

      <div class="feedback" aria-live="polite"></div>
    </section>
  `;
}

function saveDraft(el){
  const task=el.closest(".task");
  const key=decodeURIComponent(task.dataset.key);
  const fields=task.querySelectorAll("textarea,input");

  state.drafts[key]={
    solution:fields[0].value,
    answer:fields[1].value
  };

  saveState();
}

function normalize(s){
  return String(s||"")
    .toLowerCase()
    .replace(/ё/g,"е")
    .replace(/\s+/g,"")
    .replace(/[;,]/g,",")
    .replace(/[−–]/g,"-")
    .replace(/,/g,".")
    .replace(/[()]/g,"");
}

function checkTask(btn){
  const task=btn.closest(".task");
  const expected=decodeURIComponent(task.dataset.answer);
  const input=task.querySelector("input").value;

  const ok=normalize(input)===normalize(expected);

  state.attempts++;
  if(ok) state.correct++;
  saveState();

  const fb=task.querySelector(".feedback");
  fb.className=`feedback ${ok?"correct":"incorrect"}`;
  fb.textContent=ok
    ?"Верно! Отличная работа."
    :"Пока неверно. Проверь вычисления и попробуй ещё раз.";
}

function showHint(btn){
  const task=btn.closest(".task");
  const expected=decodeURIComponent(task.dataset.answer);
  const fb=task.querySelector(".feedback");

  fb.className="feedback";
  fb.textContent=`Ответ: ${expected}`;
}

function finishTopic(){
  const id=`${current.faculty}|${current.grade}|${current.topic}`;

  if(!state.completed.includes(id)){
    state.completed.push(id);
  }

  saveState();
  alert("Тема отмечена как завершённая. Прогресс сохранён.");
  openTopic(current.topic);
}

function progressSummary(){
  const total=Object.values(COURSES).reduce(
    (n,faculty)=>n+Object.values(faculty).reduce(
      (a,topics)=>a+topics.length,0
    ),0
  );

  const pct=Math.round(state.completed.length/total*100);

  return `
    <div class="stat-grid">
      <div class="stat-card">
        <span class="muted">Завершено тем</span>
        <b>${state.completed.length}</b>
        <small class="muted">из ${total}</small>
      </div>
      <div class="stat-card">
        <span class="muted">Попытки</span>
        <b>${state.attempts}</b>
        <small class="muted">проверок ответов</small>
      </div>
      <div class="stat-card">
        <span class="muted">Верные ответы</span>
        <b>${state.correct}</b>
        <small class="muted">правильных проверок</small>
      </div>
    </div>
    <div class="progress-track">
      <div class="progress-fill" style="width:${pct}%"></div>
    </div>
    <p class="muted">${pct}% общего каталога тем отмечено завершённым.</p>
  `;
}

function renderProgress(v){
  setCrumb("Мой прогресс");

  v.innerHTML=`
    <h1 class="page-title">Мой прогресс</h1>
    <p class="page-subtitle">Твои результаты сохраняются локально в браузере.</p>

    ${progressSummary()}

    <div class="section-head">
      <h2>Завершённые темы</h2>
    </div>

    ${
      state.completed.length
      ?`<div class="grade-list">
          ${state.completed.map(x=>`
            <div class="grade-row">
              <span>${esc(x.split("|").slice(1).join(" · "))}</span>
              <span class="correct">✓</span>
            </div>
          `).join("")}
        </div>`
      :`<div class="empty">Пока нет завершённых тем. Выбери факультет и начни обучение.</div>`
    }

    <div style="margin-top:24px">
      <button class="ghost" onclick="resetProgress()">Сбросить весь прогресс</button>
    </div>
  `;
}

function resetProgress(){
  if(confirm("Точно сбросить весь прогресс и черновики?")){
    state={completed:[],attempts:0,correct:0,drafts:{}};
    saveState();
    renderProgress(document.getElementById("view"));
  }
}

function renderAbout(v){
  setCrumb("О платформе");

  v.innerHTML=`
    <h1 class="page-title">О MATH ACADEMY</h1>
    <p class="page-subtitle">Единая среда для системного изучения математики.</p>

    <section class="lesson-card">
      <h3>Как устроена академия</h3>
      <p><b>Теория</b> — определения, объяснения и разобранные примеры.</p>
      <p><b>Практика</b> — самостоятельные задания с полем для решения и отдельным полем ответа.</p>
      <p><b>Экзамен</b> — проверка знаний без пошаговых подсказок.</p>
      <p><b>Продвинутый</b> — задачи повышенной сложности.</p>
    </section>

    <div class="notice">
      Данные о прогрессе хранятся в localStorage этого браузера.
      При очистке данных сайта прогресс может удалиться.
      Для переноса на другое устройство понадобится отдельная система аккаунтов и синхронизации.
    </div>
  `;
}

document.querySelectorAll(".nav-link").forEach(b=>{
  b.addEventListener("click",()=>go(b.dataset.page));
});

document.getElementById("menuButton").addEventListener("click",()=>{
  document.getElementById("sidebar").classList.toggle("open");
});

window.go=go;
window.openFaculty=openFaculty;
window.openGrade=openGrade;
window.openTopic=openTopic;
window.openMode=openMode;
window.filterTopics=filterTopics;
window.saveDraft=saveDraft;
window.checkTask=checkTask;
window.showHint=showHint;
window.finishTopic=finishTopic;
window.resetProgress=resetProgress;

render();
