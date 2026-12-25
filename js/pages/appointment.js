import { initLayout } from "../ui/layout.js";
import { requireAuth } from "../services/auth-service.js";
import { createBooking } from "../services/booking-service.js";
import { showAlert, clearAlert, showToast, getTodayIsoDate, formatFirebaseError } from "../ui/helpers.js";

initLayout();

const form = document.getElementById("appointmentForm");
const alertBox = document.getElementById("alertBox");
const serviceSelect = document.getElementById("service");
const tattooFields = document.getElementById("tattooFields");
const piercingFields = document.getElementById("piercingFields");
const refInput = document.getElementById("referenceImage");
const refPreview = document.getElementById("refPreview");
const dateInput = document.getElementById("date");
const submitBtn = document.getElementById("bookSubmitBtn");

if (dateInput) {
  dateInput.min = getTodayIsoDate();
}

function toggleServiceFields() {
  const isPiercing = serviceSelect?.value === "Piercing";
  tattooFields?.classList.toggle("d-none", isPiercing);
  piercingFields?.classList.toggle("d-none", !isPiercing);
}

serviceSelect?.addEventListener("change", toggleServiceFields);
toggleServiceFields();

refInput?.addEventListener("change", () => {
  const file = refInput.files?.[0];
  if (!file) {
    refPreview.innerHTML = "";
    return;
  }
  const url = URL.createObjectURL(file);
  refPreview.innerHTML = `<img src="${url}" alt="Reference preview" class="ref-preview-img">`;
});

let activeSession = null;

requireAuth("login.html").then((session) => {
  activeSession = session;
});

form?.addEventListener("submit", async (e) => {
  e.preventDefault();
  clearAlert(alertBox);

  if (!activeSession) {
    window.location.href = "login.html";
    return;
  }

  const chosenTime = form.time.value;
  if (chosenTime < "10:00" || chosenTime > "20:00") {
    showAlert(alertBox, "Studio hours are 10:00 AM to 8:00 PM. Please select a time within studio hours.");
    return;
  }

  if (!form.consentCheck.checked) {
    showAlert(alertBox, "Please confirm the age and session prep checkbox before booking.");
    return;
  }

  const service = form.service.value;
  const isPiercing = service === "Piercing";
  const details = isPiercing
    ? {
        piercingArea: form.piercingArea.value,
        jewelry: form.jewelryPref.value,
        firstTime: form.firstTime.value,
        paymentMethod: form.paymentMethod.value
      }
    : {
        placement: form.placement.value,
        size: form.tattooSize.value,
        style: form.tattooStyle.value,
        budget: form.budget.value,
        firstTime: form.firstTime.value,
        paymentMethod: form.paymentMethod.value
      };

  const referenceFile = !isPiercing && refInput?.files?.[0] ? refInput.files[0] : null;

  submitBtn.disabled = true;
  submitBtn.textContent = "BOOKING...";

  try {
    await createBooking({
      userId: activeSession.user.uid,
      profile: activeSession.profile,
      service,
      bookDate: form.date.value,
      bookTime: chosenTime,
      message: form.message.value,
      details,
      referenceFile
    });

    showToast("Appointment booked successfully!", "success");
    showAlert(alertBox, "New booking recorded successfully!", "success");
    form.reset();
    refPreview.innerHTML = "";
    toggleServiceFields();
  } catch (err) {
    showAlert(alertBox, formatFirebaseError(err));
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "BOOK APPOINTMENT";
  }
});
