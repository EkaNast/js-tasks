const getAllDetails = () => {
  return document.querySelectorAll("details");
};

const closeOtherDetails = (currentDetails) => {
  allDetails.forEach((otherDetails) => {
    if (otherDetails !== currentDetails) {
      otherDetails.open = false;
    }
  });
};

const allDetails = getAllDetails();

allDetails.forEach((details) => {
  details.addEventListener("toggle", () => {
    if (details.open === true) {
      closeOtherDetails(details);
    }
  });
});
