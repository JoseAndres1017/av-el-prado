import { icons } from './icons.js';
import { state, loadState, syncSchedule, syncMember, syncGuideline } from './state.js';
import { generateSchedule } from './generator.js';

const ADMIN_PIN = '2026'; // Cambia este PIN cuando quieras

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

let currentView = 'programa';
let programaMode = 'lista';
let pautaRole = 'audio';
let previewEntries = [];
let isAdmin = sessionStorage.getItem('av_is_admin') === '1';

const $ = (sel) => document.querySelector(sel);

function getChecks() {
  try { return JSON.parse(localStorage.getItem('av_checks_v2') || '{}'); } catch { return {}; }
}
function saveChecks(obj) {
  localStorage.setItem('av_checks_v2', JSON.stringify(obj));
}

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
  document.querySelectorAll('.nav-btn[data-view="generador"], .nav-btn[data-view="prioridades"]').forEach(btn => {
    btn.classList.toggle('hidden', !isAdmin);
  });
  if (!isAdmin && (currentView === 'generador' || currentView === 'prioridades')) {
    currentView = 'programa';
  }
  const adminBtn = $('#btn-admin-toggle');
  if (adminBtn) {
    adminBtn.classList.toggle('is-on', isAdmin);
    adminBtn.textContent = isAdmin ? '🔓 Admin' : '🔒 Admin';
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
  const text = [
    `*Próxima reunión — Congregación El Prado*`,
    `Fecha: *${row.day_label} ${fmtDate(row.date)}*`,
    `• Audio y Video: ${(row.av || []).join(', ')}`,
    `• Plataforma: ${(row.plat || []).join(', ')}`,
    `• Acomodador de Videoconferencias: ${(row.video_host || []).join(', ') || '—'}`
  ].join('\n');
  navigator.clipboard.writeText(text);
  toast('Reunión copiada para WhatsApp');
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
  if (!isAdmin && !isPreview) return;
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
  if (!isAdmin && !isPreview) {
    return `<span class="chip ${cls}">${name}</span>`;
  }
  return `<button type="button" class="chip chip-btn ${cls}" data-swap-id="${rowId}" data-swap-role="${roleKey}" data-swap-name="${name}" data-swap-preview="${isPreview ? '1' : '0'}" title="Tocar para cambiar">${name}</button>`;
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
        cells.push(`
          <div class="cal-cell has-meeting">
            <div class="cal-day-num">${day} · ${r.day_label.slice(0, 3)}</div>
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

  root.innerHTML = `
    <div class="view-header">
      <div>
        <h2>Programa de Asignaciones</h2>
        <p>${isAdmin ? 'Modo Admin activo: toca cualquier nombre para cambiar un turno.' : 'Consulta de turnos de Audio, Video, Plataforma y Videoconferencias.'}</p>
      </div>
      <div class="toolbar">
        <div class="view-toggle">
          <button type="button" id="mode-lista" class="${programaMode === 'lista' ? 'active' : ''}">Lista</button>
          <button type="button" id="mode-cal" class="${programaMode === 'calendario' ? 'active' : ''}">Calendario</button>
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
            ${state.schedule.map(r => `
              <tr>
                <td class="mono">${fmtDate(r.date)}</td>
                <td>${r.day_label}</td>
                <td>${(r.av || []).map(n => renderRoleChip(r.id, 'av', n, 'chip-av')).join('')}</td>
                <td>${(r.plat || []).map(n => renderRoleChip(r.id, 'plat', n, 'chip-plat')).join('')}</td>
                <td>${(r.video_host || []).length ? (r.video_host || []).map(n => renderRoleChip(r.id, 'video_host', n, 'chip-vh')).join('') : '<span class="chip-rest">—</span>'}</td>
                <td><span class="chip-rest">${(r.rest || []).join(', ')}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <div class="mobile-cards">
        ${state.schedule.map(r => `
          <div class="schedule-mcard">
            <div class="schedule-mcard-head">
              <strong>${r.day_label}</strong>
              <span class="mono" style="font-size:12px;color:var(--muted);">${fmtDate(r.date)}</span>
            </div>
            <div class="mcard-row"><span class="mcard-label">Audio y Video</span><div>${(r.av || []).map(n => renderRoleChip(r.id, 'av', n, 'chip-av')).join('')}</div></div>
            <div class="mcard-row"><span class="mcard-label">Plataforma</span><div>${(r.plat || []).map(n => renderRoleChip(r.id, 'plat', n, 'chip-plat')).join('')}</div></div>
            <div class="mcard-row"><span class="mcard-label">Acomodador VC</span><div>${(r.video_host || []).length ? (r.video_host || []).map(n => renderRoleChip(r.id, 'video_host', n, 'chip-vh')).join('') : '<span class="chip-rest">—</span>'}</div></div>
            <div class="mcard-row"><span class="mcard-label">Descansan</span><span class="chip-rest" style="text-align:right;">${(r.rest || []).join(', ')}</span></div>
          </div>
        `).join('')}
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
        <h2>Equipo y Prioridades</h2>
        <p>Agrega, edita o quita integrantes (Nombre y Apellido) y ajusta su frecuencia por rol.</p>
      </div>
    </div>
    <div class="card card-pad">
      <div class="team-add-row">
        <input type="text" id="new-member-name" placeholder="Nombre y apellido (ej. Carlos Pérez)" />
        <button class="btn btn-primary" id="btn-add-member">+ Agregar integrante</button>
      </div>
      ${state.team.map(m => {
        const vhPrio = m.vh_priority || 2;
        return `
        <div class="member-row">
          <div>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <strong>${m.name}</strong>
              <button type="button" class="btn-edit-mini" data-edit="${m.id}">Editar</button>
              <button type="button" class="btn-danger-mini" data-del="${m.id}">Quitar</button>
            </div>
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

  $('#btn-add-member').onclick = async () => {
    const inp = $('#new-member-name');
    const name = inp.value.trim();
    if (!name) return toast('Escribe nombre y apellido');
    if (state.team.some(m => m.name.toLowerCase() === name.toLowerCase())) return toast('Ese integrante ya existe');
    const newMember = { id: `m-${Date.now()}`, name, active: true, av_priority: 2, plat_priority: 2, vh_priority: 2, absent_dates: [] };
    state.team.push(newMember);
    saveTeamLocal();
    await syncMember(newMember);
    renderPrioridades(root);
    toast(`${name} agregado al equipo`);
  };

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
      toast(`${m.name} quitado del equipo`);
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

function render() {
  applyAdminVisibility();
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

  // Botón Admin discreto junto al botón de tema
  if (!$('#btn-admin-toggle') && themeBtn && themeBtn.parentElement) {
    const adminBtn = document.createElement('button');
    adminBtn.id = 'btn-admin-toggle';
    adminBtn.type = 'button';
    adminBtn.className = 'btn-admin';
    adminBtn.onclick = () => {
      if (isAdmin) {
        isAdmin = false;
        sessionStorage.removeItem('av_is_admin');
        toast('Saliste de Modo Admin');
        render();
      } else {
        const pin = prompt('PIN de administrador:');
        if (pin === ADMIN_PIN) {
          isAdmin = true;
          sessionStorage.setItem('av_is_admin', '1');
          toast('Modo Admin activado');
          render();
        } else if (pin !== null) {
          toast('PIN incorrecto');
        }
      }
    };
    themeBtn.parentElement.insertBefore(adminBtn, themeBtn);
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
