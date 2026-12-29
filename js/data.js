export const DEFAULT_TEAM = [
  { id: 'samuel', name: 'Samuel', av_priority: 2, plat_priority: 2, active: true, absent_dates: [] },
  { id: 'danilo', name: 'Danilo', av_priority: 2, plat_priority: 2, active: true, absent_dates: [] },
  { id: 'ronni',  name: 'Ronni',  av_priority: 2, plat_priority: 2, active: true, absent_dates: [] },
  { id: 'mario',  name: 'Mario',  av_priority: 2, plat_priority: 2, active: true, absent_dates: [] },
  { id: 'jose',   name: 'Jose',   av_priority: 2, plat_priority: 2, active: true, absent_dates: [] },
  { id: 'hector', name: 'Hector', av_priority: 2, plat_priority: 2, active: true, absent_dates: [] },
  { id: 'josue',  name: 'Josue',  av_priority: 2, plat_priority: 2, active: true, absent_dates: [] }
];

export const DEFAULT_SCHEDULE = [
  { id: '2026-01-03', date: '2026-01-03', day_label: 'Domingo',   av: ['Samuel', 'Danilo'], plat: ['Ronni', 'Mario'],   rest: ['Jose', 'Hector', 'Josue'] },
  { id: '2026-01-06', date: '2026-01-06', day_label: 'Miércoles', av: ['Hector', 'Ronni'],  plat: ['Josue', 'Samuel'],  rest: ['Danilo', 'Mario', 'Jose'] },
  { id: '2026-01-10', date: '2026-01-10', day_label: 'Domingo',   av: ['Jose', 'Danilo'],   plat: ['Hector', 'Mario'],  rest: ['Ronni', 'Samuel', 'Josue'] },
  { id: '2026-01-13', date: '2026-01-13', day_label: 'Miércoles', av: ['Josue', 'Ronni'],   plat: ['Danilo', 'Samuel'], rest: ['Mario', 'Jose', 'Hector'] },
  { id: '2026-01-17', date: '2026-01-17', day_label: 'Domingo',   av: ['Mario', 'Samuel'],  plat: ['Jose', 'Hector'],   rest: ['Danilo', 'Ronni', 'Josue'] },
  { id: '2026-01-20', date: '2026-01-20', day_label: 'Miércoles', av: ['Hector', 'Danilo'], plat: ['Ronni', 'Josue'],   rest: ['Samuel', 'Mario', 'Jose'] },
  { id: '2026-01-24', date: '2026-01-24', day_label: 'Domingo',   av: ['Jose', 'Ronni'],    plat: ['Samuel', 'Mario'],  rest: ['Danilo', 'Hector', 'Josue'] },
  { id: '2026-01-27', date: '2026-01-27', day_label: 'Miércoles', av: ['Samuel', 'Mario'],  plat: ['Danilo', 'Josue'],  rest: ['Ronni', 'Jose', 'Hector'] },
  { id: '2026-01-31', date: '2026-01-31', day_label: 'Domingo',   av: ['Hector', 'Josue'],  plat: ['Jose', 'Ronni'],    rest: ['Danilo', 'Samuel', 'Mario'] },
  { id: '2026-02-03', date: '2026-02-03', day_label: 'Miércoles', av: ['Mario', 'Danilo'],  plat: ['Hector', 'Samuel'], rest: ['Ronni', 'Jose', 'Josue'] },
  { id: '2026-02-07', date: '2026-02-07', day_label: 'Domingo',   av: ['Jose', 'Samuel'],   plat: ['Danilo', 'Ronni'],  rest: ['Mario', 'Hector', 'Josue'] },
  { id: '2026-02-10', date: '2026-02-10', day_label: 'Miércoles', av: ['Josue', 'Danilo'],  plat: ['Mario', 'Ronni'],   rest: ['Samuel', 'Jose', 'Hector'] },
  { id: '2026-02-14', date: '2026-02-14', day_label: 'Domingo',   av: ['Jose', 'Hector'],   plat: ['Samuel', 'Josue'],  rest: ['Danilo', 'Ronni', 'Mario'] },
  { id: '2026-02-17', date: '2026-02-17', day_label: 'Miércoles', av: ['Samuel', 'Ronni'],  plat: ['Danilo', 'Hector'], rest: ['Mario', 'Jose', 'Josue'] },
  { id: '2026-02-21', date: '2026-02-21', day_label: 'Domingo',   av: ['Mario', 'Jose'],    plat: ['Josue', 'Ronni'],   rest: ['Danilo', 'Samuel', 'Hector'] },
  { id: '2026-02-24', date: '2026-02-24', day_label: 'Miércoles', av: ['Hector', 'Josue'],  plat: ['Jose', 'Danilo'],   rest: ['Ronni', 'Samuel', 'Mario'] },
  { id: '2026-02-28', date: '2026-02-28', day_label: 'Domingo',   av: ['Jose', 'Danilo'],   plat: ['Samuel', 'Mario'],  rest: ['Ronni', 'Hector', 'Josue'] }
];

export const DEFAULT_GUIDELINES = [
  { id: 'av-1', category: 'av', title: 'Llegar 30 min antes', detail: 'Encender consola, amplificadores, proyector y PC principal.', done: false, sort_order: 1 },
  { id: 'av-2', category: 'av', title: 'Prueba de audio y video', detail: 'Verificar micrófonos de plataforma, inalámbricos y contenido multimedia.', done: false, sort_order: 2 },
  { id: 'av-3', category: 'av', title: 'Conexión Zoom / Transmisión', detail: 'Confirmar audio limpio, cámara fija y encuadre adecuado.', done: false, sort_order: 3 },
  { id: 'plat-1', category: 'plat', title: 'Revisar micrófonos de mano', detail: 'Verificar batería y ubicación en soportes antes de iniciar.', done: false, sort_order: 1 },
  { id: 'plat-2', category: 'plat', title: 'Atención a los participantes', detail: 'Ajustar altura del atril y acercar micrófonos con discreción.', done: false, sort_order: 2 },
  { id: 'plat-3', category: 'plat', title: 'Orden al finalizar', detail: 'Guardar micrófonos, apagar equipos y dejar todo en su lugar.', done: false, sort_order: 3 }
];

export const EXTRA_VH_GUIDELINES = [
  { id: 'vh-1', category: 'vh', title: 'Abrir sala de espera 15 min antes', detail: 'Admitir puntualmente solo a hermanos identificados.', done: false, sort_order: 1 },
  { id: 'vh-2', category: 'vh', title: 'Supervisar audio y video', detail: 'Silenciar micrófonos accidentales y avisar si se corta la señal.', done: false, sort_order: 2 },
  { id: 'vh-3', category: 'vh', title: 'Registro de asistencia', detail: 'Contar los dispositivos/participantes conectados para el informe.', done: false, sort_order: 3 }
];
