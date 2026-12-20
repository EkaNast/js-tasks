const toastContainer = document.querySelector(".toast-container");

const successBtn = document.getElementById("success");

const errorBtn = document.getElementById("error");

const fiveBtn = document.getElementById("five");

let lastTriggerButton = null;

let isDestroyed = false;

let visibleToasts = [];
let waitlist = [];

let nextToastId = 1;

function createToast(message, type, timeout) {
  if (isDestroyed) return;

  const toastElement = document.createElement("div");
  toastElement.classList.add("toast");
  toastElement.setAttribute("data-type", type);
  toastElement.textContent = message;

  const toast = {
    id: nextToastId++,
    message,
    type,
    timeout,
    element: toastElement,
    timerId: null,
  };

  const toastBtn = document.createElement("button");
  toastBtn.setAttribute("aria-label", "Закрыть уведомление");
  toastBtn.textContent = "×";
  toastElement.append(toastBtn);

  const handleCloseClick = (event) => {
    const isKeyboard = event.detail === 0;
    removeToast(toast, isKeyboard);
  };

  toastBtn.addEventListener("click", handleCloseClick);

  toast.closeButton = toastBtn;
  toast.handleCloseClick = handleCloseClick;

  if (visibleToasts.length < 3) {
    toastContainer.append(toastElement);
    visibleToasts.push(toast);

    requestAnimationFrame(() => {
      toastElement.classList.add("toast--visible");
    });

    if (toast.timeout > 0) {
      toast.timerId = setTimeout(() => {
        removeToast(toast);
      }, toast.timeout);
    }
  } else {
    waitlist.push(toast);
  }
  return toast.id;
}

function toast(message, options = {}) {
  if (isDestroyed) return;
  const type = options.type ?? "info";
  const timeout = options.timeout ?? 4000;

  return createToast(message, type, timeout);
}

function handleSuccessClick() {
  lastTriggerButton = successBtn;
  toast("Файл загружен", { type: "success" });
}

function handleErrorClick() {
  lastTriggerButton = errorBtn;
  toast("Связь потеряна", { type: "error" });
}

function handleFiveClick() {
  lastTriggerButton = fiveBtn;
  toast("Настройки сохранены", { type: "info" });
}

successBtn.addEventListener("click", handleSuccessClick);
errorBtn.addEventListener("click", handleErrorClick);
fiveBtn.addEventListener("click", handleFiveClick);

function removeToast(toast, isKeyboard = false) {
  clearTimeout(toast.timerId);
  toast.element.remove();

  let novtost = visibleToasts.filter((otherToast) => {
    return otherToast !== toast;
  });
  visibleToasts = novtost;

  if (waitlist.length > 0) {
    const nextToast = waitlist.shift();
    toastContainer.append(nextToast.element);
    visibleToasts.push(nextToast);

    requestAnimationFrame(() => {
      nextToast.element.classList.add("toast--visible");
    });

    if (nextToast.timeout > 0) {
      nextToast.timerId = setTimeout(() => {
        removeToast(nextToast);
      }, nextToast.timeout);
    }
  }
  if (isKeyboard) {
    const nextToast = visibleToasts.find((item) => item !== toast);

    if (nextToast) {
      nextToast.closeButton.focus();
    } else {
      lastTriggerButton.focus();
    }
  }
}

function closeToast(id) {
  if (isDestroyed) return;

  const findTost = visibleToasts.find((item) => item.id === id);

  if (findTost !== undefined) {
    removeToast(findTost);
    return;
  }

  const findTostWait = waitlist.find((item) => item.id === id);

  if (findTostWait !== undefined) {
    waitlist = waitlist.filter((item) => item.id !== id);
  }
}

function destroy() {
  if (isDestroyed) return;
  isDestroyed = true;

  visibleToasts.forEach((toast) => {
    clearTimeout(toast.timerId);
  });

  waitlist.forEach((toast) => {
    clearTimeout(toast.timerId);
  });

  visibleToasts.forEach((toast) => {
    toast.closeButton.removeEventListener("click", toast.handleCloseClick);
  });

  waitlist.forEach((toast) => {
    toast.closeButton.removeEventListener("click", toast.handleCloseClick);
  });

  toastContainer.innerHTML = "";
  visibleToasts = [];
  waitlist = [];

  successBtn.removeEventListener("click", handleSuccessClick);
  errorBtn.removeEventListener("click", handleErrorClick);
  fiveBtn.removeEventListener("click", handleFiveClick);
}

// const testIds = [];
// for (let i = 1; i <= 5; i++) {
// testIds.push(toast(`Тестовое уведомление ${i}`));
//}

// const firstId = toast("Первый тост", { timeout: 2000 });
//const secondId = toast("Второй тост", { timeout: 6000 });

//const firstId = toast("Первый");
//const secondId = toast("Второй");
//const thirdId = toast("Третий");
//const fourthId = toast("Четвёртый");
//closeToast(fourthId);

//const id = toast("Не закрывать автоматически", {
//  timeout: 0,
//});

//toast("<b>тест</b>");

//toast("Первый");
//toast("Второй");
//toast("Третий");
//toast("Четвёртый");

//destroy();
