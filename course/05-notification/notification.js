const panelBtn = document.querySelector('[aria-controls="notification-panel"]');
const panel = document.getElementById("notification-panel");

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (!panel.hidden) {
      panel.hidden = true;
      panelBtn.focus();
      panelBtn.setAttribute("aria-expanded", "false");
    }
  }
});

document.addEventListener("click", (event) => {
  if (panelBtn.contains(event.target)) {
    if (panel.hidden == false) {
      panel.hidden = true;
      panelBtn.setAttribute("aria-expanded", "false");
    } else {
      panel.hidden = false;
      panelBtn.setAttribute("aria-expanded", "true");
      notifications.forEach((notification) => {
        markReadInUI(notification);
      });
    }
  } else if (!panel.contains(event.target)) {
    panel.hidden = true;
    panelBtn.setAttribute("aria-expanded", "false");
  }
});

const notifications = [
  { id: "n1", title: "Сборка завершена", time: "2 минуты назад", read: false },
  { id: "n2", title: "Вас упомянули", time: "10 минут назад", read: false },
  { id: "n3", title: "Публикация успешна", time: "час назад", read: true },
];

function updateUnreadCount() {
  const unreadCount = notifications.filter(function (notification) {
    return notification.read === false;
  }).length;
  const notificationCount = document.querySelector("span");
  notificationCount.textContent = unreadCount;
}

function checkNotificationStatus(notification) {
  notification.read = true;
  updateUnreadCount();
  const targetId = notification.id;
  const liElement = document.querySelector(li[data-id="${targetId}"]);

  if (liElement) {
    const buttonElement = liElement.querySelector("button");
    const currentText = buttonElement.textContent;
    if (
      notification.read === true &&
      !buttonElement.textContent.startsWith("✓")
    ) {
      buttonElement.textContent = "✓" + currentText;
    }
  }
}

const ListNotifications = document.querySelector("ul");
ListNotifications.addEventListener("click", (event) => {
  const singleNotification = event.target.closest("li");
  if (singleNotification) {
    const receivedID = singleNotification.dataset.id;
    const foundNotification = notifications.find(function (notification) {
      if (notification.id === receivedID) {
        return notification;
      }
    });
    if (foundNotification) {
      checkNotificationStatus(foundNotification);
    }
  }
});

function markReadInUI(notification) {
  if (notification.read === true) {
    const liElement = document.querySelector(
      li[data-id="${notification.id}"],
    );

    if (liElement) {
      const buttonElement = liElement.querySelector("button");

      if (!buttonElement.textContent.startsWith("✓")) {
        buttonElement.textContent = "✓" + buttonElement.textContent;
      }
    }
  }
}

function markAllAsRead() {
  notifications.forEach((notification) => {
    if (notification.read === false) {
      notification.read = true;
    }
  });
  updateUnreadCount();
}

const allRead = document.getElementById("all-read");
allRead.addEventListener("click", handleMarkAllRead);

function handleMarkAllRead() {
  markAllAsRead();
  notifications.forEach((notification) => {
    markReadInUI(notification);
  });
}