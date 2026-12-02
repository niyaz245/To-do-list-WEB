(() => {
  "use strict";

  const TASKS_STORAGE_KEY = "todo-list-tasks";
  const COMPLETED_TOTAL_STORAGE_KEY = "todo-list-completed-total";
  const THEME_STORAGE_KEY = "todo-list-theme";
  const TITLE_MAX_LENGTH = 80;
  const MOTIVATIONAL_QUOTES = [
    "Большие цели достигаются маленькими шагами.",
    "Ты уже молодец, потому что начал.",
    "Сосредоточься на следующем шаге — остальное придёт.",
    "Каждая завершённая задача освобождает место для нового.",
    "Не обязательно быть идеальным. Достаточно продолжать.",
    "Сегодня — хороший день, чтобы сделать что-то важное.",
    "День становится легче, когда у него есть понятный следующий шаг.",
    "Даже короткое усилие приближает тебя к цели.",
    "Начни с малого — этого достаточно для хорошего старта.",
    "Твой темп тоже ведёт вперёд.",
    "Ошибка — это опыт, который помогает выбрать лучший путь.",
    "Порядок в делах освобождает место для свежих идей.",
    "Не жди идеального момента: сделай сегодняшний момент полезным.",
    "Ты можешь изменить план и всё равно прийти к цели.",
    "Один завершённый пункт лучше длинного списка тревог.",
    "Усталость — повод передохнуть, а не отказаться от мечты.",
    "Сравнивай себя только с собой вчерашним.",
    "Терпение помогает большим замыслам обрести форму.",
    "Всё важное когда-то начиналось с простого решения.",
    "Удели делу несколько минут, и оно станет менее страшным.",
    "Каждый новый день даёт шанс попробовать ещё раз.",
    "Смелость часто выглядит как обычное «я начну».",
    "Ты не обязан успеть всё, чтобы сделать что-то значимое.",
    "Спокойная последовательность сильнее редких рывков.",
    "Отмечай прогресс, даже если он пока маленький.",
    "Сегодняшняя забота о себе — тоже полезный результат.",
    "Хороший план оставляет место для отдыха.",
    "Будь терпелив к себе, пока учишься новому.",
    "Действуй по силам, а силы появятся в процессе.",
    "Большой путь становится короче, когда разбит на шаги.",
    "Ты вправе начать заново столько раз, сколько нужно.",
    "Мечта становится ближе, когда у неё появляется дата.",
    "Решение начать уже меняет ход дня.",
    "Каждая попытка делает следующий шаг увереннее.",
    "Несовершенный результат лучше бесконечного ожидания.",
    "Сосредоточься на том, что можешь сделать прямо сейчас.",
    "Даже тихий прогресс остаётся прогрессом.",
    "Уважай свои усилия, а не только итог.",
    "Твоя настойчивость складывается из простых повторений.",
    "Отдыхай без чувства вины: восстановление тоже часть пути.",
    "Пусть сегодня будет достаточно одного полезного шага.",
    "Неудачный день не отменяет всех твоих достижений.",
    "Ты способен больше, чем подсказывает первая трудность.",
    "Начало может быть неловким — продолжение станет увереннее.",
    "Выбирай направление и двигайся в комфортном ритме.",
    "Делай паузы, чтобы снова увидеть главное.",
    "Маленькая победа заслуживает внимания.",
    "Задача кажется проще, когда ты уже начал её выполнять.",
    "Береги внимание для того, что действительно важно.",
    "Твой прогресс не обязан быть заметен другим.",
    "Пусть список задач помогает, а не торопит тебя.",
    "Каждое завершённое дело — доказательство твоей способности действовать.",
    "Сегодня можно сделать чуть лучше, чем вчера.",
    "Не торопись быть готовым — готовность приходит с практикой.",
    "Верь не только в цель, но и в свои ежедневные шаги.",
    "Ты уже продвинулся дальше, чем в тот момент, когда сомневался."
  ];
  const WEEKDAYS = [
    { short: "Пн", day: 1 },
    { short: "Вт", day: 2 },
    { short: "Ср", day: 3 },
    { short: "Чт", day: 4 },
    { short: "Пт", day: 5 },
    { short: "Сб", day: 6 },
    { short: "Вс", day: 0 }
  ];

  const elements = {
    form: document.getElementById("task-form"),
    titleInput: document.getElementById("task-title"),
    dateInput: document.getElementById("task-date"),
    titleHint: document.getElementById("title-hint"),
    motivationButton: document.getElementById("motivation-button"),
    motivationText: document.getElementById("motivation-text"),
    quoteRefreshButton: document.getElementById("quote-refresh"),
    supportDetails: document.getElementById("support-details"),
    menuContainer: document.getElementById("menu-container"),
    menuToggle: document.getElementById("menu-toggle"),
    siteMenu: document.getElementById("site-menu"),
    themeButton: document.getElementById("theme-button"),
    completionStat: document.getElementById("completion-stat"),
    totalStat: document.getElementById("total-stat"),
    allTimeStat: document.getElementById("all-time-stat"),
    pendingStat: document.getElementById("pending-stat"),
    searchInput: document.getElementById("search-input"),
    sortSelect: document.getElementById("sort-select"),
    pendingList: document.getElementById("pending-list"),
    completedList: document.getElementById("completed-list"),
    pendingCount: document.getElementById("pending-count"),
    completedCount: document.getElementById("completed-count"),
    pendingEmpty: document.getElementById("pending-empty"),
    completedEmpty: document.getElementById("completed-empty"),
    searchEmpty: document.getElementById("search-empty"),
    clearCompletedButton: document.getElementById("clear-completed-button"),
    oldestTask: document.getElementById("oldest-task"),
    weekdayList: document.getElementById("weekday-list")
  };

  let tasks = loadTasks();
  let completedAllTime = loadCompletedTotal();

  function loadTasks() {
    try {
      const savedTasks = localStorage.getItem(TASKS_STORAGE_KEY);
      if (!savedTasks) return [];
      const parsedTasks = JSON.parse(savedTasks);
      if (!Array.isArray(parsedTasks)) throw new Error("Сохранённый список задач имеет неверный формат.");
      return parsedTasks.filter(isValidTask).map((task) => ({
        id: task.id,
        title: task.title,
        date: task.date,
        category: task.category || inferCategory(task.title),
        completed: task.completed,
        createdAt: task.createdAt || new Date().toISOString()
      }));
    } catch (error) {
      showStorageError("Не удалось загрузить сохранённые задачи.", error);
      return [];
    }
  }

  function isValidTask(task) {
    return task && typeof task.id === "string" && typeof task.title === "string" &&
      typeof task.date === "string" && typeof task.completed === "boolean";
  }

  function loadCompletedTotal() {
    try {
      const savedTotal = Number(localStorage.getItem(COMPLETED_TOTAL_STORAGE_KEY) || 0);
      return Number.isSafeInteger(savedTotal) && savedTotal >= 0 ? savedTotal : 0;
    } catch (error) {
      showStorageError("Не удалось загрузить счётчик выполненных задач.", error);
      return 0;
    }
  }

  function saveState() {
    try {
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
      localStorage.setItem(COMPLETED_TOTAL_STORAGE_KEY, String(completedAllTime));
      return true;
    } catch (error) {
      showStorageError("Не удалось сохранить изменения. Проверьте настройки хранилища браузера.", error);
      return false;
    }
  }

  function showStorageError(message, error) {
    console.error(message, error);
    window.alert(message);
  }

  function inferCategory(title) {
    const normalizedTitle = title.toLocaleLowerCase("ru");
    if (/уч[её]б|урок|заняти|экзамен/.test(normalizedTitle)) return "Учёба";
    if (/дом|уборк|кухн|комнат/.test(normalizedTitle)) return "Дом";
    if (/работ|проект|встреч/.test(normalizedTitle)) return "Работа";
    if (/покуп|магазин|продукт/.test(normalizedTitle)) return "Покупки";
    return "Личное";
  }

  function formatDate(dateString) {
    const [year, month, day] = dateString.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    return new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "short", year: "numeric" }).format(date);
  }

  function compareTasks(first, second) {
    if (elements.sortSelect.value === "alphabetical") {
      return first.title.localeCompare(second.title, "ru", { sensitivity: "base" });
    }
    return first.date.localeCompare(second.date) || first.title.localeCompare(second.title, "ru");
  }

  function createTaskElement(task) {
    const item = document.createElement("li");
    item.className = `task-item${task.completed ? " is-completed" : ""}`;

    const toggleButton = document.createElement("button");
    toggleButton.className = "task-check";
    toggleButton.type = "button";
    toggleButton.setAttribute("aria-label", task.completed ? "Вернуть задачу в планы" : "Отметить задачу выполненной");
    toggleButton.setAttribute("aria-pressed", String(task.completed));
    const checkmark = document.createElement("span");
    checkmark.setAttribute("aria-hidden", "true");
    checkmark.textContent = task.completed ? "✓" : "";
    toggleButton.append(checkmark);
    toggleButton.addEventListener("click", () => toggleTask(task.id));

    const copy = document.createElement("div");
    copy.className = "task-copy";
    const title = document.createElement("p");
    title.className = "task-title";
    title.textContent = task.title;
    const meta = document.createElement("div");
    meta.className = "task-meta";
    const date = document.createElement("span");
    date.textContent = formatDate(task.date);
    const category = document.createElement("span");
    category.className = "task-category";
    category.textContent = task.category;
    meta.append(date, category);
    copy.append(title, meta);

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.setAttribute("aria-label", `Удалить задачу: ${task.title}`);
    deleteButton.textContent = "×";
    deleteButton.addEventListener("click", () => deleteTask(task.id));

    item.append(toggleButton, copy, deleteButton);
    return item;
  }

  function renderTasks() {
    const searchTerm = elements.searchInput.value.trim().toLocaleLowerCase("ru");
    const matchingTasks = tasks.filter((task) =>
      `${task.title} ${task.category}`.toLocaleLowerCase("ru").includes(searchTerm)
    );
    const visiblePending = matchingTasks.filter((task) => !task.completed).sort(compareTasks);
    const visibleCompleted = matchingTasks.filter((task) => task.completed).sort(compareTasks);

    elements.pendingList.replaceChildren(...visiblePending.map(createTaskElement));
    elements.completedList.replaceChildren(...visibleCompleted.map(createTaskElement));

    const isSearching = searchTerm.length > 0;
    elements.pendingCount.textContent = String(visiblePending.length);
    elements.completedCount.textContent = String(visibleCompleted.length);
    elements.pendingEmpty.hidden = visiblePending.length > 0 || isSearching;
    elements.completedEmpty.hidden = visibleCompleted.length > 0 || isSearching;
    elements.searchEmpty.hidden = !isSearching || matchingTasks.length > 0;
    elements.pendingList.hidden = visiblePending.length === 0;
    elements.completedList.hidden = visibleCompleted.length === 0;
    elements.clearCompletedButton.disabled = !tasks.some((task) => task.completed);
    renderStats();
    renderOldestTask();
    renderWeekdayStats();
  }

  function renderStats() {
    const completedCount = tasks.filter((task) => task.completed).length;
    const pendingCount = tasks.length - completedCount;
    const completionPercent = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0;
    elements.completionStat.textContent = `${completionPercent}%`;
    elements.totalStat.textContent = String(tasks.length);
    elements.allTimeStat.textContent = String(completedAllTime);
    elements.pendingStat.textContent = String(pendingCount);
  }

  function renderOldestTask() {
    const oldestTask = tasks
      .filter((task) => !task.completed)
      .sort((first, second) => first.date.localeCompare(second.date))[0];
    if (!oldestTask) {
      elements.oldestTask.textContent = "Нет невыполненных задач";
      return;
    }
    elements.oldestTask.textContent = `${oldestTask.title} — срок ${formatDate(oldestTask.date)}`;
  }

  function renderWeekdayStats() {
    const counts = new Map(WEEKDAYS.map(({ day }) => [day, 0]));
    tasks.forEach((task) => {
      const createdAt = new Date(task.createdAt);
      if (!Number.isNaN(createdAt.getTime())) {
        const weekday = createdAt.getDay();
        counts.set(weekday, (counts.get(weekday) || 0) + 1);
      }
    });
    elements.weekdayList.replaceChildren(...WEEKDAYS.map(({ short, day }) => {
      const item = document.createElement("li");
      const label = document.createElement("span");
      label.className = "weekday-label";
      label.textContent = short;
      const count = document.createElement("span");
      count.className = "weekday-count";
      count.textContent = String(counts.get(day));
      item.append(label, count);
      return item;
    }));
  }

  function addTask(event) {
    event.preventDefault();
    const title = elements.titleInput.value.trim();
    const date = elements.dateInput.value;
    if (!title) {
      elements.titleInput.focus();
      return;
    }
    if (title.length > TITLE_MAX_LENGTH) {
      updateTitleHint();
      elements.titleInput.focus();
      return;
    }
    if (!date) {
      elements.dateInput.focus();
      return;
    }

    tasks.push({
      id: createTaskId(),
      title,
      date,
      category: inferCategory(title),
      completed: false,
      createdAt: new Date().toISOString()
    });
    if (!saveState()) {
      tasks.pop();
      return;
    }
    elements.form.reset();
    updateTitleHint();
    renderTasks();
    elements.titleInput.focus();
  }

  function createTaskId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") return window.crypto.randomUUID();
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function toggleTask(taskId) {
    const task = tasks.find((item) => item.id === taskId);
    if (!task) return;
    const previousCompleted = task.completed;
    const previousTotal = completedAllTime;
    task.completed = !task.completed;
    if (task.completed) completedAllTime += 1;
    if (!saveState()) {
      task.completed = previousCompleted;
      completedAllTime = previousTotal;
      return;
    }
    renderTasks();
  }

  function deleteTask(taskId) {
    const taskIndex = tasks.findIndex((task) => task.id === taskId);
    if (taskIndex === -1) return;
    const [deletedTask] = tasks.splice(taskIndex, 1);
    if (!saveState()) {
      tasks.splice(taskIndex, 0, deletedTask);
      return;
    }
    renderTasks();
  }

  function clearCompletedTasks() {
    const previousTasks = tasks;
    tasks = tasks.filter((task) => !task.completed);
    if (!saveState()) {
      tasks = previousTasks;
      return;
    }
    renderTasks();
  }

  function updateTitleHint() {
    const length = elements.titleInput.value.length;
    const isTooLong = length > TITLE_MAX_LENGTH;
    elements.titleHint.textContent = isTooLong
      ? `Слишком длинное название: ${length}/${TITLE_MAX_LENGTH} символов`
      : `${length}/${TITLE_MAX_LENGTH} символов`;
    elements.titleHint.classList.toggle("warning", isTooLong);
    elements.titleInput.setAttribute("aria-invalid", String(isTooLong));
  }

  function showMotivation() {
    const quoteIndex = Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length);
    elements.motivationText.textContent = MOTIVATIONAL_QUOTES[quoteIndex];
  }

  function setMenuOpen(isOpen) {
    elements.siteMenu.hidden = !isOpen;
    elements.menuToggle.setAttribute("aria-expanded", String(isOpen));
    elements.menuToggle.setAttribute("aria-label", isOpen ? "Закрыть меню" : "Открыть меню");
  }

  function closeMenuOnEscape(event) {
    if (event.key !== "Escape") return;
    if (!elements.siteMenu.hidden) {
      setMenuOpen(false);
      elements.menuToggle.focus();
    }
    if (!elements.supportDetails.hidden) {
      setSupportDetailsOpen(false);
      elements.motivationButton.focus();
    }
  }

  function setSupportDetailsOpen(isOpen) {
    elements.supportDetails.hidden = !isOpen;
    elements.motivationButton.setAttribute("aria-expanded", String(isOpen));
  }

  function applyTheme(theme) {
    const isDark = theme === "dark";
    document.documentElement.dataset.theme = theme;
    elements.themeButton.setAttribute("aria-pressed", String(isDark));
    elements.themeButton.setAttribute("aria-label", isDark ? "Включить светлую тему" : "Включить тёмную тему");
    elements.themeButton.querySelector(".theme-icon").textContent = isDark ? "☀" : "☾";

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    themeMeta?.setAttribute("content", isDark ? "#0f141c" : "#f3f6fb");
  }

  function initializeTheme() {
    let savedTheme = null;
    try {
      savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    } catch (error) {
      console.error("Не удалось загрузить сохранённую тему.", error);
    }
    applyTheme(savedTheme === "light" ? "light" : "dark");
  }

  function toggleTheme() {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch (error) {
      console.error("Не удалось сохранить тему.", error);
    }
  }

  function setDefaultDate() {
    const today = new Date();
    const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 10);
    elements.dateInput.value = localDate;
  }

  elements.form.addEventListener("submit", addTask);
  elements.titleInput.addEventListener("input", updateTitleHint);
  elements.searchInput.addEventListener("input", renderTasks);
  elements.sortSelect.addEventListener("change", renderTasks);
  elements.motivationButton.addEventListener("click", () => {
    setSupportDetailsOpen(elements.supportDetails.hidden);
  });
  elements.quoteRefreshButton.addEventListener("click", showMotivation);
  elements.menuToggle.addEventListener("click", () => {
    setMenuOpen(elements.siteMenu.hidden);
  });
  elements.siteMenu.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      setMenuOpen(false);
      elements.menuToggle.focus();
    }
  });
  document.addEventListener("click", (event) => {
    if (!elements.menuContainer.contains(event.target)) setMenuOpen(false);
  });
  document.addEventListener("keydown", closeMenuOnEscape);
  elements.themeButton.addEventListener("click", toggleTheme);
  elements.clearCompletedButton.addEventListener("click", clearCompletedTasks);
  initializeTheme();
  setDefaultDate();
  updateTitleHint();
  renderTasks();
})();