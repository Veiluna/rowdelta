'use strict';
(() => {
  const C = globalThis.RowDelta;
  const $ = id => document.getElementById(id);
  const state = { before: null, after: null, result: null };
  const generation = { before: 0, after: 0 };
  const make = (tag, text, className) => {
    const element = document.createElement(tag);
    if (text !== undefined) element.textContent = text;
    if (className) element.className = className;
    return element;
  };
  function error(message) { $('error').textContent = message; $('error').hidden = !message; }
  function invalidate() { state.result = null; $('results').hidden = true; $('empty').hidden = false; error(''); }
  function options() { return { keys: [...document.querySelectorAll('input[name="key"]:checked')].map(input => input.value) }; }
  function updateKeys() {
    $('keys').replaceChildren();
    if (!state.before || !state.after) { $('compare').disabled = true; return; }
    const common = state.before.headers.filter(column => state.after.headers.includes(column));
    common.forEach((column, index) => {
      const label = make('label', undefined, 'choice');
      const input = make('input'); input.type = 'checkbox'; input.name = 'key'; input.value = column; input.checked = index === 0;
      input.addEventListener('change', () => { invalidate(); $('compare').disabled = !options().keys.length; });
      label.append(input, document.createTextNode(column)); $('keys').append(label);
    });
    $('compare').disabled = common.length === 0;
    if (!common.length) error('No shared columns. Choose files with a common identity column.');
  }
  function loaded(side, data, name) {
    state[side] = data;
    $(side + '-name').textContent = name;
    $(side + '-hint').textContent = `${data.rows.length} records · ${data.headers.length} columns`;
    updateKeys();
  }
  for (const side of ['before', 'after']) {
    $(side + '-file').addEventListener('change', async event => {
      const file = event.target.files[0]; if (!file) return;
      const token = ++generation[side]; invalidate(); state[side] = null; updateKeys();
      $(side + '-name').textContent = file.name; $(side + '-hint').textContent = 'Reading locally…';
      try {
        const text = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer());
        if (token !== generation[side]) return;
        loaded(side, C.parseCSV(text), file.name);
      } catch (cause) {
        if (token !== generation[side]) return;
        $(side + '-hint').textContent = 'Could not read this file';
        error(`${side === 'before' ? 'Before' : 'After'}: ${cause.message}`);
      }
    });
  }
  $('example').addEventListener('click', () => {
    for (const side of ['before', 'after']) { generation[side]++; $(side + '-file').value = ''; }
    invalidate();
    loaded('before', C.parseCSV('id,item,stock,price\nSKU-001,Desk lamp,24,38.00\nSKU-002,Notebook,120,8.50\nSKU-003,Canvas bag,36,18.00\nSKU-004,Pencil set,60,6.00'), 'inventory-before.csv');
    loaded('after', C.parseCSV('id,item,stock,price\nSKU-001,Desk lamp,18,38.00\nSKU-002,Notebook,120,9.00\nSKU-004,Pencil set,60,6.00\nSKU-005,Ceramic mug,48,16.00'), 'inventory-after.csv');
    run();
  });
  function lineText(rows) { return rows.length ? rows.map(row => `L${row.line} (#${row.record})`).join(', ') : '—'; }
  function showCell(value, className) {
    const cell = make('td', undefined, className);
    if (!value.present) cell.append(make('span', 'missing', 'missing'));
    else if (value.value === '') cell.append(make('span', 'empty string', 'blank'));
    else cell.textContent = value.value;
    return cell;
  }
  function renderRecord(record) {
    const card = make('article', undefined, 'record');
    const head = make('div', undefined, 'record-head');
    const identity = make('div', undefined, 'identity');
    identity.append(make('span', record.type, 'badge ' + record.type), make('code', record.key.map(value => JSON.stringify(value)).join(' / ')));
    head.append(identity, make('span', `Before ${lineText(record.before)} → After ${lineText(record.after)}`, 'source-lines'));
    card.append(head);
    if (record.fields.length) {
      const table = make('table'); const thead = make('thead'); const headings = make('tr');
      for (const title of ['Field', 'Before', 'After']) { const th = make('th', title); th.scope = 'col'; headings.append(th); }
      thead.append(headings); table.append(thead); const body = make('tbody');
      for (const field of record.fields) { const row = make('tr'); row.append(make('td', field.column), showCell(field.before, 'old'), showCell(field.after, 'new')); body.append(row); }
      table.append(body); card.append(table);
    } else if (record.type === 'unresolved') {
      card.append(make('p', record.reason || 'Multiple residual records share this key. Pairing remains unresolved; inspect the original rows below.', 'explanation'));
      for (const side of ['before', 'after']) for (const row of record[side]) {
        card.append(make('div', `${side === 'before' ? 'Before' : 'After'} · line ${row.line} · record #${row.record}`, 'raw-title'));
        card.append(make('pre', JSON.stringify(state[side].headers.map((column, index) => [column, row.values[index]]), null, 2), 'raw'));
      }
    } else card.append(make('p', 'All compared fields are equal.', 'explanation'));
    return card;
  }
  function renderRecords() {
    const visible = state.result.records.filter(record => record.type !== 'unchanged');
    $('records').replaceChildren(...visible.map(renderRecord));
    $('visible-count').textContent = `${visible.length} differences · ${state.result.counts.unchanged} unchanged records`;
    if (!visible.length) $('records').append(make('p', 'No differences found under these comparison rules.', 'muted'));
  }
  function render() {
    $('results').hidden = false; $('empty').hidden = true;
    $('counts').replaceChildren();
    for (const [type, count] of Object.entries(state.result.counts)) {
      const metric = make('div', undefined, 'metric'); metric.append(make('strong', String(count)), make('span', type === 'unresolved' ? 'unresolved groups' : type)); $('counts').append(metric);
    }
    $('diagnostics').replaceChildren();
    if (state.result.diagnostics.length) {
      const panel = make('details', undefined, 'diagnostic');
      panel.append(make('summary', `${state.result.diagnostics.length} key diagnostics · exact copies cancel first; ambiguous rows stay unresolved`));
      for (const entry of state.result.diagnostics) panel.append(make('p', `${entry.side} · ${entry.kind} · ${JSON.stringify(entry.key)} · ${lineText(entry.rows)}`));
      $('diagnostics').append(panel);
    }
    renderRecords();
  }
  function run() {
    error('');
    try { state.result = C.compare(state.before, state.after, options()); render(); }
    catch (cause) { invalidate(); error(cause.message); }
  }
  $('compare').addEventListener('click', run);
})();
