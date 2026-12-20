const tbodyElement = document.querySelector("tbody");
const statusElementUsers = document.getElementById("users-status");
const updateBtn = document.getElementById("update");
const filtersSearch = document.getElementById("filters-search");

let resultLoad = [];
let controller;

let sortField = "name";
let sortDirection = "asc";

let currentPage = 1;
const pageSize = 10;

const sortNameBtn = document.getElementById("sort-name");
const sortAgeBtn = document.getElementById("sort-age");

const namedescBtn = document.getElementById("name-desc");
const nameascBtn = document.getElementById("name-asc");

const nameTh = sortNameBtn.closest("th");
const ageTh = sortAgeBtn.closest("th");

const ageascBtn = document.getElementById("age-asc");
const agedescBtn = document.getElementById("age-desc");

const prevPageBtn = document.getElementById("prev-page");
const nextPageBtn = document.getElementById("next-page");

const pageInfo = document.getElementById("page-info");

function parseFiltersFromUrl() {
  let currentPage = 1;
  let sortField = "name";
  let sortDirection = "asc";

  const urlParams = new URLSearchParams(window.location.search);

  const searchQuery = urlParams.get("q");
  const pageQuery = urlParams.get("page");
  const sortQuery = urlParams.get("sort");
  const directionQuery = urlParams.get("direction");

  const parsedPage = Number(pageQuery);
  if (Number.isInteger(parsedPage) && parsedPage > 0) {
    currentPage = parsedPage;
  }
  if (sortQuery === "age") {
    sortField = "age";
  } else {
    sortField = "name";
  }
  if (directionQuery === "desc") {
    sortDirection = "desc";
  } else {
    sortDirection = "asc";
  }

  return { searchQuery, currentPage, sortField, sortDirection };
}
const initialFilters = parseFiltersFromUrl();

filtersSearch.value = initialFilters.searchQuery ?? "";

currentPage = initialFilters.currentPage;

sortField = initialFilters.sortField;
sortDirection = initialFilters.sortDirection;

const BASE_API_URL = "https://dummyjson.com";
const getFullUrl = (segment) => `${BASE_API_URL}${segment}`;

const params = new URLSearchParams({
  limit: "100",
  select: "id,firstName,lastName,email,role,age",
});
const url = getFullUrl(`/users?${params.toString()}`);

async function load() {
  const response = await fetch(url, { signal: controller.signal });

  if (!response.ok) {
    throw new Error(`Ошибка HTTP: ${response.status}`);
  }

  const data = await response.json();
  return {
    users: data.users,
    total: data.total,
  };
}

async function init() {
  statusElementUsers.textContent = "Загружаем каталог ...";
  try {
    abortPrevious();
    const currentController = controller;

    const { users, total } = await load();
    if (currentController !== controller) {
      return;
    }
    resultLoad = users;
    tbodyElement.innerHTML = "";
    updateTable();

    if (users.length === 0) {
      statusElementUsers.textContent = "Пользователи не найдены";
    } else {
      statusElementUsers.textContent = `Загружено ${users.length} из ${total}`;
    }
  } catch (error) {
    if (error.name === "AbortError") {
      return;
    }
    console.error("Ошибка загрузки:", error);
    statusElementUsers.textContent = "Ошибка загрузки";
  }
}
init();
function searchUsers(searchTerm) {
  const normalizedSearch = searchTerm.trim().toLowerCase();

  const filteredUsers = resultLoad.filter((user) => {
    const fullName = `${user.firstName} ${user.lastName}`;
    return (
      fullName.toLowerCase().includes(normalizedSearch) ||
      user.email.toLowerCase().includes(normalizedSearch)
    );
  });
  return filteredUsers;
}
function updateUrlParams(replace = false) {
  const urlParams = new URLSearchParams(window.location.search);
  urlParams.set("q", filtersSearch.value);
  urlParams.set("page", currentPage);
  urlParams.set("sort", sortField);
  urlParams.set("direction", sortDirection);

  const newUrl = `${window.location.pathname}?${urlParams.toString()}${window.location.hash}`;

  if (replace) {
    history.replaceState(null, "", newUrl);
  } else {
    history.pushState(null, "", newUrl);
  }
}

function updateTable() {
  const filteredUsers = searchUsers(filtersSearch.value);
  updatePagination(filteredUsers);
  render(filteredUsers);
}

function updatePagination(filteredUsers) {
  let pageChanged = false;
  const totalPages = Math.ceil(filteredUsers.length / pageSize);
  if (currentPage > totalPages && totalPages > 0) {
    currentPage = totalPages;
    pageChanged = true;
  }
  if (totalPages === 0) {
    if (currentPage !== 1) {
      pageChanged = true;
    }
    currentPage = 1;
  }
  pageInfo.textContent =
    totalPages === 0
      ? "Нет страниц"
      : `Страница ${currentPage} из ${totalPages}`;

  // Если мы на первой странице — «Назад» заблокирована.
  prevPageBtn.disabled = currentPage === 1 || totalPages === 0;
  // Если мы на последней странице — «Вперёд» заблокирована.
  nextPageBtn.disabled = currentPage === totalPages || totalPages === 0;
  if (pageChanged) {
    updateUrlParams(true);
  }
}

function sortUsers(users) {
  const sortedUsers = [...users];

  sortedUsers.sort((a, b) => {
    const nameA = `${a.firstName} ${a.lastName}`;
    const nameB = `${b.firstName} ${b.lastName}`;
    if (sortField === "name") {
      if (nameA === nameB) {
        return a.id - b.id;
      }
      if (sortDirection === "desc") {
        return nameA.localeCompare(nameB) * -1;
      }

      return nameA.localeCompare(nameB);
    }

    if (sortField === "age") {
      if (a.age === b.age) {
        return a.id - b.id;
      }
      if (sortDirection === "desc") {
        return b.age - a.age;
      }
      return a.age - b.age;
    }
  });

  return sortedUsers;
}
function updateSortButtons() {
  if (sortField === "name") {
    if (sortDirection === "asc") {
      nameascBtn.hidden = false;
      namedescBtn.hidden = true;

      ageascBtn.hidden = true;
      agedescBtn.hidden = true;

      nameTh.setAttribute("aria-sort", "ascending");
      ageTh.setAttribute("aria-sort", "none");
    }
    if (sortDirection === "desc") {
      nameascBtn.hidden = true;

      namedescBtn.hidden = false;

      ageascBtn.hidden = true;
      agedescBtn.hidden = true;

      nameTh.setAttribute("aria-sort", "descending");
      ageTh.setAttribute("aria-sort", "none");
    }
  }
  if (sortField === "age") {
    if (sortDirection === "asc") {
      nameascBtn.hidden = true;
      namedescBtn.hidden = true;

      ageascBtn.hidden = false;
      agedescBtn.hidden = true;

      nameTh.setAttribute("aria-sort", "none");
      ageTh.setAttribute("aria-sort", "ascending");
    }
    if (sortDirection === "desc") {
      nameascBtn.hidden = true;
      namedescBtn.hidden = true;

      ageascBtn.hidden = true;
      agedescBtn.hidden = false;

      nameTh.setAttribute("aria-sort", "none");
      ageTh.setAttribute("aria-sort", "descending");
    }
  }
}
updateSortButtons();

function abortPrevious() {
  if (controller) {
    controller.abort();
  }
  const currentController = new AbortController();
  controller = currentController;
}
window.addEventListener("popstate", () => {
  const filters = parseFiltersFromUrl();

  filtersSearch.value = filters.searchQuery ?? "";
  currentPage = filters.currentPage;
  sortField = filters.sortField;
  sortDirection = filters.sortDirection;

  updateSortButtons();
  updateTable();
});

updateBtn.addEventListener("click", () => {
  init();
});

filtersSearch.addEventListener("input", () => {
  const searchQuery = filtersSearch.value;

  currentPage = 1;
  updateUrlParams(true);
  updateTable();
});

sortNameBtn.addEventListener("click", () => {
  if (sortField === "name") {
    if (sortDirection === "asc") {
      sortDirection = "desc";
    } else {
      sortDirection = "asc";
    }
  } else {
    sortField = "name";
    sortDirection = "asc";
  }
  updateUrlParams();
  updateTable();
  updateSortButtons();
});

sortAgeBtn.addEventListener("click", () => {
  if (sortField === "age") {
    sortDirection = sortDirection === "asc" ? "desc" : "asc";
  } else {
    sortField = "age";
    sortDirection = "asc";
  }
  updateUrlParams();
  updateTable();
  updateSortButtons();
});

prevPageBtn.addEventListener("click", () => {
  currentPage--;
  updateUrlParams();
  updateTable();
});

nextPageBtn.addEventListener("click", () => {
  currentPage++;
  updateUrlParams();
  updateTable();
});

function render(users) {
  const sortedUsers = sortUsers(users);
  const resultSlice = sortedUsers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  tbodyElement.innerHTML = resultSlice
    .map(
      (user) => `
  <tr>
    <td>${user.firstName} ${user.lastName}</td>
    <td>${user.email}</td>
    <td>${user.role}</td>
    <td>${user.age}</td>
  </tr>
`,
    )
    .join("");
}
