import {createRenderer, bindInteraction} from "./malha-core.js";
const canvas = document.querySelector("#mesh-canvas");
const renderer = createRenderer(canvas);
if (renderer) {
  renderer.draw();
  canvas.hidden = false;
  document.querySelector(".mesh-still").hidden = true;
  document.querySelector(".mesh-modes").hidden = false;
  document.querySelector(".mesh-hint").hidden = false;
  document.querySelector("[data-mesh-reset]").hidden = false;
  bindInteraction(canvas, renderer);
  const controls = [...document.querySelectorAll("[data-mode]")];
  controls.forEach(button => button.addEventListener("click", () => {
    const {yaw,pitch} = renderer.view; renderer.set(yaw,pitch,button.dataset.mode);
    controls.forEach(item => item.setAttribute("aria-pressed", String(item === button)));
    renderer.redraw();
  }));
  document.querySelector("[data-mesh-reset]").addEventListener("click", () => renderer.reset());
}
