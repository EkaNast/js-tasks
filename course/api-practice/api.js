const loadBtn = document.getElementById("load-button");
const statusElement = document.getElementById("status");
const productList = document.querySelector("#product-list");

const BASE_API_URL = "https://dummyjson.com";

const getFullUrl = (segment) => `${BASE_API_URL}${segment}`;

const getProducts = () => fetch(getFullUrl("/products?limit=5"));

loadBtn.addEventListener("click", async () => {
  loadBtn.disabled = true;
  statusElement.textContent = "Идет загрузка";
  try {
    const response = await getProducts();

    if (!response.ok) {
      throw new Error(`Ошибка HTTP: ${response.status}`);
    }
    const data = await response.json();
    if (!Array.isArray(data.products)) {
      statusElement.textContent = "Ошибка";
      return;
    }

    renderProducts(data.products);
    console.log("Успешно:", data);
    statusElement.textContent = "Товары успешно загружены";
  } catch (error) {
    console.error("Ошибка запроса:", error);
    statusElement.textContent =
      "Не удалось загрузить товары. Попробуйте ещё раз.";
  } finally {
    loadBtn.disabled = false;
  }
});

const renderProducts = (products) => {
  productList.replaceChildren();
  if (products.length === 0) {
    const liElement = document.createElement("li");
    liElement.textContent = "Товаров нет";
    productList.append(liElement);
    return;
  }
  products.forEach((product) => {
    const liElement = document.createElement("li");
    liElement.textContent = product.title;
    productList.append(liElement);
  });
};
