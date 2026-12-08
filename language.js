// Progressive enhancement: the corresponding page remains a real HTML link.
const alternate = document.querySelector('.language-switch a:not([aria-current])');
const original = alternate?.getAttribute('href');
function preserveAnchor() {
  if (alternate) alternate.setAttribute('href', original + location.hash);
}
preserveAnchor();
window.addEventListener('hashchange', preserveAnchor);
