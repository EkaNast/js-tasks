const cancelButton = document.getElementById("cancel-delete");

const deleteButtons = document.querySelectorAll(".projects__delete");

const confirmDeleteButton = document.getElementById("confirm-delete");

const dialog = document.querySelector(".dialog");

const listProjectsh2 = document.querySelector(".my-projects");

const elementLi = (event) => event.target.closest(".projects__item");

let currentProjectID = null;
let currentProject = null;

const showProjectNameInModal = (event) => {
  const element = elementLi(event);
  currentProject = element;

  currentProjectID = element.dataset.id;

  const projectName = element.querySelector(".projects__name").textContent;
  document.getElementById("project-name").textContent = projectName;
  showDialogModal();
};

const showDialogModal = () => {
  dialog.showModal();
  cancelButton.focus();
};

const closeDialogModal = () => {
  dialog.close();
};
cancelButton.addEventListener("click", closeDialogModal);

deleteButtons.forEach(function (button) {
  button.addEventListener("click", showProjectNameInModal);
});

const deleteCurrentProject = () => {
  currentProject.remove();
  closeDialogModal();
  const remainingProjects = document.querySelectorAll(".projects__item");
  if (remainingProjects.length > 0) {
    const firstElementremainingProjects = remainingProjects[0];
    const deleteBtn =
      firstElementremainingProjects.querySelector(".projects__delete");
    deleteBtn.focus();
  } else if (remainingProjects.length === 0) {
    listProjectsh2.focus();
  }
};
confirmDeleteButton.addEventListener("click", deleteCurrentProject);
