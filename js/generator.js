export function generateSchedule(team, startMonth, monthsCount = 2) {
  const active = team.filter(m => m.active);
  const counts = {};
  active.forEach(m => counts[m.name] = { av: 0, plat: 0, vh: 0, total: 0 });
  let lastServed = new Set();

  const [year, month] = startMonth.split('-').map(Number);
  const entries = [];
  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month - 1 + monthsCount, 0);

  for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
    const dow = d.getDay();
    if (dow !== 0 && dow !== 3) continue; // Domingo y Miércoles

    const iso = d.toISOString().slice(0, 10);
    const dayLabel = dow === 0 ? 'Domingo' : 'Miércoles';
    const available = active.filter(m => !(m.absent_dates || []).includes(iso));

    const pickByRole = (pool, roleKey, prioKey, qty) => {
      return [...pool].sort((a, b) => {
        const penaltyA = lastServed.has(a.name) ? 0.8 : 0;
        const penaltyB = lastServed.has(b.name) ? 0.8 : 0;
        const pa = a[prioKey] || 2;
        const pb = b[prioKey] || 2;
        const scoreA = (counts[a.name][roleKey] / pa) + penaltyA;
        const scoreB = (counts[b.name][roleKey] / pb) + penaltyB;
        return scoreA !== scoreB ? scoreA - scoreB : Math.random() - 0.5;
      }).slice(0, qty);
    };

    const avPicked = pickByRole(available, 'av', 'av_priority', 2);
    const afterAv = available.filter(m => !avPicked.includes(m));

    const platPicked = pickByRole(afterAv, 'plat', 'plat_priority', 1);
    const afterPlat = afterAv.filter(m => !platPicked.includes(m));

    const vhPicked = pickByRole(afterPlat, 'vh', 'vh_priority', 1);
    const rest = afterPlat.filter(m => !vhPicked.includes(m));

    const currentServed = new Set();
    avPicked.forEach(m => { counts[m.name].av++; counts[m.name].total++; currentServed.add(m.name); });
    platPicked.forEach(m => { counts[m.name].plat++; counts[m.name].total++; currentServed.add(m.name); });
    vhPicked.forEach(m => { counts[m.name].vh++; counts[m.name].total++; currentServed.add(m.name); });
    lastServed = currentServed;

    entries.push({
      id: iso,
      date: iso,
      day_label: dayLabel,
      av: avPicked.map(m => m.name),
      plat: platPicked.map(m => m.name),
      video_host: vhPicked.map(m => m.name),
      rest: rest.map(m => m.name)
    });
  }
  return entries;
}
