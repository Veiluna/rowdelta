'use strict';
(function (root) {
  function parseCSV(source) {
    if (typeof source !== 'string') throw new Error('Expected UTF-8 text.');
    const text = source.replace(/^\uFEFF/, '');
    const parsed = [];
    let cells = [], value = '', quoted = false, closed = false, touched = false, line = 1, start = 1;
    function pushRow() {
      if (touched || cells.length || value !== '') parsed.push({ values: [...cells, value], line: start });
      cells = []; value = ''; touched = false; closed = false;
    }
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      if (quoted) {
        if (char === '"') {
          if (text[i + 1] === '"') { value += '"'; i++; } else { quoted = false; closed = true; }
        } else {
          value += char;
          if (char === '\n' || (char === '\r' && text[i + 1] !== '\n')) line++;
        }
      } else if (char === ',') {
        cells.push(value); value = ''; closed = false; touched = true;
      } else if (char === '\r' || char === '\n') {
        pushRow();
        if (char === '\r' && text[i + 1] === '\n') i++;
        line++; start = line;
      } else if (char === '"') {
        if (value !== '' || closed) throw new Error(`Unexpected quote at line ${line}.`);
        quoted = true; touched = true;
      } else {
        if (closed) throw new Error(`Unexpected text after a closing quote at line ${line}.`);
        value += char; touched = true;
      }
    }
    if (quoted) throw new Error(`Unclosed quoted field starting at line ${start}.`);
    pushRow();
    if (!parsed.length) throw new Error('The file is empty. Add a header row.');
    const headers = parsed.shift().values;
    if (headers.some(h => h.trim() === '') || new Set(headers).size !== headers.length) throw new Error('Column names must be non-empty and unique.');
    const rows = parsed.map((row, index) => {
      if (row.values.length !== headers.length) throw new Error(`Line ${row.line}: expected ${headers.length} fields, received ${row.values.length}. Check the delimiter.`);
      return { record: index + 1, line: row.line, values: row.values };
    });
    return { headers, rows, delimiter: ',' };
  }

  function compare(before, after, options = {}) {
    const keys = options.keys || [];
    if (keys.length !== 1 || !before.headers.includes(keys[0]) || !after.headers.includes(keys[0])) throw new Error('Choose one key column present in both files.');
    if (before.headers.length !== after.headers.length || before.headers.some(h => !after.headers.includes(h))) throw new Error('Both files must contain the same columns.');
    const columns = before.headers;
    const records = [];
    function cell(data, row, column) { return { present: true, value: row.values[data.headers.indexOf(column)] }; }
    function group(data) {
      const groups = new Map();
      for (const row of data.rows) {
        const key = [row.values[data.headers.indexOf(keys[0])]];
        if (key[0].trim() === '') throw new Error(`Empty key at line ${row.line}.`);
        const id = JSON.stringify(key);
        if (groups.has(id)) throw new Error(`Duplicate key ${id} at line ${row.line}.`);
        groups.set(id, { key, rows: [row] });
      }
      return groups;
    }
    const left = group(before), right = group(after);
    function emit(type, key, oldRows, newRows) {
      const fields = columns.map(column => ({ column, before: oldRows.length ? cell(before, oldRows[0], column) : { present: false }, after: newRows.length ? cell(after, newRows[0], column) : { present: false } })).filter(field => JSON.stringify(field.before) !== JSON.stringify(field.after));
      records.push({ type, key, before: oldRows, after: newRows, fields });
    }
    for (const id of new Set([...left.keys(), ...right.keys()])) {
      const a = left.get(id), b = right.get(id);
      if (!a) emit('added', b.key, [], b.rows);
      else if (!b) emit('removed', a.key, a.rows, []);
      else {
        const same = columns.every(column => cell(before, a.rows[0], column).value === cell(after, b.rows[0], column).value);
        emit(same ? 'unchanged' : 'changed', a.key, a.rows, b.rows);
      }
    }
    const counts = { added: 0, removed: 0, changed: 0, unchanged: 0, unresolved: 0 };
    for (const record of records) counts[record.type]++;
    return { rules: { keys }, schema: { before: before.headers, after: after.headers }, sources: { before: { rows: before.rows.length, delimiter: before.delimiter }, after: { rows: after.rows.length, delimiter: after.delimiter } }, records, counts, diagnostics: [] };
  }
  const api = { parseCSV, compare };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.RowDelta = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
