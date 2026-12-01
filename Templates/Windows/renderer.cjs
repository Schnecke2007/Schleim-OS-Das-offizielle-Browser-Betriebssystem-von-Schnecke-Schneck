const form = document.getElementById("address-form");
const address = document.getElementById("address");
const status = document.getElementById("status");

function showError(message) {
  status.textContent = message;
  status.style.display = "block";
  setTimeout(() => { status.style.display = "none"; }, 4000);
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    address.value = await window.browserApi.navigate(address.value);
  } catch (error) {
    showError(error.message || "Navigation failed.");
  }
});

document.getElementById("home").addEventListener("click", async () => {
  try {
    address.value = await window.browserApi.home();
  } catch (error) {
    showError(error.message || "Could not open the home page.");
  }
});
