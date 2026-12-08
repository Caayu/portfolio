# Etapa 11.1 — peso de transferência do hero, antes (cde0d54) e depois (árvore de trabalho).
# Uso (a partir de github-pages/): python docs/evidence/hero-reimagined/tools/transfer.py
import gzip, json, subprocess, pathlib
BASE = 'cde0d54'
def size(data): return {'bytes': len(data), 'gzip': len(gzip.compress(data, 6))}
def at(rev, path): return subprocess.run(['git', 'show', f'{rev}:{path}'], capture_output=True, check=True).stdout
def now(path): return pathlib.Path(path).read_bytes()
before = {p: size(at(BASE, p)) for p in ['index.html', 'en/index.html', 'style.css', 'nucleo.js', 'nucleo-core.js', 'malha-core.js']}
before['assets/nucleo-computacional.webp'] = {'bytes': len(at(BASE, 'assets/nucleo-computacional.webp')), 'gzip': None}
after = {p: size(now(p)) for p in ['index.html', 'en/index.html', 'style.css', 'hero/hero.css', 'hero/hero.js', 'hero/core.js', 'hero/sculpture.js', 'hero/renderer.js', 'hero/shaders.js', 'hero/math.js']}
for still in ['hero/core-still.webp', 'hero/core-still-640.webp']:  # o navegador escolhe uma das duas (srcset)
  after[still] = {'bytes': len(now(still)), 'gzip': None, 'note': 'baixada apenas sem JavaScript ou sem WebGL2 por hardware'}
wire = lambda d, keys: sum((d[k]['gzip'] or d[k]['bytes']) for k in keys)
report = {
  'baseline': BASE, 'before': before, 'after': after,
  'heroRuntimeGzip': {
    'before': {'scripts': wire(before, ['nucleo.js', 'nucleo-core.js', 'malha-core.js']), 'still (sempre baixada)': before['assets/nucleo-computacional.webp']['bytes']},
    'after': {'scripts': wire(after, ['hero/hero.js', 'hero/core.js', 'hero/sculpture.js', 'hero/renderer.js', 'hero/shaders.js', 'hero/math.js']), 'css': after['hero/hero.css']['gzip'], 'still (só no fallback; 640w ou 1100w)': [after['hero/core-still-640.webp']['bytes'], after['hero/core-still.webp']['bytes']]},
  },
  'pageGzip': {k: {'before': before[k]['gzip'], 'after': after[k]['gzip']} for k in ['index.html', 'en/index.html', 'style.css']},
}
pathlib.Path('docs/evidence/hero-reimagined/metrics').mkdir(parents=True, exist_ok=True)
pathlib.Path('docs/evidence/hero-reimagined/metrics/transfer.json').write_text(json.dumps(report, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
print(json.dumps(report['heroRuntimeGzip'], indent=2, ensure_ascii=False)); print(json.dumps(report['pageGzip'], indent=2))
