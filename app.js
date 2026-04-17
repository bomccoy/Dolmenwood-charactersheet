// ============================================================
// Dolmenwood Character Sheet — Human Cleric
// Application logic
// ============================================================

const STORAGE_KEY = 'dolmenwood-cleric-v1';

// IDs of simple input/select/textarea fields that are saved directly by id.
const SIMPLE_FIELDS = [
  'char-name', 'player-name', 'char-level', 'char-xp', 'char-align',
  'str', 'int', 'wis', 'dex', 'con', 'cha',
  'hp-cur', 'hp-max', 'stat-ac', 'stat-speed', 'stat-loyalty',
  'bonus-langs', 'holy-order', 'notes', 'appearance',
];

// ── Ability modifiers ────────────────────────────────────────

function getMod(score) {
  const s = parseInt(score);
  if (isNaN(s)) return null;
  if (s <= 3)  return -3;
  if (s <= 5)  return -2;
  if (s <= 8)  return -1;
  if (s <= 12) return  0;
  if (s <= 15) return  1;
  if (s <= 17) return  2;
  return 3;
}

function fmtMod(m) {
  return m >= 0 ? '+' + m : String(m);
}

function updateMod(ab) {
  const score = document.getElementById(ab).value;
  const mod = getMod(score);
  document.getElementById(ab + '-mod').textContent = mod === null ? '—' : fmtMod(mod);
  if (ab === 'cha') updateRetainers();
  scheduleSave();
}

function updateRetainers() {
  const mod = getMod(document.getElementById('cha').value);
  // Base max retainers = 4 + CHA modifier. Human Leadership trait adds +1 to Loyalty, not to max.
  document.getElementById('stat-retainers').textContent =
    mod === null ? '—' : Math.max(1, 4 + mod);
}

// ── Level change ─────────────────────────────────────────────

function onLevelChange() {
  const lvl = parseInt(document.getElementById('char-level').value);
  const i = lvl - 1;

  // Update saving throws
  const sv = CLERIC_SAVES[i];
  ['doom', 'ray', 'hold', 'blast', 'spell'].forEach((key, j) => {
    document.getElementById('sv-' + key).textContent = sv[j];
  });

  // Update attack bonus
  document.getElementById('attack-bonus').textContent = fmtMod(CLERIC_ATTACK[i]);

  // XP-to-next-level hint
  const nextXp = CLERIC_XP[lvl]; // undefined at level 15 (max)
  document.getElementById('xp-next').textContent = nextXp !== undefined
    ? `Next level at ${nextXp.toLocaleString()} XP`
    : 'Maximum level reached';

  renderSpells(lvl);
  scheduleSave();
}

// ── Holy Order ───────────────────────────────────────────────

function onOrderChange() {
  const val = document.getElementById('holy-order').value;
  const abilEl = document.getElementById('order-ability');
  const symEl  = document.getElementById('order-symbol');

  if (!val) {
    abilEl.style.display = 'none';
    symEl.textContent = '';
    return;
  }

  const order = ORDER_DATA[val];
  abilEl.textContent = order.ability;
  abilEl.style.display = 'block';
  symEl.textContent = order.symbol;
  scheduleSave();
}

// ── HP bar ───────────────────────────────────────────────────

function changeHP(delta) {
  const el = document.getElementById('hp-cur');
  el.value = (parseInt(el.value) || 0) + delta;
  updateHPBar();
}

function updateHPBar() {
  const cur = parseInt(document.getElementById('hp-cur').value) || 0;
  const max = parseInt(document.getElementById('hp-max').value) || 1;
  const pct = Math.max(0, Math.min(100, (cur / max) * 100));
  const bar = document.getElementById('hp-bar');
  bar.style.width = pct + '%';
  bar.style.background = pct > 50 ? 'var(--hp-full)' : pct > 25 ? '#c87d00' : 'var(--hp-low)';
  scheduleSave();
}

// ── Spell slots ──────────────────────────────────────────────

function renderSpells(lvl) {
  const i = lvl - 1;
  const sec = document.getElementById('spell-section');
  sec.innerHTML = '';

  let hasAny = false;

  for (let rank = 1; rank <= 5; rank++) {
    const count = CLERIC_SPELLS[rank][i];
    if (count === 0) continue;
    hasAny = true;

    const block = document.createElement('div');
    block.className = 'spell-rank-block';

    // Header with rank label and Rest button
    const header = document.createElement('div');
    header.className = 'rank-header';
    header.innerHTML = `<span class="rank-label">Rank ${rank}</span>`;

    const slotsDiv = document.createElement('div');
    slotsDiv.className = 'rank-slots';
    for (let s = 0; s < count; s++) {
      const dot = document.createElement('div');
      dot.className = 'slot';
      dot.dataset.slotKey = `r${rank}-s${s}`;
      dot.onclick = function () { this.classList.toggle('used'); scheduleSave(); };
      slotsDiv.appendChild(dot);
    }

    const restBtn = document.createElement('button');
    restBtn.className = 'rest-btn';
    restBtn.textContent = 'Rest';
    restBtn.onclick = () => {
      slotsDiv.querySelectorAll('.slot').forEach(d => d.classList.remove('used'));
      scheduleSave();
    };
    header.appendChild(restBtn);

    // One dropdown per slot for the memorised spell name
    const inputs = document.createElement('div');
    inputs.className = 'spell-inputs';
    for (let s = 0; s < count; s++) {
      const sel = document.createElement('select');
      sel.className = 'spell-sel';
      sel.dataset.spellKey = `r${rank}-n${s}`;
      sel.onchange = scheduleSave;

      const blank = document.createElement('option');
      blank.value = '';
      blank.textContent = '— choose spell —';
      sel.appendChild(blank);

      HOLY_SPELLS[rank].forEach(name => {
        const opt = document.createElement('option');
        opt.value = name;
        opt.textContent = name;
        sel.appendChild(opt);
      });

      inputs.appendChild(sel);
    }

    block.appendChild(header);
    block.appendChild(slotsDiv);
    block.appendChild(inputs);
    sec.appendChild(block);
  }

  if (!hasAny) {
    sec.innerHTML = '<div style="font-size:11px; color:#888; font-style:italic;">No spell slots at this level.</div>';
  }
}

// ── Equipment ────────────────────────────────────────────────

let eqCount = 0;

function addEqRow(name = '', wt = '') {
  const tbody = document.getElementById('eq-body');
  const tr = document.createElement('tr');
  const idx = eqCount++;
  tr.innerHTML = `
    <td><input class="eq-name" type="text" value="${name}" placeholder="Item"
         data-eq-name="${idx}" oninput="scheduleSave()"></td>
    <td><input class="eq-wt" type="number" value="${wt}" placeholder="0"
         data-eq-wt="${idx}" oninput="updateEnc(); scheduleSave();"></td>`;
  tbody.appendChild(tr);
}

function removeLastEqRow() {
  const tbody = document.getElementById('eq-body');
  if (tbody.lastChild) { tbody.removeChild(tbody.lastChild); eqCount--; }
  updateEnc();
  scheduleSave();
}

function updateEnc() {
  let total = 0;
  document.querySelectorAll('[data-eq-wt]').forEach(el => { total += parseFloat(el.value) || 0; });
  document.getElementById('enc-carried').textContent = total.toLocaleString();

  let label, speed;
  if      (total <=  400) { label = 'Unencumbered';       speed = 40; }
  else if (total <=  800) { label = 'Lightly Encumbered'; speed = 30; }
  else if (total <= 1200) { label = 'Encumbered';         speed = 20; }
  else if (total <= 1600) { label = 'Heavily Encumbered'; speed = 10; }
  else                    { label = 'Overloaded';          speed =  0; }

  document.getElementById('enc-level').textContent = label;
  document.getElementById('enc-speed').textContent = speed;
}

// ── Persistence ──────────────────────────────────────────────

let saveTimer = null;

function scheduleSave() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(saveNow, 800);
  document.getElementById('save-ind').textContent = '●';
}

function collectData() {
  const d = {};

  SIMPLE_FIELDS.forEach(id => {
    const el = document.getElementById(id);
    if (el) d[id] = el.value;
  });

  // Active tab
  const activePanel = document.querySelector('.tab-panel.active');
  d._activeTab = activePanel ? activePanel.id.replace('tab-', '') : 'stats';

  // Equipment rows
  const names = [], weights = [];
  document.querySelectorAll('[data-eq-name]').forEach(el => names.push(el.value));
  document.querySelectorAll('[data-eq-wt]').forEach(el => weights.push(el.value));
  d._eq = { names, weights };

  // Spell slot states (used/unused)
  const slots = {};
  document.querySelectorAll('.slot').forEach(dot => {
    slots[dot.dataset.slotKey] = dot.classList.contains('used');
  });
  d._slots = slots;

  // Memorised spell selections
  const spellNames = {};
  document.querySelectorAll('.spell-sel').forEach(sel => {
    spellNames[sel.dataset.spellKey] = sel.value;
  });
  d._spellNames = spellNames;

  return d;
}

function saveNow() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(collectData()));
  const ind = document.getElementById('save-ind');
  ind.textContent = 'Saved';
  setTimeout(() => { ind.textContent = ''; }, 2000);
}

function applyData(d) {
  SIMPLE_FIELDS.forEach(id => {
    if (d[id] !== undefined) {
      const el = document.getElementById(id);
      if (el) el.value = d[id];
    }
  });

  // Active tab
  if (d._activeTab) switchTab(d._activeTab);

  // Derived displays
  ['str', 'int', 'wis', 'dex', 'con', 'cha'].forEach(a => updateMod(a));
  onLevelChange();   // also calls renderSpells
  onOrderChange();
  updateHPBar();

  // Equipment
  if (d._eq) {
    document.getElementById('eq-body').innerHTML = '';
    eqCount = 0;
    d._eq.names.forEach((name, i) => addEqRow(name, d._eq.weights[i] || ''));
    updateEnc();
  }

  // Spell slots — applied after renderSpells
  if (d._slots) {
    document.querySelectorAll('.slot').forEach(dot => {
      if (d._slots[dot.dataset.slotKey]) dot.classList.add('used');
    });
  }

  // Memorised spell selections — applied after renderSpells
  if (d._spellNames) {
    document.querySelectorAll('.spell-sel').forEach(sel => {
      if (d._spellNames[sel.dataset.spellKey] !== undefined)
        sel.value = d._spellNames[sel.dataset.spellKey];
    });
  }
}

function exportJSON() {
  const data = collectData();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  const name = (document.getElementById('char-name').value || 'cleric').replace(/\s+/g, '_');
  a.download = name + '_dolmenwood.json';
  a.click();
}

function importJSON() {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json';
  input.onchange = e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        applyData(JSON.parse(ev.target.result));
        saveNow();
      } catch {
        alert('Invalid JSON file.');
      }
    };
    reader.readAsText(file);
  };
  input.click();
}

// ── Tabs ─────────────────────────────────────────────────────

function switchTab(name) {
  document.querySelectorAll('.tab-btn').forEach((btn, i) => {
    btn.classList.toggle('active', btn.getAttribute('onclick') === `switchTab('${name}')`);
  });
  document.querySelectorAll('.tab-panel').forEach(panel => {
    panel.classList.toggle('active', panel.id === 'tab-' + name);
  });
  scheduleSave();
}

// ── Init ─────────────────────────────────────────────────────

// Populate default empty equipment rows
for (let i = 0; i < 12; i++) addEqRow();

// Load saved character or set defaults
const saved = localStorage.getItem(STORAGE_KEY);
if (saved) {
  applyData(JSON.parse(saved));
} else {
  onLevelChange();
}

// Attach auto-save listeners to all static inputs
document.querySelectorAll('input, select, textarea').forEach(el => {
  el.addEventListener('input', scheduleSave);
  el.addEventListener('change', scheduleSave);
});
