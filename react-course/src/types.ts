type Product = {
  id: number
  title: string
  price: number
}

type User = {
  id: number
  name: string
}

type ProductsResponse = {
  products: Product[]
}
// Универсальная функция пагинации.
// T позволяет работать с массивами разных типов.
function paginate<T>(
  items: T[],
  pageSize: number,
  currentPage: number
) {
  // Вычисляем индекс первого элемента страницы
  const startIndex = (currentPage - 1) * pageSize

  // Возвращаем элементы выбранной страницы
  return items.slice(startIndex, startIndex + pageSize)
}

// Массив товаров
const products: Product[] = [
  { id: 1, title: 'Phone', price: 500 },
  { id: 2, title: 'Laptop', price: 1200 },
]

// Получаем первую страницу товаров
const productPage = paginate(products, 1, 1)
productPage[0].title

// Массив пользователей
const users: User[] = [
  { id: 1, name: 'Anna' },
  { id: 2, name: 'Alex' },
]

// Получаем первую страницу пользователей
const userPage = paginate(users, 1, 1)
console.log(userPage)

// Проверка типов: Product[] нельзя присвоить User[]
// const wrongUsers: User[] = paginate(products, 1, 1)

// Проверяем, что значение является объектом,
// но не null и не массивом
function isObject(value: unknown): value is Record<string, unknown> {
  if (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value)
  ) {
    return true
  }

  return false
}

// Имитируем ответ, полученный с сервера.
// Пока не знаем его структуру, поэтому используем unknown.
const response: unknown = {
  products: [
    { id: 1, title: 'Phone', price: 500 }
  ]
}

// Проверяем структуру ответа сервера
function isValidResponse(response: unknown): response is ProductsResponse {
  // Проверяем, что ответ — объект,
  // содержит свойство products и products является массивом
  if (
    isObject(response) &&
    'products' in response &&
    Array.isArray(response.products)
  ) {
    // Проверяем каждый элемент массива
    return response.products.every((product: unknown) => {
      // Убеждаемся, что отдельный товар является объектом
      if (isObject(product)) {
        // Проверяем типы свойств товара
        return (
          typeof product.id === 'number' &&
          typeof product.title === 'string' &&
          typeof product.price === 'number'
        )
      }
      // Если элемент не объект, проверка не пройдена
      return false
    })
  }

  // Если ответ не соответствует ожидаемой структуре
  return false
}

// Проверяем тестовый ответ сервера
console.log(isValidResponse(response))

// Преобразуем проверенный ответ сервера в UI-модель
function parseProducts(response: unknown): Product[] | null {
  // Если структура ответа некорректна, возвращаем null
  if (!isValidResponse(response)) {
    return null
  }

  // Проверяем, что response — объект со свойством products
  if (isObject(response) && 'products' in response) {
    // Создаём новый массив товаров с помощью map()
    return response.products.map((product) => {
      // Оставляем только поля, необходимые UI-модели
      return {
        id: product.id,
        title: product.title,
        price: product.price,
      }
    })
  }

  // Если условия не выполнены, возвращаем null
  return null
}
const parsedProducts = parseProducts(response)

console.log(parsedProducts)

