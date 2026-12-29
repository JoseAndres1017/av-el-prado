export function generateSchedule(team, startMonth, monthsCount = 2) {
  const active = team.filter(m => m.active);
  const counts = {};
  active.forEach(m => counts[m.name] = { av: 0, plat: 0, total: 0 });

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

    const pickByRole = (pool, roleKey) => {
      return [...pool].sort((a, b) => {
        const diff = (counts[a.name][roleKey] / a[roleKey === 'av' ? 'av_priority' : 'plat_priority'])
                   - (counts[b.name][roleKey] / b[roleKey === 'av' ? 'av_priority' : 'plat_priority']);
        return diff !== 0 ? diff : Math.random() - 0.5;
      }).slice(0, 2);
    };

    const avPicked = pickByRole(available, 'av');
    const rem = available.filter(m => !avPicked.includes(m));
    const platPicked = pickByRole(rem, 'plat');
    const rest = available.filter(m => !avPicked.includes(m) && !platPicked.includes(m));

    avPicked.forEach(m => { counts[m.name].av++; counts[m.name].total++; });
    platPicked.forEach(m => { counts[m.name].plat++; counts[m.name].total++; });

    entries.push({
      id: iso,
      date: iso,
      day_label: dayLabel,
      av: avPicked.map(m => m.name),
      plat: platPicked.map(m => m.name),
      rest: rest.map(m => m.name)
    });
  }
  return entries;
}
