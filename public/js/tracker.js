window.Tracker = (() => {
  const KEY = 'cv_applications';

  function getAll() {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || [];
    } catch {
      return [];
    }
  }

  function save(list) {
    localStorage.setItem(KEY, JSON.stringify(list));
  }

  function add(entry) {
    const list = getAll();
    const newEntry = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2),
      company: entry.company || '',
      role: entry.role || '',
      url: entry.url || '',
      date: entry.date || new Date().toISOString().slice(0, 10),
      status: entry.status || 'Applied',
      notes: entry.notes || '',
      createdAt: Date.now(),
    };
    list.unshift(newEntry);
    save(list);
    return newEntry;
  }

  function update(id, changes) {
    const list = getAll().map(item =>
      item.id === id ? { ...item, ...changes } : item
    );
    save(list);
  }

  function remove(id) {
    save(getAll().filter(item => item.id !== id));
  }

  function count() {
    return getAll().length;
  }

  return { getAll, add, update, remove, count };
})();
