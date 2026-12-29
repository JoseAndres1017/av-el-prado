import { icons } from './icons.js';
import { state, loadState, syncSchedule, syncMember, syncGuideline } from './state.js';
import { generateSchedule } from './generator.js';

let currentView = 'programa';
let previewEntries = [];

const $ = (sel) => document.querySelector(sel);

function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2200);
}

function fmtDate(iso) {
  const [y, m, d] = iso.split('-');
  const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  return `${d} ${months[Number(m) - 1]}`;
}

function updatePill() {
  const activeBtn = document.querySelector(`.nav-btn[data-view="${currentView}"]`);
  const pill = $('#nav-pill');
  if (!activeBtn || !pill) return;
  pill.style.width = `${activeBtn.offsetWidth}px`;
  pill.style.transform = `translateX(${activeBtn.offsetLeft - 3}px)`;
}

function copyWhatsApp() {
  const lines = ['*Programa AV, Plataforma y Videoconferencia — Congregación El Prado*', ''];
  state.schedule.forEach(row => {
    lines.push(`• *${fmtDate(row.date)} (${row.day_label})*`);
    lines.push(`  AV: ${(row.av || []).join(', ')}`);
    lines.push(`  Plataforma: ${(row.plat || []).join(', ')}`);
    lines.push(`  Acomodador VC: ${(row.video_host || []).join(', ') || '—'}`);
  });
  navigator.clipboard.writeText(lines.join('\n'));
  toast('Copiado para WhatsApp');
}

function exportCSV() {
  const rows = [['Fecha', 'Día', 'Audio y Video (2)', 'Plataforma (1)', 'Acomodador VC (1)', 'Descansan']];
  state.schedule.forEach(r =>
    rows.push([
      fmtDate(r.date),
      r.day_label,
      (r.av || []).join(', '),
      (r.plat || []).join(', '),
      (r.video_host || []).join(', '),
      (r.rest || []).join(', ')
    ])
  );
  const csv = rows.map(r => r.map(c => `"${c}"`).join(',')).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  a.download = 'programa-el-prado.csv';
  a.click();
  toast('CSV descargado');
}

function renderPrograma(root) {
  root.innerHTML = `
    <div class="view-header">
      <div>
        <h2>Programa de Asignaciones</h2>
        <p>2 en Audio y Video, 1 en Plataforma y 1 Acomodador de Videoconferencia.</p>
      </div>
      <div class="toolbar">
        <button class="btn" id="btn-wa">${icons.copy} WhatsApp</button>
        <button class="btn" id="btn-csv">${icons.download} CSV</button>
        <button class="btn" onclick="window.print()">PDF / Imprimir</button>
      </div>
    </div>
    <div class="card table-wrap">
      <table>
        <thead>
          <tr>
            <th>Fecha</th>
            <th>Día</th>
            <th>Audio y Video (2)</th>
            <th>Plataforma (1)</th>
            <th>Acomodador VC (1)</th>
            <th>Descansan</th>
          </tr>
        </thead>
        <tbody>
          ${state.schedule.map(r => `
            <tr>
              <td class="mono">${fmtDate(r.date)}</td>
              <td>${r.day_label}</td>
              <td>${(r.av || []).map(n => `<span class="chip chip-av">${n}</span>`).join('')}</td>
              <td>${(r.plat || []).map(n => `<span class="chip chip-plat">${n}</span>`).join('')}</td>
              <td>${(r.video_host || []).length
                ? (r.video_host || []).map(n => `<span class="chip chip-vh">${n}</span>`).join('')
                : '<span class="chip-rest">—</span>'}</td>
              <td><span class="chip-rest">${(r.rest || []).join(', ')}</span></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
  $('#btn-wa').onclick = copyWhatsApp;
  $('#btn-csv').onclick = exportCSV;
}

function renderGenerador(root) {
  root.innerHTML = `
    <div class="view-header">
      <div>
        <h2>Generador Automático</h2>
        <p>Genera turnos equilibrados: 2 AV, 1 Plataforma y 1 Acomodador VC.</p>
      </div>
      <div class="toolbar">
        <input type="month" id="gen-month" value="2027-01" />
        <button class="btn btn-primary" id="btn-gen">${icons.spark} Generar vista previa</button>
        ${previewEntries.length ? '<button class="btn" id="btn-apply">Aplicar al programa</button>' : ''}
      </div>
    </div>
    <div class="card table-wrap">
      ${previewEntries.length ? `
        <table>
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Día</th>
              <th>Audio y Video (2)</th>
              <th>Plataforma (1)</th>
              <th>Acomodador VC (1)</th>
              <th>Descansan</th>
            </tr>
          </thead>
          <tbody>
            ${previewEntries.map(r => `
              <tr>
                <td class="mono">${fmtDate(r.date)}</td>
                <td>${r.day_label}</td>
                <td>${r.av.map(n => `<span class="chip chip-av">${n}</span>`).join('')}</td>
                <td>${r.plat.map(n => `<span class="chip chip-plat">${n}</span>`).join('')}</td>
                <td>${(r.video_host || []).map(n => `<span class="chip chip-vh">${n}</span>`).join('')}</td>
                <td class="chip-rest">${r.rest.join(', ')}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      ` : '<div class="card-pad" style="color:var(--muted);font-size:13px;">Elige un mes inicial y presiona "Generar vista previa".</div>'}
    </div>
  `;
  $('#btn-gen').onclick = () => {
    previewEntries = generateSchedule(state.team, $('#gen-month').value, 2);
    renderGenerador(root);
    toast('Vista previa lista');
  };
  const applyBtn = $('#btn-apply');
  if (applyBtn) {
    applyBtn.onclick = async () => {
      await syncSchedule(previewEntries);
      previewEntries = [];
      currentView = 'programa';
      render();
      toast('Programa actualizado');
    };
  }
}

function renderPrioridades(root) {
  const counts = {};
  state.team.forEach(m => { counts[m.name] = 0; });
  state.schedule.forEach(s => {
    [...(s.av || []), ...(s.plat || []), ...(s.video_host || [])].forEach(n => {
      counts[n] = (counts[n] || 0) + 1;
    });
  });
  const max = Math.max(1, ...Object.values(counts));

  root.innerHTML = `
    <div class="view-header">
      <div>
        <h2>Prioridades del Equipo</h2>
        <p>Ajusta la frecuencia preferida de cada hermano en cada rol.</p>
      </div>
    </div>
    <div class="card card-pad">
      ${state.team.map(m => {
        const vhPrio = m.vh_priority || 2;
        return `
        <div class="member-row">
          <div>
            <strong>${m.name}</strong>
            <div class="spark-bar"><div class="spark-fill" style="width:${Math.round(((counts[m.name] || 0) / max) * 100)}%"></div></div>
            <span class="mono" style="font-size:11px;color:var(--muted);">${counts[m.name] || 0} turnos en programa</span>
          </div>
          <div style="display:flex;gap:14px;flex-wrap:wrap;">
            <div>
              <div style="font-size:10px;color:var(--muted);margin-bottom:3px;">Audio y Video</div>
              <div class="seg-mini">
                ${[1, 2, 3].map(v => `<button data-m="${m.id}" data-r="av_priority" data-v="${v}" class="${m.av_priority === v ? 'active' : ''}">${v === 1 ? 'Baja' : v === 2 ? 'Normal' : 'Alta'}</button>`).join('')}
              </div>
            </div>
            <div>
              <div style="font-size:10px;color:var(--muted);margin-bottom:3px;">Plataforma</div>
              <div class="seg-mini">
                ${[1, 2, 3].map(v => `<button data-m="${m.id}" data-r="plat_priority" data-v="${v}" class="${m.plat_priority === v ? 'active' : ''}">${v === 1 ? 'Baja' : v === 2 ? 'Normal' : 'Alta'}</button>`).join('')}
              </div>
            </div>
            <div>
              <div style="font-size:10px;color:var(--muted);margin-bottom:3px;">Acomodador VC</div>
              <div class="seg-mini">
                ${[1, 2, 3].map(v => `<button data-m="${m.id}" data-r="vh_priority" data-v="${v}" class="${vhPrio === v ? 'active' : ''}">${v === 1 ? 'Baja' : v === 2 ? 'Normal' : 'Alta'}</button>`).join('')}
              </div>
            </div>
          </div>
        </div>`;
      }).join('')}
    </div>
  `;
  root.querySelectorAll('.seg-mini button').forEach(btn => {
    btn.onclick = async () => {
      const member = state.team.find(x => x.id === btn.dataset.m);
      member[btn.dataset.r] = Number(btn.dataset.v);
      await syncMember(member);
      renderPrioridades(root);
      toast(`Prioridad de ${member.name} guardada`);
    };
  });
}

function renderPautas(root) {
  const renderList = (cat) => state.guidelines.filter(g => g.category === cat).map(g => `
    <label class="check-item ${g.done ? 'done' : ''}">
      <input type="checkbox" data-g="${g.id}" ${g.done ? 'checked' : ''} />
      <div>
        <div class="check-title">${g.title}</div>
        <div class="check-detail">${g.detail}</div>
      </div>
    </label>
  `).join('');

  root.innerHTML = `
    <div class="view-header">
      <div>
        <h2>Pautas Básicas</h2>
        <p>Checklist técnico para cada reunión.</p>
      </div>
    </div>
    <div class="grid-2">
      <div class="card card-pad"><h3 style="font-size:14px;margin-bottom:10px;">Audio y Video</h3>${renderList('av')}</div>
      <div class="card card-pad"><h3 style="font-size:14px;margin-bottom:10px;">Plataforma</h3>${renderList('plat')}</div>
    </div>
  `;
  root.querySelectorAll('input[data-g]').forEach(inp => {
    inp.onchange = async () => {
      const item = state.guidelines.find(x => x.id === inp.dataset.g);
      item.done = inp.checked;
      await syncGuideline(item);
      renderPautas(root);
    };
  });
}

function render() {
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === currentView));
  updatePill();
  const root = $('#app-content');
  if (currentView === 'programa') renderPrograma(root);
  else if (currentView === 'generador') renderGenerador(root);
  else if (currentView === 'prioridades') renderPrioridades(root);
  else renderPautas(root);
}

async function init() {
  $('#brand-icon').innerHTML = icons.logo;
  const themeBtn = $('#theme-toggle');
  const setThemeIcon = () => {
    themeBtn.innerHTML = document.documentElement.dataset.theme === 'dark' ? icons.sun : icons.moon;
  };
  setThemeIcon();
  themeBtn.onclick = () => {
    document.documentElement.dataset.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    setThemeIcon();
  };

  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.onclick = () => {
      currentView = btn.dataset.view;
      render();
    };
  });
  window.addEventListener('resize', updatePill);

  await loadState();
  const badge = $('#sync-status');
  badge.classList.toggle('online', state.online);
  $('#sync-text').textContent = state.online ? 'Supabase' : 'Local';
  render();
}

init();
