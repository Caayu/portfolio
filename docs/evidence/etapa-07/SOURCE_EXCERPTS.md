# Recortes técnicos dirigidos

Cerne e56db49a975b6abef84792e0a403c4dfabc54999. Leitura somente; não é uma auditoria completa.

## README.md:1

```text
1: # Cerne
2:
3: Plataforma local de estudo para uma formação em **Gameplay Engineering com C++ e Unreal Engine** — do arquivo-fonte
4: à memória, da memória à engine, com foco em RPGs 3D e no trabalho de um Gameplay Engineer em estúdio AAA.
5:
6: Roda inteiramente no navegador. Não há backend remoto, conta, telemetria nem dependência de serviço pago ou de API de IA.
7: O Debugger Workbench e o Performance Lab usam um serviço opcional, que você inicia na própria máquina.
8:
9: ## Rodar
10:
11: Plataforma-alvo: **Windows 11 x64**. O suporte que já existe a outros sistemas permanece, sem manutenção nem teste.
12:
13: Requer Node.js 20.19+ (ou 22.12+).
14:
15: ```powershell
16: npm install
17: ```
18:
19: ```powershell
20: npm run dev
21: ```
22:
```

## README.md:83

```text
83:
84: A avaliação de domínio feita antes de estudar funciona como diagnóstico: passar permite avançar.
85:
86: ## O que é executado, e onde
87:
88: - **Questões e laboratórios** rodam no navegador. Laboratórios são modelos simplificados e dizem o que omitem.
89: - **Compilação real de C++**: só quando você clica em "Compilar e executar". O código do editor é enviado ao
90:   [Compiler Explorer](https://godbolt.org), compilado com GCC x86-64 (`-std=c++20 -O1 -Wall -Wextra`) e executado no
91:   sandbox do serviço. Sem rede, nada é compilado e o exercício passa a ser autoavaliado — a plataforma nunca exibe
92:   um resultado de compilação que não veio de um compilador.
93: - **Cerne Runtime (execução local, opcional)**: CLI que compila e executa um manifesto com o MSVC, Clang ou GCC já
94:   instalado (Node 22.18+). Exporte o exercício em "Executar localmente", rode o comando e importe o relatório JSON — ou
95:   use os projetos de `examples/runtime`:
96:
97:   ```powershell
98:   node cli/cerne.mjs run examples/runtime/player/cerne.json --trust-host-code
99:   ```
100:
101:   **Não há isolamento**: o programa roda com as suas permissões, e por isso nada é compilado sem `--trust-host-code`.
102:   Tempo limite, limite de saída, validação de caminhos e ambiente reduzido evitam acidentes, não código malicioso. O
103:   que o programa deixa rodando é procurado, e só é encerrado o que se confirma ser dele; o que não se confirma é
104:   avisado e continua vivo. Um descendente cujo pai intermediário já morreu (Windows) ou que saiu do grupo com `setsid`
```

## CLAUDE.md:111

```text
111:   content/        DADOS tipados — nenhuma lógica de interface
112:     schema.ts       tipos: Lesson, Section, Block, Question, CodeExercise, UnrealTask, Area…
113:     curriculum.ts   as 14 áreas e todas as aulas (produzidas e planejadas), trilha recomendada
114:     concepts.ts     conceitos e seus pré-requisitos (grafo acíclico)
115:     baseline.ts     versões e URLs oficiais verificadas
116:     debugDemos/     programas demonstrativos do debugger (dados; os breakpoints são achados por trecho único)
117:     activities.ts   Workbenches, Debugger e Performance Lab → conceitos (curado; o teste confere com os catálogos)
118:     lessons/<id>/   lesson.ts (+ figures.tsx) de cada aula produzida; index.ts é o registro
119:     glossary.ts     derivado das aulas     projects.ts, career.ts
120:     packages/       Fase 5: pacotes editoriais — format.ts, validate.ts e plan.ts (puros, usados pelo CLI), materialize.tsx,
121:                     report.ts (inventário e cobertura); installed/<id>.json, lock.json, installed.ts (GERADO) e history.json
122:                     são escritos só por `content import`
123:     revisions/      Etapa 8C: revisão de aulas em TypeScript por JSON declarativo — format, apply, view (hashes), validate,
124:                     plan e brief (puros); revised.ts (GERADO), lock.json, installed/ e history.json só por `content import|revert`
125:   debug/          contrato do Debugger Workbench: estados, operações, validação, comparação de paradas — puro, usado pelo serviço e pela interface
126:   runtime/        contrato de execução (contract.ts), manifesto, diagnósticos, veredito e relatório — puro, usado também pelo CLI
127:   labs/<id>/      meta.ts (objetivo, simplificação, experimentos) · sim.ts (modelo puro) · sim.test.ts · index.tsx
128:     registry.ts     registro com carregamento sob demanda      shared/  LabHost, StepControls, parts
129:   workbenches/    Fase 2: contrato de experimento (types.ts), catálogo, moldura (host/), um model.ts puro por experimento e os
130:                   programas C++ que levam o estado à execução real (programs/)
131:   performance/    Fase 3: contrato, estatística, análise, moldura de medição (C++), validação e os 31 experimentos — puro, usado pelo CLI
132:   learning/       lógica pura e testada: grading, srs (SM-2), mastery (evidências), recommend
133:     adaptive/       Fase 4: grafo de conhecimento, competências por conceito, retenção, lacunas, sessões — recalculado do
134:                     registro a cada leitura, nunca gravado (só a sessão em andamento e o resumo das encerradas)
135:   storage/        db.ts (IndexedDB) · store.ts (zustand, gravação com debounce) · backup.ts (exportar/importar)
136:   features/       debugger/ (Workbench: conexão, estado efêmero da sessão, editor e painéis) · lesson/ (página e blocos) · assessment/ (questões, avaliação de domínio) · editor/ (CodeMirror,
137:                   ExerciseView, compilerExplorer.ts e seu executor, LocalRuntime, ExecutionResult)
138:   pages/          painel, trilha, aprendizado (adaptativo), revisão, mapa, glossário, laboratórios, projeto, carreira, caderno,
139:                   configurações
140:   app/            Shell (navegação), CommandPalette + searchIndex (busca global), progress (hooks e marcas de domínio)
141:   ui/             primitives, RichText (marcação em linha), CodeBlock + highlight, diagram, BlueprintGraph
142: ```
143:
144: `cli/` é o Cerne Runtime local (Node, TypeScript por type stripping, sem dependências); `examples/runtime/` traz projetos
145: de exemplo. O navegador nunca executa nada na máquina: exporta manifesto e importa relatório, e um relatório importado
146: não altera progresso. O executor local **não é isolado**: exige `--trust-host-code`, não usa shell, só aceita a configuração
147: enumerada do contrato e nunca degrada um pedido (sanitizer sem suporte é recusa). Imports dentro de `src/runtime` e `cli`
148: levam `.ts`.
149:
150: `cli/debugger/` é o serviço local do Debugger Workbench (`npm run workbench`; loopback, origem e chave verificadas): uma
151: sessão por container, com o perfil do Sandbox sem permissão a mais, GDB por GDB/MI e inspeção pela API Python
152: (`docker/debugger/`). O navegador só envia as operações enumeradas em `src/debug/contract.ts`; só o serviço monta comandos
153: do GDB. Os painéis mostram apenas o que o GDB leu: sem valor confiável, mostra-se o estado (ainda não declarada, otimizada,
154: ilegível…), nunca um número. O estado do debugger é efêmero (`debugStore`), não entra no IndexedDB e não altera progresso.
155: Mudar um arquivo de `docker/debugger/` exige `node cli/cerne.mjs debug build`. Uma demonstração nova precisa de saída
156: esperada e das afirmações do roteiro conferidas em `cli/debugger.verify.test.ts`.
157:
158: `src/workbenches` separa modelo (`model.ts`, puro e testado), contrato (`experiment.ts`: estado, `observe`, investigações) e
159: apresentação (`View.tsx`, que lê o estado e pede outro; todo parâmetro vive no estado, para reiniciar, navegar e comparar
160: A/B). Todo valor na tela leva uma das quatro origens de `provenance.ts`. O estado é efêmero; só o texto das explicações é
161: gravado, em rascunhos `workbench/…`. A única evidência é a previsão conferida e a verificação em situação nova de uma
162: investigação: viram tentativas de contexto `investigation` (id `workbench:…`), ligadas aos conceitos de
163: `content/activities.ts`; nenhuma aula, cartão ou domínio muda. Um experimento novo entra no catálogo, em `activities.ts`, em
164: `contract.test.ts` (o estado que resolve cada investigação) e em `scripts/browser/experiments.mjs`; um programa novo é
165: verificado por `cli/workbenches.verify.test.ts`.
166:
167: `src/performance` (puro) e `cli/bench` (motor) formam o Performance Lab; a interface fica em `src/features/performance`. Os
168: benchmarks usam o mesmo serviço, chave e origem do Debugger, uma medição por vez e nunca junto de uma sessão. O Cerne Native
169: exige `--trust-host-code` no serviço e a autorização daquelas fontes (digest) na página. Regras: toda variante é conferida
170: com a referência antes de ser medida, e a incorreta não tem tempo; nenhuma amostra é removida; superioridade só se o
171: intervalo a sustenta; ambientes ou entradas diferentes não têm razão calculada; nenhum contador é estimado; nada é elevado nem
172: instalado; nenhum código comum depende de um sistema (adaptadores em `cli/bench/{host,machine,capabilities,profiler}.ts`).
173: O resultado é versionado (`validate.ts` recalcula e recusa o incoerente) e fica em um banco próprio, limitado, separado do
```

## src/learning/mastery.ts:125

```text
125:   const seen = lesson.sections.filter((s) => p.sectionsSeen.includes(s.id)).length;
126:   const studiedValue = lesson.sections.length ? seen / lesson.sections.length : 0;
127:
128:   const answered = lesson.comprehension.filter((q) => p.answers[q.id]);
129:   const comprehensionScore = lesson.comprehension.length
130:     ? lesson.comprehension.reduce((sum, q) => sum + (p.answers[q.id]?.score ?? 0), 0) / lesson.comprehension.length
131:     : 0;
132:   const allAnswered = answered.length === lesson.comprehension.length && lesson.comprehension.length > 0;
133:
134:   const requiredTasks = lesson.unrealTasks.filter((t) => !t.optional);
135:   const exercisesDone = lesson.exercises.filter((e) => exerciseDone(p.exercises[e.id], e.requirements.length)).length;
136:   const tasksDone = requiredTasks.filter((t) => {
137:     const marks = p.tasks[t.id]?.evidence ?? [];
138:     return t.evidence.every((_, i) => marks[i]);
139:   }).length;
140:   const practiceTotal = lesson.exercises.length + requiredTasks.length;
141:   const practicedValue = practiceTotal ? (exercisesDone + tasksDone) / practiceTotal : 0;
142:
143:   const last = p.masteryAttempts[p.masteryAttempts.length - 1];
144:   const masteryScore = last?.score ?? 0;
145:
146:   return {
147:     studied: {
148:       value: studiedValue,
149:       done: studiedValue >= 1,
150:       detail: `${seen} de ${lesson.sections.length} seções percorridas`,
151:     },
152:     understood: {
153:       value: Math.min(1, comprehensionScore / UNDERSTOOD_THRESHOLD),
154:       done: allAnswered && comprehensionScore >= UNDERSTOOD_THRESHOLD,
155:       detail: answered.length
156:         ? `${Math.round(comprehensionScore * 100)}% em compreensão (${answered.length}/${lesson.comprehension.length} respondidas; mínimo ${UNDERSTOOD_THRESHOLD * 100}%)`
157:         : 'Exercícios de compreensão não respondidos',
158:     },
159:     practiced: {
160:       value: practicedValue,
161:       done: practiceTotal > 0 && exercisesDone + tasksDone === practiceTotal,
162:       detail: `${exercisesDone}/${lesson.exercises.length} exercícios de programação · ${tasksDone}/${requiredTasks.length} práticas de campo`,
163:     },
164:     mastered: {
165:       value: Math.min(1, masteryScore / MASTERY_THRESHOLD),
166:       done: Boolean(last) && masteryScore >= MASTERY_THRESHOLD,
167:       detail: last
168:         ? `${Math.round(masteryScore * 100)}% na ${last.diagnostic ? 'avaliação diagnóstica' : 'avaliação de domínio'} mais recente (mínimo ${MASTERY_THRESHOLD * 100}%)`
169:         : 'Avaliação de domínio não realizada',
170:     },
171:   };
172: }
173:
174: export function levelOf(lesson: Lesson, progress: LessonProgress | undefined): Level {
175:   if (!progress) return 'none';
176:   const e = evidence(lesson, progress);
177:   if (e.mastered.done) return 'mastered';
178:   if (e.understood.done && e.practiced.done) return 'practiced';
179:   if (e.understood.done) return 'understood';
180:   if (e.studied.done) return 'studied';
181:   const touched =
182:     progress.sectionsSeen.length > 0 ||
183:     Object.keys(progress.answers).length > 0 ||
184:     Object.keys(progress.exercises).length > 0 ||
185:     progress.masteryAttempts.length > 0;
186:   return touched ? 'started' : 'none';
187: }
188:
189: /** A aula foi dominada por diagnóstico, sem as demais evidências? */
190: export function masteredByDiagnostic(lesson: Lesson, progress: LessonProgress | undefined): boolean {
191:   if (!progress) return false;
192:   const last = progress.masteryAttempts[progress.masteryAttempts.length - 1];
193:   const e = evidence(lesson, progress);
194:   return Boolean(last?.diagnostic) && e.mastered.done && !e.practiced.done;
195: }
196:
197: /* ------------------------------------------------------------------ */
198: /* Competência por conceito                                            */
199: /* ------------------------------------------------------------------ */
200:
201: /** `investigation`: previsão e verificação de uma investigação dos Workbenches (id `workbench:…`). */
202: export type AttemptContext = 'check' | 'comprehension' | 'mastery' | 'diagnostic' | 'cumulative' | 'investigation';
203:
204: export interface Attempt {
205:   at: number;
206:   lessonId: string;
207:   /** Id global: `${lessonId}/${questionId}`. */
208:   questionId: string;
209:   concepts: string[];
210:   score: number;
211:   correct: boolean;
212:   context: AttemptContext;
```

## src/learning/recommend.ts:37

```text
37: }
38:
39: export function lessonLevels(lessons: Lesson[], progress: Record<string, LessonProgress>): Record<string, Level> {
40:   return Object.fromEntries(lessons.map((l) => [l.id, levelOf(l, progress[l.id])]));
41: }
42:
43: /** Pré-requisitos (aulas) ainda não ao menos estudados. */
44: export function unmetPrerequisites(lesson: Lesson, levels: Record<string, Level>): string[] {
45:   return lesson.prerequisites.flatMap((p) => (p.lessonId && levelRank[levels[p.lessonId] ?? 'none'] < levelRank.studied ? [p.lessonId] : []));
46: }
47:
```

## src/storage/db.ts:1

```text
1: import { openDB, type IDBPDatabase } from 'idb';
2: import type { Attempt } from '@/learning/mastery';
3:
4: /**
5:  * Persistência local em IndexedDB. Nada sai do navegador.
6:  *
7:  *   kv        fatias do estado, uma chave por fatia (lessons, cards, notes…)
8:  *   attempts  registro append-only de todas as respostas a questões
9:  */
10: const DB_NAME = 'cerne';
11: const DB_VERSION = 1;
12:
13: let dbPromise: Promise<IDBPDatabase> | null = null;
14: /** A conexão já aberta: com ela uma gravação é pedida sem nenhum `await` antes. */
15: let connection: IDBPDatabase | null = null;
16:
17: function db(): Promise<IDBPDatabase> {
18:   dbPromise ??= openDB(DB_NAME, DB_VERSION, {
19:     upgrade(database) {
20:       if (!database.objectStoreNames.contains('kv')) database.createObjectStore('kv');
21:       if (!database.objectStoreNames.contains('attempts')) database.createObjectStore('attempts', { autoIncrement: true });
22:     },
23:   }).then((database) => (connection = database));
24:   return dbPromise;
25: }
26:
27: export async function readSlice<T>(key: string): Promise<T | undefined> {
28:   return (await db()).get('kv', key) as Promise<T | undefined>;
29: }
30:
31: export async function writeSlice(key: string, value: unknown): Promise<void> {
32:   await (await db()).put('kv', value, key);
33: }
34:
35: export async function readAttempts(): Promise<Attempt[]> {
36:   return (await db()).getAll('attempts') as Promise<Attempt[]>;
37: }
38:
39: /**
40:  * Grava fatias e tentativas em uma única transação: ou tudo, ou nada.
41:  *
42:  * Com a conexão aberta, todos os pedidos e o `commit()` saem antes de a função retornar. Quando a página está
43:  * sendo recarregada ou fechada, uma continuação depois de `await` pode nunca rodar, e uma transação que ainda
44:  * dependa dela para ser confirmada é descartada.
45:  */
46: export function writeBatch(slices: [key: string, value: unknown][], attempts: Attempt[]): Promise<void> {
47:   const write = (database: IDBPDatabase): Promise<void> => {
48:     const tx = database.transaction(['kv', 'attempts'], 'readwrite');
49:     const requests: Promise<unknown>[] = [tx.done];
50:     try {
51:       const kv = tx.objectStore('kv');
52:       const log = tx.objectStore('attempts');
53:       for (const [key, value] of slices) requests.push(kv.put(value, key));
54:       for (const a of attempts) requests.push(log.add(a));
55:       tx.commit();
56:     } catch (err) {
57:       // Um valor recusado de forma síncrona não pode deixar os pedidos anteriores serem confirmados.
58:       tx.abort();
59:       void Promise.allSettled(requests);
60:       return Promise.reject(err);
61:     }
62:     return Promise.all(requests).then(() => undefined);
63:   };
64:   return connection ? write(connection) : db().then(write);
65: }
66:
67: /** Substitui todo o conteúdo do banco (importação de backup ou reinício). */
68: export async function replaceAll(slices: Record<string, unknown>, attempts: Attempt[]): Promise<void> {
69:   const tx = (await db()).transaction(['kv', 'attempts'], 'readwrite');
70:   const kv = tx.objectStore('kv');
71:   const log = tx.objectStore('attempts');
72:   await kv.clear();
73:   await log.clear();
74:   for (const [key, value] of Object.entries(slices)) await kv.put(value, key);
```

## src/workbenches/memory/aos-soa/model.ts:1

```text
1: /**
2:  * AoS × SoA como mapa de bytes tocados. Conta linhas de cache distintas que contêm ao menos um byte
3:  * lido; não simula cache (isso é do CPU Workbench) nem mede tempo.
4:  */
5:
6: export interface Member {
7:   name: string;
8:   size: number;
9:   align: number;
10: }
11: /** Componentes de uma entidade de combate. Tamanho e alinhamento de LP64. */
12: export const MEMBERS: Member[] = [
13:   { name: 'position', size: 12, align: 4 },
14:   { name: 'velocity', size: 12, align: 4 },
15:   { name: 'hp', size: 4, align: 4 },
16:   { name: 'faction', size: 4, align: 4 },
17:   { name: 'name', size: 32, align: 8 },
18: ];
```

## src/workbenches/cpu/cache/model.ts:1

```text
1: import { pick, rng, shuffled } from '../../shared/rng';
2:
3: /**
4:  * Cache associativa por conjunto, um nível, alocando em leitura e em escrita. Conta acertos e faltas;
5:  * não tem latência, prefetch, TLB, hierarquia nem coerência.
6:  */
```

## src/workbenches/rendering/transforms/model.ts:41

```text
41: /** Dentro do volume de recorte: −w ≤ x, y ≤ w e 0 ≤ z ≤ w. */
42: export const insideClip = ([x, y, z, w]: Vec4): boolean => w > 0 && Math.abs(x) <= w && Math.abs(y) <= w && z >= 0 && z <= w;
43:
44: export function transform(c: Config, vertex: Vec3 = c.vertex): Stages {
45:   const model = modelMatrix(c);
46:   const view = viewMatrix(c.camera, c.yaw, c.pitch);
47:   const projection = perspective(c.fov, ASPECT, c.near, c.far);
48:   const world = apply(model, [...vertex, 1]);
49:   const eye = apply(view, world);
50:   const clip = apply(projection, eye);
51:   const ndc: Vec3 | null = clip[3] > 0 ? [clip[0] / clip[3], clip[1] / clip[3], clip[2] / clip[3]] : null;
52:   return { model, view, projection, world, eye, clip, ndc, pixel: ndc && { x: ((ndc[0] + 1) / 2) * WIDTH, y: ((1 - ndc[1]) / 2) * HEIGHT }, inside: insideClip(clip) };
53: }
54: export const CUBE: Vec3[] = [
55:   [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
56:   [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
57: ];
58: export const EDGES: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
59:
60: /** Recorta um segmento em clip space contra o plano near (z ≥ 0), antes da divisão. */
```

## src/debug/contract.ts:14

```text
14:
15: /** Tetos do serviço. Nenhum pedido os altera. */
16: export const DEBUG_LIMITS = {
17:   sessions: 3,
18:   requestBytes: 2 * 1024 * 1024,
19:   buildTimeoutMs: 60_000,
20:   /** Execução contínua sem parada: depois disto o programa é pausado, não encerrado. */
21:   runTimeoutMs: 60_000,
22:   idleMs: 15 * 60_000,
23:   sessionMs: 60 * 60_000,
24:   /** Sem nenhum navegador ouvindo os eventos, a sessão é encerrada. */
25:   disconnectedMs: 20_000,
26:   commandTimeoutMs: 20_000,
27:   stdinBytes: 64 * 1024,
28:   /** Saída do programa por início. */
29:   outputBytes: 256 * 1024,
30:   breakpoints: 64,
31:   frames: 64,
32:   memoryBytes: 512,
33:   instructions: 500,
```

## cli/debugger/server.ts:57

```text
57:  * Serviço local dos Workbenches (Debugger e Performance): HTTP em loopback, sem dependências.
58:  *
59:  *   GET  /v1/status                  ambiente pronto ou não
60:  *   POST /v1/sessions                cria uma sessão (compila e abre o GDB)
61:  *   GET  /v1/sessions/<id>/events    eventos, um JSON por linha, enquanto a conexão durar
62:  *   POST /v1/sessions/<id>/commands  uma operação enumerada em src/debug/contract.ts
63:  *   DELETE /v1/sessions/<id>         encerra
64:  *   GET  /v1/bench/status            máquina, compiladores e capacidades
65:  *   POST /v1/bench/runs              começa um benchmark (um por vez, sem sessões de debugging abertas)
66:  *   GET  /v1/bench/runs/<id>/events  eventos, como acima
67:  *   DELETE /v1/bench/runs/<id>       cancela
68:  *
69:  * Toda requisição precisa do Host de loopback, de uma origem permitida e da chave da
70:  * sessão local (impressa no terminal que iniciou o serviço).
```

## cli/sandbox/container.ts:237

```text
237:       // `live` continua com o nome em caso de falha: o hook de saída tenta de novo.
238:       if (gone) live.delete(this.name);
239:       else this.removal = null;
240:     });
241:     return this.removal;
242:   }
243:
244:   /** `true` quando o container não existe mais. Nunca lança nem espera além de `CLEANUP_TIMEOUT_MS`. */
245:   private async removeUntilGone(): Promise<boolean> {
246:     const deadline = performance.now() + CLEANUP_TIMEOUT_MS;
247:     try {
248:       const r = await this.env.docker.call(['rm', '-f', '--volumes', this.name], { timeoutMs: CLEANUP_TIMEOUT_MS });
249:       if (r.exitCode === 0) return true;
250:       if (r.timedOut || r.cancelled || r.overflow) return false;
251:       const message = r.stderr.toString('utf8');
252:       // Sem o container: não há mais o que fazer.
253:       if (NO_SUCH_CONTAINER.test(message)) return true;
254:       // Removido por quem chegou antes (o `--rm` do daemon): o `rm` volta antes de a remoção terminar, e o container
255:       // ainda é listado até lá. Só o daemon confirma que acabou.
256:       if (REMOVAL_IN_PROGRESS.test(message)) return await this.waitUntilGone(deadline);
257:       return false;
258:     } catch {
259:       return false;
260:     }
261:   }
262:
263:   /** Consulta o daemon até o container sumir. `false` se o prazo acabar ou se o Docker não puder responder. */
264:   private async waitUntilGone(deadline: number): Promise<boolean> {
265:     let pause = PRESENCE_POLL_MIN_MS;
266:     for (;;) {
267:       const left = deadline - performance.now();
268:       if (left <= 0) return false;
269:       const presence = await this.presence(Math.min(PRESENCE_TIMEOUT_MS, left));
270:       if (presence === 'absent') return true;
271:       // Falha de comunicação não é ausência: não se declara removido o que não foi confirmado, nem se insiste em vão.
272:       if (presence === 'unknown') return false;
273:       const wait = Math.min(pause, deadline - performance.now());
274:       if (wait <= 0) return false;
275:       await new Promise<void>((resolve) => setTimeout(resolve, wait));
276:       pause = Math.min(pause * 2, PRESENCE_POLL_MAX_MS);
277:     }
278:   }
279:
280:   /** `present`: o daemon conhece o container · `absent`: o daemon disse que ele não existe · `unknown`: sem resposta confiável. */
281:   private async presence(timeoutMs: number): Promise<'present' | 'absent' | 'unknown'> {
282:     try {
283:       const r = await this.env.docker.call(['container', 'inspect', '--format', '{{.Id}}', this.name], { timeoutMs, maxStdoutBytes: 4096, maxStderrBytes: 4096 });
284:       if (r.timedOut || r.cancelled || r.overflow) return 'unknown';
285:       if (r.exitCode === 0) return 'present';
286:       return NO_SUCH_CONTAINER.test(r.stderr.toString('utf8')) ? 'absent' : 'unknown';
287:     } catch {
288:       return 'unknown';
289:     }
290:   }
291: }
292:
293: /** Aplica `fn` a um container novo e o remove em qualquer desfecho. */
294: export async function withContainer<T>(env: SandboxEnv, init: Parameters<typeof Container.create>[1], fn: (c: Container) => Promise<T>): Promise<T> {
295:   const container = await Container.create(env, init);
296:   try {
297:     await container.start();
298:     return await fn(container);
299:   } finally {
```

## src/performance/stats.ts:140

```text
140: }
141: export const CONFIDENCE = 0.95;
142: export const RESAMPLES = 2_000;
143: /** Abaixo disto o bootstrap percentílico é enganosamente estreito: o intervalo não é calculado. */
144: export const MIN_ROUNDS = 6;
145:
146: /** Bootstrap percentílico. `statistic` recebe os índices sorteados (com reposição). Determinístico para a mesma seed. */
147: export function bootstrap(n: number, statistic: (indexes: number[]) => number, seed: number, resamples = RESAMPLES): Interval | null {
148:   if (n < MIN_ROUNDS) return null;
149:   const random = rng(seed);
150:   const values: number[] = [];
151:   const indexes = new Array<number>(n);
152:   for (let b = 0; b < resamples; b++) {
153:     for (let i = 0; i < n; i++) indexes[i] = Math.floor(random() * n);
154:     values.push(statistic(indexes));
155:   }
156:   values.sort((a, b) => a - b);
157:   return { low: quantileSorted(values, (1 - CONFIDENCE) / 2), high: quantileSorted(values, (1 + CONFIDENCE) / 2) };
158: }
159:
160: /** Intervalo da mediana das rodadas. */
161: export const medianInterval = (rounds: readonly number[], seed: number): Interval | null => bootstrap(rounds.length, (ix) => median(ix.map((i) => rounds[i])), seed);
162:
163: export interface Ratio extends Interval {
164:   value: number;
165: }
166: /** Speedup = mediana(base) ÷ mediana(variante). Pareado: a mesma rodada é sorteada para as duas, porque compartilham o momento. */
167: export function pairedSpeedup(base: readonly number[], variant: readonly number[], seed: number): Ratio | null {
168:   if (base.length !== variant.length) throw new Error('rodadas não pareadas');
169:   const ratio = (ix: number[]) => median(ix.map((i) => base[i])) / median(ix.map((i) => variant[i]));
170:   const ci = bootstrap(base.length, ratio, seed);
171:   return ci && { value: median(base) / median(variant), ...ci };
172: }
173: /** Duas execuções em momentos diferentes: sem pareamento, cada lado é reamostrado por conta própria. */
174: export function unpairedSpeedup(base: readonly number[], variant: readonly number[], seed: number): Ratio | null {
175:   const n = Math.min(base.length, variant.length);
```

## cli/bench/engine.ts:360

```text
360:     const input = harnessInput({ mode, n: p.n, threads: p.threads, arg: p.arg, seed: config.seed, samples, iterations: n, warmupMs: config.plan.warmupMs, minRegionMs: config.plan.minRegionMs, deadlineMs: timeoutMs, memoryBytes: config.limits.memoryBytes, tolerance: config.tolerance });
361:     const run = await host.run(programs.get(spec.id)!, input, timeoutMs + 500);
362:     if (run.cancelled) throw new CancelledError('Cancelado.');
363:     const collect = performance.now();
364:     const where = config.points.length > 1 ? ` (n=${p.n}, threads=${p.threads}, parâmetro=${p.arg})` : '';
365:     const reply = parseHarness(run.stdout, samples);
366:     timings.collectMs += performance.now() - collect;
367:     if (run.timedOut || (reply.kind === 'limit' && reply.what === 'time')) return (fail(spec.id, 'timeout', `O processo passou do prazo de ${config.limits.processTimeoutMs / 1000} s${where}.`), null);
368:     if (run.memoryLimited || (reply.kind === 'limit' && reply.what === 'memory')) return (fail(spec.id, 'memory-limit', `O programa passou de ${Math.round(config.limits.memoryBytes / 1048576)} MiB${where} e foi encerrado.`), null);
369:     if (run.outputLimited) return (fail(spec.id, 'output-limit'), null);
370:     if (reply.kind === 'incorrect') {
371:       of(spec.id).mismatch = reply.mismatch;
372:       // No piloto a conferência vem antes de tudo; errar depois de já ter acertado é outra coisa.
373:       return (fail(spec.id, mode === 'pilot' && round === 0 ? 'incorrect' : 'nondeterministic', `${MESSAGES[mode === 'pilot' ? 'incorrect' : 'nondeterministic']}${where}`), null);
374:     }
375:     if (run.signal || (run.exitCode !== 0 && run.exitCode !== null && run.exitCode < 0)) return (fail(spec.id, 'crash', `O programa terminou por ${run.signal ?? `código ${run.exitCode}`}${where}.${run.stderr ? `\n${run.stderr.slice(0, 1500)}` : ''}`), null);
376:     if (run.exitCode !== 0) return (fail(spec.id, 'nonzero-exit', `O programa terminou com código ${run.exitCode}${where}.${run.stderr ? `\n${run.stderr.slice(0, 1500)}` : ''}`), null);
377:     if (reply.kind !== 'ok') return (fail(spec.id, 'protocol', `A moldura não recebeu uma medição válida: ${reply.kind === 'protocol' ? reply.message : reply.kind}${where}.`), null);
378:     if (reply.output.samples.some((s) => s.ns <= 0)) return (fail(spec.id, 'protocol', `Uma amostra durou menos que um passo do relógio${where}: aumente as iterações ou a região mínima.`), null);
379:     return { output: reply.output, run, overheadMs: Math.max(0, run.wallMs - reply.output.time.main / 1e6) };
380:   }
381:
382:   function record(point: number, variant: string, round: number, position: number, n: number, o: HarnessOutput, run: ProgramRun): void {
383:     const list = points[point].series;
384:     let series = list.find((s) => s.variant === variant);
385:     if (!series) {
386:       series = { variant, iterations: n, samples: [], warmup: o.warmup, processes: [], anatomy: null } satisfies Series;
387:       list.push(series);
388:       list.sort((a, b) => config.variants.findIndex((v) => v.id === a.variant) - config.variants.findIndex((v) => v.id === b.variant));
389:     }
390:     if (o.anatomy) series.anatomy = { workers: o.anatomy.busyNs.length, ...o.anatomy };
391:     o.samples.forEach((s, index) => series.samples.push({ round, position, index, iterations: n, ...s }));
392:     series.processes.push({ round, position, wallMs: run.wallMs, mainMs: o.time.main / 1e6, prepareMs: o.time.prepare / 1e6, warmupMs: o.time.warmup / 1e6, measuredMs: o.time.measured / 1e6, verifyMs: o.time.verify / 1e6, peakRssBytes: o.peakRssBytes });
393:     events.samples?.(point, variant, o.samples.map((s) => s.ns / n));
394:   }
```
