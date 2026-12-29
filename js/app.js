import { icons } from './icons.js';
import { state, loadState, syncSchedule, syncMember } from './state.js';
import { generateSchedule } from './generator.js';

const USERS_KEY = 'av_users_v2'; // v2 para limpiar el viejo admin/2026
const SESSION_PERSIST_KEY = 'av_session_persist_v2';
const SESSION_TEMP_KEY = 'av_session_temp_v2';
const PREFS_KEY = 'av_prefs_v1';

const PAUTAS_DATA = {
  audio: {
    label: 'Audio',
    phases: [
      {
        title: 'Antes de la reunión (30 min antes)',
        items: [
          { id: 'au-1', title: 'Llegar al menos 30 min antes', detail: 'Preparar la mesa de sonido con calma antes de que lleguen los asistentes.' },
          { id: 'au-2', title: 'Desinfectar micrófonos y superficies', detail: 'Limpiar micrófonos y áreas de contacto de audio y video.' },
          { id: 'au-3', title: 'Probar micrófonos y baterías', detail: 'Confirmar buen sonido y que los inalámbricos tengan la batería cargada.' },
          { id: 'au-4', title: 'Coordinar con Plataforma', detail: 'Repasar qué micrófonos se usarán en cada parte y demostración.' }
        ]
      },
      {
        title: 'Durante la reunión',
        items: [
          { id: 'au-5', title: 'Manejar el mezclador de audio', detail: 'Vigilar niveles para que la voz se escuche clara sin distorsión ni acople.' },
          { id: 'au-6', title: 'Atender comentarios en el salón', detail: 'Abrir y cerrar canales a tiempo durante las participaciones.' }
        ]
      },
      {
        title: 'Después de la reunión',
        items: [
          { id: 'au-7', title: 'Desinfectar y guardar equipos', detail: 'Limpiar micrófonos, poner inalámbricos a cargar y dejar cables ordenados.' }
        ]
      }
    ]
  },
  video: {
    label: 'Video / Zoom',
    phases: [
      {
        title: 'Antes de la reunión',
        items: [
          { id: 'vi-1', title: 'Abrir JW Library, VLC y Zoom', detail: 'Descargar con antelación los videos e imágenes de la reunión.' },
          { id: 'vi-2', title: 'Verificar ventanas en doble monitor', detail: 'Ventana secundaria "Zoom" en pantalla completa en el salón y "Reunión de Zoom" en el monitor de AV.' },
          { id: 'vi-3', title: 'Comprobar audio y cámara en Zoom', detail: 'Confirmar micrófono/altavoz correctos y toma amplia solo de la plataforma (no mostrar el auditorio).' },
          { id: 'vi-4', title: '1 min antes: silenciar a todos', detail: 'Desmarcar "Permitir que los participantes reactiven su propio micrófono".' }
        ]
      },
      {
        title: 'Durante la reunión',
        items: [
          { id: 'vi-5', title: 'Reproducir y compartir multimedia', detail: 'Al compartir video en Zoom marcar "Compartir sonido" y "Optimizar para clip de video".' },
          { id: 'vi-6', title: 'Mostrar texto del año en el salón', detail: 'Mantenerlo visible cuando no se proyecte multimedia. No mostrar en pantalla a quienes comenten por Zoom.' },
          { id: 'vi-7', title: 'Solo audio para comentarios por Zoom', detail: 'Activar el sonido del participante de Zoom sin mostrar su imagen en las pantallas del salón.' }
        ]
      },
      {
        title: 'Después de la reunión',
        items: [
          { id: 'vi-8', title: 'Desactivar la cámara del salón', detail: 'Apagar la cámara en Zoom y restablecer el Wi-Fi si se limitó durante la reunión.' }
        ]
      }
    ]
  },
  vh: {
    label: 'Acomodador VC',
    phases: [
      {
        title: 'Antes de la reunión',
        items: [
          { id: 'vh-1', title: 'Atender sala de espera', detail: 'Admitir puntualmente solo a hermanos y personas identificadas.' },
          { id: 'vh-2', title: 'Ayudar con los nombres en pantalla', detail: 'Asistir a quienes no sepan identificarse correctamente.' }
        ]
      },
      {
        title: 'Durante la reunión',
        items: [
          { id: 'vh-3', title: 'Supervisar calidad de audio y video', detail: 'Avisar de inmediato a AV si hay algún corte, eco o falla.' },
          { id: 'vh-4', title: 'Minimizar interrupciones', detail: 'Silenciar micrófonos accidentales, apagar cámaras que distraigan o avisar con bondad si alguien está silenciado.' },
          { id: 'vh-5', title: 'Contar la asistencia', detail: 'Registrar el número de conectados para el informe de la congregación.' }
        ]
      },
      {
        title: 'Después de la reunión',
        items: [
          { id: 'vh-6', title: 'Grupos pequeños y cierre', detail: 'Gestionar grupos si lo decidió el cuerpo de ancianos y cerrar la sesión a la hora acordada.' }
        ]
      }
    ]
  },
  plat: {
    label: 'Plataforma y Micrófono',
    phases: [
      {
        title: 'Ajuste y postura en la plataforma',
        items: [
          { id: 'pl-1', title: 'No tapar la boca con el micrófono', detail: 'Colocarlo levemente por debajo de la barbilla para que la cámara muestre bien el rostro al hablar.' },
          { id: 'pl-2', title: 'Distancia de 10 a 15 cm', detail: 'Muy cerca distorsiona la voz; muy lejos apenas se oye.' },
          { id: 'pl-3', title: 'Hablar siempre de frente al micrófono', detail: 'Al girar la cabeza o leer notas, hablar frente al micrófono (nunca por debajo).' },
          { id: 'pl-4', title: 'No dar la espalda al auditorio', detail: 'En demostraciones y salidas, mantener buena postura y cuidado con los cables.' }
        ]
      },
      {
        title: 'Lectura, comentarios y demostraciones',
        items: [
          { id: 'pl-5', title: 'Levantar la Biblia o publicación al leer', detail: 'Apartarla un poco hacia un lado e inclinar ligeramente la cabeza hacia el micrófono.' },
          { id: 'pl-6', title: 'Dispositivo en plataforma sin audio', detail: 'Si el conductor usa su dispositivo para ver manos levantadas en Zoom, entrar sin conectar el audio.' },
          { id: 'pl-7', title: 'Tos o estornudo', detail: 'Girar siempre la cabeza para no hacerlo frente al micrófono.' },
          { id: 'pl-8', title: 'Devolver el micrófono a su lugar', detail: 'Al terminar demostraciones o comentarios, colocarlo con cuidado.' }
        ]
      }
    ]
  }
};

function getPrefs() {
  try {
    return JSON.parse(localStorage.getItem(PREFS_KEY) || '{"defaultView":"calendario","highlightMine":true}');
  } catch {
    return { defaultView: 'calendario', highlightMine: true };
  }
}
function savePrefs(p) { localStorage.setItem(PREFS_KEY, JSON.stringify(p)); }

let prefs = getPrefs();
let currentView = 'programa';
let programaMode = prefs.defaultView || 'calendario';
let pautaRole = 'audio';
let previewEntries = [];

const $ = (sel) => document.querySelector(sel);

function getUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length) return parsed;
    }
  } catch {}
  const initial = [
    { id: 'u-jose', username: 'Jose', password: '5673', memberName: 'Jose', role: 'admin' }
  ];
  localStorage.setItem(USERS_KEY, JSON.stringify(initial));
  return initial;
}
function saveUsers(users) { localStorage.setItem(USERS_KEY, JSON.stringify(users)); }

function findUserForMember(memberName) {
  const users = getUsers();
  const low = (memberName || '').trim().toLowerCase();
  return users.find(u =>
    (u.memberName || '').trim().toLowerCase() === low ||
    (u.memberName || '').trim().toLowerCase().split(' ')[0] === low.split(' ')[0]
  ) || null;
}

function getSession() {
  try {
    const p = localStorage.getItem(SESSION_PERSIST_KEY);
    if (p) return JSON.parse(p);
    const t = sessionStorage.getItem(SESSION_TEMP_KEY);
    if (t) return JSON.parse(t);
  } catch {}
  return null;
}
function setSession(userObj, remember = true) {
  const payload = userObj ? JSON.stringify({
    id: userObj.id, username: userObj.username, memberName: userObj.memberName, role: userObj.role
  }) : null;
  localStorage.removeItem(SESSION_PERSIST_KEY);
  sessionStorage.removeItem(SESSION_TEMP_KEY);
  if (!payload) return;
  if (remember) localStorage.setItem(SESSION_PERSIST_KEY, payload);
  else sessionStorage.setItem(SESSION_TEMP_KEY, payload);
}
function currentUser() { return getSession(); }
function isAdmin() { const u = currentUser(); return !!u && u.role === 'admin'; }

function isMyName(name) {
  if (!prefs.highlightMine) return false;
  const u = currentUser();
  if (!u || !u.memberName || !name) return false;
  const a = u.memberName.trim().toLowerCase();
  const b = name.trim().toLowerCase();
  return a === b || a.split(' ')[0] === b.split(' ')[0];
}
function rowHasMe(r) {
  const all = [...(r.av || []), ...(r.plat || []), ...(r.video_host || [])];
  return all.some(n => isMyName(n));
}

function getChecks() {
  try { return JSON.parse(localStorage.getItem('av_checks_v2') || '{}'); } catch { return {}; }
}
function saveChecks(obj) { localStorage.setItem('av_checks_v2', JSON.stringify(obj)); }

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

function monthLabel(ym) {
  const [y, m] = ym.split('-').map(Number);
  const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  return `${months[m - 1]} ${y}`;
}

function getNextMeeting() {
  if (!state.schedule.length) return null;
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = state.schedule.filter(r => r.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  return upcoming[0] || state.schedule[0];
}

function applyAdminVisibility() {
  const u = currentUser();
  const adm = isAdmin();
  const nav = document.querySelector('.segmented-nav');
  if (nav) nav.classList.toggle('hidden', !u);
  document.querySelectorAll('.nav-btn[data-view="generador"], .nav-btn[data-view="prioridades"]').forEach(btn => {
    btn.classList.toggle('hidden', !adm);
  });
  if (u && !adm && (currentView === 'generador' || currentView === 'prioridades')) {
    currentView = 'programa';
  }
  const cfgBtn = $('#btn-config-toggle');
  if (cfgBtn) {
    cfgBtn.classList.toggle('hidden', !u);
    cfgBtn.classList.toggle('is-on', !!u);
    cfgBtn.textContent = u ? `👤 ${u.username}` : '⚙ Cuenta';
  }
  updatePill();
}

function updatePill() {
  const activeBtn = document.querySelector(`.nav-btn[data-view="${currentView}"]`);
  const pill = $('#nav-pill');
  if (!activeBtn || !pill || activeBtn.classList.contains('hidden')) return;
  pill.style.width = `${activeBtn.offsetWidth}px`;
  pill.style.transform = `translateX(${activeBtn.offsetLeft - 3}px)`;
}

function saveTeamLocal() {
  try {
    const raw = localStorage.getItem('av_el_prado_state');
    const parsed = raw ? JSON.parse(raw) : {};
    parsed.team = state.team;
    localStorage.setItem('av_el_prado_state', JSON.stringify(parsed));
  } catch {}
}

function copySingleMeeting(row) {
  const audio = (row.av && row.av[0]) ? row.av[0] : '—';
  const video = (row.av && row.av[1]) ? row.av[1] : '—';
  const plat = (row.plat || []).join(', ') || '—';
  const vh = (row.video_host || []).join(', ') || '—';
  const text = [
    `*Recordatorio de asignaciones — Congregación El Prado*`,
    `Reunión: *${row.day_label} ${fmtDate(row.date)}*`,
    ``,
    `• *Audio:* ${audio}`,
    `• *Video:* ${video}`,
    `• *Plataforma:* ${plat}`,
    `• *Acomodador VC:* ${vh}`,
    ``,
    `Por favor confirmen si pueden cumplir su asignación 🙏`,
    ``,
    `_Pautas rápidas:_`,
    `• Llegar 30 min antes (probar micrófonos y baterías).`,
    `• Plataforma: el micrófono no debe tapar la boca.`,
    `• Zoom: silenciar a todos 1 min antes y no mostrar comentarios en pantalla.`
  ].join('\n');
  navigator.clipboard.writeText(text);
  toast('Recordatorio copiado para WhatsApp');
}

function copyWhatsApp() {
  const lines = ['*Programa AV, Plataforma y Videoconferencias — Congregación El Prado*', ''];
  state.schedule.forEach(row => {
    lines.push(`• *${fmtDate(row.date)} (${row.day_label})*`);
    lines.push(`  AV: ${(row.av || []).join(', ')}`);
    lines.push(`  Plataforma: ${(row.plat || []).join(', ')}`);
    lines.push(`  Acomodador VC: ${(row.video_host || []).join(', ') || '—'}`);
  });
  navigator.clipboard.writeText(lines.join('\n'));
  toast('Programa copiado para WhatsApp');
}

function exportCSV() {
  const rows = [['Fecha', 'Día', 'Audio', 'Video', 'Plataforma', 'Acomodador de Videoconferencias', 'Descansan']];
  state.schedule.forEach(r =>
    rows.push([
      fmtDate(r.date), r.day_label,
      (r.av && r.av[0]) ? r.av[0] : '',
      (r.av && r.av[1]) ? r.av[1] : '',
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

function openSwapModal(entryId, roleKey, currentName, isPreview = false) {
  if (!isAdmin() && !isPreview) return;
  const list = isPreview ? previewEntries : state.schedule;
  const row = list.find(r => r.id === entryId);
  if (!row) return;
  const roleNames = { av: 'Audio y Video', plat: 'Plataforma', video_host: 'Acomodador de Videoconferencias' };
  const candidates = (row.rest || []).length ? row.rest : state.team.map(m => m.name).filter(n => n !== currentName);

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML = `
    <div class="modal-card">
      <h3>${isPreview ? 'Ajustar vista previa' : 'Cambiar turno'} · ${roleNames[roleKey]}</h3>
      <p class="modal-sub">${row.day_label} ${fmtDate(row.date)} — Reemplazar a <strong>${currentName}</strong> por:</p>
      <div class="modal-list">
        ${candidates.map(name => `
          <button class="modal-opt" data-pick="${name}">
            <span>${name}</span>
            <span style="font-size:11px;color:var(--muted);">Descansa</span>
          </button>
        `).join('')}
      </div>
      <button class="btn" style="width:100%;" id="modal-cancel">Cancelar</button>
    </div>
  `;
  document.body.appendChild(backdrop);

  backdrop.onclick = (e) => { if (e.target === backdrop) backdrop.remove(); };
  backdrop.querySelector('#modal-cancel').onclick = () => backdrop.remove();
  backdrop.querySelectorAll('.modal-opt').forEach(opt => {
    opt.onclick = async () => {
      const pick = opt.dataset.pick;
      row[roleKey] = (row[roleKey] || []).map(n => n === currentName ? pick : n);
      const newRest = (row.rest || []).filter(n => n !== pick);
      if (!newRest.includes(currentName)) newRest.push(currentName);
      row.rest = newRest;
      backdrop.remove();
      if (isPreview) {
        renderGenerador($('#app-content'));
        toast(`Vista previa: ${currentName} → ${pick}`);
      } else {
        await syncSchedule(state.schedule);
        render();
        toast(`${currentName} → ${pick} actualizado`);
      }
    };
  });
}

function renderRoleChip(rowId, roleKey, name, cls, isPreview = false) {
  const activeHl = prefs.highlightMine && currentUser() && currentUser().memberName;
  const mine = activeHl && isMyName(name);
  const hlCls = activeHl ? (mine ? 'is-me' : 'is-dim') : '';
  if (!isAdmin() && !isPreview) {
    return `<span class="chip ${cls} ${hlCls}">${name}</span>`;
  }
  return `<button type="button" class="chip chip-btn ${cls} ${hlCls}" data-swap-id="${rowId}" data-swap-role="${roleKey}" data-swap-name="${name}" data-swap-preview="${isPreview ? '1' : '0'}" title="Tocar para cambiar">${name}</button>`;
}

function renderCalendarView() {
  if (!state.schedule.length) {
    return '<div class="card card-pad" style="color:var(--muted);font-size:13px;">No hay reuniones programadas aún.</div>';
  }
  const byDate = {};
  const monthsSet = new Set();
  state.schedule.forEach(r => { byDate[r.date] = r; monthsSet.add(r.date.slice(0, 7)); });
  const months = [...monthsSet].sort();
  const dows = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

  return months.map(ym => {
    const [y, m] = ym.split('-').map(Number);
    const firstDow = new Date(y, m - 1, 1).getDay();
    const daysInMonth = new Date(y, m, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDow; i++) cells.push('<div class="cal-cell empty"></div>');
    for (let day = 1; day <= daysInMonth; day++) {
      const iso = `${y}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const r = byDate[iso];
      if (!r) {
        cells.push(`<div class="cal-cell"><div class="cal-day-num">${day}</div></div>`);
      } else {
        const mine = rowHasMe(r);
        cells.push(`
          <div class="cal-cell has-meeting ${mine ? 'is-mine' : ''}">
            <div class="cal-day-num">${day} · ${r.day_label.slice(0, 3)}${mine ? ' ★' : ''}</div>
            <div class="cal-roles">
              ${(r.av || []).map((n, i) => `<span class="cal-role-tag">${i === 0 ? 'Audio' : 'Video'}</span>${renderRoleChip(r.id, 'av', n, 'chip-av')}`).join('')}
              ${(r.plat || []).length ? `<span class="cal-role-tag">Plataforma</span>${r.plat.map(n => renderRoleChip(r.id, 'plat', n, 'chip-plat')).join('')}` : ''}
              ${(r.video_host || []).length ? `<span class="cal-role-tag">Acom. VC</span>${r.video_host.map(n => renderRoleChip(r.id, 'video_host', n, 'chip-vh')).join('')}` : ''}
            </div>
          </div>
        `);
      }
    }
    return `
      <div class="cal-month">
        <div class="cal-month-title">${monthLabel(ym)}</div>
        <div class="cal-grid">${dows.map(d => `<div class="cal-dow">${d}</div>`).join('')}${cells.join('')}</div>
      </div>
    `;
  }).join('');
}

function renderPrograma(root) {
  const next = getNextMeeting();
  const u = currentUser();

  root.innerHTML = `
    <div class="view-header">
      <div>
        <h2>Programa de Asignaciones</h2>
        <p>${u ? `Sesión: <strong>${u.memberName}</strong>${u.role === 'admin' ? ' (Admin)' : ''} — ${prefs.highlightMine ? 'tus turnos se resaltan en brillante.' : 'resaltado desactivado en Cuenta.'}` : 'Inicia sesión en "Cuenta" para resaltar los días que te tocan.'}</p>
      </div>
      <div class="toolbar">
        <div class="view-toggle">
          <button type="button" id="mode-cal" class="${programaMode === 'calendario' ? 'active' : ''}">Calendario</button>
          <button type="button" id="mode-lista" class="${programaMode === 'lista' ? 'active' : ''}">Lista</button>
        </div>
        <button class="btn" id="btn-wa">${icons.copy} WhatsApp</button>
        <button class="btn" id="btn-csv">${icons.download} CSV</button>
        <button class="btn" onclick="window.print()">PDF / Imprimir</button>
      </div>
    </div>

    ${next ? `
      <div class="next-card">
        <div>
          <div class="next-eyebrow">Próxima reunión</div>
          <div class="next-title">${next.day_label} ${fmtDate(next.date)}</div>
          <div class="next-roles">
            <div><span class="next-role-label">Audio y Video</span>${(next.av || []).map(n => renderRoleChip(next.id, 'av', n, 'chip-av')).join('')}</div>
            <div><span class="next-role-label">Plataforma</span>${(next.plat || []).map(n => renderRoleChip(next.id, 'plat', n, 'chip-plat')).join('')}</div>
            <div><span class="next-role-label">Acomodador VC</span>${(next.video_host || []).length ? (next.video_host || []).map(n => renderRoleChip(next.id, 'video_host', n, 'chip-vh')).join('') : '<span class="chip-rest">—</span>'}</div>
          </div>
        </div>
        <button class="btn btn-primary" id="btn-copy-next">${icons.copy} Copiar esta reunión</button>
      </div>
    ` : ''}

    ${programaMode === 'calendario' ? `
      <div class="calendar-wrap">${renderCalendarView()}</div>
    ` : `
      <div class="card table-wrap desktop-table">
        <table>
          <thead><tr><th>Fecha</th><th>Día</th><th>Audio y Video (2)</th><th>Plataforma (1)</th><th>Acomodador VC (1)</th><th>Descansan</th></tr></thead>
          <tbody>
            ${state.schedule.map(r => {
              const mine = rowHasMe(r);
              return `
              <tr style="${mine ? 'background:rgba(56,189,248,0.06);' : ''}">
                <td class="mono">${fmtDate(r.date)}</td>
                <td>${r.day_label}</td>
                <td>${(r.av || []).map(n => renderRoleChip(r.id, 'av', n, 'chip-av')).join('')}</td>
                <td>${(r.plat || []).map(n => renderRoleChip(r.id, 'plat', n, 'chip-plat')).join('')}</td>
                <td>${(r.video_host || []).length ? (r.video_host || []).map(n => renderRoleChip(r.id, 'video_host', n, 'chip-vh')).join('') : '<span class="chip-rest">—</span>'}</td>
                <td><span class="chip-rest">${(r.rest || []).join(', ')}</span></td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>

      <div class="mobile-cards">
        ${state.schedule.map(r => {
          const mine = rowHasMe(r);
          return `
          <div class="schedule-mcard ${mine ? 'is-mine' : ''}">
            <div class="schedule-mcard-head">
              <strong>${r.day_label}${mine ? ' ★' : ''}</strong>
              <span class="mono" style="font-size:12px;color:var(--muted);">${fmtDate(r.date)}</span>
            </div>
            <div class="mcard-row"><span class="mcard-label">Audio y Video</span><div>${(r.av || []).map(n => renderRoleChip(r.id, 'av', n, 'chip-av')).join('')}</div></div>
            <div class="mcard-row"><span class="mcard-label">Plataforma</span><div>${(r.plat || []).map(n => renderRoleChip(r.id, 'plat', n, 'chip-plat')).join('')}</div></div>
            <div class="mcard-row"><span class="mcard-label">Acomodador VC</span><div>${(r.video_host || []).length ? (r.video_host || []).map(n => renderRoleChip(r.id, 'video_host', n, 'chip-vh')).join('') : '<span class="chip-rest">—</span>'}</div></div>
            <div class="mcard-row"><span class="mcard-label">Descansan</span><span class="chip-rest" style="text-align:right;">${(r.rest || []).join(', ')}</span></div>
          </div>`;
        }).join('')}
      </div>
    `}

    <div class="print-sheet">
      <div class="print-header">
        <h1>Programa de Audio, Video y Plataforma — Congregación El Prado</h1>
      </div>
      <table class="print-table">
        <thead>
          <tr><th>Fecha y Día</th><th>Audio</th><th>Video</th><th>Plataforma</th><th>Acomodador de Videoconferencias</th></tr>
        </thead>
        <tbody>
          ${state.schedule.map(r => `
            <tr>
              <td>${r.day_label} ${fmtDate(r.date)}</td>
              <td>${(r.av && r.av[0]) ? r.av[0] : '—'}</td>
              <td>${(r.av && r.av[1]) ? r.av[1] : '—'}</td>
              <td>${(r.plat || []).join(', ') || '—'}</td>
              <td>${(r.video_host || []).join(', ') || '—'}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;

  $('#mode-lista').onclick = () => { programaMode = 'lista'; renderPrograma(root); };
  $('#mode-cal').onclick = () => { programaMode = 'calendario'; renderPrograma(root); };
  $('#btn-wa').onclick = copyWhatsApp;
  $('#btn-csv').onclick = exportCSV;
  const copyNext = $('#btn-copy-next');
  if (copyNext && next) copyNext.onclick = () => copySingleMeeting(next);

  root.querySelectorAll('[data-swap-id]').forEach(btn => {
    btn.onclick = () => openSwapModal(btn.dataset.swapId, btn.dataset.swapRole, btn.dataset.swapName, false);
  });
}

function renderGenerador(root) {
  const counts = {};
  state.team.forEach(m => { counts[m.name] = 0; });
  previewEntries.forEach(s => {
    [...(s.av || []), ...(s.plat || []), ...(s.video_host || [])].forEach(n => { counts[n] = (counts[n] || 0) + 1; });
  });

  root.innerHTML = `
    <div class="view-header">
      <div>
        <h2>Generador Automático</h2>
        <p>${previewEntries.length ? 'Toca cualquier nombre para editar la propuesta antes de aplicarla.' : 'Rotación equilibrada: 2 AV, 1 Plataforma y 1 Acomodador VC.'}</p>
      </div>
      <div class="toolbar">
        <input type="month" id="gen-month" value="2027-01" />
        <button class="btn" id="btn-gen">${icons.spark} ${previewEntries.length ? 'Regenerar' : 'Generar vista previa'}</button>
        ${previewEntries.length ? '<button class="btn btn-primary" id="btn-apply">Aplicar al programa</button>' : ''}
      </div>
    </div>

    ${previewEntries.length ? `
      <div class="card card-pad" style="margin-bottom:14px;display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;">
        <span style="font-size:11.5px;color:var(--muted);text-transform:uppercase;letter-spacing:0.04em;">Turnos en vista previa:</span>
        ${state.team.map(m => `<span style="font-size:12.5px;"><strong>${m.name}</strong> <span class="mono" style="color:var(--muted);">(${counts[m.name] || 0})</span></span>`).join('')}
      </div>
    ` : ''}

    <div class="card table-wrap">
      ${previewEntries.length ? `
        <table>
          <thead><tr><th>Fecha</th><th>Día</th><th>Audio y Video (2)</th><th>Plataforma (1)</th><th>Acomodador VC (1)</th><th>Descansan</th></tr></thead>
          <tbody>
            ${previewEntries.map(r => `
              <tr>
                <td class="mono">${fmtDate(r.date)}</td>
                <td>${r.day_label}</td>
                <td>${r.av.map(n => renderRoleChip(r.id, 'av', n, 'chip-av', true)).join('')}</td>
                <td>${r.plat.map(n => renderRoleChip(r.id, 'plat', n, 'chip-plat', true)).join('')}</td>
                <td>${(r.video_host || []).map(n => renderRoleChip(r.id, 'video_host', n, 'chip-vh', true)).join('')}</td>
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
    toast('Vista previa lista — toca cualquier nombre para editar');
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
  root.querySelectorAll('[data-swap-id]').forEach(btn => {
    btn.onclick = () => openSwapModal(btn.dataset.swapId, btn.dataset.swapRole, btn.dataset.swapName, true);
  });
}

// Vista unificada "Participantes": Nombre/Apellido, Usuario, Clave, Rol y Prioridades
function renderPrioridades(root) {
  const counts = {};
  state.team.forEach(m => { counts[m.name] = 0; });
  state.schedule.forEach(s => {
    [...(s.av || []), ...(s.plat || []), ...(s.video_host || [])].forEach(n => { counts[n] = (counts[n] || 0) + 1; });
  });
  const max = Math.max(1, ...Object.values(counts));

  root.innerHTML = `
    <div class="view-header">
      <div>
        <h2>Participantes</h2>
        <p>Gestiona integrantes, su usuario de inicio de sesión, contraseña, rol y prioridades.</p>
      </div>
    </div>
    <div class="card card-pad">
      <div class="team-add-row">
        <input type="text" id="new-member-name" placeholder="Nombre y apellido (ej. Carlos Pérez)" />
        <input type="text" id="new-member-user" placeholder="Usuario (ej. Carlos)" style="max-width:150px;" />
        <input type="text" id="new-member-pass" placeholder="Clave" style="max-width:110px;" />
        <button class="btn btn-primary" id="btn-add-member">+ Agregar</button>
      </div>
      ${state.team.map(m => {
        const vhPrio = m.vh_priority || 2;
        const usr = findUserForMember(m.name);
        return `
        <div class="member-row" style="flex-direction:column;align-items:stretch;gap:10px;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;">
            <div>
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                <strong>${m.name}</strong>
                ${usr ? `<span class="role-badge ${usr.role === 'admin' ? 'admin' : ''}">@${usr.username} · ${usr.role === 'admin' ? 'Admin' : 'Usuario'}</span>` : '<span class="role-badge">Sin login</span>'}
                <button type="button" class="btn-edit-mini" data-edit="${m.id}">Editar nombre</button>
                <button type="button" class="btn-danger-mini" data-del="${m.id}">Quitar</button>
              </div>
              <div class="spark-bar"><div class="spark-fill" style="width:${Math.round(((counts[m.name] || 0) / max) * 100)}%"></div></div>
              <span class="mono" style="font-size:11px;color:var(--muted);">${counts[m.name] || 0} turnos en programa</span>
            </div>
            <div style="display:flex;gap:12px;flex-wrap:wrap;">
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
              <div>
                <div style="font-size:10px;color:var(--muted);margin-bottom:3px;">Día preferido</div>
                <select data-day-pref="${m.id}" style="padding:4px 7px;border-radius:6px;border:1px solid var(--border-strong);background:var(--surface-2);color:var(--text);font-size:11.5px;">
                  <option value="any" ${(!m.day_pref || m.day_pref === 'any') ? 'selected' : ''}>Cualquiera</option>
                  <option value="sun" ${m.day_pref === 'sun' ? 'selected' : ''}>Más Domingos</option>
                  <option value="wed" ${m.day_pref === 'wed' ? 'selected' : ''}>Más Miércoles</option>
                </select>
              </div>
            </div>
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:var(--surface-2);padding:8px 10px;border-radius:8px;border:1px solid var(--border);">
            <span style="font-size:11px;color:var(--muted);min-width:85px;">Acceso / Login:</span>
            <input type="text" data-u-name="${m.id}" value="${usr ? usr.username : ''}" placeholder="Usuario" style="padding:5px 8px;border-radius:6px;border:1px solid var(--border-strong);background:var(--surface);color:var(--text);font-size:12px;width:130px;" />
            <input type="text" data-u-pass="${m.id}" value="${usr ? usr.password : ''}" placeholder="Contraseña" style="padding:5px 8px;border-radius:6px;border:1px solid var(--border-strong);background:var(--surface);color:var(--text);font-size:12px;width:110px;" />
            <select data-u-role="${m.id}" style="padding:5px 8px;border-radius:6px;border:1px solid var(--border-strong);background:var(--surface);color:var(--text);font-size:12px;">
              <option value="user" ${(!usr || usr.role === 'user') ? 'selected' : ''}>Usuario</option>
              <option value="admin" ${(usr && usr.role === 'admin') ? 'selected' : ''}>Admin</option>
            </select>
            <button type="button" class="btn-edit-mini" data-save-login="${m.id}">Guardar acceso</button>
          </div>
        </div>`;
      }).join('')}
    </div>
  `;

  $('#btn-add-member').onclick = async () => {
    const name = $('#new-member-name').value.trim();
    const username = $('#new-member-user').value.trim();
    const password = $('#new-member-pass').value.trim();
    if (!name) return toast('Escribe nombre y apellido');
    if (state.team.some(m => m.name.toLowerCase() === name.toLowerCase())) return toast('Ese integrante ya existe');
    const newMember = { id: `m-${Date.now()}`, name, active: true, av_priority: 2, plat_priority: 2, vh_priority: 2, absent_dates: [] };
    state.team.push(newMember);
    saveTeamLocal();
    await syncMember(newMember);
    if (username && password) {
      const users = getUsers();
      users.push({ id: `u-${Date.now()}`, username, password, memberName: name, role: 'user' });
      saveUsers(users);
    }
    renderPrioridades(root);
    toast(`${name} agregado`);
  };

  root.querySelectorAll('[data-save-login]').forEach(btn => {
    btn.onclick = () => {
      const mid = btn.dataset.saveLogin;
      const m = state.team.find(x => x.id === mid);
      if (!m) return;
      const username = root.querySelector(`[data-u-name="${mid}"]`).value.trim();
      const password = root.querySelector(`[data-u-pass="${mid}"]`).value.trim();
      const role = root.querySelector(`[data-u-role="${mid}"]`).value;
      if (!username || !password) return toast('Escribe usuario y contraseña');
      const users = getUsers();
      const existing = users.find(u =>
        (u.memberName || '').trim().toLowerCase() === m.name.toLowerCase() ||
        (u.memberName || '').trim().toLowerCase().split(' ')[0] === m.name.toLowerCase().split(' ')[0]
      );
      if (existing) {
        existing.username = username;
        existing.password = password;
        existing.memberName = m.name;
        existing.role = role;
      } else {
        users.push({ id: `u-${Date.now()}`, username, password, memberName: m.name, role });
      }
      saveUsers(users);
      renderPrioridades(root);
      toast(`Acceso de ${m.name} guardado (@${username})`);
    };
  });

  root.querySelectorAll('[data-edit]').forEach(btn => {
    btn.onclick = async () => {
      const m = state.team.find(x => x.id === btn.dataset.edit);
      if (!m) return;
      const oldName = m.name;
      const input = prompt('Editar nombre y apellido:', oldName);
      if (input === null) return;
      const newName = input.trim();
      if (!newName || newName === oldName) return;
      if (state.team.some(x => x.id !== m.id && x.name.toLowerCase() === newName.toLowerCase())) {
        return toast('Ya existe otro integrante con ese nombre');
      }
      m.name = newName;
      const renameInList = (arr) => (arr || []).map(n => n === oldName ? newName : n);
      state.schedule.forEach(r => { r.av = renameInList(r.av); r.plat = renameInList(r.plat); r.video_host = renameInList(r.video_host); r.rest = renameInList(r.rest); });
      previewEntries.forEach(r => { r.av = renameInList(r.av); r.plat = renameInList(r.plat); r.video_host = renameInList(r.video_host); r.rest = renameInList(r.rest); });
      const users = getUsers();
      users.forEach(u => { if ((u.memberName || '').toLowerCase() === oldName.toLowerCase()) u.memberName = newName; });
      saveUsers(users);
      saveTeamLocal();
      await syncMember(m);
      await syncSchedule(state.schedule);
      renderPrioridades(root);
      toast(`${oldName} → ${newName} actualizado`);
    };
  });

  root.querySelectorAll('[data-del]').forEach(btn => {
    btn.onclick = () => {
      const m = state.team.find(x => x.id === btn.dataset.del);
      if (!m) return;
      state.team = state.team.filter(x => x.id !== btn.dataset.del);
      saveTeamLocal();
      renderPrioridades(root);
      toast(`${m.name} quitado`);
    };
  });

    root.querySelectorAll('[data-day-pref]').forEach(sel => {
    sel.onchange = async () => {
      const member = state.team.find(x => x.id === sel.dataset.dayPref);
      if (!member) return;
      member.day_pref = sel.value;
      saveTeamLocal();
      await syncMember(member);
      toast(`Preferencia de día de ${member.name} guardada`);
    };
  });
  root.querySelectorAll('.seg-mini button').forEach(btn => {
    btn.onclick = async () => {
      const member = state.team.find(x => x.id === btn.dataset.m);
      member[btn.dataset.r] = Number(btn.dataset.v);
      saveTeamLocal();
      await syncMember(member);
      renderPrioridades(root);
      toast(`Prioridad de ${member.name} guardada`);
    };
  });
}

function renderPautas(root) {
  const checks = getChecks();
  const roleData = PAUTAS_DATA[pautaRole] || PAUTAS_DATA.audio;

  root.innerHTML = `
    <div class="view-header">
      <div>
        <h2>Pautas y Checklist</h2>
        <p>Reuniones presenciales con transmisión por Zoom (S-261, S-179 y buen uso del micrófono).</p>
      </div>
      <div class="toolbar">
        <button class="btn" id="btn-reset-checks">Reiniciar checklist</button>
      </div>
    </div>

    <div class="golden-box">
      <strong>Recordatorios clave</strong>
      <ul>
        <li>No mostrar en las pantallas del salón a quienes comenten por Zoom ni a los conectados antes o después.</li>
        <li>Evitar que el micrófono tape la boca del participante cuando se utiliza cámara de video.</li>
        <li>Si quien dirige una parte usa un dispositivo en plataforma, debe entrar a Zoom sin conectar el audio.</li>
        <li>No publicar enlaces ni contraseñas en redes sociales ni grabar la reunión.</li>
      </ul>
    </div>

    <div class="role-tabs">
      ${Object.entries(PAUTAS_DATA).map(([key, val]) => `
        <button type="button" class="role-tab ${pautaRole === key ? 'active' : ''}" data-pauta-role="${key}">${val.label}</button>
      `).join('')}
    </div>

    <div class="card card-pad">
      ${roleData.phases.map(ph => `
        <div class="phase-title">${ph.title}</div>
        ${ph.items.map(g => `
          <label class="check-item ${checks[g.id] ? 'done' : ''}">
            <input type="checkbox" data-chk="${g.id}" ${checks[g.id] ? 'checked' : ''} />
            <div>
              <div class="check-title">${g.title}</div>
              <div class="check-detail">${g.detail}</div>
            </div>
          </label>
        `).join('')}
      `).join('')}
    </div>
  `;

  root.querySelectorAll('[data-pauta-role]').forEach(btn => {
    btn.onclick = () => { pautaRole = btn.dataset.pautaRole; renderPautas(root); };
  });
  root.querySelectorAll('input[data-chk]').forEach(inp => {
    inp.onchange = () => {
      const c = getChecks();
      c[inp.dataset.chk] = inp.checked;
      saveChecks(c);
      renderPautas(root);
    };
  });
  $('#btn-reset-checks').onclick = () => {
    saveChecks({});
    renderPautas(root);
    toast('Checklist reiniciado');
  };
}

function renderConfig(root) {
  const u = currentUser();

  if (!u) {
    root.innerHTML = `
      <div class="view-header">
        <div>
          <h2>Cuenta y Configuración</h2>
          <p>Inicia sesión para resaltar tus turnos en el calendario y acceder a tus opciones.</p>
        </div>
      </div>
      <div class="config-grid">
        <div class="card card-pad">
          <h3 style="font-size:14px;margin-bottom:10px;">Iniciar sesión</h3>
          <div class="form-stack">
            <label class="form-field">Usuario<input type="text" id="login-user" placeholder="Tu usuario" /></label>
            <label class="form-field">Contraseña<input type="password" id="login-pass" placeholder="Tu contraseña" /></label>
            <label class="check-inline"><input type="checkbox" id="login-remember" checked /> Recordar este dispositivo</label>
            <button class="btn btn-primary" id="btn-do-login">Iniciar sesión</button>
          </div>
        </div>
        <div class="card card-pad">
          <h3 style="font-size:14px;margin-bottom:10px;">Preferencias del Calendario</h3>
          <div class="form-stack">
            <label class="form-field">Vista inicial de Programa
              <select id="pref-view">
                <option value="calendario" ${prefs.defaultView === 'calendario' ? 'selected' : ''}>Calendario (predeterminado)</option>
                <option value="lista" ${prefs.defaultView === 'lista' ? 'selected' : ''}>Lista</option>
              </select>
            </label>
            <label class="check-inline"><input type="checkbox" id="pref-hl" ${prefs.highlightMine ? 'checked' : ''} /> Resaltar mis asignaciones en color brillante</label>
            <button class="btn" id="btn-save-prefs">Guardar preferencias</button>
          </div>
        </div>
      </div>
    `;
    $('#btn-do-login').onclick = () => {
      const uname = $('#login-user').value.trim().toLowerCase();
      const pass = $('#login-pass').value;
      const remember = $('#login-remember').checked;
      const found = getUsers().find(x => x.username.toLowerCase() === uname && x.password === pass);
      if (!found) return toast('Usuario o contraseña incorrectos');
      setSession(found, remember);
      toast(`Bienvenido, ${found.memberName}`);
      currentView = 'programa';
      render();
    };
    $('#btn-save-prefs').onclick = () => {
      prefs.defaultView = $('#pref-view').value;
      prefs.highlightMine = $('#pref-hl').checked;
      programaMode = prefs.defaultView;
      savePrefs(prefs);
      toast('Preferencias guardadas');
    };
    return;
  }

  root.innerHTML = `
    <div class="view-header">
      <div>
        <h2>Cuenta y Configuración</h2>
        <p>Sesión activa: <strong>${u.memberName}</strong> (@${u.username}) · Rol: <strong>${u.role === 'admin' ? 'Administrador' : 'Usuario'}</strong></p>
      </div>
      <div class="toolbar">
        <button class="btn" id="btn-logout">Cerrar sesión</button>
      </div>
    </div>

    <div class="config-grid">
      <div class="card card-pad">
        <h3 style="font-size:14px;margin-bottom:10px;">Preferencias del Calendario</h3>
        <div class="form-stack">
          <label class="form-field">Vista inicial de Programa
            <select id="pref-view">
              <option value="calendario" ${prefs.defaultView === 'calendario' ? 'selected' : ''}>Calendario</option>
              <option value="lista" ${prefs.defaultView === 'lista' ? 'selected' : ''}>Lista</option>
            </select>
          </label>
          <label class="check-inline"><input type="checkbox" id="pref-hl" ${prefs.highlightMine ? 'checked' : ''} /> Resaltar mis asignaciones en color brillante</label>
          <button class="btn btn-primary" id="btn-save-prefs">Guardar preferencias</button>
        </div>
      </div>

      <div class="card card-pad">
        <h3 style="font-size:14px;margin-bottom:10px;">Cambiar mi contraseña</h3>
        <div class="form-stack">
          <label class="form-field">Contraseña actual<input type="password" id="pw-old" /></label>
          <label class="form-field">Nueva contraseña<input type="password" id="pw-new" /></label>
          <button class="btn btn-primary" id="btn-change-pw">Actualizar contraseña</button>
        </div>
      </div>
    </div>
  `;

  $('#btn-logout').onclick = () => {
    setSession(null);
    toast('Sesión cerrada');
    render();
  };
  $('#btn-save-prefs').onclick = () => {
    prefs.defaultView = $('#pref-view').value;
    prefs.highlightMine = $('#pref-hl').checked;
    programaMode = prefs.defaultView;
    savePrefs(prefs);
    toast('Preferencias de calendario guardadas');
  };
  $('#btn-change-pw').onclick = () => {
    const oldP = $('#pw-old').value;
    const newP = $('#pw-new').value.trim();
    if (!newP) return toast('Escribe la nueva contraseña');
    const list = getUsers();
    const me = list.find(x => x.id === u.id);
    if (!me || me.password !== oldP) return toast('La contraseña actual no coincide');
    me.password = newP;
    saveUsers(list);
    $('#pw-old').value = '';
    $('#pw-new').value = '';
    toast('Contraseña actualizada');
  };
}

const CONG_INFO_KEY = 'av_cong_info_v1';

function getCongInfo() {
  try {
    const raw = localStorage.getItem(CONG_INFO_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return {
    zoomLink: '',
    zoomId: '',
    zoomPass: '',
    wifiName: '',
    wifiPass: '',
    notes: '',
    steps: []
  };
}
function saveCongInfo(info) { localStorage.setItem(CONG_INFO_KEY, JSON.stringify(info)); }

let editingStepIdx = -1;
let draftPhotoData = '';

function compressImageFile(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const maxW = 900;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });
}

function printManualPDF() {
  document.body.classList.add('print-manual-mode');
  window.print();
  setTimeout(() => document.body.classList.remove('print-manual-mode'), 600);
}

function renderInfo(root) {
  const info = getCongInfo();
  if (!Array.isArray(info.steps)) info.steps = [];
  const adm = isAdmin();
  const copyVal = (label, val) => {
    if (!val) return toast(`Aún no hay ${label} guardado`);
    navigator.clipboard.writeText(val);
    toast(`${label} copiado`);
  };
  const cats = ['Antes de la reunión', 'Audio', 'Video / Zoom', 'Plataforma', 'Acomodador VC', 'Después de la reunión'];
  const editingStep = editingStepIdx >= 0 ? info.steps[editingStepIdx] : null;

  root.innerHTML = `
    <div class="view-header">
      <div>
        <h2>Información y Manual de Operación</h2>
        <p>Datos base de la congregación y guía paso a paso con fotos para operar sin depender de nadie.</p>
      </div>
      <div class="toolbar">
        <button class="btn btn-primary" id="btn-print-manual">📄 Descargar PDF del Manual</button>
      </div>
    </div>

    <div class="config-grid" style="margin-bottom:14px;">
      <div class="card card-pad">
        <h3 style="font-size:14px;margin-bottom:10px;">Zoom</h3>
        <div class="form-stack">
          <div class="form-field"><span>Link de Zoom</span>
            <div style="display:flex;gap:6px;">
              <input type="text" id="inf-zlink" value="${info.zoomLink || ''}" placeholder="https://us02web.zoom.us/j/..." ${adm ? '' : 'readonly'} style="flex:1;" />
              <button type="button" class="btn" id="cp-zlink">Copiar</button>
            </div>
          </div>
          <div class="form-field"><span>ID de reunión</span>
            <div style="display:flex;gap:6px;">
              <input type="text" id="inf-zid" value="${info.zoomId || ''}" placeholder="000 0000 0000" ${adm ? '' : 'readonly'} style="flex:1;" />
              <button type="button" class="btn" id="cp-zid">Copiar</button>
            </div>
          </div>
          <div class="form-field"><span>Contraseña de Zoom</span>
            <div style="display:flex;gap:6px;">
              <input type="text" id="inf-zpass" value="${info.zoomPass || ''}" placeholder="Contraseña" ${adm ? '' : 'readonly'} style="flex:1;" />
              <button type="button" class="btn" id="cp-zpass">Copiar</button>
            </div>
          </div>
        </div>
      </div>

      <div class="card card-pad">
        <h3 style="font-size:14px;margin-bottom:10px;">Wi-Fi del Salón</h3>
        <div class="form-stack">
          <div class="form-field"><span>Nombre de la red (SSID)</span>
            <div style="display:flex;gap:6px;">
              <input type="text" id="inf-wname" value="${info.wifiName || ''}" placeholder="Nombre del Wi-Fi" ${adm ? '' : 'readonly'} style="flex:1;" />
              <button type="button" class="btn" id="cp-wname">Copiar</button>
            </div>
          </div>
          <div class="form-field"><span>Contraseña Wi-Fi</span>
            <div style="display:flex;gap:6px;">
              <input type="text" id="inf-wpass" value="${info.wifiPass || ''}" placeholder="Contraseña Wi-Fi" ${adm ? '' : 'readonly'} style="flex:1;" />
              <button type="button" class="btn" id="cp-wpass">Copiar</button>
            </div>
          </div>
          <div class="form-field"><span>Notas rápidas</span>
            <input type="text" id="inf-notes" value="${info.notes || ''}" placeholder="Ej. Canal 1 micrófono podio, volumen master en 0 dB..." ${adm ? '' : 'readonly'} />
          </div>
        </div>
      </div>
    </div>

    ${adm ? `<div style="margin-bottom:18px;"><button class="btn" id="btn-save-info">💾 Guardar datos de Zoom y Wi-Fi</button></div>` : ''}

    <div class="card card-pad">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
        <h3 style="font-size:14px;margin:0;">Guía paso a paso (${info.steps.length})</h3>
        ${adm ? `<button class="btn btn-primary" id="btn-toggle-step-form">${editingStep ? 'Editando paso' : '+ Nuevo paso con foto'}</button>` : ''}
      </div>

      ${adm ? `
        <div class="step-form" id="step-editor-box" style="display:${editingStep ? 'block' : 'none'};">
          <div class="form-stack">
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;">
              <label class="form-field">Sección / Rol
                <select id="st-cat">
                  ${cats.map(c => `<option value="${c}" ${(editingStep && editingStep.cat === c) ? 'selected' : ''}>${c}</option>`).join('')}
                </select>
              </label>
              <label class="form-field">Título del paso
                <input type="text" id="st-title" value="${editingStep ? editingStep.title : ''}" placeholder="Ej. Encender la consola de audio" />
              </label>
            </div>
            <label class="form-field">Explicación detallada (puedes usar varias líneas)
              <textarea id="st-detail" rows="3" placeholder="Explica exactamente qué botón presionar, qué cable revisar o qué ventana abrir..." style="padding:9px 11px;border-radius:8px;background:var(--surface);border:1px solid var(--border-strong);color:var(--text);font-size:13px;resize:vertical;">${editingStep ? (editingStep.detail || '') : ''}</textarea>
            </label>
            <label class="form-field">Tip o advertencia importante (opcional)
              <input type="text" id="st-tip" value="${editingStep ? (editingStep.tip || '') : ''}" placeholder="Ej. No subir el gain por encima de la marca verde" />
            </label>
            <label class="form-field">Foto explicativa (opcional — se comprime automáticamente)
              <input type="file" id="st-photo-input" accept="image/*" />
            </label>
            <div id="st-photo-preview-wrap" style="display:${(draftPhotoData || (editingStep && editingStep.photo)) ? 'flex' : 'none'};align-items:center;gap:10px;flex-wrap:wrap;">
              <img id="st-photo-preview" src="${draftPhotoData || (editingStep && editingStep.photo) || ''}" class="step-photo" style="max-height:140px;" />
              <button type="button" class="btn-danger-mini" id="st-remove-photo">Quitar foto</button>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn btn-primary" id="btn-save-step">${editingStep ? 'Guardar cambios' : 'Agregar paso'}</button>
              <button type="button" class="btn" id="btn-cancel-step">Cancelar</button>
            </div>
          </div>
        </div>
      ` : ''}

      ${info.steps.length ? info.steps.map((st, idx) => `
        <div class="step-card">
          <div class="step-head">
            <div>
              ${st.cat ? `<span class="step-cat">${st.cat}</span>` : ''}
              <div style="font-weight:700;font-size:13.5px;margin-top:4px;">${idx + 1}. ${st.title}</div>
            </div>
            ${adm ? `
              <div style="display:flex;gap:5px;flex-wrap:wrap;">
                ${idx > 0 ? `<button type="button" class="btn-edit-mini" data-move-up="${idx}" title="Subir">↑</button>` : ''}
                ${idx < info.steps.length - 1 ? `<button type="button" class="btn-edit-mini" data-move-dn="${idx}" title="Bajar">↓</button>` : ''}
                <button type="button" class="btn-edit-mini" data-edit-step="${idx}">Editar</button>
                <button type="button" class="btn-danger-mini" data-del-step="${idx}">Borrar</button>
              </div>
            ` : ''}
          </div>
          ${st.detail ? `<div style="font-size:13px;color:var(--text);white-space:pre-line;line-height:1.45;">${st.detail}</div>` : ''}
          ${st.tip ? `<div class="step-tip"><strong>Importante:</strong> ${st.tip}</div>` : ''}
          ${st.photo ? `<img src="${st.photo}" class="step-photo" alt="${st.title}" />` : ''}
        </div>
      `).join('') : '<div style="color:var(--muted);font-size:13px;">Aún no hay pasos creados. Usa "+ Nuevo paso con foto" para ir construyendo el manual de operación.</div>'}
    </div>

    <div class="manual-print-sheet">
      <div class="mp-header">
        <h1>Manual de Operación — Audio, Video y Plataforma</h1>
        <p>Congregación El Prado · Guía rápida con datos base y pasos ilustrados</p>
      </div>
      <div class="mp-grid">
        <div><strong>Link de Zoom:</strong><br/>${info.zoomLink || '—'}</div>
        <div><strong>ID / Clave Zoom:</strong><br/>${info.zoomId || '—'} / ${info.zoomPass || '—'}</div>
        <div><strong>Red Wi-Fi:</strong><br/>${info.wifiName || '—'}</div>
        <div><strong>Contraseña Wi-Fi:</strong><br/>${info.wifiPass || '—'}</div>
        ${info.notes ? `<div style="grid-column:1 / -1;"><strong>Notas:</strong> ${info.notes}</div>` : ''}
      </div>
      ${info.steps.map((st, idx) => `
        <div class="mp-step">
          <div class="mp-step-title">
            ${st.cat ? `<span class="mp-step-cat">[${st.cat}]</span>` : ''}
            ${idx + 1}. ${st.title}
          </div>
          ${st.detail ? `<div class="mp-step-detail">${st.detail}</div>` : ''}
          ${st.tip ? `<div class="mp-step-tip"><strong>Importante:</strong> ${st.tip}</div>` : ''}
          ${st.photo ? `<img src="${st.photo}" alt="${st.title}" />` : ''}
        </div>
      `).join('')}
    </div>
  `;

  $('#btn-print-manual').onclick = printManualPDF;
  $('#cp-zlink').onclick = () => copyVal('Link de Zoom', $('#inf-zlink').value.trim());
  $('#cp-zid').onclick = () => copyVal('ID de Zoom', $('#inf-zid').value.trim());
  $('#cp-zpass').onclick = () => copyVal('Contraseña de Zoom', $('#inf-zpass').value.trim());
  $('#cp-wname').onclick = () => copyVal('Red Wi-Fi', $('#inf-wname').value.trim());
  $('#cp-wpass').onclick = () => copyVal('Contraseña Wi-Fi', $('#inf-wpass').value.trim());

  const saveBtn = $('#btn-save-info');
  if (saveBtn) {
    saveBtn.onclick = () => {
      const updated = getCongInfo();
      updated.zoomLink = $('#inf-zlink').value.trim();
      updated.zoomId = $('#inf-zid').value.trim();
      updated.zoomPass = $('#inf-zpass').value.trim();
      updated.wifiName = $('#inf-wname').value.trim();
      updated.wifiPass = $('#inf-wpass').value.trim();
      updated.notes = $('#inf-notes').value.trim();
      saveCongInfo(updated);
      toast('Datos de Zoom y Wi-Fi guardados');
    };
  }

  const toggleFormBtn = $('#btn-toggle-step-form');
  if (toggleFormBtn) {
    toggleFormBtn.onclick = () => {
      const box = $('#step-editor-box');
      if (box) box.style.display = box.style.display === 'none' ? 'block' : 'none';
    };
  }

  const photoInp = $('#st-photo-input');
  if (photoInp) {
    photoInp.onchange = async () => {
      const file = photoInp.files && photoInp.files[0];
      if (!file) return;
      draftPhotoData = await compressImageFile(file);
      $('#st-photo-preview').src = draftPhotoData;
      $('#st-photo-preview-wrap').style.display = 'flex';
      toast('Foto lista para guardar');
    };
  }

  const rmPhotoBtn = $('#st-remove-photo');
  if (rmPhotoBtn) {
    rmPhotoBtn.onclick = () => {
      draftPhotoData = '__REMOVE__';
      $('#st-photo-preview').src = '';
      $('#st-photo-preview-wrap').style.display = 'none';
      if (photoInp) photoInp.value = '';
    };
  }

  const saveStepBtn = $('#btn-save-step');
  if (saveStepBtn) {
    saveStepBtn.onclick = () => {
      const cat = $('#st-cat').value;
      const title = $('#st-title').value.trim();
      const detail = $('#st-detail').value.trim();
      const tip = $('#st-tip').value.trim();
      if (!title) return toast('Escribe el título del paso');
      const updated = getCongInfo();
      if (!Array.isArray(updated.steps)) updated.steps = [];
      const prevPhoto = (editingStepIdx >= 0 && updated.steps[editingStepIdx]) ? (updated.steps[editingStepIdx].photo || '') : '';
      const photo = draftPhotoData === '__REMOVE__' ? '' : (draftPhotoData || prevPhoto);
      const stepObj = { cat, title, detail, tip, photo };
      if (editingStepIdx >= 0) updated.steps[editingStepIdx] = stepObj;
      else updated.steps.push(stepObj);
      try {
        saveCongInfo(updated);
      } catch {
        return toast('El almacenamiento del navegador está lleno; usa menos fotos o más pequeñas');
      }
      editingStepIdx = -1;
      draftPhotoData = '';
      renderInfo(root);
      toast('Paso guardado en el manual');
    };
  }

  const cancelStepBtn = $('#btn-cancel-step');
  if (cancelStepBtn) {
    cancelStepBtn.onclick = () => {
      editingStepIdx = -1;
      draftPhotoData = '';
      renderInfo(root);
    };
  }

  root.querySelectorAll('[data-edit-step]').forEach(btn => {
    btn.onclick = () => {
      editingStepIdx = Number(btn.dataset.editStep);
      draftPhotoData = '';
      renderInfo(root);
    };
  });

  root.querySelectorAll('[data-move-up]').forEach(btn => {
    btn.onclick = () => {
      const i = Number(btn.dataset.moveUp);
      const updated = getCongInfo();
      if (i <= 0) return;
      [updated.steps[i - 1], updated.steps[i]] = [updated.steps[i], updated.steps[i - 1]];
      saveCongInfo(updated);
      renderInfo(root);
    };
  });

  root.querySelectorAll('[data-move-dn]').forEach(btn => {
    btn.onclick = () => {
      const i = Number(btn.dataset.moveDn);
      const updated = getCongInfo();
      if (i >= updated.steps.length - 1) return;
      [updated.steps[i + 1], updated.steps[i]] = [updated.steps[i], updated.steps[i + 1]];
      saveCongInfo(updated);
      renderInfo(root);
    };
  });

  root.querySelectorAll('[data-del-step]').forEach(btn => {
    btn.onclick = () => {
      const i = Number(btn.dataset.delStep);
      const updated = getCongInfo();
      updated.steps.splice(i, 1);
      saveCongInfo(updated);
      renderInfo(root);
      toast('Paso eliminado');
    };
  });
}
function render() {
  applyAdminVisibility();
  const root = $('#app-content');
  if (!currentUser()) {
    renderConfig(root);
    return;
  }
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === currentView));
  updatePill();
  if (currentView === 'programa') renderPrograma(root);
  else if (currentView === 'generador') renderGenerador(root);
  else if (currentView === 'prioridades') renderPrioridades(root);
  else if (currentView === 'info') renderInfo(root);
  else if (currentView === 'config') renderConfig(root);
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

  if (!$('#btn-config-toggle') && themeBtn && themeBtn.parentElement) {
    const cfgBtn = document.createElement('button');
    cfgBtn.id = 'btn-config-toggle';
    cfgBtn.type = 'button';
    cfgBtn.className = 'btn-admin';
    cfgBtn.onclick = () => { currentView = 'config'; render(); };
    themeBtn.parentElement.insertBefore(cfgBtn, themeBtn);
  }

  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.onclick = () => { currentView = btn.dataset.view; render(); };
  });
  window.addEventListener('resize', updatePill);

  await loadState();
  const badge = $('#sync-status');
  badge.classList.toggle('online', state.online);
  $('#sync-text').textContent = state.online ? 'Supabase' : 'Local';
  render();
}

init();




