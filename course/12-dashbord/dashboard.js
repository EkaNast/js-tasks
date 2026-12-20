// ========================================
// 1. DOM-ЭЛЕМЕНТЫ ТОВАРОВ
// ========================================

const productsStatus = document.getElementById("products-status");
const productsLoading = document.getElementById("loading-message");
const productsError = document.getElementById("error-message");
const productsRetry = document.getElementById("repeat-button");
const productsEmpty = document.getElementById("empty-message");
const productsList = document.querySelector(".results__list");

const productsMetric = document.getElementById("products-metric");

// DOM-элементы фильтров и сортировки каталога
const filtersSearch = document.getElementById("filters-search");
const categorySelect = document.getElementById("choice-category");
const priceInput = document.getElementById("price");
const priceError = document.getElementById("price-error");
const resetFiltersButton = document.getElementById("reset-button");
const resetEmptyFiltersButton = document.getElementById("filters-button");
const resultsCount = document.getElementById("results-count");
const productOrder = document.getElementById("order");
const gridViewButton = document.getElementById("grid-view");
const listViewButton = document.getElementById("list");

const autocompleteInput = document.getElementById("product-search");
const autocompleteList = document.getElementById("products-list");
const autocompleteStatus = document.getElementById("search-status");
const autocompleteError = document.getElementById("search-error");
const autocompleteRetry = document.getElementById("retry-button");

const usersResultsStatus = document.getElementById("users-results-status");
const sidebarNav = document.querySelector(".sidebar__nav");

// DOM-элементы редактирования профиля
const profileForm = document.getElementById("profile-form");
const editProfileButton = document.getElementById("edit-profile");
const cancelProfileEditButton = document.getElementById("cancel-profile");

const profileError = document.getElementById("edit-name-error");
const profilePositionError = document.getElementById("edit-position-error");

const PROFILE_STORAGE_KEY = "dashboard-profile";

const profileFields = {
  name: document.getElementById("edit-name"),
  position: document.getElementById("edit-position"),
  city: document.getElementById("edit-location"),
  availability: document.getElementById("edit-availability"),
  about: document.getElementById("edit-description"),
  skills: document.getElementById("edit-skills"),
  github: document.getElementById("edit-github"),
};

const profileButton = document.getElementById("profile");
const profileCard = document.querySelector(".profile-card");

// DOM-элементы центра уведомлений
const notificationButton = document.querySelector(
  ".dashboard-header__notifications",
);
const notificationPanel = document.getElementById("notification-panel");
const notificationCount = document.querySelector(".dashboard-header__count");
const allReadButton = document.getElementById("all-read");

// ========================================
// 2. DOM-ЭЛЕМЕНТЫ ПОЛЬЗОВАТЕЛЕЙ
// ========================================

const usersStatus = document.getElementById("users-status");
const usersTableBody = document.querySelector(".users tbody");
const usersUpdate = document.getElementById("update");

const usersLoading = document.getElementById("users-loading");
const usersError = document.getElementById("users-error");
const usersRetry = document.getElementById("users-retry");
const usersEmpty = document.getElementById("users-empty");

const usersMetric = document.getElementById("users-metric");
const usersSearch = document.getElementById("users-search");

const sortNameButton = document.getElementById("sort-name");
const sortAgeButton = document.getElementById("sort-age");

const prevPageButton = document.getElementById("prev-page");
const nextPageButton = document.getElementById("next-page");
const pageInfo = document.getElementById("page-info");

const nameHeader = sortNameButton?.closest("th");
const ageHeader = sortAgeButton?.closest("th");

const nameAsc = document.getElementById("name-asc");
const nameDesc = document.getElementById("name-desc");
const ageAsc = document.getElementById("age-asc");
const ageDesc = document.getElementById("age-desc");

// ========================================
// 3. DOM-ЭЛЕМЕНТЫ TOAST
// ========================================

const toastContainer = document.querySelector(".toast-container");

let isToastDestroyed = false;

let visibleToasts = [];
let toastWaitlist = [];

let nextToastId = 1;
let lastToastTrigger = null;

const MAX_VISIBLE_TOASTS = 3;

// ========================================
// 4. DOM-ЭЛЕМЕНТЫ MODAL
// ========================================

const dialog = document.querySelector(".dialog");

const dialogTitle = document.getElementById("dialog-title");
const dialogDescription = document.getElementById("dialog-description");
const productName = document.getElementById("product-name");

const cancelHideButton = document.getElementById("cancel-hide");
const confirmHideButton = document.getElementById("confirm-hide");

let productToHide = null;
let lastDialogTrigger = null;

// ========================================
// 5. ХРАНИЛИЩЕ СКРЫТЫХ ТОВАРОВ
// ========================================

const HIDDEN_PRODUCTS_KEY = "dashboard-hidden-products";

let hiddenProductIds = new Set();

function getHiddenProductsFromStorage() {
  try {
    const savedProducts = localStorage.getItem(HIDDEN_PRODUCTS_KEY);

    if (!savedProducts) {
      return [];
    }

    const parsedProducts = JSON.parse(savedProducts);

    if (!Array.isArray(parsedProducts)) {
      return [];
    }

    return parsedProducts.filter((id) => Number.isInteger(id));
  } catch (error) {
    console.error("Не удалось прочитать скрытые товары:", error);
    return [];
  }
}

function saveHiddenProducts() {
  try {
    localStorage.setItem(
      HIDDEN_PRODUCTS_KEY,
      JSON.stringify([...hiddenProductIds]),
    );

    return true;
  } catch (error) {
    console.error("Не удалось сохранить скрытые товары:", error);

    toast("Не удалось сохранить список скрытых товаров", {
      type: "error",
    });

    return false;
  }
}

hiddenProductIds = new Set(getHiddenProductsFromStorage());

// ========================================
// 6. БАЗОВЫЙ URL API
// ========================================

const BASE_API_URL = "https://dummyjson.com";

const getFullUrl = (segment) => `${BASE_API_URL}${segment}`;

// ========================================
// 7. ПАРАМЕТРЫ ЗАПРОСА ТОВАРОВ
// ========================================

const productsParams = new URLSearchParams({
  limit: "100",
  select: "id,title,price,category,rating,stock,thumbnail",
});

const productsUrl = getFullUrl(`/products?${productsParams.toString()}`);

// ========================================
// 8. ОБЩАЯ ФУНКЦИЯ ПОЛУЧЕНИЯ ДАННЫХ
// ========================================

async function fetchData(url, signal) {
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(`Ошибка HTTP: ${response.status}`);
  }

  return await response.json();
}

// ========================================
// 9. ПОЛУЧЕНИЕ ТОВАРОВ
// ========================================

async function getProducts({ signal } = {}) {
  const data = await fetchData(productsUrl, signal);

  if (!Array.isArray(data.products)) {
    throw new Error("Некорректный массив товаров");
  }

  if (typeof data.total !== "number") {
    throw new Error("Некорректный total товаров");
  }

  return {
    products: data.products,
    total: data.total,
  };
}

// ========================================
// 10. ПАРАМЕТРЫ ЗАПРОСА ПОЛЬЗОВАТЕЛЕЙ
// ========================================

const usersParams = new URLSearchParams({
  limit: "100",
  select: "id,firstName,lastName,email,role,age",
});

const usersUrl = getFullUrl(`/users?${usersParams.toString()}`);

// ========================================
// 11. ПОЛУЧЕНИЕ ПОЛЬЗОВАТЕЛЕЙ
// ========================================

async function getUsers({ signal } = {}) {
  const data = await fetchData(usersUrl, signal);

  if (!Array.isArray(data.users)) {
    throw new Error("Некорректный массив пользователей");
  }

  if (typeof data.total !== "number") {
    throw new Error("Некорректный total пользователей");
  }

  return {
    users: data.users,
    total: data.total,
  };
}

// Общий AbortController для обработчиков приложения
const appController = new AbortController();
const appSignal = appController.signal;

let isAppDestroyed = false;

// ========================================
// 12. СОСТОЯНИЕ ПРИЛОЖЕНИЯ
// ========================================

let products = [];
let productsTotal = 0;

let users = [];
let usersTotal = 0;

let productsController = null;
let usersController = null;

// Состояние таблицы
const PAGE_SIZE = 10;

let currentPage = 1;
let sortField = "name";
let sortDirection = "asc";

// Состояние фильтров каталога
let catalogQuery = "";
let catalogCategory = "all";
let catalogMaxPrice = "";
let catalogSort = "price-asc";

// ========================================
// 13. TOAST MANAGER
// ========================================

function startToastTimer(toastItem) {
  if (toastItem.timeout <= 0) return;

  toastItem.timerId = setTimeout(() => {
    removeToast(toastItem);
  }, toastItem.timeout);
}

// Показываем уведомление
function showToast(toastItem) {
  toastContainer.append(toastItem.element);

  visibleToasts.push(toastItem);

  requestAnimationFrame(() => {
    toastItem.element.classList.add("toast--visible");
  });

  startToastTimer(toastItem);
}

// Создаём уведомление
function createToast(message, type, timeout) {
  if (isToastDestroyed || !toastContainer) return null;

  const toastElement = document.createElement("div");

  toastElement.classList.add("toast");
  toastElement.setAttribute("data-type", type);
  toastElement.setAttribute("role", "status");

  const messageElement = document.createElement("span");
  messageElement.textContent = message;

  const closeButton = document.createElement("button");

  closeButton.type = "button";
  closeButton.setAttribute("aria-label", "Закрыть уведомление");
  closeButton.textContent = "×";

  toastElement.append(messageElement, closeButton);

  const toastItem = {
    id: nextToastId++,
    message,
    type,
    timeout,
    element: toastElement,
    closeButton,
    timerId: null,
  };

  const handleCloseClick = (event) => {
    const isKeyboard = event.detail === 0;
    removeToast(toastItem, isKeyboard);
  };

  closeButton.addEventListener("click", handleCloseClick);

  toastItem.handleCloseClick = handleCloseClick;

  if (visibleToasts.length < MAX_VISIBLE_TOASTS) {
    showToast(toastItem);
  } else {
    toastWaitlist.push(toastItem);
  }

  return toastItem.id;
}

// Универсальная функция вызова уведомлений
function toast(message, options = {}) {
  if (isToastDestroyed) return null;

  const type = options.type ?? "info";
  const timeout = options.timeout ?? 4000;

  return createToast(message, type, timeout);
}

// Удаляем уведомление
function removeToast(toastItem, isKeyboard = false) {
  if (!toastItem) return;

  const visibleIndex = visibleToasts.indexOf(toastItem);

  if (visibleIndex === -1) {
    const waitingIndex = toastWaitlist.indexOf(toastItem);

    if (waitingIndex !== -1) {
      toastWaitlist.splice(waitingIndex, 1);
    }

    return;
  }

  clearTimeout(toastItem.timerId);

  toastItem.closeButton.removeEventListener(
    "click",
    toastItem.handleCloseClick,
  );

  toastItem.element.remove();

  visibleToasts.splice(visibleIndex, 1);

  if (isKeyboard) {
    const nextToast = visibleToasts[0];

    if (nextToast) {
      nextToast.closeButton.focus();
    } else if (lastToastTrigger?.isConnected) {
      lastToastTrigger.focus();
    }
  }

  if (toastWaitlist.length > 0 && !isToastDestroyed) {
    const nextToast = toastWaitlist.shift();
    showToast(nextToast);
  }
}

// Закрытие уведомления по ID
function closeToast(id) {
  if (isToastDestroyed) return;

  const toastItem = visibleToasts.find((item) => item.id === id);

  if (toastItem) {
    removeToast(toastItem);
    return;
  }

  const waitingToast = toastWaitlist.find((item) => item.id === id);

  if (waitingToast) {
    removeToast(waitingToast);
  }
}

// Уничтожение Toast Manager
function destroyToastManager() {
  if (isToastDestroyed) return;

  isToastDestroyed = true;

  [...visibleToasts, ...toastWaitlist].forEach((toastItem) => {
    clearTimeout(toastItem.timerId);

    toastItem.closeButton.removeEventListener(
      "click",
      toastItem.handleCloseClick,
    );

    toastItem.element.remove();
  });

  visibleToasts = [];
  toastWaitlist = [];

  if (toastContainer) {
    toastContainer.innerHTML = "";
  }
}

// ========================================
// 14. ОТОБРАЖЕНИЕ КАРТОЧЕК ТОВАРОВ
// ========================================

// Получаем товары, которые не скрыты пользователем
function getVisibleProducts() {
  return products.filter((product) => {
    return !hiddenProductIds.has(product.id);
  });
}

// Получаем отфильтрованные и отсортированные товары
function getFilteredProducts() {
  const query = catalogQuery.trim().toLowerCase();

  return getVisibleProducts()
    .filter((product) => {
      const matchesQuery = product.title.toLowerCase().includes(query);

      const matchesCategory =
        catalogCategory === "all" || product.category === catalogCategory;

      const matchesPrice =
        catalogMaxPrice === "" || product.price <= Number(catalogMaxPrice);

      return matchesQuery && matchesCategory && matchesPrice;
    })
    .sort((a, b) => {
      if (catalogSort === "price-asc") {
        return a.price - b.price || a.id - b.id;
      }

      if (catalogSort === "price-desc") {
        return b.price - a.price || b.id - a.id;
      }

      return a.title.localeCompare(b.title, "ru");
    });
}

// Заполняем список категорий на основе загруженных товаров
function populateCategories() {
  if (!categorySelect) return;

  const currentValue = catalogCategory;

  const categories = [
    ...new Set(products.map((product) => product.category)),
  ].sort((a, b) => a.localeCompare(b, "ru"));

  categorySelect.replaceChildren(
    new Option("Все категории", "all"),
    ...categories.map((category) => new Option(category, category)),
  );

  categorySelect.value =
    categories.includes(currentValue) || currentValue === "all"
      ? currentValue
      : "all";

  catalogCategory = categorySelect.value;
}

// Отрисовываем карточки товаров
function renderProducts(productsArray = getFilteredProducts()) {
  if (!productsList) return;

  productsList.replaceChildren();

  if (resultsCount) {
    resultsCount.textContent = String(productsArray.length);
  }

  if (productsEmpty) {
    const isApiEmpty = products.length === 0 && productsTotal === 0;
    const isFilteredEmpty = products.length > 0 && productsArray.length === 0;

    productsEmpty.hidden = !(isApiEmpty || isFilteredEmpty);

    const message = productsEmpty.querySelector("p");
    const resetButton = document.getElementById("filters-button");

    if (message) {
      message.textContent = isApiEmpty
        ? "Каталог пока пуст."
        : "По заданным условиям ничего не найдено.";
    }

    if (resetButton) {
      resetButton.hidden = !isFilteredEmpty;
    }
  }

  productsArray.forEach((product) => {
    const card = document.createElement("article");
    card.className = "product-card";
    card.dataset.productId = String(product.id);

    const imageWrapper = document.createElement("div");
    imageWrapper.className = "product-card__image-wrapper";

    const image = document.createElement("img");
    image.className = "product-card__image";
    image.src = product.thumbnail;
    image.alt = product.title;
    image.loading = "lazy";

    imageWrapper.append(image);

    const title = document.createElement("h2");
    title.className = "product-card__title";
    title.textContent = product.title;

    const rating = document.createElement("p");
    rating.className = "product-card__rating";
    rating.textContent = `Рейтинг: ${product.rating} из 5`;

    const footer = document.createElement("div");
    footer.className = "product-card__footer";

    const price = document.createElement("p");
    price.className = "product-card__price";
    price.textContent = `${product.price} USD`;

    const hideButton = document.createElement("button");
    hideButton.className = "product-card__hide";
    hideButton.type = "button";
    hideButton.dataset.productId = String(product.id);
    hideButton.textContent = "Скрыть товар";
    hideButton.setAttribute("aria-label", `Скрыть товар ${product.title}`);

    footer.append(price, hideButton);
    card.append(imageWrapper, title, rating, footer);

    productsList.append(card);
  });

  setCatalogView(catalogView);
}

// ========================================
// 15. ОБНОВЛЕНИЕ МЕТРИКИ ТОВАРОВ
// ========================================

function updateProductsMetric() {
  const visibleProducts = getVisibleProducts();

  // Метрика показывает загруженное количество / общее количество на сервере
  if (productsMetric) {
    productsMetric.textContent = `${products.length} / ${productsTotal}`;
  }

  if (productsStatus) {
    productsStatus.textContent =
      `Загружено ${products.length} из ${productsTotal} товаров. ` +
      `В каталоге доступно ${visibleProducts.length}.`;
  }

  if (resultsCount) {
    resultsCount.textContent = String(getFilteredProducts().length);
  }
}

// ========================================
// 16. ЗАГРУЗКА ТОВАРОВ
// ========================================

async function loadProducts() {
  // Отменяем предыдущий запрос, если он ещё выполняется
  productsController?.abort();

  productsController = new AbortController();

  const controller = productsController;

  productsLoading.hidden = false;
  productsError.hidden = true;
  productsEmpty.hidden = true;

  try {
    const data = await getProducts({
      signal: controller.signal,
    });

    // Не обновляем интерфейс устаревшим запросом
    if (controller !== productsController) return;

    products = data.products;
    productsTotal = data.total;

    populateCategories();
    updateProductsMetric();
    renderProducts();

    if (autocompleteInput?.value.trim()) {
      renderAutocomplete();
    }
  } catch (error) {
    if (error.name === "AbortError") return;
    if (controller !== productsController) return;

    productsStatus.textContent = "Не удалось загрузить товары.";
    productsError.hidden = false;

    productsList?.replaceChildren();

    closeAutocomplete();

    if (
      autocompleteInput?.value.trim().length >= 2 &&
      autocompleteError &&
      autocompleteRetry
    ) {
      autocompleteError.textContent =
        "Не удалось загрузить товары для подсказок.";

      autocompleteRetry.hidden = false;
    }

    if (productsMetric) {
      productsMetric.textContent = "—";
    }

    console.error("Ошибка загрузки товаров:", error);
  } finally {
    if (controller === productsController) {
      productsLoading.hidden = true;
    }
  }
}

// ========================================
// 17. MODAL — ОТКРЫТИЕ ДИАЛОГА
// ========================================

// Открываем диалог и передаём ему выбранный товар
function openHideDialog(product) {
  if (!dialog || !product) return;

  productToHide = product;

  // Запоминаем элемент, с которого открыли диалог
  lastDialogTrigger = document.activeElement;

  productName.textContent = product.title;

  dialogTitle.textContent = "Скрыть товар?";

  dialogDescription.replaceChildren(
    document.createTextNode(
      `Товар «${product.title}» будет скрыт только в этом учебном интерфейсе. Данные API не изменяются.`,
    ),
  );

  dialog.showModal();

  cancelHideButton.focus();
}

// Закрытие диалога
function closeHideDialog() {
  if (!dialog || !dialog.open) return;

  dialog.close();
}

// ========================================
// 18. MODAL — ОТМЕНА
// ========================================

function onCancelHide() {
  productToHide = null;

  closeHideDialog();
}

// ========================================
// 19. MODAL — ПОДТВЕРЖДЕНИЕ СКРЫТИЯ
// ========================================

function onConfirmHide() {
  if (!productToHide) return;

  const product = productToHide;

  // Добавляем ID товара в список скрытых
  hiddenProductIds.add(product.id);

  // Сохраняем список в localStorage
  saveHiddenProducts();

  // Обновляем каталог и метрики
  updateProductsMetric();
  renderProducts();

  // Закрываем диалог
  productToHide = null;
  closeHideDialog();

  // Показываем уведомление
  toast(`Товар «${product.title}» скрыт из каталога`, {
    type: "success",
  });
}

// ========================================
// 20. ОБРАБОТЧИКИ MODAL
// ========================================

// Отмена
cancelHideButton?.addEventListener("click", onCancelHide, {
  signal: appSignal,
});

// Подтверждение
confirmHideButton?.addEventListener("click", onConfirmHide, {
  signal: appSignal,
});

// После закрытия диалога возвращаем фокус
dialog?.addEventListener(
  "close",
  () => {
    productToHide = null;

    if (lastDialogTrigger?.isConnected) {
      lastDialogTrigger.focus();
    } else {
      filtersSearch?.focus();
    }

    lastDialogTrigger = null;
  },
  { signal: appSignal },
);

// ========================================
// 21. ОБРАБОТЧИК КНОПОК СКРЫТИЯ ТОВАРОВ
// ========================================

// Используем делегирование событий,
// потому что карточки создаются динамически
function onProductsListClick(event) {
  const hideButton = event.target.closest(".product-card__hide");

  if (!hideButton || !productsList.contains(hideButton)) {
    return;
  }

  const productId = Number(hideButton.dataset.productId);

  const product = products.find((item) => item.id === productId);

  if (!product) return;

  openHideDialog(product);
}

productsList?.addEventListener("click", onProductsListClick, {
  signal: appSignal,
});

// ========================================
// 22. ВОССТАНОВЛЕНИЕ СКРЫТЫХ ТОВАРОВ
// ========================================

const restoreHiddenButton = document.getElementById("restore-hidden");

function restoreHiddenProducts() {
  if (hiddenProductIds.size === 0) {
    toast("Нет скрытых товаров для восстановления", {
      type: "info",
    });

    return;
  }

  const restoredCount = hiddenProductIds.size;

  hiddenProductIds.clear();

  saveHiddenProducts();

  updateProductsMetric();
  renderProducts();

  toast(`Восстановлено товаров: ${restoredCount}`, {
    type: "success",
  });
}

restoreHiddenButton?.addEventListener("click", restoreHiddenProducts, {
  signal: appSignal,
});

// ========================================
// 23. ПОЛУЧЕНИЕ ОТФИЛЬТРОВАННЫХ ПОЛЬЗОВАТЕЛЕЙ
// ========================================

function getFilteredUsers() {
  const query = usersSearch.value.trim().toLowerCase();

  return [...users]
    .filter((user) => {
      const fullName = `${user.firstName} ${user.lastName}`.toLowerCase();
      const email = user.email.toLowerCase();

      return fullName.includes(query) || email.includes(query);
    })
    .sort((a, b) => {
      let comparison = 0;

      if (sortField === "name") {
        const nameA = `${a.firstName} ${a.lastName}`;
        const nameB = `${b.firstName} ${b.lastName}`;

        comparison = nameA.localeCompare(nameB, "ru");
      }

      if (sortField === "age") {
        comparison = a.age - b.age;
      }

      return sortDirection === "asc" ? comparison : -comparison;
    });
}

// ========================================
// 24. ОБНОВЛЕНИЕ СТАТУСА ПАГИНАЦИИ
// ========================================

function updatePagination(totalPages) {
  if (!pageInfo) return;

  pageInfo.textContent = `Страница ${currentPage} из ${totalPages}`;

  if (prevPageButton) {
    prevPageButton.disabled = currentPage <= 1;
  }

  if (nextPageButton) {
    nextPageButton.disabled = currentPage >= totalPages;
  }
}

// ========================================
// 25. ОТОБРАЖЕНИЕ ТАБЛИЦЫ ПОЛЬЗОВАТЕЛЕЙ
// ========================================

function updateUsersTable() {
  if (!usersTableBody) return;

  usersTableBody.replaceChildren();

  const filteredUsers = getFilteredUsers();

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));

  currentPage = Math.min(Math.max(currentPage, 1), totalPages);

  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const pageUsers = filteredUsers.slice(startIndex, startIndex + PAGE_SIZE);

  if (usersResultsStatus) {
    usersResultsStatus.textContent = `Найдено: ${filteredUsers.length} из ${usersTotal}`;
  }

  if (usersEmpty) {
    usersEmpty.hidden = filteredUsers.length !== 0;
  }

  pageUsers.forEach((user) => {
    const row = document.createElement("tr");

    const nameCell = document.createElement("td");
    nameCell.textContent = `${user.firstName} ${user.lastName}`;

    const emailCell = document.createElement("td");
    emailCell.textContent = user.email;

    const ageCell = document.createElement("td");
    ageCell.textContent = String(user.age);

    const roleCell = document.createElement("td");
    roleCell.textContent = user.role;

    row.append(nameCell, emailCell, ageCell, roleCell);

    usersTableBody.append(row);
  });

  updatePagination(totalPages);
  updateSortIndicators();
}

// ========================================
// 26. ИНДИКАТОРЫ СОРТИРОВКИ
// ========================================

function updateSortIndicators() {
  const buttons = [
    { button: sortNameButton, field: "name" },
    { button: sortAgeButton, field: "age" },
  ];

  buttons.forEach(({ button, field }) => {
    if (!button) return;

    const isActive = sortField === field;

    button.setAttribute(
      "aria-sort",
      isActive
        ? sortDirection === "asc"
          ? "ascending"
          : "descending"
        : "none",
    );

    button.textContent =
      field === "name"
        ? `Имя ${isActive ? (sortDirection === "asc" ? "↑" : "↓") : ""}`
        : `Возраст ${isActive ? (sortDirection === "asc" ? "↑" : "↓") : ""}`;
  });
}

// ========================================
// 27. ЗАГРУЗКА ПОЛЬЗОВАТЕЛЕЙ
// ========================================

async function loadUsers() {
  usersController?.abort();

  usersController = new AbortController();

  const controller = usersController;

  usersLoading.hidden = false;
  usersError.hidden = true;
  usersEmpty.hidden = true;

  try {
    const data = await getUsers({
      signal: controller.signal,
    });

    if (controller !== usersController) return;

    users = data.users;
    usersTotal = data.total;

    if (usersMetric) {
      usersMetric.textContent = `${users.length} / ${usersTotal}`;
    }

    if (usersStatus) {
      usersStatus.textContent = `Загружено ${users.length} из ${usersTotal} пользователей.`;
    }

    updateUsersTable();
  } catch (error) {
    if (error.name === "AbortError") return;
    if (controller !== usersController) return;

    usersStatus.textContent = "Не удалось загрузить пользователей.";

    usersError.hidden = false;
    usersTableBody.replaceChildren();

    if (usersMetric) {
      usersMetric.textContent = "—";
    }

    console.error("Ошибка загрузки пользователей:", error);
  } finally {
    if (controller === usersController) {
      usersLoading.hidden = true;
    }
  }
}

// ========================================
// 28. ПОИСК ПОЛЬЗОВАТЕЛЕЙ
// ========================================

function onUsersSearch() {
  currentPage = 1;

  updateUsersTable();
  updateUsersUrl();
}

usersSearch?.addEventListener("input", onUsersSearch, { signal: appSignal });

// ========================================
// 29. СОРТИРОВКА ПОЛЬЗОВАТЕЛЕЙ
// ========================================

function sortUsers(field) {
  if (sortField === field) {
    sortDirection = sortDirection === "asc" ? "desc" : "asc";
  } else {
    sortField = field;
    sortDirection = "asc";
  }

  currentPage = 1;

  updateUsersTable();
  updateUsersUrl();
}

sortNameButton?.addEventListener("click", () => sortUsers("name"), {
  signal: appSignal,
});

sortAgeButton?.addEventListener("click", () => sortUsers("age"), {
  signal: appSignal,
});

// ========================================
// 30. ПАГИНАЦИЯ
// ========================================

function goToPage(page) {
  const totalPages = Math.max(
    1,
    Math.ceil(getFilteredUsers().length / PAGE_SIZE),
  );

  currentPage = Math.min(Math.max(page, 1), totalPages);

  updateUsersTable();
  updateUsersUrl();
}

prevPageButton?.addEventListener("click", () => goToPage(currentPage - 1), {
  signal: appSignal,
});

nextPageButton?.addEventListener("click", () => goToPage(currentPage + 1), {
  signal: appSignal,
});

// ========================================
// 31. URL — ПОЛУЧЕНИЕ ПАРАМЕТРОВ
// ========================================

function getUrlParams() {
  return new URLSearchParams(window.location.search);
}

// ========================================
// 32. URL — СОХРАНЕНИЕ ПАРАМЕТРОВ
// ========================================

function updateUrlParams(params) {
  const url = new URL(window.location.href);

  params.forEach((value, key) => {
    if (value === null || value === "") {
      url.searchParams.delete(key);
    } else {
      url.searchParams.set(key, value);
    }
  });

  history.replaceState(null, "", url);
}

// ========================================
// 33. URL — ПАРАМЕТРЫ ПОЛЬЗОВАТЕЛЕЙ
// ========================================

function updateUsersUrl() {
  updateUrlParams(
    new Map([
      ["usersQ", usersSearch.value.trim()],
      ["usersPage", String(currentPage)],
      ["usersSort", sortField],
      ["usersDirection", sortDirection],
    ]),
  );
}

function parseUsersParamsFromUrl() {
  const params = getUrlParams();

  const query = params.get("usersQ") ?? "";
  const page = Number(params.get("usersPage"));
  const field = params.get("usersSort");
  const direction = params.get("usersDirection");

  usersSearch.value = query;

  if (field === "name" || field === "age") {
    sortField = field;
  }

  if (direction === "asc" || direction === "desc") {
    sortDirection = direction;
  }

  if (Number.isInteger(page) && page > 0) {
    currentPage = page;
  }
}

// ========================================
// 34. ВОССТАНОВЛЕНИЕ СОСТОЯНИЯ ПОЛЬЗОВАТЕЛЕЙ
// ========================================

function restoreUsersFromUrl() {
  parseUsersParamsFromUrl();
  updateUsersTable();
}

// ========================================
// 35. ОБНОВЛЕНИЕ СПИСКА ПОЛЬЗОВАТЕЛЕЙ
// ========================================

usersUpdate?.addEventListener(
  "click",
  () => {
    loadUsers();
  },
  { signal: appSignal },
);

usersRetry?.addEventListener(
  "click",
  () => {
    loadUsers();
  },
  { signal: appSignal },
);

// ========================================
// 23. ПОЛУЧЕНИЕ ОТФИЛЬТРОВАННЫХ ПОЛЬЗОВАТЕЛЕЙ
// ========================================

function getFilteredUsers() {
  const query = usersSearch.value.trim().toLowerCase();

  return [...users]
    .filter((user) => {
      const fullName = `${user.firstName} ${user.lastName}`.toLowerCase();
      const email = user.email.toLowerCase();

      return fullName.includes(query) || email.includes(query);
    })
    .sort((a, b) => {
      let comparison = 0;

      if (sortField === "name") {
        const nameA = `${a.firstName} ${a.lastName}`;
        const nameB = `${b.firstName} ${b.lastName}`;

        comparison = nameA.localeCompare(nameB, "ru");
      }

      if (sortField === "age") {
        comparison = a.age - b.age;
      }

      return sortDirection === "asc" ? comparison : -comparison;
    });
}

// ========================================
// 24. ОБНОВЛЕНИЕ СТАТУСА ПАГИНАЦИИ
// ========================================

function updatePagination(totalPages) {
  if (!pageInfo) return;

  pageInfo.textContent = `Страница ${currentPage} из ${totalPages}`;

  if (prevPageButton) {
    prevPageButton.disabled = currentPage <= 1;
  }

  if (nextPageButton) {
    nextPageButton.disabled = currentPage >= totalPages;
  }
}

// ========================================
// 25. ОТОБРАЖЕНИЕ ТАБЛИЦЫ ПОЛЬЗОВАТЕЛЕЙ
// ========================================

function updateUsersTable() {
  if (!usersTableBody) return;

  usersTableBody.replaceChildren();

  const filteredUsers = getFilteredUsers();

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));

  currentPage = Math.min(Math.max(currentPage, 1), totalPages);

  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const pageUsers = filteredUsers.slice(startIndex, startIndex + PAGE_SIZE);

  if (usersResultsStatus) {
    usersResultsStatus.textContent = `Найдено: ${filteredUsers.length} из ${usersTotal}`;
  }

  if (usersEmpty) {
    usersEmpty.hidden = filteredUsers.length !== 0;
  }

  pageUsers.forEach((user) => {
    const row = document.createElement("tr");

    const nameCell = document.createElement("td");
    nameCell.textContent = `${user.firstName} ${user.lastName}`;

    const emailCell = document.createElement("td");
    emailCell.textContent = user.email;

    const ageCell = document.createElement("td");
    ageCell.textContent = String(user.age);

    const roleCell = document.createElement("td");
    roleCell.textContent = user.role;

    row.append(nameCell, emailCell, ageCell, roleCell);

    usersTableBody.append(row);
  });

  updatePagination(totalPages);
  updateSortIndicators();
}

// ========================================
// 26. ИНДИКАТОРЫ СОРТИРОВКИ
// ========================================

function updateSortIndicators() {
  const buttons = [
    { button: sortNameButton, field: "name" },
    { button: sortAgeButton, field: "age" },
  ];

  buttons.forEach(({ button, field }) => {
    if (!button) return;

    const isActive = sortField === field;

    button.setAttribute(
      "aria-sort",
      isActive
        ? sortDirection === "asc"
          ? "ascending"
          : "descending"
        : "none",
    );

    button.textContent =
      field === "name"
        ? `Имя ${isActive ? (sortDirection === "asc" ? "↑" : "↓") : ""}`
        : `Возраст ${isActive ? (sortDirection === "asc" ? "↑" : "↓") : ""}`;
  });
}

// ========================================
// 27. ЗАГРУЗКА ПОЛЬЗОВАТЕЛЕЙ
// ========================================

async function loadUsers() {
  usersController?.abort();

  usersController = new AbortController();

  const controller = usersController;

  usersLoading.hidden = false;
  usersError.hidden = true;
  usersEmpty.hidden = true;

  try {
    const data = await getUsers({
      signal: controller.signal,
    });

    if (controller !== usersController) return;

    users = data.users;
    usersTotal = data.total;

    if (usersMetric) {
      usersMetric.textContent = `${users.length} / ${usersTotal}`;
    }

    if (usersStatus) {
      usersStatus.textContent = `Загружено ${users.length} из ${usersTotal} пользователей.`;
    }

    updateUsersTable();
  } catch (error) {
    if (error.name === "AbortError") return;
    if (controller !== usersController) return;

    usersStatus.textContent = "Не удалось загрузить пользователей.";

    usersError.hidden = false;
    usersTableBody.replaceChildren();

    if (usersMetric) {
      usersMetric.textContent = "—";
    }

    console.error("Ошибка загрузки пользователей:", error);
  } finally {
    if (controller === usersController) {
      usersLoading.hidden = true;
    }
  }
}

// ========================================
// 28. ПОИСК ПОЛЬЗОВАТЕЛЕЙ
// ========================================

function onUsersSearch() {
  currentPage = 1;

  updateUsersTable();
  updateUsersUrl();
}

usersSearch?.addEventListener("input", onUsersSearch, { signal: appSignal });

// ========================================
// 29. СОРТИРОВКА ПОЛЬЗОВАТЕЛЕЙ
// ========================================

function sortUsers(field) {
  if (sortField === field) {
    sortDirection = sortDirection === "asc" ? "desc" : "asc";
  } else {
    sortField = field;
    sortDirection = "asc";
  }

  currentPage = 1;

  updateUsersTable();
  updateUsersUrl();
}

sortNameButton?.addEventListener("click", () => sortUsers("name"), {
  signal: appSignal,
});

sortAgeButton?.addEventListener("click", () => sortUsers("age"), {
  signal: appSignal,
});

// ========================================
// 30. ПАГИНАЦИЯ
// ========================================

function goToPage(page) {
  const totalPages = Math.max(
    1,
    Math.ceil(getFilteredUsers().length / PAGE_SIZE),
  );

  currentPage = Math.min(Math.max(page, 1), totalPages);

  updateUsersTable();
  updateUsersUrl();
}

prevPageButton?.addEventListener("click", () => goToPage(currentPage - 1), {
  signal: appSignal,
});

nextPageButton?.addEventListener("click", () => goToPage(currentPage + 1), {
  signal: appSignal,
});

// ========================================
// 31. URL — ПОЛУЧЕНИЕ ПАРАМЕТРОВ
// ========================================

function getUrlParams() {
  return new URLSearchParams(window.location.search);
}

// ========================================
// 32. URL — СОХРАНЕНИЕ ПАРАМЕТРОВ
// ========================================

function updateUrlParams(params) {
  const url = new URL(window.location.href);

  params.forEach((value, key) => {
    if (value === null || value === "") {
      url.searchParams.delete(key);
    } else {
      url.searchParams.set(key, value);
    }
  });

  history.replaceState(null, "", url);
}

// ========================================
// 33. URL — ПАРАМЕТРЫ ПОЛЬЗОВАТЕЛЕЙ
// ========================================

function updateUsersUrl() {
  updateUrlParams(
    new Map([
      ["usersQ", usersSearch.value.trim()],
      ["usersPage", String(currentPage)],
      ["usersSort", sortField],
      ["usersDirection", sortDirection],
    ]),
  );
}

function parseUsersParamsFromUrl() {
  const params = getUrlParams();

  const query = params.get("usersQ") ?? "";
  const page = Number(params.get("usersPage"));
  const field = params.get("usersSort");
  const direction = params.get("usersDirection");

  usersSearch.value = query;

  if (field === "name" || field === "age") {
    sortField = field;
  }

  if (direction === "asc" || direction === "desc") {
    sortDirection = direction;
  }

  if (Number.isInteger(page) && page > 0) {
    currentPage = page;
  }
}

// ========================================
// 34. ВОССТАНОВЛЕНИЕ СОСТОЯНИЯ ПОЛЬЗОВАТЕЛЕЙ
// ========================================

function restoreUsersFromUrl() {
  parseUsersParamsFromUrl();
  updateUsersTable();
}

// ========================================
// 35. ОБНОВЛЕНИЕ СПИСКА ПОЛЬЗОВАТЕЛЕЙ
// ========================================

usersUpdate?.addEventListener(
  "click",
  () => {
    loadUsers();
  },
  { signal: appSignal },
);

usersRetry?.addEventListener(
  "click",
  () => {
    loadUsers();
  },
  { signal: appSignal },
);

// ========================================
// 36. АВТОДОПОЛНЕНИЕ — ЗАКРЫТИЕ СПИСКА
// ========================================

function closeAutocomplete() {
  if (!autocompleteList || !autocompleteInput) return;

  autocompleteList.hidden = true;
  autocompleteInput.setAttribute("aria-expanded", "false");
  autocompleteInput.removeAttribute("aria-activedescendant");

  autocompleteList.replaceChildren();
}

// ========================================
// 37. АВТОДОПОЛНЕНИЕ — СОЗДАНИЕ ПОДСКАЗОК
// ========================================

let activeAutocompleteIndex = -1;
let autocompleteResults = [];

function renderAutocomplete() {
  if (!autocompleteInput || !autocompleteList) return;

  const query = autocompleteInput.value.trim().toLowerCase();

  autocompleteList.replaceChildren();
  autocompleteResults = [];
  activeAutocompleteIndex = -1;

  if (query.length < 2) {
    closeAutocomplete();

    if (autocompleteStatus) {
      autocompleteStatus.textContent = "Введите минимум 2 символа";
    }

    return;
  }

  if (products.length === 0) {
    closeAutocomplete();

    if (autocompleteStatus) {
      autocompleteStatus.textContent = "Товары пока не загружены";
    }

    return;
  }

  autocompleteResults = getVisibleProducts()
    .filter((product) => product.title.toLowerCase().includes(query))
    .slice(0, 5);

  if (autocompleteResults.length === 0) {
    closeAutocomplete();

    if (autocompleteStatus) {
      autocompleteStatus.textContent = "Подходящих товаров не найдено";
    }

    return;
  }

  autocompleteResults.forEach((product, index) => {
    const item = document.createElement("li");

    item.id = `product-option-${product.id}`;
    item.setAttribute("role", "option");
    item.setAttribute("aria-selected", "false");
    item.dataset.productId = String(product.id);
    item.textContent = product.title;

    autocompleteList.append(item);
  });

  autocompleteList.hidden = false;
  autocompleteInput.setAttribute("aria-expanded", "true");

  if (autocompleteStatus) {
    autocompleteStatus.textContent = `Найдено подсказок: ${autocompleteResults.length}`;
  }
}

// ========================================
// 38. АВТОДОПОЛНЕНИЕ — ВЫБОР ПОДСКАЗКИ
// ========================================

function selectAutocompleteItem(product) {
  if (!product) return;

  autocompleteInput.value = product.title;

  catalogQuery = product.title;
  filtersSearch.value = product.title;

  updateCatalogUrl();
  renderProducts();

  closeAutocomplete();

  if (autocompleteStatus) {
    autocompleteStatus.textContent = `Выбран товар: ${product.title}`;
  }
}

// ========================================
// 39. АВТОДОПОЛНЕНИЕ — КЛАВИАТУРА
// ========================================

function updateAutocompleteActiveItem() {
  const options = autocompleteList.querySelectorAll('[role="option"]');

  options.forEach((option, index) => {
    const isActive = index === activeAutocompleteIndex;

    option.setAttribute("aria-selected", String(isActive));

    if (isActive) {
      autocompleteInput.setAttribute("aria-activedescendant", option.id);

      option.scrollIntoView({
        block: "nearest",
      });
    }
  });
}

function onAutocompleteKeydown(event) {
  if (autocompleteList.hidden) return;

  if (event.key === "ArrowDown") {
    event.preventDefault();

    activeAutocompleteIndex =
      (activeAutocompleteIndex + 1) % autocompleteResults.length;

    updateAutocompleteActiveItem();
  }

  if (event.key === "ArrowUp") {
    event.preventDefault();

    activeAutocompleteIndex =
      activeAutocompleteIndex <= 0
        ? autocompleteResults.length - 1
        : activeAutocompleteIndex - 1;

    updateAutocompleteActiveItem();
  }

  if (event.key === "Enter" && activeAutocompleteIndex >= 0) {
    event.preventDefault();

    selectAutocompleteItem(autocompleteResults[activeAutocompleteIndex]);
  }

  if (event.key === "Escape") {
    closeAutocomplete();
  }
}

// ========================================
// 40. АВТОДОПОЛНЕНИЕ — ОБРАБОТЧИКИ
// ========================================

autocompleteInput?.addEventListener("input", renderAutocomplete, {
  signal: appSignal,
});

autocompleteInput?.addEventListener("keydown", onAutocompleteKeydown, {
  signal: appSignal,
});

autocompleteList?.addEventListener(
  "click",
  (event) => {
    const option = event.target.closest('[role="option"]');

    if (!option) return;

    const productId = Number(option.dataset.productId);

    const product = products.find((item) => item.id === productId);

    selectAutocompleteItem(product);
  },
  { signal: appSignal },
);

autocompleteRetry?.addEventListener(
  "click",
  () => {
    loadProducts();
  },
  { signal: appSignal },
);

// ========================================
// 41. ФИЛЬТРЫ КАТАЛОГА
// ========================================

function updateCatalog() {
  renderProducts();
  updateProductsMetric();
}

function updateCatalogUrl() {
  updateUrlParams(
    new Map([
      ["catalogQ", catalogQuery],
      ["catalogCategory", catalogCategory === "all" ? "" : catalogCategory],
      ["catalogPrice", catalogMaxPrice],
      ["catalogSort", catalogSort],
    ]),
  );
}

function parseCatalogParamsFromUrl() {
  const params = getUrlParams();

  catalogQuery = params.get("catalogQ") ?? "";
  catalogCategory = params.get("catalogCategory") ?? "all";
  catalogMaxPrice = params.get("catalogPrice") ?? "";

  const sort = params.get("catalogSort");

  if (sort === "price-asc" || sort === "price-desc" || sort === "title-asc") {
    catalogSort = sort;
  }

  if (filtersSearch) {
    filtersSearch.value = catalogQuery;
  }

  if (priceInput) {
    priceInput.value = catalogMaxPrice;
  }

  if (productOrder) {
    productOrder.value = catalogSort;
  }

  if (autocompleteInput) {
    autocompleteInput.value = catalogQuery;
  }
}

// Поиск по каталогу
filtersSearch?.addEventListener(
  "input",
  () => {
    catalogQuery = filtersSearch.value;

    if (autocompleteInput) {
      autocompleteInput.value = catalogQuery;
    }

    updateCatalogUrl();
    updateCatalog();
  },
  { signal: appSignal },
);

// Категории
categorySelect?.addEventListener(
  "change",
  () => {
    catalogCategory = categorySelect.value;

    updateCatalogUrl();
    updateCatalog();
  },
  { signal: appSignal },
);

// Максимальная цена
priceInput?.addEventListener(
  "input",
  () => {
    const value = priceInput.value.trim();

    if (
      value !== "" &&
      (!Number.isFinite(Number(value)) || Number(value) < 0)
    ) {
      priceInput.setCustomValidity("Введите неотрицательное число");
      priceError.textContent = "Цена не может быть отрицательной.";
      priceError.hidden = false;
      return;
    }

    priceInput.setCustomValidity("");

    if (priceError) {
      priceError.hidden = true;
      priceError.textContent = "";
    }

    catalogMaxPrice = value;

    updateCatalogUrl();
    updateCatalog();
  },
  { signal: appSignal },
);

// Сортировка каталога
productOrder?.addEventListener(
  "change",
  () => {
    catalogSort = productOrder.value;

    updateCatalogUrl();
    updateCatalog();
  },
  { signal: appSignal },
);

// Сброс фильтров
function resetProductFilters() {
  catalogQuery = "";
  catalogCategory = "all";
  catalogMaxPrice = "";
  catalogSort = "price-asc";

  if (filtersSearch) filtersSearch.value = "";
  if (categorySelect) categorySelect.value = "all";
  if (priceInput) {
    priceInput.value = "";
    priceInput.setCustomValidity("");
  }

  if (priceError) {
    priceError.hidden = true;
    priceError.textContent = "";
  }

  if (productOrder) {
    productOrder.value = catalogSort;
  }

  if (autocompleteInput) {
    autocompleteInput.value = "";
  }

  closeAutocomplete();

  updateCatalogUrl();
  updateCatalog();
}

resetFiltersButton?.addEventListener("click", resetProductFilters, {
  signal: appSignal,
});

resetEmptyFiltersButton?.addEventListener("click", resetProductFilters, {
  signal: appSignal,
});

// ========================================
// 42. РЕЖИМ ОТОБРАЖЕНИЯ КАТАЛОГА
// ========================================

let catalogView = "grid";

function setCatalogView(view) {
  if (!productsList) return;

  catalogView = view === "list" ? "list" : "grid";

  productsList.classList.toggle("results__list--grid", catalogView === "grid");

  productsList.classList.toggle("results__list--list", catalogView === "list");

  if (gridViewButton) {
    gridViewButton.setAttribute("aria-pressed", String(catalogView === "grid"));
  }

  if (listViewButton) {
    listViewButton.setAttribute("aria-pressed", String(catalogView === "list"));
  }
}

gridViewButton?.addEventListener("click", () => setCatalogView("grid"), {
  signal: appSignal,
});

listViewButton?.addEventListener("click", () => setCatalogView("list"), {
  signal: appSignal,
});

// ========================================
// 43. РЕДАКТИРОВАНИЕ ПРОФИЛЯ — ДАННЫЕ
// ========================================

const defaultProfile = {
  name: "Огурцова Анастасия Вячеславовна",
  position: "Frontend-разработчик",
  city: "Новосибирск",
  availability: "Открыта к предложениям",
  about: "",
  skills: "",
  github: "https://github.com/EkaNast",
};

let profileData = { ...defaultProfile };

function loadProfile() {
  try {
    const savedProfile = localStorage.getItem(PROFILE_STORAGE_KEY);

    if (!savedProfile) return;

    const parsedProfile = JSON.parse(savedProfile);

    if (!parsedProfile || typeof parsedProfile !== "object") {
      return;
    }

    profileData = {
      ...defaultProfile,
      ...parsedProfile,
    };
  } catch (error) {
    console.error("Не удалось загрузить профиль:", error);
    profileData = { ...defaultProfile };
  }
}

function saveProfile() {
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profileData));

    return true;
  } catch (error) {
    console.error("Не удалось сохранить профиль:", error);

    toast("Не удалось сохранить профиль", {
      type: "error",
    });

    return false;
  }
}

// ========================================
// 44. РЕДАКТИРОВАНИЕ ПРОФИЛЯ — ОТОБРАЖЕНИЕ
// ========================================

function renderProfile() {
  const profileElements = {
    name: document.getElementById("profile-name"),
    position: document.getElementById("profile-position"),
    city: document.getElementById("profile-location"),
    availability: document.getElementById("profile-availability"),
    about: document.getElementById("profile-description"),
    skills: document.getElementById("profile-skills"),
    github: document.getElementById("profile-github"),
  };

  Object.entries(profileElements).forEach(([key, element]) => {
    if (!element) return;

    if (key === "github") {
      element.href = profileData.github || "#";
      element.textContent = profileData.github || "Ссылка не указана";
      return;
    }

    element.textContent = profileData[key] || "Не указано";
  });
}

// ========================================
// 45. РЕДАКТИРОВАНИЕ ПРОФИЛЯ — ЗАПОЛНЕНИЕ ФОРМЫ
// ========================================

function fillProfileForm() {
  Object.entries(profileFields).forEach(([key, input]) => {
    if (input) {
      input.value = profileData[key] ?? "";
    }
  });
}

function openProfileForm() {
  if (!profileForm) return;

  fillProfileForm();

  profileForm.hidden = false;

  if (profileCard) {
    profileCard.hidden = true;
  }

  profileFields.name?.focus();
}

function closeProfileForm() {
  if (!profileForm) return;

  profileForm.hidden = true;

  if (profileCard) {
    profileCard.hidden = false;
  }

  editProfileButton?.focus();
}

// ========================================
// 46. РЕДАКТИРОВАНИЕ ПРОФИЛЯ — ПРОВЕРКА
// ========================================

function validateProfile() {
  let isValid = true;

  const name = profileFields.name.value.trim();
  const position = profileFields.position.value.trim();

  profileError.hidden = true;
  profilePositionError.hidden = true;

  if (!name) {
    profileError.textContent = "Введите имя.";
    profileError.hidden = false;
    isValid = false;
  }

  if (!position) {
    profilePositionError.textContent = "Введите должность.";
    profilePositionError.hidden = false;
    isValid = false;
  }

  if (!isValid) {
    profileFields.name.focus();
  }

  return isValid;
}

// ========================================
// 47. РЕДАКТИРОВАНИЕ ПРОФИЛЯ — СОХРАНЕНИЕ
// ========================================

function onProfileSubmit(event) {
  event.preventDefault();

  if (!validateProfile()) return;

  const updatedProfile = {};

  Object.entries(profileFields).forEach(([key, input]) => {
    updatedProfile[key] = input.value.trim();
  });

  const previousProfile = profileData;

  profileData = updatedProfile;

  if (!saveProfile()) {
    profileData = previousProfile;
    return;
  }

  renderProfile();
  closeProfileForm();

  toast("Профиль успешно обновлён", {
    type: "success",
  });
}

editProfileButton?.addEventListener("click", openProfileForm, {
  signal: appSignal,
});

profileForm?.addEventListener("submit", onProfileSubmit, { signal: appSignal });

cancelProfileEditButton?.addEventListener("click", closeProfileForm, {
  signal: appSignal,
});

// ========================================
// 48. КНОПКА ПРОФИЛЯ В ШАПКЕ
// ========================================

profileButton?.addEventListener(
  "click",
  () => {
    activateTab("overview");

    profileCard?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  },
  { signal: appSignal },
);

// ========================================
// 49. ВКЛАДКИ — ПЕРЕКЛЮЧЕНИЕ
// ========================================

const tabs = [...document.querySelectorAll('[role="tab"]')];

const tabPanels = [...document.querySelectorAll('[role="tabpanel"]')];

function activateTab(tabId, updateUrl = true) {
  const selectedTab = document.getElementById(tabId);

  if (!selectedTab) return;

  tabs.forEach((tab) => {
    const isActive = tab === selectedTab;

    tab.setAttribute("aria-selected", String(isActive));
    tab.tabIndex = isActive ? 0 : -1;
  });

  tabPanels.forEach((panel) => {
    const isActive = panel.id === selectedTab.getAttribute("aria-controls");

    panel.hidden = !isActive;
  });

  if (updateUrl) {
    updateUrlParams(new Map([["tab", selectedTab.id.replace("tab-", "")]]));
  }

  closeAutocomplete();
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => activateTab(tab.id), {
    signal: appSignal,
  });

  tab.addEventListener(
    "keydown",
    (event) => {
      if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) {
        return;
      }

      event.preventDefault();

      const currentIndex = tabs.indexOf(tab);
      let nextIndex = currentIndex;

      if (event.key === "ArrowRight") {
        nextIndex = (currentIndex + 1) % tabs.length;
      }

      if (event.key === "ArrowLeft") {
        nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
      }

      if (event.key === "Home") {
        nextIndex = 0;
      }

      if (event.key === "End") {
        nextIndex = tabs.length - 1;
      }

      tabs[nextIndex].focus();
      activateTab(tabs[nextIndex].id);
    },
    { signal: appSignal },
  );
});

// ========================================
// 50. БОКОВАЯ НАВИГАЦИЯ
// ========================================

sidebarNav?.addEventListener(
  "click",
  (event) => {
    const link = event.target.closest("a");

    if (!link) return;

    const targetId = link.getAttribute("href")?.slice(1);

    const tabByPanel = tabs.find((tab) => {
      return tab.getAttribute("aria-controls") === targetId;
    });

    if (tabByPanel) {
      event.preventDefault();
      activateTab(tabByPanel.id);
      return;
    }

    const target = document.getElementById(targetId);

    if (target) {
      target.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  },
  { signal: appSignal },
);

// ========================================
// 51. ВОССТАНОВЛЕНИЕ ВКЛАДКИ ИЗ URL
// ========================================

function restoreTabFromUrl() {
  const params = getUrlParams();
  const tabName = params.get("tab");

  const tabId = tabName ? `tab-${tabName}` : "tab-overview";

  if (document.getElementById(tabId)) {
    activateTab(tabId, false);
  } else {
    activateTab("tab-overview", false);
  }
}

// ========================================
// 52. УВЕДОМЛЕНИЯ
// ========================================

const notifications = [
  {
    id: "n1",
    read: false,
  },
  {
    id: "n2",
    read: false,
  },
];

// Обновляем количество непрочитанных уведомлений
function updateNotificationCount() {
  if (!notificationCount) return;

  const unreadCount = notifications.filter(
    (notification) => !notification.read,
  ).length;

  notificationCount.textContent = String(unreadCount);
  notificationCount.hidden = unreadCount === 0;

  notificationButton?.setAttribute(
    "aria-label",
    `Уведомления. Непрочитанных: ${unreadCount}`,
  );
}

// Открываем список уведомлений
function openNotifications() {
  if (!notificationPanel || !notificationButton) return;

  notificationPanel.hidden = false;
  notificationButton.setAttribute("aria-expanded", "true");
}

// Закрываем список уведомлений
function closeNotifications() {
  if (!notificationPanel || !notificationButton) return;

  notificationPanel.hidden = true;
  notificationButton.setAttribute("aria-expanded", "false");
}

// Переключаем список уведомлений
function toggleNotifications() {
  if (notificationPanel.hidden) {
    openNotifications();
  } else {
    closeNotifications();
  }
}

// Отмечаем одно уведомление прочитанным
function markNotificationAsRead(event) {
  const item = event.target.closest("li[data-id]");

  if (!item || !notificationPanel.contains(item)) return;

  const notification = notifications.find(
    (notification) => notification.id === item.dataset.id,
  );

  if (!notification || notification.read) return;

  notification.read = true;
  item.classList.add("is-read");

  updateNotificationCount();
}

// Отмечаем все уведомления прочитанными
function markAllNotificationsRead() {
  notifications.forEach((notification) => {
    notification.read = true;

    const item = notificationPanel.querySelector(
      `li[data-id="${notification.id}"]`,
    );

    item?.classList.add("is-read");
  });

  updateNotificationCount();

  toast("Все уведомления отмечены как прочитанные", {
    type: "success",
  });
}

// Обработчики событий
notificationButton?.addEventListener("click", toggleNotifications, {
  signal: appSignal,
});

notificationPanel?.addEventListener("click", markNotificationAsRead, {
  signal: appSignal,
});

allReadButton?.addEventListener("click", markAllNotificationsRead, {
  signal: appSignal,
});

// Закрытие при клике за пределами окна
document.addEventListener(
  "click",
  (event) => {
    if (!notificationPanel || notificationPanel.hidden) return;

    const clickedInside =
      notificationPanel.contains(event.target) ||
      notificationButton?.contains(event.target);

    if (!clickedInside) {
      closeNotifications();
    }
  },
  { signal: appSignal },
);

// Закрытие клавишей Escape
document.addEventListener(
  "keydown",
  (event) => {
    if (event.key === "Escape") {
      closeNotifications();
      closeAutocomplete();
    }
  },
  { signal: appSignal },
);

// ========================================
// 53. ВОССТАНОВЛЕНИЕ СОСТОЯНИЯ ИЗ URL
// ========================================

function restoreStateFromUrl() {
  restoreTabFromUrl();
  parseCatalogParamsFromUrl();
  parseUsersParamsFromUrl();

  if (categorySelect) {
    categorySelect.value = catalogCategory;
  }

  if (productOrder) {
    productOrder.value = catalogSort;
  }

  if (priceInput) {
    priceInput.value = catalogMaxPrice;
  }

  updateCatalog();
  updateUsersTable();
}

// ========================================
// 54. ОБРАБОТКА КНОПКИ ПОВТОРНОЙ ЗАГРУЗКИ
// ========================================

productsRetry?.addEventListener("click", loadProducts, { signal: appSignal });

// ========================================
// 55. POPSTATE — НАЗАД И ВПЕРЁД В БРАУЗЕРЕ
// ========================================

window.addEventListener(
  "popstate",
  () => {
    restoreStateFromUrl();
  },
  { signal: appSignal },
);

// ========================================
// 56. УНИЧТОЖЕНИЕ ПРИЛОЖЕНИЯ
// ========================================

function destroyDashboard() {
  if (isAppDestroyed) return;

  isAppDestroyed = true;

  // Отменяем незавершённые запросы
  productsController?.abort();
  usersController?.abort();

  // Удаляем обработчики, зарегистрированные с appSignal
  appController.abort();

  // Закрываем диалог и уведомления
  if (dialog?.open) {
    dialog.close();
  }

  closeNotifications();
  closeAutocomplete();

  // Очищаем таймеры и очередь Toast Manager
  destroyToastManager();
}

// ========================================
// 57. ИНИЦИАЛИЗАЦИЯ ПРИЛОЖЕНИЯ
// ========================================

async function initDashboard() {
  if (isAppDestroyed) return;

  // Загружаем сохранённый профиль
  loadProfile();
  renderProfile();

  // Восстанавливаем параметры URL
  parseCatalogParamsFromUrl();
  parseUsersParamsFromUrl();
  restoreTabFromUrl();

  // Обновляем состояние интерфейса
  updateNotificationCount();

  if (categorySelect) {
    categorySelect.value = catalogCategory;
  }

  if (productOrder) {
    productOrder.value = catalogSort;
  }

  if (priceInput) {
    priceInput.value = catalogMaxPrice;
  }

  // Загружаем товары и пользователей независимо
  await Promise.allSettled([loadProducts(), loadUsers()]);

  if (isAppDestroyed) return;

  // Обновляем интерфейс после загрузки
  updateProductsMetric();
  updateUsersTable();
  updateCatalog();
}

// ========================================
// 58. ЗАПУСК
// ========================================

initDashboard();
