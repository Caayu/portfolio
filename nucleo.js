import {createCoreRenderer, bindInteraction} from './nucleo-core.js';
const canvas=document.querySelector('#mesh-canvas');
const renderer=createCoreRenderer(canvas);
if(renderer) {
  renderer.draw();
  canvas.hidden=false;
  document.querySelector('.mesh-still').hidden=true;
  for(const selector of ['.mesh-modes','.mesh-hint','[data-mesh-reset]']) document.querySelector(selector).hidden=false;
  bindInteraction(canvas,renderer);
  const controls=[...document.querySelectorAll('[data-mode]')];
  for(const button of controls) button.addEventListener('click',()=>{
    const {yaw,pitch}=renderer.view;
    renderer.set(yaw,pitch,button.dataset.mode);
    for(const item of controls) item.setAttribute('aria-pressed',String(item===button));
    renderer.redraw();
  });
  document.querySelector('[data-mesh-reset]').addEventListener('click',()=>renderer.reset());
}
