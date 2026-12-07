const projects = [
  {
    title: "AGI Engine",
    type: "Engine 3D",
    theme: "engine",
    tags: ["C++20", "Direct3D 12"],
    cover: "engine.webp",
    shot: "engine.webp",
    alt: "Cena renderizada na AGI Engine com um moinho, árvores e montanhas.",
    summary:
      "Uma engine 3D em C++ com renderização própria e física de corpos rígidos.",
    detail:
      "Desenvolvo uma engine modular para Windows. O renderizador usa Direct3D 12 e o motor de física resolve colisões entre corpos rígidos. Para investigar o custo de cada quadro, a engine registra tempos de CPU e GPU e acompanha o uso de memória de vídeo.",
    updated: "2026-12-01",
    repo: "agi-engine",
  },
  {
    title: "Fazendinha Vale Verde",
    type: "Jogo de navegador",
    theme: "farm",
    tags: ["Rust", "WebAssembly"],
    cover: "vale-verde.webp",
    shot: "fazendinha.png",
    alt: "Mapa jogável da fazenda com a casa, o canteiro e o personagem em pixel art.",
    summary:
      "Um RPG de fazenda em pixel art que você pode jogar direto no navegador.",
    detail:
      "Escrevi em Rust os sistemas de cultivo, mineração e relacionamento com moradores. O jogo roda como WebAssembly no navegador e conserva o progresso no dispositivo. Dá para entrar na mina, aprender receitas e voltar à fazenda em outra sessão.",
    updated: "2026-12-06",
    repo: "fazendinha",
    demo: "https://caayu.github.io/fazendinha/",
  },
  {
    title: "Cerne",
    type: "Ferramenta web",
    theme: "cerne",
    tags: ["React", "TypeScript", "C++"],
    cover: "cerne.webp",
    shot: "cerne.webp",
    alt: "Laboratório do Cerne mostrando como as etapas de renderização consomem o tempo de um quadro.",
    summary:
      "Um laboratório local para estudar C++, memória e desempenho em jogos.",
    detail:
      "Criei uma plataforma de estudo para investigar como o código se comporta dentro de uma engine. Os laboratórios permitem formular uma hipótese, alterar parâmetros e observar o resultado. Com o serviço local opcional, é possível depurar programas C++ com GDB e comparar medições com os modelos didáticos.",
    updated: "2026-12-06",
    repo: "cerne-dev",
  },
  {
    title: "VendaGuard",
    type: "Design system",
    theme: "venda",
    tags: ["Next.js", "TypeScript", "Tailwind CSS"],
    cover: "vendaguard.svg",
    shot: "vendaguard.svg",
    alt: "Marca do projeto VendaGuard.",
    summary:
      "Identidade visual e componentes para uma plataforma de monitoramento de lojas.",
    detail:
      "Nesta etapa do VendaGuard, o trabalho se concentra na base visual do produto. A galeria de componentes reúne padrões de tipografia, identidade e composição para as futuras telas de monitoramento da jornada de compra.",
    updated: "2026-12-02",
    repo: "venda-guard",
  },
  {
    title: "AGI Material Studio",
    type: "Ferramenta gráfica",
    theme: "material",
    tags: ["Rust", "Tauri", "Three.js"],
    cover: "material.webp",
    shot: "material.webp",
    alt: "Interface do AGI Material Studio com prévia do material e inspeção dos mapas.",
    summary:
      "Um estúdio de materiais que conecta processamento em Rust e prévia 3D.",
    detail:
      "O protótipo reúne uma interface em React, um visualizador em Three.js e processamento local em Rust. O fluxo permite gerar um material procedural, inspecionar seus mapas de cor, relevo e rugosidade e exportar o conjunto como um pacote.",
    updated: "2026-11-30",
    repo: "agi-material-studio",
  },
];

const icon = (name) =>
  `<svg class="icon" aria-hidden="true"><use href="#${name}"></use></svg>`;
const tagList = (tags) =>
  `<ul class="tags" aria-label="Tecnologias">${tags.map((tag) => `<li>${tag}</li>`).join("")}</ul>`;
const rail = document.querySelector("#project-rail");
const dialog = document.querySelector("#project-dialog");
const dateFormat = new Intl.DateTimeFormat("pt-BR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

rail.innerHTML = projects
  .map(
    (project, index) => `
  <article class="project-card">
    <button class="project-open" type="button" data-project="${index}" aria-label="Ver detalhes de ${project.title}" aria-haspopup="dialog">
      <span class="project-cover card-${project.theme}"><img loading="lazy" src="assets/${project.cover}" alt=""><span class="cover-type">${project.type}</span></span>
      <span class="project-caption"><span class="card-title">${project.title}</span>${icon("plus")}</span>
    </button>
    <p class="card-summary">${project.summary}</p>${tagList(project.tags)}
  </article>`,
  )
  .join("");

rail.addEventListener("click", (event) => {
  const trigger = event.target.closest("[data-project]");
  if (!trigger) return;
  const project = projects[Number(trigger.dataset.project)];
  const repo = "https://github.com/Caayu/" + project.repo;
  const demo = project.demo
    ? `<a class="btn primary" href="${project.demo}">${icon("play")}Jogar no navegador</a>`
    : "";
  document.querySelector("#dialog-body").innerHTML = `
    <img class="dialog-shot dialog-${project.theme}" src="assets/${project.shot}" alt="${project.alt}">
    <span class="dialog-meta">Atividade no GitHub em <time datetime="${project.updated}">${dateFormat.format(new Date(project.updated))}</time></span>
    <h2 id="dialog-title">${project.title}</h2><p class="detail">${project.detail}</p>${tagList(project.tags)}
    <div class="actions">${demo}<a class="btn ${project.demo ? "secondary" : "dark"}" href="${repo}">${icon("git")}Ver código no GitHub</a></div>`;
  dialog.showModal();
  document.body.classList.add("locked");
});
document
  .querySelector("#close-project")
  .addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  const bounds = dialog.getBoundingClientRect();
  if (
    event.target === dialog &&
    (event.clientX < bounds.left ||
      event.clientX > bounds.right ||
      event.clientY < bounds.top ||
      event.clientY > bounds.bottom)
  )
    dialog.close();
});
dialog.addEventListener("close", () =>
  document.body.classList.remove("locked"),
);

const previous = document.querySelector("#previous");
const next = document.querySelector("#next-project");
const cards = [...rail.children];
const slidePosition = (i) => cards[i].offsetLeft - cards[0].offsetLeft;
function currentSlide() {
  if (rail.scrollWidth - rail.clientWidth - rail.scrollLeft < 2) {
    return cards.findIndex(
      (card, i) => slidePosition(i) + 2 >= rail.scrollLeft,
    );
  }
  return cards.reduce(
    (nearest, card, index) =>
      Math.abs(slidePosition(index) - rail.scrollLeft) <
      Math.abs(slidePosition(nearest) - rail.scrollLeft)
        ? index
        : nearest,
    0,
  );
}
function updateCarousel() {
  const first = Math.max(0, currentSlide());
  const last = cards.reduce(
    (lastVisible, card, i) =>
      slidePosition(i) + card.clientWidth <=
      rail.scrollLeft + rail.clientWidth + 3
        ? i
        : lastVisible,
    first,
  );
  const pad = (n) => String(n).padStart(2, "0");
  document.querySelector("#slider-count").value =
    `${pad(first + 1)}${last > first ? "–" + pad(last + 1) : ""} / ${pad(cards.length)}`;
  previous.disabled = rail.scrollLeft <= 2;
  next.disabled = rail.scrollWidth - rail.clientWidth - rail.scrollLeft < 2;
}
function moveCarousel(step) {
  const target = Math.min(cards.length - 1, Math.max(0, currentSlide() + step));
  rail.scrollTo({
    left: slidePosition(target),
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "instant"
      : "smooth",
  });
}
previous.addEventListener("click", () => moveCarousel(-1));
next.addEventListener("click", () => moveCarousel(1));
rail.addEventListener("keydown", (event) => {
  if (event.target !== rail || !["ArrowLeft", "ArrowRight"].includes(event.key))
    return;
  event.preventDefault();
  moveCarousel(event.key === "ArrowRight" ? 1 : -1);
});
rail.addEventListener("scroll", updateCarousel, { passive: true });
rail.addEventListener("scrollend", () => {
  document.querySelector("#slider-status").textContent =
    "Primeiro projeto em exibição: " +
    projects[Math.max(0, currentSlide())].title;
});
new ResizeObserver(updateCarousel).observe(rail);
updateCarousel();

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
