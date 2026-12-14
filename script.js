(() => {
  "use strict";

  const TASKS_STORAGE_KEY = "todo-list-tasks";
  const COMPLETED_TOTAL_STORAGE_KEY = "todo-list-completed-total";
  const THEME_STORAGE_KEY = "todo-list-theme";
  const ACCOUNTS_STORAGE_KEY = "todo-list-accounts";
  const ACCOUNT_SESSION_KEY = "todo-list-account-session";
  const PASSWORD_HASH_ITERATIONS = 120000;
  const TITLE_MAX_LENGTH = 80;

  // --- Интеграция с внешним API (идея из файла const API = ...) ---
  const API_BASE_URL = "https://dummyjson.com/todos";
  const SAMPLE_TASKS_LIMIT = 6;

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
    quoteCard: document.querySelector(".quote-card"),
    supportDetails: document.getElementById("support-details"),
    accountButton: document.getElementById("account-button"),
    accountName: document.getElementById("account-name"),
    accountDialog: document.getElementById("account-dialog"),
    accountClose: document.getElementById("account-close"),
    accountForm: document.getElementById("account-form"),
    accountTitle: document.getElementById("account-title"),
    accountNameField: document.getElementById("account-name-field"),
    accountNameInput: document.getElementById("account-name-input"),
    accountEmailInput: document.getElementById("account-email"),
    accountPasswordInput: document.getElementById("account-password"),
    accountMessage: document.getElementById("account-message"),
    accountSubmit: document.getElementById("account-submit"),
    accountLoginMode: document.getElementById("account-login-mode"),
    accountRegisterMode: document.getElementById("account-register-mode"),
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
    weekdayList: document.getElementById("weekday-list"),
    appRoot: document.querySelector(".app")
  };

  let activeAccount = loadActiveAccount();
  let tasks = loadTasks();
  let completedAllTime = loadCompletedTotal();
  let accountMode = "login";

  function isValidAccount(account) {
    return account && typeof account.id === "string" && typeof account.name === "string" &&
      typeof account.email === "string" && typeof account.salt === "string" &&
      typeof account.passwordHash === "string";
  }

  function loadAccounts() {
    try {
      const savedAccounts = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
      if (!savedAccounts) return [];
      const parsedAccounts = JSON.parse(savedAccounts);
      if (!Array.isArray(parsedAccounts) || !parsedAccounts.every(isValidAccount)) {
        throw new Error("Список аккаунтов имеет неверный формат.");
      }
      return parsedAccounts;
    } catch (error) {
      console.error("Не удалось загрузить локальные аккаунты.", error);
      throw new Error("Не удалось прочитать аккаунты из хранилища браузера.");
    }
  }

  function loadActiveAccount() {
    try {
      const accountId = localStorage.getItem(ACCOUNT_SESSION_KEY);
      if (!accountId) return null;
      const account = loadAccounts().find((item) => item.id === accountId);
      if (account) return account;
      localStorage.removeItem(ACCOUNT_SESSION_KEY);
    } catch (error) {
      console.error("Не удалось восстановить локальный аккаунт.", error);
      showStorageError("Не удалось восстановить локальный аккаунт.", error);
    }
    return null;
  }

  function getAccountStorageKey(key) {
    return activeAccount ? `${key}:${activeAccount.id}` : key;
  }

  function loadTasks() {
    try {
      const savedTasks = localStorage.getItem(getAccountStorageKey(TASKS_STORAGE_KEY));
      if (!savedTasks) return [];
      const parsedTasks = JSON.parse(savedTasks);
      if (!Array.isArray(parsedTasks)) throw new Error("Сохранённый список задач имеет неверный формат.");
      return parsedTasks.filter(isValidTask).map((task) => ({
        id: task.id,
        title: task.title,
        date: task.date,
        category: task.category || inferCategory(task.title),
        completed: task.completed,
        createdAt: task.createdAt || new Date().toISOString(),
        remoteId: typeof task.remoteId === "number" ? task.remoteId : undefined,
        source: task.source === "api" ? "api" : "local"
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
      const savedTotal = Number(localStorage.getItem(getAccountStorageKey(COMPLETED_TOTAL_STORAGE_KEY)) || 0);
      return Number.isSafeInteger(savedTotal) && savedTotal >= 0 ? savedTotal : 0;
    } catch (error) {
      showStorageError("Не удалось загрузить счётчик выполненных задач.", error);
      return 0;
    }
  }

  function saveState() {
    try {
      localStorage.setItem(getAccountStorageKey(TASKS_STORAGE_KEY), JSON.stringify(tasks));
      localStorage.setItem(getAccountStorageKey(COMPLETED_TOTAL_STORAGE_KEY), String(completedAllTime));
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

  function updateAccountUI() {
    elements.accountName.hidden = !activeAccount;
    elements.accountName.textContent = activeAccount ? activeAccount.name : "";
    elements.accountButton.textContent = activeAccount ? "Выйти" : "Войти";
    elements.accountButton.setAttribute(
      "aria-label",
      activeAccount ? `Выйти из аккаунта ${activeAccount.name}` : "Войти или создать аккаунт"
    );
  }

  function showAccountMessage(message, isError = false) {
    elements.accountMessage.textContent = message;
    elements.accountMessage.classList.toggle("is-error", isError);
  }

  function setAccountMode(mode) {
    accountMode = mode;
    const isRegistering = mode === "register";
    elements.accountTitle.textContent = isRegistering ? "Создать аккаунт" : "Войти";
    elements.accountSubmit.textContent = isRegistering ? "Создать аккаунт" : "Войти";
    elements.accountNameField.hidden = !isRegistering;
    elements.accountNameInput.disabled = !isRegistering;
    elements.accountNameInput.required = isRegistering;
    elements.accountPasswordInput.autocomplete = isRegistering ? "new-password" : "current-password";
    elements.accountLoginMode.classList.toggle("is-active", !isRegistering);
    elements.accountRegisterMode.classList.toggle("is-active", isRegistering);
    elements.accountLoginMode.setAttribute("aria-pressed", String(!isRegistering));
    elements.accountRegisterMode.setAttribute("aria-pressed", String(isRegistering));
    elements.accountForm.reset();
    showAccountMessage("");
  }

  function saveAccounts(accounts) {
    try {
      localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
    } catch (error) {
      console.error("Не удалось сохранить локальный аккаунт.", error);
      throw new Error("Не удалось сохранить аккаунт в хранилище браузера.");
    }
  }

  function createPasswordSalt() {
    if (!window.crypto || !window.crypto.getRandomValues) {
      throw new Error("Браузер не поддерживает безопасное создание пароля.");
    }
    const salt = window.crypto.getRandomValues(new Uint8Array(16));
    return Array.from(salt, (byte) => byte.toString(16).padStart(2, "0")).join("");
  }

  async function hashPassword(password, salt) {
    if (!window.crypto || !window.crypto.subtle) {
      throw new Error("Проверка пароля доступна через HTTPS или localhost в современном браузере.");
    }
    const keyMaterial = await window.crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(password),
      "PBKDF2",
      false,
      ["deriveBits"]
    );
    const passwordBits = await window.crypto.subtle.deriveBits({
      name: "PBKDF2",
      salt: Uint8Array.from(salt.match(/.{2}/g), (byte) => parseInt(byte, 16)),
      iterations: PASSWORD_HASH_ITERATIONS,
      hash: "SHA-256"
    }, keyMaterial, 256);
    return Array.from(new Uint8Array(passwordBits), (byte) => byte.toString(16).padStart(2, "0")).join("");
  }

  function hashesMatch(first, second) {
    if (first.length !== second.length) return false;
    let difference = 0;
    for (let index = 0; index < first.length; index += 1) {
      difference |= first.charCodeAt(index) ^ second.charCodeAt(index);
    }
    return difference === 0;
  }

  function setActiveAccount(account) {
    try {
      if (account) {
        localStorage.setItem(ACCOUNT_SESSION_KEY, account.id);
      } else {
        localStorage.removeItem(ACCOUNT_SESSION_KEY);
      }
    } catch (error) {
      console.error("Не удалось изменить активный аккаунт.", error);
      showAccountMessage("Не удалось сохранить состояние входа в браузере.", true);
      return false;
    }

    activeAccount = account;
    tasks = loadTasks();
    completedAllTime = loadCompletedTotal();
    elements.searchInput.value = "";
    updateAccountUI();
    renderTasks();
    setApiStatus(account
      ? "Задачи аккаунта хранятся только в этом браузере."
      : "Выполните вход, чтобы открыть локальный аккаунт.");
    return true;
  }

  async function handleAccountSubmit(event) {
    event.preventDefault();
    elements.accountSubmit.disabled = true;
    showAccountMessage("");

    try {
      const email = elements.accountEmailInput.value.trim().toLocaleLowerCase("en");
      const password = elements.accountPasswordInput.value;
      const accounts = loadAccounts();
      let account;

      if (accountMode === "register") {
        const name = elements.accountNameInput.value.trim();
        if (!name) {
          showAccountMessage("Укажите имя.", true);
          return;
        }
        if (accounts.some((item) => item.email === email)) {
          showAccountMessage("Аккаунт с такой почтой уже существует.", true);
          return;
        }
        account = {
          id: createTaskId(),
          name,
          email,
          salt: createPasswordSalt(),
          passwordHash: ""
        };
        account.passwordHash = await hashPassword(password, account.salt);
        accounts.push(account);
        saveAccounts(accounts);
      } else {
        account = accounts.find((item) => item.email === email);
        if (!account || !hashesMatch(await hashPassword(password, account.salt), account.passwordHash)) {
          showAccountMessage("Неверная почта или пароль.", true);
          return;
        }
      }

      if (setActiveAccount(account)) {
        elements.accountForm.reset();
        elements.accountDialog.close();
      }
    } catch (error) {
      console.error("Не удалось выполнить действие с локальным аккаунтом.", error);
      showAccountMessage(error instanceof Error ? error.message : "Не удалось выполнить действие с аккаунтом.", true);
    } finally {
      elements.accountSubmit.disabled = false;
    }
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

  function getLocalIsoDate(date = new Date()) {
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }

  function createTaskId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") return window.crypto.randomUUID();
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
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
    if (task.source === "api") {
      const sourceTag = document.createElement("span");
      sourceTag.className = "task-category";
      sourceTag.textContent = "DummyJSON";
      meta.append(sourceTag);
    }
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

    const task = {
      id: createTaskId(),
      title,
      date,
      category: inferCategory(title),
      completed: false,
      createdAt: new Date().toISOString(),
      source: "local"
    };
    tasks.push(task);
    if (!saveState()) {
      tasks.pop();
      return;
    }
    elements.form.reset();
    updateTitleHint();
    renderTasks();
    elements.titleInput.focus();
    syncTaskWithApi(task, "POST");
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
    syncTaskWithApi(task, "PUT");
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
    syncTaskWithApi(deletedTask, "DELETE");
  }

  function clearCompletedTasks() {
    const previousTasks = tasks;
    const completedTasks = tasks.filter((task) => task.completed);
    tasks = tasks.filter((task) => !task.completed);
    if (!saveState()) {
      tasks = previousTasks;
      return;
    }
    renderTasks();
    completedTasks.forEach((task) => syncTaskWithApi(task, "DELETE"));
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
    elements.dateInput.value = getLocalIsoDate();
  }

  // --- Блок синхронизации с DummyJSON (перенесённая идея из файла const API = ...) ---

  function ensureApiStatusElement() {
    let statusElement = document.getElementById("api-status");
    if (statusElement) return statusElement;
    statusElement = document.createElement("p");
    statusElement.id = "api-status";
    statusElement.setAttribute("aria-live", "polite");
    statusElement.style.cssText = "margin:10px 0 0;font-size:11px;color:var(--muted);";
    (elements.quoteCard || elements.appRoot)?.insertAdjacentElement("afterend", statusElement);
    return statusElement;
  }

  function setApiStatus(message, isOffline = false) {
    const statusElement = ensureApiStatusElement();
    statusElement.textContent = message;
    statusElement.style.color = isOffline ? "#ad572e" : "var(--muted)";
  }

  async function syncTaskWithApi(task, method) {
    if (activeAccount) {
      setApiStatus("Задачи аккаунта хранятся только в этом браузере.");
      return;
    }
    if (!navigator.onLine) {
      setApiStatus("Нет соединения: изменения сохранены только на этом устройстве.", true);
      return;
    }
    if (method !== "POST" && !task.remoteId) return;
    try {
      const url = method === "POST" ? `${API_BASE_URL}/add` : `${API_BASE_URL}/${task.remoteId}`;
      const response = await fetch(url, {
        method,
        headers: method === "DELETE" ? undefined : { "Content-Type": "application/json" },
        body: method === "DELETE" ? undefined : JSON.stringify({ todo: task.title, completed: task.completed, userId: 1 })
      });
      if (!response.ok) throw new Error("Ошибка ответа API");
      if (method === "POST") {
        const result = await response.json();
        task.remoteId = result.id;
        task.source = "api";
        if (!activeAccount && tasks.includes(task)) saveState();
      }
      setApiStatus("Синхронизировано с DummyJSON.");
    } catch (error) {
      console.error("Не удалось синхронизировать задачу с API.", error);
      setApiStatus("API недоступен: изменения сохранены только на этом устройстве.", true);
    }
  }

  async function fetchRandomSampleTasks(limit = SAMPLE_TASKS_LIMIT) {
    const metaResponse = await fetch(`${API_BASE_URL}?limit=1`);
    if (!metaResponse.ok) throw new Error("Ошибка ответа API");
    const meta = await metaResponse.json();
    const maxSkip = Math.max(0, Number(meta.total) - limit);
    const skip = Math.floor(Math.random() * (maxSkip + 1));
    const response = await fetch(`${API_BASE_URL}?limit=${limit}&skip=${skip}`);
    if (!response.ok) throw new Error("Ошибка ответа API");
    const data = await response.json();
    return data.todos;
  }

  async function loadSampleTasksIfEmpty() {
    if (activeAccount || tasks.length > 0) return;
    setApiStatus("Загрузка демо-задач из DummyJSON…");
    try {
      const todos = await fetchRandomSampleTasks();
      if (activeAccount || tasks.length > 0) return;
      const todayIso = getLocalIsoDate();
      tasks = todos.map((todo) => ({
        id: createTaskId(),
        title: todo.todo,
        date: todayIso,
        category: inferCategory(todo.todo),
        completed: todo.completed,
        createdAt: new Date().toISOString(),
        remoteId: todo.id,
        source: "api"
      }));
      saveState();
      setApiStatus("DummyJSON демо подключено.");
      renderTasks();
    } catch (error) {
      console.error("Не удалось загрузить демо-задачи с API.", error);
      setApiStatus("API недоступен: начните со своего пустого списка.", true);
    }
  }

  elements.form.addEventListener("submit", addTask);
  elements.accountButton.addEventListener("click", () => {
    if (activeAccount) {
      setActiveAccount(null);
      return;
    }
    setAccountMode("login");
    elements.accountDialog.showModal();
    elements.accountEmailInput.focus();
  });
  elements.accountClose.addEventListener("click", () => elements.accountDialog.close());
  elements.accountForm.addEventListener("submit", handleAccountSubmit);
  elements.accountLoginMode.addEventListener("click", () => setAccountMode("login"));
  elements.accountRegisterMode.addEventListener("click", () => setAccountMode("register"));
  elements.accountDialog.addEventListener("click", (event) => {
    if (event.target === elements.accountDialog) elements.accountDialog.close();
  });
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
  window.addEventListener("online", () => setApiStatus("Соединение восстановлено."));
  window.addEventListener("offline", () => setApiStatus("Нет соединения: работа продолжается локально.", true));

  initializeTheme();
  updateAccountUI();
  setDefaultDate();
  updateTitleHint();
  renderTasks();
  if (!activeAccount) loadSampleTasksIfEmpty();
})();
