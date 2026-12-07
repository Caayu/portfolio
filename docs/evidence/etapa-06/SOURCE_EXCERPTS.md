# Recortes técnicos dirigidos — Etapa 06

Consulta somente leitura. Números de linha dos arquivos nos commits abaixo; recortes não são testes executados. main: `1e7dbc9c4a246de2383ad3fdaab367177b27e4b0`; hd2d: `84a439e7ace1eab7c3368efdc29f5708ad5070f2`.

## main / src/lib.rs

Linhas 1–13:

```rust
pub mod npcs;
pub mod cooking;
pub mod mine;
pub mod progression;
pub mod render;
pub mod types;
pub mod world;

use npcs::*;
use cooking::*;
use mine::*;
use progression::*;
use render::*;
```

Linhas 19–31:

```rust
struct WasmCell<T>(UnsafeCell<T>);
unsafe impl<T> Sync for WasmCell<T> {}

static GAME: WasmCell<Option<Game>> = WasmCell(UnsafeCell::new(None));
static IMPORT_BUF: WasmCell<Vec<u8>> = WasmCell(UnsafeCell::new(Vec::new()));

#[inline]
fn game() -> &'static mut Game {
    unsafe {
        let slot = &mut *GAME.0.get();
        if slot.is_none() {
            *slot = Some(Game::new());
        }
```

Linhas 135–147:

```rust
pub extern "C" fn tick_game(dt: f32) {
    game().tick(dt);
}

#[no_mangle]
pub extern "C" fn render_frame() -> *const u32 {
    let g = game();
    g.render();
    g.fb.as_ptr()
}

#[no_mangle]
pub extern "C" fn pop_sfx() -> u8 {
```

Linhas 737–749:

```rust
pub extern "C" fn export_save() -> *const u8 {
    let g = game();
    let mut out = String::with_capacity(16384);
    let married = g.married_to.map(|v| v as i32).unwrap_or(-1);
    let _ = writeln!(
        out,
        "FAZ1|{}|{}|{}|{}|{}|{}|{}|{}|{}|{}|{}|{}|{}|{}",
        g.day,
        g.season as u8,
        g.year,
        g.weather as u8,
        g.minutes as u32,
        g.gold,
```

Linhas 857–869:

```rust
pub extern "C" fn import_save_buf(len: usize) -> u8 {
    let data = unsafe {
        let buf = &*IMPORT_BUF.0.get();
        if len > buf.len() {
            return 0;
        }
        match core::str::from_utf8(&buf[..len]) {
            Ok(s) => s,
            Err(_) => return 0,
        }
    };
    let g = game();
    for structure in &g.structures {
```

## main / src/world.rs

Linhas 35–47:

```rust
pub struct Game {
    pub rng: u32,
    pub tick_count: u32,

    // Calendar & Clock
    pub day: u32,          // 1..=14 per season
    pub season: Season,
    pub year: u32,
    pub weather: Weather,
    pub minutes: f32,      // 360.0 (06:00) .. 1560.0 (02:00 AM)

    // Player
    pub map: MapId,
```

Linhas 1158–1170:

```rust
    pub fn tick(&mut self, dt: f32) {
        self.tick_count = self.tick_count.wrapping_add(1);
        let dt = dt.clamp(0.0, 0.05);

        if self.toast_timer > 0.0 {
            self.toast_timer = (self.toast_timer - dt).max(0.0);
        }
        if self.swing_timer > 0.0 {
            self.swing_timer = (self.swing_timer - dt).max(0.0);
        }

        let paused_modal = self.active_shop != 0 || self.active_dialogue_npc >= 0 || self.kitchen_open || !self.morning_summary.is_empty();

```

Linhas 2811–2823:

```rust
    pub fn advance_day(&mut self, passed_out: bool) {
        self.buff_kind = BUFF_NONE;
        self.buff_minutes = 0.0;
        self.kitchen_open = false;
        // Settle Shipping Bin earnings!
        let shipped = self.pending_shipping_gold;
        self.last_shipped_gold = shipped;
        self.gold += shipped;
        self.total_earned += shipped;
        self.pending_shipping_gold = 0;

        // Advance calendar (14 days per season)
        self.day += 1;
```

Linhas 2843–2855:

```rust
        // Grow watered crops & update soil
        let mut ripe_count = 0u32;
        for idx in 0..(FARM_W * FARM_H) {
            let p = &mut self.farm_plots[idx];
            if p.has_crop {
                if p.watered {
                    if let Some(ck) = CropKind::from_u8(p.crop) {
                        let def = ck.def();
                        if !p.harvest_ready {
                            p.days_grown = p.days_grown.saturating_add(1);
                            if p.days_grown >= def.days_to_grow {
                                p.harvest_ready = true;
                            }
```

Linhas 3335–3347:

```rust
        // 5. Dynamic Sunset / Night Lighting & Warm Lantern Glows!
        if !map.is_indoor() {
            let mins = self.minutes;
            let (tint_col, alpha) = if self.weather == Weather::Rainy && mins < 1080.0 {
                (hex(0x283C5E), 52u32)
            } else if mins >= 1020.0 && mins < 1140.0 {
                // Sunset 17:00 - 19:00 warm golden-coral!
                let t = ((mins - 1020.0) / 120.0 * 68.0) as u32;
                (hex(0xC9582E), t)
            } else if mins >= 1140.0 {
                // Nighttime cozy deep blue
                let t = (((mins - 1140.0) / 120.0).min(1.0) * 125.0) as u32 + 45;
                (hex(0x141B38), t.min(145))
```

## main / src/cooking.rs

Linhas 22–34:

```rust
pub const COOKING_RECIPES: [CookingRecipe; 6] = [
    CookingRecipe { item: ITEM_OMELET, teacher: NPC_ANN, hearts: 0, ingredients: [(ITEM_EGG, 2), (ITEM_MILK, 1), (0, 0), (0, 0)], buff: BUFF_VIGOR, minutes: 180, note: "Ferramentas gastam 1 energia a menos" },
    CookingRecipe { item: ITEM_SOUP, teacher: NPC_KAREN, hearts: 0, ingredients: [(ITEM_CROP_BASE + CropKind::Turnip as u16, 1), (ITEM_CROP_BASE + CropKind::Potato as u16, 1), (0, 0), (0, 0)], buff: BUFF_NONE, minutes: 0, note: "Refeição simples e reconfortante" },
    CookingRecipe { item: ITEM_BREAD, teacher: NPC_CLIFF, hearts: 1, ingredients: [(ITEM_CROP_BASE + CropKind::Corn as u16, 1), (ITEM_EGG, 1), (0, 0), (0, 0)], buff: BUFF_SPEED, minutes: 180, note: "Caminhe 15% mais rápido" },
    CookingRecipe { item: ITEM_JUICE, teacher: NPC_POPURI, hearts: 1, ingredients: [(ITEM_CROP_BASE + CropKind::Strawberry as u16, 1), (ITEM_CROP_BASE + CropKind::Blueberry as u16, 1), (0, 0), (0, 0)], buff: BUFF_FISHING, minutes: 180, note: "Barra de pesca maior" },
    CookingRecipe { item: ITEM_CAKE, teacher: NPC_ANN, hearts: 2, ingredients: [(ITEM_CROP_BASE + CropKind::Strawberry as u16, 2), (ITEM_EGG, 1), (ITEM_MILK, 1), (0, 0)], buff: BUFF_HARVEST, minutes: 180, note: "+1 produto por colheita" },
    CookingRecipe { item: ITEM_MINER_STEW, teacher: NPC_GRAY, hearts: 2, ingredients: [(ITEM_CAVE_MUSHROOM, 1), (ITEM_CROP_BASE + CropKind::Potato as u16, 1), (ITEM_MILK, 1), (0, 0)], buff: BUFF_MINING, minutes: 180, note: "+1 minério por rocha" },
];

pub fn food_buff(item: u16) -> (u8, f32) {
    COOKING_RECIPES.iter().find(|r| r.item == item)
        .map(|r| (r.buff, r.minutes as f32)).unwrap_or((BUFF_NONE, 0.0))
}
```

Linhas 37–49:

```rust
    pub fn teach_recipe_from_npc(&mut self, npc: usize) -> Option<usize> {
        let hearts = self.npcs[npc].points / 100;
        let idx = COOKING_RECIPES.iter().enumerate().find(|(i, r)|
            r.teacher == npc && hearts >= r.hearts && self.recipe_unlocks & (1 << i) == 0
        ).map(|(i, _)| i)?;
        self.recipe_unlocks |= 1 << idx;
        Some(idx)
    }

    pub fn cook_recipe(&mut self, idx: usize) -> bool {
        if self.map != MapId::Farmhouse || idx >= COOKING_RECIPES.len() || self.recipe_unlocks & (1 << idx) == 0 {
            self.show_toast("Aprenda a receita e cozinhe na casa da fazenda.");
            return false;
```

## main / web/app.js

Linhas 233–245:

```javascript
  function saveToBrowser() {
    if (!wasm || !saveStore || !gameStarted) return false;
    try {
      const ptr = wasm.export_save();
      const len = wasm.export_save_len();
      const str = decoder.decode(new Uint8Array(wasm.memory.buffer, ptr, len));
      saveStore.save(str);
      saveError = "";
      return true;
    } catch (error) {
      saveError = `Não foi possível salvar neste navegador: ${error.message}`;
      return false;
    }
```

Linhas 248–260:

```javascript
  function loadFromBrowser() {
    if (!saveStore) return false;
    try {
      const saved = saveStore.load();
      if (!saved || !saved.startsWith("FAZ1|")) return false;
      const bytes = encoder.encode(saved);
      const ptr = wasm.alloc_import_buf(bytes.length);
      new Uint8Array(wasm.memory.buffer, ptr, bytes.length).set(bytes);
      return wasm.import_save_buf(bytes.length) === 1;
    } catch (error) {
      saveError = `Não foi possível carregar o save: ${error.message}`;
      return false;
    }
```

Linhas 1781–1793:

```javascript
  canvas.addEventListener("mousedown", (e) => {
    if (!wasm || menuMode) return;
    audio.ensure();
    const fmode = wasm.fishing_mode();
    if (fmode === 3 && e.button === 0) {
      reelByMouse = true;
      updateReelHold();
      return;
    }
    if ((fmode === 1 || fmode === 2) && e.button === 0) {
      wasm.press_action();
      readStateFromWasm();
      syncHud();
```

Linhas 1936–1948:

```javascript
  async function boot() {
    const resp = await fetch(WASM_URL);
    let result;
    try {
      result = await WebAssembly.instantiateStreaming(resp, {});
    } catch (_) {
      const buf = await (await fetch(WASM_URL)).arrayBuffer();
      result = await WebAssembly.instantiate(buf, {});
    }
    wasm = result.instance.exports;
    wasm.init_game();
    try {
      saveStore = FazendinhaSaves.createStore(window.localStorage);
```

Linhas 148–160:

```javascript
      this.musicTimer = setInterval(() => {
        if (!this.enabled || !this.ctx || this.ctx.state !== "running") return;
        const f = notes[this.step % notes.length];
        this.step++;
        if (f > 0) {
          this.tone(f, 0.36, "triangle", 0.025);
        }
      }, 430);
    }

    playSfx(id) {
      if (!this.enabled) return;
      switch (id) {
```

Linhas 1982–1994:

```javascript
      // Blit 480x270 pixel-art framebuffer directly from WASM linear memory!
      const fbPtr = wasm.render_frame();
      const pixels = new Uint8ClampedArray(wasm.memory.buffer, fbPtr, 480 * 270 * 4);
      const imgData = new ImageData(pixels, 480, 270);
      ctx.putImageData(imgData, 0, 0);

      syncFishingWidget();

      uiTimer += dt;
      if (uiTimer >= 0.12) {
        uiTimer = 0;
        readStateFromWasm();
        syncHud();
```

## main / web/save-store.js

Linhas 7–19:

```javascript
  const INDEX_KEY = "fazendinha_profiles_v2";
  const SAVE_PREFIX = "fazendinha_profile_save_v2_";
  const LEGACY_KEY = "fazendinha_vale_verde_save_v1";
  const SLOT_LIMIT = 3;

  function createStore(storage) {
    let index = null;
    const persist = () => storage.setItem(INDEX_KEY, JSON.stringify(index));
    const makeId = () => `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    const cleanName = (name) => String(name || "").trim().slice(0, 24);

    function init() {
      let parsed;
```

Linhas 34–46:

```javascript
      const oldSave = storage.getItem(LEGACY_KEY);
      if (oldSave && oldSave.startsWith("FAZ1|")) {
        const profile = { id: makeId(), name: "Minha Fazenda", updatedAt: Date.now(), slot: 0 };
        index.profiles.push(profile);
        index.active = profile.id;
        storage.setItem(SAVE_PREFIX + profile.id, oldSave);
      }
      persist();
    }

    function ensure() { if (!index) init(); }
    function active() {
      ensure();
```

Linhas 68–80:

```javascript
    function create(name, slot) {
      ensure();
      const value = cleanName(name);
      if (!value) throw new Error("Digite um nome para a fazenda.");
      if (index.profiles.length >= SLOT_LIMIT) throw new Error("Os três espaços de save estão ocupados.");
      if (index.profiles.some((p) => p.name.toLocaleLowerCase() === value.toLocaleLowerCase())) {
        throw new Error("Esse nome já está em uso neste navegador.");
      }
      const freeSlot = slot === undefined ? Array.from({ length: SLOT_LIMIT }, (_, i) => i).find((i) => !index.profiles.some((p) => p.slot === i)) : slot;
      if (!Number.isInteger(freeSlot) || freeSlot < 0 || freeSlot >= SLOT_LIMIT || index.profiles.some((p) => p.slot === freeSlot)) {
        throw new Error("Escolha um espaço vazio para a fazenda.");
      }
      const profile = { id: makeId(), name: value, updatedAt: 0, slot: freeSlot };
```

## hd2d / crates/cozy_hd2d/src/main.rs

Linhas 87–99:

```rust
use fazendinha_wasm::world::Game;

/// Opções de inicialização, lidas da linha de comando (desktop) ou da URL (navegador).
///
/// Valores padrão em `Default`; preenchidas por `parse_launch_args` e consumidas por `main`.
#[derive(Clone)]
struct LaunchArgs {
    /// Perfil gráfico (`--profile web|desktop`, `?profile=desktop`): sombras, cascatas, grama.
    profile: GraphicsProfile,
    /// Largura da janela em pixels (`--width`, padrão 1600).
    width: u32,
    /// Altura da janela em pixels (`--height`, padrão 900).
    height: u32,
```

Linhas 302–314:

```rust
fn main() {
    let launch = parse_launch_args();
    if let Some(dir) = &launch.sprite_sheet {
        match pixelart::export_sheets(dir) {
            Ok(files) => println!("sprite sheets: {} files in {}", files.len(), dir.display()),
            Err(e) => eprintln!("sprite sheets failed: {e}"),
        }
        return;
    }
    // Execuções dirigidas por código: nenhum jogador, saves só em memória, autosave desligado.
    let automated = launch.capture_dir.is_some()
        || launch.benchmark_out.is_some()
        || launch.browser_bench
```

Linhas 451–463:

```rust
    .add_systems(
        Startup,
        (
            setup_materials,
            setup_actors,
            setup_animator,
            ambience::setup_ambience,
            setup_ui,
        )
            .chain(),
    )
    .add_systems(
        Update,
```

## hd2d / crates/cozy_hd2d/src/sim.rs

Linhas 144–156:

```rust
pub struct SimResource {
    /// A simulação autoritativa (estado do mundo, jogador, relógio, inventário...).
    pub game: Game,
    /// Incrementado sempre que `game` é substituído (jogo novo, carregar save, fim do
    /// pré-aquecimento): `manage_scene` compara com o seu próprio valor e reconstrói a cena do
    /// zero, limpando o cache.
    pub epoch: u32,
    /// Congela o relógio do jogo: atalho `P` com `--dev`; também usado pelo tour de capturas e
    /// pelo pré-aquecimento.
    pub clock_frozen: bool,
    /// Movimento injetado pelo benchmark, nos mesmos bits de `Game::input_mask` (1 = cima,
    /// 2 = baixo, 4 = esquerda, 8 = direita); somado (OU bit a bit) ao do teclado.
    pub scripted_mask: u8,
```

Linhas 298–310:

```rust
/// * `Res<ButtonInput<KeyCode>>` e `Res<Touches>`: estado de teclas e toques neste quadro.
///
/// **Picking por raio.** A câmera é ortográfica e olha para baixo a 40°. Para o pixel `pos`
/// (pixels lógicos, origem no canto superior esquerdo), `viewport_to_world` devolve um raio
/// `origem + d · direção`: numa câmera ortográfica todos os raios têm a mesma direção (a da
/// câmera) e só a origem muda com o pixel. A interseção com o plano do chão (ponto `P0 = 0`,
/// normal `n = +Y`) resolve
///
/// ```text
/// (origem + d · direção - P0) · n = 0
/// d = (P0 - origem) · n / (direção · n) = -origem.y / direção.y
/// ```
///
```

Linhas 724–736:

```rust
pub fn step_simulation(time: Res<Time>, ui: Res<UiState>, mut sim: ResMut<SimResource>) {
    if ui.screen != Screen::Playing {
        return;
    }
    let dt = time.delta_secs().min(0.1);
    let minutes = sim.game.minutes;
    let (day, season) = (sim.game.day, sim.game.season);
    sim.game.tick(dt);
    if sim.clock_frozen && sim.game.day == day && sim.game.season == season {
        sim.game.minutes = minutes;
    }
}

```

## hd2d / crates/cozy_hd2d/src/persistence.rs

Linhas 523–535:

```rust
pub struct SaveStore {
    /// Onde os dados ficam (memória, arquivos ou `localStorage`).
    backend: Backend,
    /// Cópia em memória do índice gravado.
    index: Index,
    /// Onde os saves ficam, em texto para os menus (pasta, "este navegador"...).
    pub location: String,
    /// Incrementado a cada mudança, para as telas saberem que precisam se redesenhar.
    pub revision: u32,
    /// Contador para gerar ids únicos dentro da sessão (`make_id`).
    next_id: u32,
}

```

Linhas 907–919:

```rust
    pub fn export_text(&self, id: &str) -> Result<String, String> {
        self.backend
            .get(&Self::save_key(id))?
            .ok_or_else(|| "Este espaço ainda não tem progresso salvo.".to_string())
    }

    /// Saves do jogo 2D encontrados neste navegador que podem ser importados, como pares
    /// `(nome, texto)`. Sempre vazio no desktop.
    pub fn legacy_saves(&self) -> Vec<(String, String)> {
        #[cfg(target_arch = "wasm32")]
        {
            legacy_browser_saves()
        }
```

Linhas 318–330:

```rust
pub fn import_name_from_file(file: &str) -> String {
    let file = file.rsplit(['/', '\\']).next().unwrap_or(file);
    let stem = match file.rsplit_once('.') {
        Some((stem, ext)) if !stem.is_empty() && ext.len() <= 4 => stem,
        _ => file,
    };
    let mut words: Vec<&str> = stem
        .split(['_', '-', ' '])
        .filter(|w| !w.is_empty())
        .collect();
    if words.len() > 1
        && words
            .last()
```

Linhas 1142–1154:

```rust
pub fn browser_pick_save_file() -> Result<(), String> {
    use wasm_bindgen::{closure::Closure, JsCast};
    let unreadable = || "Não foi possível ler o arquivo escolhido.".to_string();
    let document = web_sys::window()
        .and_then(|w| w.document())
        .ok_or("Documento indisponível.")?;
    let input: web_sys::HtmlInputElement = document
        .create_element("input")
        .ok()
        .and_then(|e| e.dyn_into().ok())
        .ok_or("O navegador não abriu o seletor de arquivos.")?;
    if let Some(old) = document.get_element_by_id(PICKER_INPUT_ID) {
        old.remove();
```

Linhas 814–826:

```rust
    pub fn load(&mut self, id: &str) -> Result<Option<Game>, String> {
        if self.profile(id).is_none() {
            return Err("Fazenda não encontrada.".into());
        }
        let key = Self::save_key(id);
        let Some(text) = self.backend.get(&key)? else {
            return Ok(None);
        };
        match Game::from_save(&text) {
            Ok(game) => Ok(Some(game)),
            Err(err) => match self.backend.get_backup(&key).map(|b| Game::from_save(&b)) {
                Some(Ok(game)) => {
                    let quarantine = format!("{key}.corrupt");
```

## hd2d / src/save.rs

Linhas 334–346:

```rust
    pub fn from_save(data: &str) -> Result<Game, SaveError> {
        validate_save(data)?;
        let mut game = Game::new();
        game.apply_save(data.trim_start_matches('\u{feff}'))?;
        Ok(game)
    }

    /// Serializa o estado persistente do jogo no texto `FAZ1` descrito no topo deste arquivo.
    ///
    /// Não muda o estado. O 2D a chama pela exportação `export_save`, a cada 20 s e quando a aba
    /// é escondida ou fechada; o HD-2D, pelo `SaveStore` (salvar, salvamento automático, fechar a
    /// janela). `export_save(import(x)) == x` para todo texto gerado aqui (teste
    /// `round_trip_restores_every_persistent_field`).
```

Linhas 215–227:

```rust
pub fn validate_save(data: &str) -> Result<(), SaveError> {
    let data = data.trim_start_matches('\u{feff}');
    if data.trim().is_empty() {
        return Err(SaveError::Empty);
    }
    let header = data.lines().next().unwrap_or("");
    if !header.starts_with("FAZ1|") {
        // `FAZ` seguido de dígitos e `|`: o formato é nosso, mas de outra versão.
        let version = header
            .strip_prefix("FAZ")
            .and_then(|rest| rest.split_once('|'));
        return match version {
            Some((digits, _))
```

Linhas 517–529:

```rust
    fn apply_save(&mut self, data: &str) -> Result<(), SaveError> {
        // Passo 1: uma linha por seção. `lines` aceita `\n` e `\r\n`.
        let mut found: [Option<Vec<&str>>; SECTIONS.len()] = Default::default();
        for line in data.lines() {
            let parts: Vec<&str> = line.split('|').collect();
            if let Some(i) = SECTIONS.iter().position(|s| *s == parts[0]) {
                ensure(found[i].is_none(), SECTIONS[i], "seção repetida")?;
                found[i] = Some(parts);
            }
        }
        // Passo 2: na ordem fixa. Cada função recebe os campos depois da etiqueta.
        let readers: [SectionReader; SECTIONS.len()] = [
            Game::read_header,
```

## hd2d / crates/cozy_hd2d/src/pixelart/mod.rs

Linhas 74–86:

```rust
pub fn render_humanoid(look: &Look, clip: Clip, frame: u8, dir: u8, extra: Extra) -> Layer {
    let pose = anim::pose(clip, frame, dir, extra);
    humanoid::render(look, &pose)
}

/// Cola `src` em `dst` (buffer RGBA de largura `dw` px) na posição `(ox, oy)`, ampliado `k` vezes
/// por vizinho mais próximo, misturando pelo alfa sobre o fundo já pintado.
///
/// Ampliar por vizinho mais próximo (cada pixel vira um bloco `k × k`) mantém as bordas
/// nítidas da pixel art. Pixels transparentes são pulados. A checagem `i + 3 < dst.len()` só
/// evita estourar o fim do buffer; não impede um bloco de "vazar" para a linha seguinte, mas
/// `sheet` dimensiona as células para que isso não aconteça.
fn blit(dst: &mut [u8], dw: usize, src: &Layer, ox: usize, oy: usize, k: usize) {
```

## hd2d / crates/cozy_hd2d/src/animator.rs

Linhas 96–108:

```rust
//! * `PlayerAnim::impact_pending` / `land_now`: `sim::HeldCommands` (entrada do jogador);
//! * leitores do portão: `actors::{sync_animals, sync_plots, sync_splat, sync_coop_eggs,
//!   sync_mine_props, sync_meadow}` e `recorder::capture_recorder`;
//! * testes: `animator_tests.rs` reproduz a ordem do app quadro a quadro contra a simulação real.
//!
//! # Ordem de leitura sugerida
//!
//! `PlayerAnim` (campos) -> `PlayerAnim::observe` -> `ImpactGate` -> `PlayerAnim::current` ->
//! `animate_player` -> `clip_for_sfx` / `fx_for` -> `spawn_fx` / `update_fx_particles`.

use std::collections::HashMap;

use bevy::{light::NotShadowCaster, prelude::*};
```
