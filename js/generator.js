export function generateSchedule(team, startMonth, monthsCount = 2) {
  const [y, m] = startMonth.split('-').map(Number);
  const meetings = [];
  for (let i = 0; i < monthsCount; i++) {
    const dt = new Date(y, m - 1 + i, 1);
    const yr = dt.getFullYear(), mo = dt.getMonth();
    const days = new Date(yr, mo + 1, 0).getDate();
    for (let d = 1; d <= days; d++) {
      const cur = new Date(yr, mo, d);
      const dow = cur.getDay();
      if (dow === 0 || dow === 3) {
        const iso = `${yr}-${String(mo + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        meetings.push({
          id: `gen-${iso}`,
          date: iso,
          dow,
          day_label: dow === 0 ? 'Domingo' : 'Miércoles'
        });
      }
    }
  }

  const active = team.filter(p => p.active !== false);
  const counts = {};
  const lastRole = {};
  active.forEach(p => {
    counts[p.name] = { av: 0, plat: 0, vh: 0, total: 0 };
    lastRole[p.name] = -1;
  });

  const pickBest = (candidates, roleKey, prioKey, dow) => {
    const sorted = [...candidates].sort((a, b) => {
      const prefScore = (p) => {
        const pref = p.day_pref || 'any';
        if (pref === 'sun') return dow === 0 ? 1.8 : 0.45;
        if (pref === 'wed') return dow === 3 ? 1.8 : 0.45;
        return 1;
      };
      const scoreA = (counts[a.name][roleKey] + counts[a.name].total * 0.25) / ((a[prioKey] || 2) * prefScore(a));
      const scoreB = (counts[b.name][roleKey] + counts[b.name].total * 0.25) / ((b[prioKey] || 2) * prefScore(b));
      if (Math.abs(scoreA - scoreB) > 0.01) return scoreA - scoreB;
      return Math.random() - 0.5;
    });
    return sorted[0] || null;
  };

  return meetings.map((mt, idx) => {
    const avail = active.filter(p => !(p.absent_dates || []).includes(mt.date));
    const used = new Set();
    const av = [];
    for (let k = 0; k < 2; k++) {
      const pool = avail.filter(p => !used.has(p.name));
      const p = pickBest(pool, 'av', 'av_priority', mt.dow);
      if (p) { av.push(p.name); used.add(p.name); counts[p.name].av++; counts[p.name].total++; lastRole[p.name] = idx; }
    }
    const platPool = avail.filter(p => !used.has(p.name));
    const platP = pickBest(platPool, 'plat', 'plat_priority', mt.dow);
    const plat = [];
    if (platP) { plat.push(platP.name); used.add(platP.name); counts[platP.name].plat++; counts[platP.name].total++; lastRole[platP.name] = idx; }

    const vhPool = avail.filter(p => !used.has(p.name));
    const vhP = pickBest(vhPool, 'vh', 'vh_priority', mt.dow);
    const video_host = [];
    if (vhP) { video_host.push(vhP.name); used.add(vhP.name); counts[vhP.name].vh++; counts[vhP.name].total++; lastRole[vhP.name] = idx; }

    const rest = active.filter(p => !used.has(p.name)).map(p => p.name);
    return { id: mt.id, date: mt.date, day_label: mt.day_label, av, plat, video_host, rest };
  });
}
