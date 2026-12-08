// Dynamic UI copy only; all editorial content is delivered as static HTML.
export const locale = document.documentElement.lang === 'en-US' ? 'en-US' : 'pt-BR';
const messages = {
  'pt-BR': {
    open: 'Abrir navegação', close: 'Fechar navegação', copied: 'E-mail copiado.', selected: 'Endereço selecionado para copiar.',
    curve: 'Curva central — segmentos ligam amostras de C(t); ainda não há superfície.',
    sections: 'Seções circulares — doze anéis selecionados mostram o plano transversal à curva.',
    wire: 'Malha — quadriláteros conectam seções vizinhas, com preenchimento opaco para ocultar o verso.',
    lit: 'Superfície iluminada — a normal de cada face controla sua intensidade de cinza.',
    print: 'Retícula — a intensidade da superfície controla a área dos pontos magenta.',
    vertices: 'vértices', faces: 'faces'
  },
  'en-US': {
    open: 'Open navigation', close: 'Close navigation', copied: 'Email copied.', selected: 'Address selected for copying.',
    curve: 'Centerline — segments connect samples of C(t); there is no surface yet.',
    sections: 'Circular cross sections — twelve selected rings show the plane transverse to the curve.',
    wire: 'Wireframe — quadrilaterals connect adjacent cross sections, with opaque fill to hide the back.',
    lit: 'Shaded surface — each face normal controls its grayscale intensity.',
    print: 'Halftone — surface intensity controls the area of the magenta dots.',
    vertices: 'vertices', faces: 'faces'
  }
};
export const copy = messages[locale];
