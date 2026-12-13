const themes = document.querySelector(".themes");
const modeButtons = themes.querySelectorAll("button");
function updateThemeMenu() {
  for (const button of modeButtons) {
    button.setAttribute(
      "aria-pressed",
      String(
        button.dataset.themeChoice ===
          (document.documentElement.dataset.theme || "system"),
      ),
    );
  }
}
updateThemeMenu();
for (const button of modeButtons) {
  button.addEventListener("click", () => {
    const mode = button.dataset.themeChoice;
    document.documentElement.dataset.theme = mode;
    try {
      localStorage.setItem("theme", mode);
    } catch {}
    themes.open = false;
    themes.querySelector("summary").focus();
    updateThemeMenu();
  });
}
document.addEventListener("click", (event) => {
  if (!themes.contains(event.target)) themes.open = false;
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && themes.open) {
    themes.open = false;
    themes.querySelector("summary").focus();
  }
});

for (const button of document.querySelectorAll("[data-open]")) {
  const dialog = document.getElementById(button.dataset.open);
  button.addEventListener("click", () => {
    dialog.showModal();
    dialog.scrollTop = 0;
  });
  dialog
    .querySelector("[data-close]")
    .addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (
      event.clientX < bounds.left ||
      event.clientX > bounds.right ||
      event.clientY < bounds.top ||
      event.clientY > bounds.bottom
    )
      dialog.close();
  });
  dialog.addEventListener("close", () => {
    dialog.querySelectorAll("details").forEach((item) => (item.open = false));
  });
}

const copyButton = document.querySelector("[data-copy]");
let reset;
copyButton?.addEventListener("click", async () => {
  const label = copyButton.querySelector("span");
  try {
    await navigator.clipboard.writeText(copyButton.dataset.copy);
    label.textContent = "Email copied";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(document.querySelector(".address"));
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    label.textContent = "Select and copy above";
  }
  clearTimeout(reset);
  reset = setTimeout(() => (label.textContent = "Copy email"), 2500);
});

const sprite = document.querySelector(".sprite");
let wave;
sprite?.addEventListener("click", () => {
  clearTimeout(wave);
  sprite.classList.remove("wave");
  void sprite.offsetWidth;
  sprite.classList.add("wave");
  wave = setTimeout(() => sprite.classList.remove("wave"), 1150);
});
