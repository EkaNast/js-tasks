const statusElement = document.getElementById("search-status");
const statusError = document.getElementById("search-error");

const productsList = document.querySelector(".products");
const searchInput = document.getElementById("product-search");
const retryButton = document.getElementById("retry-button");

let activeIndex = -1;

let latestRequestId = 0;

let controller;

let isLoading = false;

const BASE_API_URL = "https://dummyjson.com";

const getFullUrl = (segment) => `${BASE_API_URL}${segment}`;

async function search(query, { signal }) {
  const params = new URLSearchParams({ q: query, limit: "5" });
  const url = getFullUrl(`/products/search?${params.toString()}`);
  const response = await fetch(url, { signal: signal });

  if (!response.ok) {
    throw new Error(`Ошибка HTTP: ${response.status}`);
  }
  const data = await response.json();
  const products = data.products;
  const simplifiedProducts = products.map((product) => ({
    id: product.id,
    name: product.title,
  }));
  return simplifiedProducts;
}

function debounce(callback, delay) {
  let timerId;

  function debounced() {
    clearTimeout(timerId);
    timerId = setTimeout(() => {
      callback();
    }, delay);
  }
  function cancel() {
    clearTimeout(timerId);
  }
  debounced.cancel = cancel;

  return debounced;
}

function selectProduct(product) {
  latestRequestId++;
  debouncedSearch.cancel();

  if (controller) {
    controller.abort();
  }
  searchInput.value = product.name;
  productsList.hidden = true;
  statusElement.textContent = `Выбрано: ${product.name}`;
  searchInput.setAttribute("aria-expanded", "false");
}

async function startSearching() {
  const query = searchInput.value.trim();

  const requestSnapshot = latestRequestId;

  productsList.innerHTML = "";

  activeIndex = -1;

  const currentController = new AbortController();

  controller = currentController;

  statusElement.textContent = "Ищем…";

  isLoading = true;

  try {
    const products = await search(query, { signal: currentController.signal });

    if (requestSnapshot !== latestRequestId) {
      return;
    }

    retryButton.hidden = true;
    statusError.textContent = "";

    if (products.length === 0) {
      statusElement.textContent = "Ничего не найдено";
      productsList.hidden = true;
      return;
    }

    productsList.hidden = false;

    searchInput.setAttribute("aria-expanded", "true");

    statusElement.textContent = "";

    products.forEach((product) => {
      const elementProduct = document.createElement("li");

      elementProduct.setAttribute("role", "option");
      elementProduct.id = `product-option-${product.id}`;

      elementProduct.textContent = product.name;

      elementProduct.dataset.name = product.name;

      productsList.append(elementProduct);

      elementProduct.addEventListener("mousedown", (event) => {
        event.preventDefault();
        selectProduct(product);
      });
    });
  } catch (error) {
    if (error.name === "AbortError") {
      return;
    }
    if (requestSnapshot !== latestRequestId) {
      return;
    }

    statusError.textContent = "Не удалось загрузить";
    retryButton.hidden = false;
  } finally {
    if (requestSnapshot !== latestRequestId) {
      return;
    }
    isLoading = false;
  }
}

const debouncedSearch = debounce(startSearching, 3000);

retryButton.addEventListener("click", () => {
  retryButton.hidden = true;
  statusError.textContent = "";
  startSearching();
});

searchInput.addEventListener("input", () => {
  retryButton.hidden = true;
  productsList.hidden = true;
  statusError.textContent = "";
  latestRequestId++;

  isLoading = false;

  activeIndex = -1;

  searchInput.removeAttribute("aria-activedescendant");

  debouncedSearch.cancel();

  if (controller) {
    controller.abort();
  }

  const aria = searchInput.value.trim();
  if (aria.length < 2) {
    statusElement.textContent = "Введите минимум 2 символа";
    productsList.innerHTML = "";

    return;
  }
  debouncedSearch();
});
searchInput.addEventListener("keydown", (event) => {
  const items = productsList.querySelectorAll("li");

  if (event.key === "ArrowDown") {
    event.preventDefault();
    activeIndex = Math.min(activeIndex + 1, items.length - 1);
  }

  if (event.key === "ArrowUp") {
    event.preventDefault();
    activeIndex = Math.max(activeIndex - 1, 0);
  }
  items.forEach((item) => {
    item.classList.remove("active");
  });
  if (items[activeIndex]) {
    items[activeIndex].classList.add("active");
  }

  if (items[activeIndex]) {
    items[activeIndex].scrollIntoView({
      block: "nearest",
    });
  }

  if (items[activeIndex]) {
    searchInput.setAttribute("aria-activedescendant", items[activeIndex].id);
  } else {
    searchInput.removeAttribute("aria-activedescendant");
  }

  if (event.key === "Enter") {
    event.preventDefault();
    if (items[activeIndex]) {
      selectProduct({ name: items[activeIndex].dataset.name });
    }
  }

  if (event.key === "Escape") {
    event.preventDefault();
    productsList.hidden = true;
    searchInput.setAttribute("aria-expanded", "false");
    activeIndex = -1;

    searchInput.removeAttribute("aria-activedescendant");

    items.forEach((item) => {
      item.classList.remove("active");
    });
    debouncedSearch.cancel();
    if (controller) {
      controller.abort();
    }
    latestRequestId++;
  }
});

window.addEventListener("pagehide", () => {
  debouncedSearch.cancel();

  if (controller) {
    controller.abort();
  }
});
