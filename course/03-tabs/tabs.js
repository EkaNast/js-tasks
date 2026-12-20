// Находим контейнер, внутри которого находятся все вкладки
const tabs = document.querySelector(".tabs");

// Получаем все панели с ролью tabpanel
const getPanelsElements = () =>
  document.querySelectorAll('[role = "tabpanel"]');

// Находим кнопку, по которой кликнули,
// или кнопку, внутри которой находится элемент event.target
const getClickedButton = (event) => event.target.closest("button");

// Получаем значение aria-controls — ID панели,
// которая связана с выбранной кнопкой
const getPanelIdByClickedButton = (button) =>
  button.getAttribute("aria-controls");

// Находим все кнопки внутри контейнера вкладок
const getButtonsByTabs = (tabs) => tabs.querySelectorAll("button");

// Показываем панель, связанную с выбранной кнопкой,
// и скрываем все остальные панели
const handlePanels = (button) => {
  const panels = getPanelsElements();

  // Проверяем, что кнопка существует
  if (button !== null) {
    // Получаем ID панели, связанной с кнопкой
    const panelId = getPanelIdByClickedButton(button);

    // Перебираем все панели
    for (const panel of panels) {
      if (panel.id === panelId) {
        // Показываем панель выбранной вкладки
        panel.hidden = false;
      } else {
        // Скрываем остальные панели
        panel.hidden = true;
      }
    }
  }
};

// Обновляем состояние всех кнопок вкладок
const handleButtons = (clickedButton) => {
  const buttons = getButtonsByTabs(tabs);

  // Проверяем наличие кнопок
  // Примечание: querySelectorAll возвращает NodeList,
  // даже если совпадений нет, поэтому эта проверка
  // сама по себе не обнаружит пустой список
  if (!buttons) {
    throw new Error("Не удалось найти кнопки!");
  }

  // Если кнопка не найдена, завершаем функцию
  if (!clickedButton) {
    console.error("Нет кликнутой кнопки!");
    return;
  }

  // Перебираем все кнопки вкладок
  for (const button of buttons) {
    if (button === clickedButton) {
      // Отмечаем выбранную вкладку для вспомогательных технологий
      button.setAttribute("aria-selected", "true");

      // Разрешаем переходить к этой кнопке клавишей Tab
      button.setAttribute("tabindex", "0");

      // Добавляем CSS-класс активной вкладке
      button.classList.add("is-active");
    } else {
      // Снимаем состояние выбранной вкладки
      button.setAttribute("aria-selected", "false");

      // Исключаем остальные кнопки из последовательной навигации Tab
      button.setAttribute("tabindex", "-1");

      // Удаляем CSS-класс активной вкладки
      button.classList.remove("is-active");
    }
  }
};

// Обработчик клика по контейнеру вкладок
const onTabClick = (event) => {
  // Определяем, по какой кнопке кликнули
  const clickedButton = getClickedButton(event);

  // Если кликнули не по кнопке, ничего не делаем
  if (clickedButton === null) {
    return;
  }

  // Обновляем видимость панелей
  handlePanels(clickedButton);

  // Обновляем состояние кнопок
  handleButtons(clickedButton);
};

// Регистрируем обработчики событий
const initEventListener = () => {
  // Обрабатываем клики по вкладкам
  tabs.addEventListener("click", onTabClick);

  // Обрабатываем клавиатурную навигацию
  tabs.addEventListener("keydown", tabKeyDown);
};

// Обработчик нажатия клавиш внутри контейнера вкладок
const tabKeyDown = (event) => {
  // Определяем кнопку, на которой произошло событие
  const currentButton = getClickedButton(event);

  // Получаем все кнопки и преобразуем NodeList в массив
  const buttons = getButtonsByTabs(tabs);
  const buttonsArray = Array.from(buttons);

  // Определяем индекс текущей кнопки в массиве
  const currentIndex = buttonsArray.indexOf(currentButton);

  // Если событие произошло не внутри кнопки вкладки,
  // завершаем обработчик
  if (currentIndex === -1) {
    return;
  }

  // Переход к следующей вкладке по стрелке вправо
  if (event.key === "ArrowRight") {
    // Предотвращаем стандартное действие браузера
    event.preventDefault();

    // Вычисляем индекс следующей вкладки.
    // Оператор % позволяет перейти с последней вкладки на первую
    const nextIndex = (currentIndex + 1) % buttonsArray.length;
    const nextButton = buttonsArray[nextIndex];

    // Перемещаем клавиатурный фокус на следующую кнопку
    nextButton.focus();

    // Показываем связанную панель
    handlePanels(nextButton);

    // Обновляем состояние кнопок
    handleButtons(nextButton);
  }

  // Переход к предыдущей вкладке по стрелке влево
  if (event.key === "ArrowLeft") {
    // Предотвращаем стандартное действие браузера
    event.preventDefault();

    // Вычисляем индекс предыдущей вкладки.
    // Если текущая вкладка первая, переходим к последней
    const previousIndex =
      (currentIndex + buttonsArray.length - 1) % buttonsArray.length;
    const previousButton = buttonsArray[previousIndex];

    // Перемещаем клавиатурный фокус на предыдущую кнопку
    previousButton.focus();

    // Показываем связанную панель
    handlePanels(previousButton);

    // Обновляем состояние кнопок
    handleButtons(previousButton);
  }
};

// Запускаем регистрацию обработчиков событий
initEventListener();
