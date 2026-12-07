// Os projetos são HTML estático em index.html; este arquivo só cuida do
// menu móvel e da cópia do e-mail.
const icon = (name) =>
  `<svg class="icon" aria-hidden="true"><use href="#${name}"></use></svg>`;

const menu = document.querySelector("#site-nav");
const menuButton = document.querySelector(".nav-toggle");
function toggleMenu(open) {
  menu.classList.toggle("is-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute(
    "aria-label",
    open ? "Fechar navegação" : "Abrir navegação",
  );
  menuButton.innerHTML = icon(open ? "close" : "menu");
}
menuButton.addEventListener("click", () =>
  toggleMenu(!menu.classList.contains("is-open")),
);
menu.addEventListener("click", () => toggleMenu(false));
document.addEventListener("click", (event) => {
  if (
    menu.classList.contains("is-open") &&
    !event.composedPath().includes(menuButton) &&
    !menu.contains(event.target)
  )
    toggleMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.classList.contains("is-open")) {
    toggleMenu(false);
    menuButton.focus();
  }
});
document.querySelector("#copy-email").addEventListener("click", async () => {
  const address = document.querySelector(".email-line a");
  const status = document.querySelector("#copy-status");
  try {
    await navigator.clipboard.writeText(address.textContent);
    status.textContent = "E-mail copiado.";
  } catch {
    const selection = getSelection();
    const range = document.createRange();
    range.selectNodeContents(address);
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = "Endereço selecionado para copiar.";
  }
});
