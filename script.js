const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  menuToggle.setAttribute("aria-label", isExpanded ? "Open navigation" : "Close navigation");
  mainNav.classList.toggle("is-open", !isExpanded);
});

mainNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    mainNav.classList.remove("is-open");
  }
});

const workshopCards = [...document.querySelectorAll("[data-workshop-date]")];
const upcomingWorkshop = workshopCards
  .map((card) => ({ card, date: new Date(card.dataset.workshopDate) }))
  .filter((workshop) => workshop.date.getTime() > Date.now())
  .sort((a, b) => a.date - b.date)[0];
const countdownWorkshopCard = document.querySelector("[data-countdown-target]");
const countdownWorkshop = countdownWorkshopCard
  ? { card: countdownWorkshopCard, date: new Date(countdownWorkshopCard.dataset.workshopDate) }
  : upcomingWorkshop;

const countdownTitle = document.querySelector("#countdown-title");
const countdownDate = document.querySelector("#countdown-date");
const countdownLink = document.querySelector(".countdown-link");
const countdown = document.querySelector(".countdown");

if (countdownWorkshop) {
  const workshopName = countdownWorkshop.card.querySelector("h3").textContent;
  const workshopTime = countdownWorkshop.card.querySelector(".card-meta span").textContent.replace("◷", "").trim();
  const hasPassed = countdownWorkshop.date.getTime() <= Date.now();
  countdownTitle.textContent = workshopName;
  countdownDate.textContent = hasPassed ? `${workshopTime} · Date passed` : workshopTime;
  countdownLink.href = hasPassed ? "#workshops" : "#register";
  countdownLink.firstChild.textContent = hasPassed ? "View workshops " : "Save a seat ";
  countdownLink.setAttribute("aria-label", hasPassed ? "View workshops" : "Register for the next workshop");
  countdown.setAttribute("aria-label", hasPassed ? "The selected workshop date has passed" : "Time remaining until the next workshop");
  if (upcomingWorkshop) document.querySelector("#workshop-choice").value = upcomingWorkshop.card.querySelector("h3").textContent;

  const updateCountdown = () => {
    const remaining = countdownWorkshop.date.getTime() - Date.now();
    if (remaining <= 0) {
      countdown.querySelectorAll(".time-unit strong").forEach((unit) => { unit.textContent = "00"; });
      return;
    }
    const units = {
      days: Math.floor(remaining / 86400000),
      hours: Math.floor((remaining / 3600000) % 24),
      minutes: Math.floor((remaining / 60000) % 60),
      seconds: Math.floor((remaining / 1000) % 60),
    };
    Object.entries(units).forEach(([unit, value]) => {
      document.querySelector(`#${unit}`).textContent = String(value).padStart(2, "0");
    });
  };

  updateCountdown();
  if (!hasPassed) window.setInterval(updateCountdown, 1000);
} else {
  countdownTitle.textContent = "More workshops are on the way";
  countdownDate.textContent = "Check back soon for new dates.";
  countdown.hidden = true;
}

document.querySelectorAll("[data-select-workshop]").forEach((link) => {
  link.addEventListener("click", () => {
    document.querySelector("#workshop-choice").value = link.dataset.selectWorkshop;
  });
});

const registrationForm = document.querySelector("#registration-form");
const formStatus = document.querySelector("#form-status");
const fieldErrors = {
  name: document.querySelector("#name-error"),
  email: document.querySelector("#email-error"),
  department: document.querySelector("#department-error"),
  workshop: document.querySelector("#workshop-error"),
};

registrationForm.addEventListener("submit", (event) => {
  event.preventDefault();
  formStatus.textContent = "";
  formStatus.classList.remove("is-error");
  Object.values(fieldErrors).forEach((error) => { error.textContent = ""; });
  registrationForm.querySelectorAll("[aria-invalid]").forEach((field) => field.removeAttribute("aria-invalid"));

  const formData = new FormData(registrationForm);
  const values = Object.fromEntries(formData.entries());
  let firstInvalidField;

  const validate = (name, message) => {
    const field = registrationForm.elements[name];
    if (!field.checkValidity()) {
      fieldErrors[name].textContent = message;
      field.setAttribute("aria-invalid", "true");
      firstInvalidField ??= field;
    }
  };

  validate("name", "Please enter your name (at least 2 characters).");
  validate("email", "Enter a valid email address.");
  validate("department", "Please choose your department.");
  validate("workshop", "Please choose a workshop.");

  if (firstInvalidField) {
    firstInvalidField.focus();
    formStatus.textContent = "A couple of details need your attention.";
    formStatus.classList.add("is-error");
    return;
  }

  formStatus.textContent = `Thanks, ${values.name.trim()}! You’re on the list for ${values.workshop}.`;
  registrationForm.reset();
  if (upcomingWorkshop) document.querySelector("#workshop-choice").value = upcomingWorkshop.card.querySelector("h3").textContent;
});