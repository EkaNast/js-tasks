const gridViewButton = document.getElementById("grid-view");

const listButton = document.getElementById("list");

const statusElementProducts = document.getElementById("products-status");

const filtersSearch = document.getElementById("filters-search");

const choiceCategory = document.getElementById("choice-category");

const priceMax = document.getElementById("price");

const resetBtn = document.getElementById("reset-button");

const resultsCount = document.getElementById("results-count");

const resultsLists = document.querySelector(".results__list");

const loadingMessage = document.getElementById("loading-message");

const elementSort = document.getElementById("order");

const priceError = document.getElementById("price-error");

const errorMessage = document.getElementById("error-message");
const repeatButton = document.getElementById("repeat-button");

let products;
let storageСhoiceCategory;
let uniqueCategory;

const BASE_API_URL = "https://dummyjson.com";

const getFullUrl = (segment) => `${BASE_API_URL}${segment}`;

const params = new URLSearchParams({
  limit: "100",
  select: "id,title,price,category,rating,stock,thumbnail",
});
const url = getFullUrl(`/products?${params.toString()}`);

async function load() {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Ошибка HTTP: ${response.status}`);
  }

  const data = await response.json();

  products = data.products;
  return products;
}

async function init() {
  loadingMessage.hidden = false;
  errorMessage.hidden = true;
  try {
    await load();

    uniqueCategory = Array.from(
      new Set(products.map((product) => product.category)),
    );

    choiceCategory.innerHTML = '<option value="all">Все категории</option>';

    uniqueCategory.forEach((category) => {
      const option = document.createElement("option");

      option.value = category;
      option.textContent = category;

      choiceCategory.append(option);
    });
    restoreFiltersFromURL(uniqueCategory);
    updateCatalog();

    statusElementProducts.textContent = `Загружено ${products.length} из 100 товаров`;
  } catch (error) {
    console.error("Ошибка загрузки:", error);
    errorMessage.hidden = false;
  } finally {
    loadingMessage.hidden = true;
  }
}
function restoreFiltersFromURL(uniqueCategory) {
  filtersSearch.value = paramsFromUrl.get("q") ?? "";

  const categoryFromUrl = paramsFromUrl.get("category");

  const isValidCategory = uniqueCategory.includes(categoryFromUrl);

  choiceCategory.value = isValidCategory ? categoryFromUrl : "all";

  const availableSort = ["price-asc", "price-desc", "title-asc"];
  const sortFromUrl = paramsFromUrl.get("sort");
  const isValidSort = availableSort.includes(sortFromUrl);
  elementSort.value = isValidSort ? sortFromUrl : "price-asc";

  const priceMaxFromUrl = paramsFromUrl.get("maxPrice");
  const priceValueFromUrl = Number(priceMaxFromUrl);
  if (
    priceMaxFromUrl !== null &&
    priceMaxFromUrl !== "" &&
    Number.isFinite(priceValueFromUrl) &&
    priceValueFromUrl >= 0
  ) {
    priceMax.value = priceValueFromUrl;
  } else {
    priceMax.value = "";
  }
}

choiceCategory.addEventListener("change", () => {
  updateCatalog();
  updateURL("push");
});

filtersSearch.addEventListener("input", () => {
  updateCatalog();
  updateURL("replace");
});

function updateURL(method) {
  const searchValue = filtersSearch.value.trim();
  if (searchValue != "") {
    paramsFromUrl.set("q", searchValue);
  } else {
    paramsFromUrl.delete("q");
  }
  const categoryValue = choiceCategory.value;

  if (categoryValue != "all") {
    paramsFromUrl.set("category", categoryValue);
  } else {
    paramsFromUrl.delete("category");
  }

  // Максимальная цена
  const priceValue = priceMax.value;

  if (
    priceValue !== "" &&
    Number.isFinite(Number(priceValue)) &&
    Number(priceValue) >= 0
  ) {
    paramsFromUrl.set("maxPrice", priceValue);
  } else {
    paramsFromUrl.delete("maxPrice");
  }

  // Сортировка
  const sortValue = elementSort.value;

  if (sortValue !== "price-asc") {
    paramsFromUrl.set("sort", sortValue);
  } else {
    paramsFromUrl.delete("sort");
  }

  const queryString = paramsFromUrl.toString();
  const newUrl = queryString
    ? `${window.location.pathname}?${queryString}${window.location.hash}`
    : `${window.location.pathname}${window.location.hash}`;

  if (method === "replace") {
    history.replaceState(null, "", newUrl);
  } else if (method === "push") {
    history.pushState(null, "", newUrl);
  }
}

function setView(view) {
  const validView = view === "grid" || view === "list" ? view : "grid";

  resultsLists.dataset.view = validView;

  try {
    localStorage.setItem("catalogView", validView);
  } catch (error) {
    console.warn("Не удалось сохранить режим отображения:", error);
  }
}

gridViewButton.addEventListener("click", () => {
  setView("grid");
});

listButton.addEventListener("click", () => {
  setView("list");
});

priceMax.addEventListener("input", () => {
  const validityPrice = priceMax.validity.valid;
  if (validityPrice === true) {
    priceError.textContent = "";
    updateCatalog();
    updateURL("replace");
  } else if (priceMax.validity.rangeUnderflow) {
    priceError.textContent = "Цена не может быть отрицательной";
  } else if (priceMax.validity.badInput) {
    priceError.textContent = "Введите корректное число";
  }
});

elementSort.addEventListener("change", () => {
  updateCatalog();
  updateURL("push");
});

repeatButton.addEventListener("click", () => {
  init();
});

window.addEventListener("popstate", () => {
  paramsFromUrl = new URLSearchParams(window.location.search);

  restoreFiltersFromURL(uniqueCategory);

  updateCatalog();
});

resetBtn.addEventListener("click", () => {
  filtersSearch.value = "";
  choiceCategory.value = "all";
  priceMax.value = "";
  elementSort.value = "price-asc";

  priceError.textContent = "";

  updateCatalog();
  updateURL("push");
});

function applyFilters(products) {
  let intermediateFilteringResult = products;
  storageСhoiceCategory = choiceCategory.value;

  const searchValue = filtersSearch.value;
  const priceValue = Number(priceMax.value);

  if (storageСhoiceCategory && storageСhoiceCategory !== "all") {
    intermediateFilteringResult = intermediateFilteringResult.filter(
      (product) => {
        const categoryFilteringResult =
          storageСhoiceCategory === product.category;
        return categoryFilteringResult;
      },
    );
  }
  intermediateFilteringResult = intermediateFilteringResult.filter(
    (product) => {
      const query1 = searchValue.toLowerCase().trim();
      const query2 = product.title.toLowerCase().includes(query1);
      return query2;
    },
  );

  if (priceMax.value !== "" && priceValue >= 0 && Number.isFinite(priceValue)) {
    intermediateFilteringResult = intermediateFilteringResult.filter(
      (product) => {
        const priceComparisonResult = product.price <= priceValue;
        return priceComparisonResult;
      },
    );
  }
  return intermediateFilteringResult;
}

function updateCatalog() {
  const valueElemSort = elementSort.value;
  const resultForSort = applyFilters(products);
  // cортировка
  function compareFn(productA, productB) {
    if (valueElemSort === "price-asc") {
      if (productA.price < productB.price) {
        return -1;
      } else if (productA.price > productB.price) {
        return 1;
      }
      return 0;
    } else if (valueElemSort === "price-desc") {
      if (productA.price < productB.price) {
        return 1;
      } else if (productA.price > productB.price) {
        return -1;
      }
      return 0;
    } else if (valueElemSort === "title-asc") {
      return productA.title.localeCompare(productB.title);
    }
  }
  const sortMassiv = resultForSort.toSorted(compareFn);
  renderProducts(sortMassiv);

  const numberProductsSort = sortMassiv.length;
  resultsCount.innerHTML = `${numberProductsSort} товаров»`;
}

function renderProducts(products) {
  if (products.length === 0) {
    resultsLists.innerHTML = "<li>Ничего не найдено</li>";
    return;
  }

  resultsLists.innerHTML = products
    .map(
      (product) => ` <article class="product-card">
      <div class="product-card__image-wrapper">
      <img class="product-card__image" src="${product.thumbnail}" alt="${product.title}" />
      </div>
      <h2 class="product-card__title">${product.title}</h2>
      <p class="product-card__rating">Рейтинг: ${product.rating} из 5</p>
      <div class="product-card__footer">
        <p class="product-card__price">${product.price} USD</p>
      </div>
    </article>`,
    )
    .join("");
}
let paramsFromUrl = new URLSearchParams(window.location.search);

let savedView = "grid";

try {
  savedView = localStorage.getItem("catalogView") || "grid";
} catch (error) {
  console.warn("Не удалось прочитать режим отображения:", error);
}

setView(savedView);

init();
