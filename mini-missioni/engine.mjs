// Motore indipendente delle mini missioni. Nessun dato narrativo, UI o accesso Firebase.
// La data qui è scenografica; l'autorizzazione effettiva deve essere applicata dal backend.

export function normalizeMission(raw) {
  if (!raw || typeof raw !== 'object') throw new TypeError('Missione non valida');
  const id = raw.id;
  const game = raw.game;
  const title = raw.title;
  const description = raw.description ?? '';
  const unlockAt = raw.unlockAt;
  const requirements = raw.requires ?? [];
  if (typeof id !== 'string' || !/^[a-z0-9][a-z0-9-]{0,63}$/.test(id)) throw new TypeError('ID non valido');
  if (typeof game !== 'string' || !/^[a-z0-9][a-z0-9-]{0,63}$/.test(game)) throw new TypeError('Gioco non valido');
  if (typeof title !== 'string' || !title.trim() || title.length > 100 || typeof description !== 'string' || description.length > 1000) throw new TypeError('Testi non validi');
  if (typeof unlockAt !== 'string' || !/^2026-12-(0[1-9]|1\d|2[0-4])T([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?\+01:00$/.test(unlockAt) || !Number.isFinite(Date.parse(unlockAt))) throw new TypeError('Data non valida: usare dicembre 2026 con offset +01:00');
  if (!Array.isArray(requirements) || requirements.some(x => typeof x !== 'string' || !/^[a-z0-9][a-z0-9-]{0,63}$/.test(x) || x === id) || new Set(requirements).size !== requirements.length) throw new TypeError('Prerequisiti non validi');
  if (typeof raw.enabled !== 'boolean') throw new TypeError('Attivazione non valida');
  return Object.freeze({id, game, title: title.trim(), description, unlockAt, enabled: raw.enabled, requires: Object.freeze([...requirements])});
}

export function buildCatalog(rawList) {
  if (!Array.isArray(rawList)) throw new TypeError('Catalogo non valido');
  const list = rawList.map(normalizeMission);
  const byId = new Map(list.map(m => [m.id, m]));
  if (byId.size !== list.length) throw new Error('ID duplicati');
  const visited = new Set(), active = new Set();
  function visit(m) {
    if (active.has(m.id)) throw new Error('Dipendenza circolare: ' + m.id);
    if (visited.has(m.id)) return;
    active.add(m.id);
    for (const id of m.requires) {
      if (!byId.has(id)) throw new Error('Prerequisito mancante: ' + id);
      visit(byId.get(id));
    }
    active.delete(m.id);
    visited.add(m.id);
  }
  for (const m of list) visit(m);
  return Object.freeze(list);
}

export function missionState(mission, completed, now) {
  if (!(completed instanceof Set) || !Number.isFinite(now)) throw new TypeError('Stato o ora non validi');
  if (!mission.enabled || now < Date.parse(mission.unlockAt)) return 'hidden';
  if (completed.has(mission.id)) return 'completed';
  if (mission.requires.some(id => !completed.has(id))) return 'locked';
  return 'available';
}

export function visibleMissions(catalog, completed, now) {
  return catalog.map(m => ({mission:m, state:missionState(m, completed, now)})).filter(x => x.state !== 'hidden').sort((a,b) => Date.parse(a.mission.unlockAt)-Date.parse(b.mission.unlockAt) || a.mission.id.localeCompare(b.mission.id));
}

export function createGameRegistry() {
  const games = new Map();
  return Object.freeze({
    register(id, mount) {
      if (typeof id !== 'string' || !/^[a-z0-9][a-z0-9-]{0,63}$/.test(id) || typeof mount !== 'function' || games.has(id)) throw new TypeError('Modulo gioco non valido o duplicato');
      games.set(id, mount);
    },
    has(id) { return games.has(id); },
    mount(id, context) {
      if (!games.has(id)) throw new Error('Gioco non disponibile: ' + id);
      let closed = false, reported = false;
      const cleanup = games.get(id)({...context, onComplete(result) {
        if (!closed && !reported) { reported = true; context.onComplete(result); }
      }});
      if (typeof cleanup !== 'function') { closed = true; throw new Error('Il modulo deve restituire una funzione di pulizia'); }
      return () => { if (!closed) {closed = true; cleanup();} };
    }
  });
}
