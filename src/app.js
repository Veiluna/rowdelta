'use strict';
(() => {
  const C = globalThis.RowDelta;
  const $ = id => document.getElementById(id);
  const state = { before: null, after: null, result: null };
  const fileErrors = { before: '', after: '' };
  const savedRules = { ignoreColumns: [], trimValues: false, ignoreCase: false, tolerances: [] };
  let comparisonError = '';
  let columnMapping = [];
  let configGeneration = 0;
  let settingsRevision = 0;
  const generation = { before: 0, after: 0 };
  const originals = { before: null, after: null };
  const names = { before: '', after: '' };
  const make = (tag, text, className) => {
    const element = document.createElement(tag);
    if (text !== undefined) element.textContent = text;
    if (className) element.className = className;
    return element;
  };
  function showErrors() {
    const messages = ['before', 'after'].filter(side => fileErrors[side]).map(side => (side === 'before' ? 'Before: ' : 'After: ') + fileErrors[side]);
    if (comparisonError) messages.push(comparisonError);
    $('error').textContent = messages.join(' | '); $('error').hidden = !messages.length;
  }
  function error(message) { comparisonError = message; showErrors(); }
  function invalidate() { settingsRevision++; if ($('trim-values')) Object.assign(savedRules, options()); state.result = null; const decision = $('acceptance-output'); if (decision && decision.textContent) decision.textContent = 'Comparison changed. Run acceptance rules again.'; $('results').hidden = true; $('empty').hidden = false; error(''); }
  function options() { return { keys: [...document.querySelectorAll('input[name="key"]:checked')].map(input => input.value), ignoreColumns: [...document.querySelectorAll('input[name="ignore"]:checked')].map(input => input.value), trimValues: !!$('trim-values')?.checked, ignoreCase: !!$('ignore-case')?.checked, tolerances: [...document.querySelectorAll('input[name="tolerance"]')].filter(input => input.value !== '' && !input.disabled).map(input => ({ column: input.columnName, absolute: input.value })), columnMapping }; }
  function effectiveAfter() { return { ...state.after, headers: C.mappedHeaders(state.before, state.after, columnMapping) }; }
  function renderMapping(open = false) {
    columnMapping = columnMapping.filter(pair => state.before.headers.includes(pair.before) && state.after.headers.includes(pair.after));
    const panel = make('details', undefined, 'key-profiles'); panel.id = 'column-mapping'; panel.open = open;
    panel.append(make('summary', 'Map differently named columns · explicit one-to-one pairs'));
    panel.append(make('p', 'Unmapped columns retain their own names. A mapping collision blocks comparison so no source column is hidden.', 'muted'));
    for (const column of state.before.headers) {
      const label = make('label', undefined, 'choice'); label.append(document.createTextNode('Before ' + column + ' → After'));
      const select = make('select'); select.mappingColumn = column; select.setAttribute('aria-label', 'After column for ' + column);
      const unchanged = make('option', state.after.headers.includes(column) ? 'Same name: ' + column : 'Not mapped'); unchanged.value = ''; select.append(unchanged);
      for (const target of state.after.headers.filter(value => value !== column)) { const option = make('option', target); option.value = target; select.append(option); }
      select.value = columnMapping.find(pair => pair.before === column)?.after || '';
      select.addEventListener('change', () => {
        invalidate(); columnMapping = columnMapping.filter(pair => pair.before !== column);
        if (select.value) columnMapping.push({ before: column, after: select.value });
        updateKeys(savedRules.keys, true);
      });
      label.append(select); panel.append(label);
    }
    $('keys').after(panel);
  }
  function updateIgnore() {
    $('more-rules').replaceChildren();
    const group = make('div', undefined, 'rule-group'); group.append(make('span', 'Ignore fields', 'muted'));
    const keys = options().keys;
    savedRules.ignoreColumns = savedRules.ignoreColumns.filter(column => !keys.includes(column) && (state.before.headers.includes(column) || state.after.headers.includes(column)));
    const columns = [...new Set([...state.before.headers, ...effectiveAfter().headers])].filter(column => !keys.includes(column));
    for (const column of columns) {
      const label = make('label', undefined, 'choice'); const input = make('input');
      input.type = 'checkbox'; input.name = 'ignore'; input.value = column; input.checked = savedRules.ignoreColumns.includes(column); input.addEventListener('change', () => { invalidate(); updateIgnore(); });
      label.append(input, document.createTextNode(column)); group.append(label);
    }
    $('more-rules').append(group);
    const normalization = make('div', undefined, 'rule-group');
    for (const [id, title] of [['trim-values', 'Trim value whitespace'], ['ignore-case', 'Ignore value case']]) {
      const label = make('label', undefined, 'choice'); const input = make('input');
      input.type = 'checkbox'; input.id = id; input.checked = id === 'trim-values' ? savedRules.trimValues : savedRules.ignoreCase; input.addEventListener('change', invalidate);
      label.append(input, document.createTextNode(title)); normalization.append(label);
    }
    normalization.append(make('span', 'Non-key values only · original text is retained', 'muted'));
    $('more-rules').append(normalization);
    const tolerance = make('details'); tolerance.append(make('summary', 'Numeric absolute tolerances · optional'));
    tolerance.append(make('p', 'Only strict decimal or scientific-notation values participate. Keys, blanks and non-numeric text stay exact. Leave a field empty to disable its tolerance.', 'muted'));
    for (const column of columns.filter(value => !savedRules.ignoreColumns.includes(value))) {
      const label = make('label', undefined, 'choice'); label.append(document.createTextNode(column));
      const input = make('input'); input.type = 'text'; input.name = 'tolerance'; input.columnName = column; input.placeholder = 'e.g. 0.01';
      input.value = savedRules.tolerances.find(item => item.column === column)?.absolute || '';
      input.setAttribute('aria-label', 'Absolute tolerance for ' + column); input.addEventListener('input', invalidate);
      label.append(input); tolerance.append(label);
    }
    $('more-rules').append(tolerance);
  }
  function updateSelectedKeyProfile() {
    let panel = $('selected-key-profile');
    if (!panel) {
      panel = make('section', undefined, 'selected-key-profile'); panel.id = 'selected-key-profile'; panel.setAttribute('aria-live', 'polite');
      $('keys').after(panel);
    }
    panel.hidden = false;
    panel.replaceChildren();
    panel.append(make('h3', 'Selected key tuple quality'));
    const keys = options().keys;
    if (!keys.length) panel.append(make('p', 'Select at least one key to inspect the full tuple.', 'muted'));
    else {
      const profile = C.selectedKeyProfile(state.before, state.after, keys, columnMapping);
      for (const side of ['before', 'after']) {
        panel.append(make('p', `${side === 'before' ? 'Before' : 'After'} tuple: ${JSON.stringify(profile.columns[side])}`, 'tuple-columns'));
        const value = profile[side];
        panel.append(make('p', `${side}: ${value.emptyRows} empty key rows · ${value.distinctNonEmpty} distinct non-empty key groups · ${value.duplicateGroups} duplicate groups / ${value.duplicateRows} rows`));
      }
      panel.append(make('p', 'Counts use the entire selected tuple, with exact original text. Any blank or whitespace-only component makes an empty key row; duplicate rows include every row in repeated non-empty tuples.', 'muted'));
    }
  }
  function updateKeys(requestedKeys, allowDefault = requestedKeys === undefined) {
    const mappingOpen = !!$('column-mapping')?.open, profilesOpen = !!$('key-profiles')?.open;
    $('key-profiles')?.remove();
    if ($('selected-key-profile')) { $('selected-key-profile').replaceChildren(); $('selected-key-profile').hidden = true; }
    $('column-mapping')?.remove();
    $('keys').replaceChildren();
    $('more-rules').replaceChildren();
    $('swap').disabled = !state.before || !state.after;
    $('export-config').disabled = !state.before || !state.after;
    $('import-config').disabled = !state.before || !state.after;
    if (!state.before || !state.after) { $('compare').disabled = true; return; }
    renderMapping(mappingOpen);
    let mapped;
    try { mapped = effectiveAfter(); }
    catch (cause) { $('compare').disabled = true; error(cause.message); return; }
    const common = state.before.headers.filter(column => mapped.headers.includes(column));
    const profiles = make('details', undefined, 'key-profiles'); profiles.id = 'key-profiles'; profiles.open = profilesOpen;
    profiles.append(make('summary', 'Key column profiles · each column separately'));
    profiles.append(make('p', 'Empty counts include blank or whitespace-only cells. Duplicate row counts include all records in repeated non-empty values. Composite key uniqueness may differ.', 'muted'));
    const profileList = make('div'); profiles.append(profileList); $('keys').after(profiles);
    paged(profileList, C.keyProfiles(state.before, mapped), item => {
      const row = make('div', undefined, 'field-frequency'); row.append(make('code', item.column));
      for (const side of ['before', 'after']) { const value = item[side]; row.append(make('span', `${side}: ${value.emptyRows} empty · ${value.duplicateGroups} duplicate groups / ${value.duplicateRows} rows · ${value.unique ? 'unique' : 'not unique'}`)); }
      return row;
    }, 'candidate columns');
    const retained = (requestedKeys || []).filter(column => common.includes(column));
    const useDefault = allowDefault && retained.length === 0;
    const selected = useDefault ? common.slice(0, 1) : retained;
    const ordered = [...selected, ...common.filter(column => !selected.includes(column))];
    ordered.forEach(column => {
      const label = make('label', undefined, 'choice');
      const input = make('input'); input.type = 'checkbox'; input.name = 'key'; input.value = column; input.checked = selected.includes(column);
      input.addEventListener('change', () => { invalidate(); updateIgnore(); updateSelectedKeyProfile(); $('compare').disabled = !options().keys.length; });
      label.append(input, document.createTextNode(column)); $('keys').append(label);
    });
    $('compare').disabled = selected.length === 0;
    updateIgnore();
    updateSelectedKeyProfile();
    if (!common.length) error('No shared columns. Choose files with a common identity column.');
  }
  function parseSource(side, text) {
    const choice = $(side + '-delimiter').value;
    const delimiter = choice === 'auto' ? C.detectDelimiter(text).delimiter : choice;
    return C.parseCSV(text, delimiter);
  }
  function loaded(side, data, name, original) {
    state[side] = data; fileErrors[side] = ''; error('');
    data.name = name;
    if (original !== undefined) originals[side] = original;
    names[side] = name;
    displaySource(side);
    updateKeys();
  }
  function displaySource(side) {
    const data = state[side];
    $(side + '-name').textContent = names[side];
    $(side + '-hint').textContent = `${data.rows.length} records · ${data.headers.length} columns · ${data.delimiter === '\t' ? 'tab' : data.delimiter === ';' ? 'semicolon' : 'comma'}${$(side + '-delimiter').value === 'auto' ? ' (detected)' : ''}`;
  }
  for (const side of ['before', 'after']) {
    const wrapper = make('label', undefined, 'delimiter-wrap'); wrapper.append(document.createTextNode('Separator'));
    const select = make('select', undefined, 'delimiter'); select.id = side + '-delimiter';
    select.setAttribute('aria-label', `${side} file delimiter`);
    for (const [value, title] of [['auto', 'Auto-detect'], [',', 'CSV · comma'], ['\t', 'TSV · tab'], [';', 'CSV · semicolon']]) {
      const option = make('option', title); option.value = value; select.append(option);
    }
    wrapper.append(select); $(side + '-file').closest('label').after(wrapper);
    const card = $(side + '-file').closest('label'); const container = make('div'); card.before(container); container.append(card, wrapper);
    const paste = make('details', undefined, 'paste-panel'); paste.append(make('summary', 'Paste CSV text'));
    const area = make('textarea'); area.id = side + '-paste'; area.rows = 5; area.spellcheck = false;
    area.setAttribute('aria-label', side + ' CSV text'); area.placeholder = 'id,value\n001,example';
    const use = make('button', 'Use pasted text', 'secondary'); use.id = side + '-use-paste';
    use.addEventListener('click', () => {
      generation[side]++; fileErrors[side] = ''; invalidate(); state[side] = null; updateKeys();
      const text = area.value; originals[side] = text; names[side] = side + '-pasted.csv';
      $(side + '-name').textContent = names[side]; $(side + '-file').value = '';
      try { loaded(side, parseSource(side, text), names[side], text); }
      catch (cause) { $(side + '-hint').textContent = 'Pasted text could not be read'; fileErrors[side] = cause.message; showErrors(); }
    });
    paste.append(area, use); container.append(paste);
    card.style.display = 'block'; $(side + '-file').accept = '.csv,.tsv,.txt,text/csv,text/tab-separated-values';
    select.addEventListener('change', () => {
      fileErrors[side] = ''; invalidate(); state[side] = null; updateKeys();
      if (originals[side] === null) return;
      try { loaded(side, parseSource(side, originals[side]), names[side]); }
      catch (cause) { $(side + '-hint').textContent = 'Check the separator'; fileErrors[side] = cause.message; showErrors(); }
    });
    $(side + '-file').addEventListener('change', async event => {
      const file = event.target.files[0]; if (!file) return;
      const token = ++generation[side]; fileErrors[side] = ''; invalidate(); state[side] = null; originals[side] = null; updateKeys();
      $(side + '-name').textContent = file.name; $(side + '-hint').textContent = 'Reading locally…';
      try {
        const text = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer());
        if (token !== generation[side]) return;
        originals[side] = text; names[side] = file.name;
        loaded(side, parseSource(side, text), file.name, text);
      } catch (cause) {
        if (token !== generation[side]) return;
        $(side + '-hint').textContent = 'Could not read this file';
        fileErrors[side] = cause.message; showErrors();
      }
    });
  }
  $('example').addEventListener('click', () => {
    for (const side of ['before', 'after']) { generation[side]++; $(side + '-file').value = ''; $(side + '-delimiter').value = ','; }
    fileErrors.before = ''; fileErrors.after = ''; invalidate(); columnMapping = [];
    const before = 'id,item,stock,price\nSKU-001,Desk lamp,24,38.00\nSKU-002,Notebook,120,8.50\nSKU-003,Canvas bag,36,18.00\nSKU-004,Pencil set,60,6.00';
    const after = 'id,item,stock,price\nSKU-001,Desk lamp,18,38.00\nSKU-002,Notebook,120,9.00\nSKU-004,Pencil set,60,6.00\nSKU-005,Ceramic mug,48,16.00';
    loaded('before', C.parseCSV(before), 'inventory-before.csv', before);
    loaded('after', C.parseCSV(after), 'inventory-after.csv', after);
    run();
  });
  function lineText(rows) { return rows.length ? rows.slice(0, 5).map(row => `L${row.line} (#${row.record})`).join(', ') + (rows.length > 5 ? ` … ${rows.length - 5} more source records` : '') : '—'; }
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
      for (const field of record.fields) { const row = make('tr'); const title = field.beforeColumn && field.afterColumn && field.beforeColumn !== field.afterColumn ? `${field.beforeColumn} ↔ ${field.afterColumn}` : field.column; row.append(make('td', title), showCell(field.before, 'old'), showCell(field.after, 'new')); body.append(row); }
      table.append(body); card.append(table);
    } else if (record.type === 'unresolved') {
      card.append(make('p', record.reason || 'Multiple residual records share this key. Pairing remains unresolved; inspect the original rows below.', 'explanation'));
      for (const side of ['before', 'after']) {
        const rows = make('div'); card.append(rows);
        paged(rows, record[side], row => {
          const evidence = make('div');
          evidence.append(make('div', (side === 'before' ? 'Before' : 'After') + ' · line ' + row.line + ' · record #' + row.record, 'raw-title'));
          evidence.append(make('pre', JSON.stringify(state[side].headers.map((column, index) => [column, row.values[index]]), null, 2), 'raw'));
          return evidence;
        }, side + ' source records');
      }
    } else card.append(make('p', 'All compared fields are equal.', 'explanation'));
    return card;
  }
  function paged(container, items, renderer, label = 'entries', id = '') {
    const size = 100, pages = Math.max(1, Math.ceil(items.length / size));
    let page = 1;
    const body = make('div'), nav = make('div', undefined, 'pagination');
    if (id) nav.id = id;
    const previous = make('button', 'Previous', 'secondary');
    const next = make('button', 'Next', 'secondary');
    if (id) { previous.id = id + '-previous'; next.id = id + '-next'; }
    const status = make('span', undefined, 'muted');
    const number = make('input'); number.type = 'number'; number.min = '1'; number.max = String(pages); number.value = '1';
    number.setAttribute('aria-label', 'Page number for ' + label);
    if (id) number.id = id + '-number';
    const go = make('button', 'Go', 'secondary');
    go.setAttribute('aria-label', 'Go to page for ' + label);
    if (id) go.id = id + '-go';
    nav.append(previous, status, next, number, go); nav.hidden = pages === 1;
    container.replaceChildren(body, nav);
    function draw() {
      body.replaceChildren();
      for (const item of items.slice((page - 1) * size, page * size)) body.append(renderer(item));
      status.textContent = 'Page ' + page + ' of ' + pages + ' · ' + items.length + ' ' + label;
      number.value = String(page); previous.disabled = page === 1; next.disabled = page === pages;
    }
    previous.addEventListener('click', () => { page--; draw(); });
    next.addEventListener('click', () => { page++; draw(); });
    go.addEventListener('click', () => { page = Math.min(pages, Math.max(1, Math.trunc(Number(number.value)) || 1)); draw(); });
    draw();
  }
  function renderRecords() {
    const visible = C.filterRecords(state.result, currentFilter());
    paged($('records'), visible, renderRecord, 'reconciliation entries', 'record-page');
    $('visible-count').textContent = `Showing ${visible.length} of ${state.result.records.length} reconciliation entries · totals above include all entries · unresolved entries may contain multiple records`;
    if (!visible.length) $('records').append(make('p', 'No entries match these filters.', 'muted'));
  }
  function currentFilter() { return { type: $('type-filter')?.value || 'differences', query: $('text-filter')?.value || '', field: $('field-filter')?.value || '' }; }
  function setupFilters() {
    $('filters').replaceChildren(); const type = make('select'); type.id = 'type-filter'; type.setAttribute('aria-label', 'Filter by change type');
    for (const [value, title] of [['differences', 'All differences'], ['all', 'All records'], ['changed', 'Changed'], ['added', 'Added'], ['removed', 'Removed'], ['unresolved', 'Unresolved'], ['unchanged', 'Unchanged']]) {
      const option = make('option', title); option.value = value; type.append(option);
    }
    const query = make('input'); query.type = 'search'; query.id = 'text-filter'; query.placeholder = 'Search keys, columns, or original values…'; query.setAttribute('aria-label', 'Search comparison');
    type.addEventListener('change', renderRecords); query.addEventListener('input', renderRecords);
    const field = make('select'); field.id = 'field-filter'; field.setAttribute('aria-label', 'Filter by field with difference');
    const allFields = make('option', 'All fields'); allFields.value = ''; field.append(allFields);
    const fields = new Set(); for (const record of state.result.records) for (const value of record.fields) fields.add(value.column);
    for (const column of fields) { const option = make('option', column); option.value = column; field.append(option); }
    field.addEventListener('change', renderRecords);
    $('filters').append(type, field, query);
  }
  function download(text, filename, mime) {
    const url = URL.createObjectURL(new Blob([text], { type: mime }));
    const link = make('a'); link.href = url; link.download = filename; document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function setupExports() {
    $('exports').replaceChildren();
    const button = make('button', 'Export visible CSV ↓', 'secondary');
    button.addEventListener('click', () => download(C.exportCSV(state.result, currentFilter()), 'rowdelta-visible.csv', 'text/csv;charset=utf-8'));
    $('exports').append(button);
    const json = make('button', 'Export full JSON ↓', 'secondary');
    json.addEventListener('click', () => download(C.exportJSON(state.result, currentFilter()), 'rowdelta-full.json', 'application/json;charset=utf-8'));
    $('exports').append(json);
  }
  function render() {
    $('results').hidden = false; $('empty').hidden = true; const decision = $('acceptance-output'); if (decision && decision.textContent) decision.textContent = 'Comparison changed. Run acceptance rules again.';
    $('counts').replaceChildren();
    for (const [type, count] of Object.entries(state.result.counts)) {
      const metric = make('div', undefined, 'metric'); metric.append(make('strong', String(count)), make('span', type === 'unresolved' ? 'unresolved groups' : type)); $('counts').append(metric);
    }
    $('diagnostics').replaceChildren();
    const schema = state.result.schema;
    $('schema').hidden = !(schema.added.length || schema.removed.length || schema.reordered);
    $('schema').textContent = `Column structure · Added: ${schema.added.length ? JSON.stringify(schema.added) : 'none'} · Removed: ${schema.removed.length ? JSON.stringify(schema.removed) : 'none'} · Shared column order changed: ${schema.reordered ? 'yes' : 'no'}. Missing columns differ from empty strings.`;
    if (columnMapping.length) { $('schema').hidden = false; $('schema').textContent += ' Explicit source mappings: ' + JSON.stringify(columnMapping); }
    if (state.result.diagnostics.length) {
      const panel = make('details', undefined, 'diagnostic');
      panel.append(make('summary', `${state.result.diagnostics.length} key diagnostics · exact original values in compared fields cancel first; ambiguous rows stay unresolved`));
      const entries = make('div'); panel.append(entries);
      paged(entries, state.result.diagnostics, entry => make('p', `${entry.side} · ${entry.kind} · ${JSON.stringify(entry.key)} · ${lineText(entry.rows)}`), 'key diagnostics');
      $('diagnostics').append(panel);
    }
    let frequencies = $('field-summary');
    if (!frequencies) { frequencies = make('details', undefined, 'schema'); frequencies.id = 'field-summary'; $('filters').before(frequencies); }
    frequencies.replaceChildren(make('summary', 'Field change frequency · full comparison'));
    frequencies.append(make('p', 'Counts include known changed, added and removed entries. Unresolved pairings are excluded. Filters do not alter these totals.', 'muted'));
    const list = make('div'); frequencies.append(list);
    paged(list, C.summarizeFields(state.result), field => {
      const row = make('div', undefined, 'field-frequency');
      row.append(make('code', field.column), make('span', `${field.total} total · ${field.changed} changed · ${field.added} added · ${field.removed} removed`));
      return row;
    }, 'fields');
    setupFilters(); setupExports(); renderRecords(); setupReview(); setupMajor();
  }
  function run() {
    error('');
    try { state.result = C.compare(state.before, state.after, options()); render(); }
    catch (cause) { invalidate(); error(cause.message); }
  }
  $('compare').addEventListener('click', run);
  $('export-config').addEventListener('click', () => {
    try { const text = C.exportConfig(state.before, state.after, options()); error(''); download(text, 'rowdelta-config.json', 'application/json;charset=utf-8'); }
    catch (cause) { error(cause.message); }
  });
  $('import-config').addEventListener('change', async event => {
    const file = event.target.files[0]; if (!file) return;
    const token = ++configGeneration, revision = settingsRevision, before = state.before, after = state.after;
    try {
      const text = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer());
      if (token !== configGeneration) return;
      if (settingsRevision !== revision || state.before !== before || state.after !== after) throw new Error('Sources or rules changed while reading config. Import it again for the current settings.');
      const config = C.importConfig(text, before, after);
      const next = {};
      for (const side of ['before', 'after']) next[side] = C.parseCSV(originals[side], config.delimiters[side]);
      C.importConfig(text, next.before, next.after);
      invalidate(); columnMapping = config.rules.columnMapping;
      Object.assign(savedRules, config.rules);
      for (const side of ['before', 'after']) {
        generation[side]++; $(side + '-delimiter').value = config.delimiters[side];
        state[side] = next[side]; state[side].name = names[side];
        displaySource(side);
      }
      updateKeys(config.rules.keys);
      $('config-status').textContent = 'Configuration imported. Review the restored rules, then compare again.';
    } catch (cause) { error('Config: ' + cause.message); }
    finally { event.target.value = ''; }
  });
  $('swap').addEventListener('click', () => {
    const rules = options();
    const rename = column => columnMapping.find(pair => pair.before === column)?.after || column;
    const reversed = {
      ...rules,
      keys: rules.keys.map(rename),
      ignoreColumns: rules.ignoreColumns.map(rename),
      tolerances: rules.tolerances.map(item => ({ column: rename(item.column), absolute: item.absolute })),
      columnMapping: columnMapping.map(pair => ({ before: pair.after, after: pair.before }))
    };
    try {
      C.mappedHeaders(state.before, state.after, columnMapping);
      C.mappedHeaders(state.after, state.before, reversed.columnMapping);
      if (reversed.keys.length) C.compare({ ...state.after, rows: [] }, { ...state.before, rows: [] }, reversed);
    } catch (cause) {
      error('Cannot swap sources: ' + cause.message);
      return;
    }
    invalidate();
    Object.assign(savedRules, reversed);
    columnMapping = reversed.columnMapping;
    [state.before, state.after] = [state.after, state.before];
    [originals.before, originals.after] = [originals.after, originals.before];
    [names.before, names.after] = [names.after, names.before];
    for (const field of ['delimiter', 'paste']) {
      const before = $('before-' + field), after = $('after-' + field);
      [before.value, after.value] = [after.value, before.value];
    }
    for (const side of ['before', 'after']) {
      generation[side]++;
      $(side + '-file').value = '';
      displaySource(side);
    }
    updateKeys(reversed.keys);
  });
  function setupReview() {
    let panel = $('review-panel');
    if (!panel) {
      panel = make('section', undefined, 'schema');
      panel.id = 'review-panel';
      $('filters').before(panel);
    }
    panel.replaceChildren();
    panel.append(make('h2', 'Local review workbench'));
    panel.append(
      make(
        'p',
        'Value-free summaries across the full comparison. Physical line numbers retain source evidence. Unresolved pairs have unknown field differences.',
        'muted',
      ),
    );
    const mode = make('select');
    mode.id = 'review-mode';
    mode.setAttribute('aria-label', 'Review view');
    for (const item of C.reviewModes) {
      const option = make('option', item.title);
      option.value = item.id;
      mode.append(option);
    }
    const side = make('select');
    side.id = 'review-side';
    side.setAttribute('aria-label', 'Review source side');
    for (const value of ['before', 'after']) {
      const option = make('option', value);
      option.value = value;
      side.append(option);
    }
    const line = make('input');
    line.id = 'review-line';
    line.type = 'number';
    line.min = '1';
    line.value = '2';
    line.setAttribute('aria-label', 'Physical source line');
    const width = make('input');
    width.id = 'review-width';
    width.type = 'number';
    width.min = '0';
    width.value = '1';
    width.setAttribute('aria-label', 'Exact modified field count');
    const key = make('input');
    key.id = 'review-key';
    key.value = '';
    key.placeholder = '["exact-key"]';
    key.setAttribute('aria-label', 'Exact key JSON tuple');
    const run = make('button', 'Run review', 'secondary');
    run.id = 'review-run';
    const output = make('pre');
    output.id = 'review-output';
    output.setAttribute('aria-live', 'polite');
    output.className = 'raw';
    const wrap = (text, control) => {
      const label = make('label', text + ' ');
      label.append(control);
      return label;
    };
    const sideLabel = wrap('Source', side);
    const lineLabel = wrap('Physical line', line);
    const widthLabel = wrap('Modified fields', width);
    const keyLabel = wrap('Exact key tuple (JSON)', key);
    panel.append(wrap('View', mode));
    panel.append(sideLabel);
    panel.append(lineLabel);
    panel.append(widthLabel);
    panel.append(keyLabel);
    panel.append(run, output);
    function draw() {
      sideLabel.hidden = !['line', 'side'].includes(mode.value);
      lineLabel.hidden = mode.value !== 'line';
      widthLabel.hidden = mode.value !== 'width-filter';
      keyLabel.hidden = mode.value !== 'key';
      try {
        const reviewOptions = {};
        reviewOptions.side = side.value;
        reviewOptions.line = Number(line.value);
        reviewOptions.width = Number(width.value);
        reviewOptions.key = mode.value === 'key' ? JSON.parse(key.value) : [];
        output.textContent = JSON.stringify(
          C.review(state.result, state.before, state.after, mode.value, reviewOptions),
          null,
          2,
        );
      } catch {
        output.textContent = 'Invalid review input. Check the selected view and its inputs.';
      }
    }
    run.addEventListener('click', draw);
    mode.addEventListener('change', draw);
    {
      const demo = make('button', 'Review synthetic demo', 'secondary');
      demo.id = 'review-demo';
      demo.addEventListener('click', () => {
        $('example').click();
        Object.assign(savedRules, {
          keys: ['id'],
          ignoreColumns: [],
          trimValues: false,
          ignoreCase: false,
          tolerances: [],
        });
        columnMapping = [];
        updateKeys(['id']);
        $('compare').click();
        const selected = $('review-mode');
        selected.value = 'demo';
        selected.fire ? selected.fire('change') : selected.dispatchEvent(new Event('change'));
      });
      panel.append(demo);
    }
    {
      const save = make('button', 'Download value-free summary ↓', 'secondary');
      save.id = 'review-download';
      save.addEventListener('click', () =>
        download(
          JSON.stringify(C.review(state.result, state.before, state.after, 'summary'), null, 2) +
            '\n',
          'rowdelta-review.json',
          'application/json;charset=utf-8',
        ),
      );
      panel.append(save);
    }
    draw();
  }

  function setupMajor() {
    let panel = $('major-panel');
    if (panel) return;
    panel = make('section', undefined, 'schema'); panel.id = 'major-panel'; $('results').before(panel);
    panel.append(make('h2', 'Acceptance rulebook'));
    panel.append(make('p', 'Edit local JSON rules, import a rulebook, then run against the current comparison. Rule IDs and column names appear in reports; no cell values are exported.', 'muted'));
    const book = make('textarea'); book.id = 'acceptance-book'; book.rows = 12; book.setAttribute('aria-label', 'Acceptance rulebook JSON'); book.value = JSON.stringify(C.acceptanceDemo(), null, 2);
    const output = make('pre'); output.id = 'acceptance-output'; output.className = 'raw'; output.setAttribute('aria-live', 'polite');
    const run = make('button', 'Run acceptance rules', 'secondary'); run.id = 'acceptance-run';
    const execute = () => { try { output.textContent = JSON.stringify(C.acceptance(state.result, state.before, state.after, book.value), null, 2); } catch { output.textContent = 'Invalid rulebook or comparison. No input fragments are displayed.'; } };
    run.addEventListener('click', execute);
    const save = make('button', 'Download rulebook', 'secondary'); save.id = 'acceptance-save';
    save.addEventListener('click', () => { try { download(JSON.stringify(C.rulebook(book.value), null, 2) + '\n', 'rowdelta-rules.json', 'application/json'); } catch { output.textContent = 'Invalid rulebook.'; } });
    const file = make('input'); file.type = 'file'; file.id = 'acceptance-import'; file.accept = '.json,application/json'; file.setAttribute('aria-label', 'Import rulebook');
    file.addEventListener('change', async () => { try { const text = await file.files[0].text(); book.value = JSON.stringify(C.rulebook(text), null, 2); execute(); } catch { output.textContent = 'Invalid rulebook import.'; } });
    const demo = make('button', 'Run rulebook demo', 'secondary'); demo.id = 'acceptance-demo';
    demo.addEventListener('click', () => {
      $('example').click();
      $('before-paste').value = 'id,stock,other\n1,10,a\n2,20,b\n,30,c\n9,90,d\n9,91,e';
      $('before-use-paste').click();
      $('after-paste').value = 'id,stock,other\n1,11,b\n3,30,f\n,30,g\n9,92,h\n9,93,i';
      $('after-use-paste').click();
      Object.assign(savedRules, { keys: ['id'], ignoreColumns: [], trimValues: false, ignoreCase: false, tolerances: [] });
      columnMapping = [];
      updateKeys(['id']);
      $('compare').click();
      book.value = JSON.stringify(C.acceptanceDemo(), null, 2);
      $('acceptance-run').click();
    });
    const importLabel = make('label', 'Import rulebook '); importLabel.append(file);
    panel.append(book, importLabel, run, save, demo, output);
    const decision = make('button', 'Download acceptance decisions', 'secondary'); decision.id = 'acceptance-download'; decision.addEventListener('click', () => { try { download(JSON.stringify(C.acceptance(state.result, state.before, state.after, book.value), null, 2) + '\n', 'rowdelta-acceptance.json', 'application/json'); } catch { output.textContent = 'Invalid rulebook.'; } }); panel.append(decision);
        panel.append(make('h2', 'Cross-run reconciliation snapshots'));
    panel.append(make('p', 'Save a value-free snapshot, then import two snapshot JSON files for an offline count comparison. Different rules or headers produce unknown deltas.', 'muted'));
    const left = make('textarea'); left.id = 'snapshot-before'; left.rows = 10; left.setAttribute('aria-label', 'Before snapshot JSON');
    const right = make('textarea'); right.id = 'snapshot-after'; right.rows = 10; right.setAttribute('aria-label', 'After snapshot JSON');
    const diff = make('pre'); diff.id = 'snapshot-output'; diff.className = 'raw'; diff.setAttribute('aria-live', 'polite');
    for (const [side, target] of [['before', left], ['after', right]]) {
      const input = make('input'); input.id = 'snapshot-import-' + side; input.type = 'file'; input.accept = '.json,application/json'; input.setAttribute('aria-label', 'Import ' + side + ' snapshot');
      input.addEventListener('change', async () => { try { target.value = JSON.stringify(C.loadSnapshot(await input.files[0].text()), null, 2); } catch { diff.textContent = 'Invalid snapshot import.'; } });
      const importLabel = make('label', 'Import ' + side + ' snapshot '); importLabel.append(input);
      panel.append(make('h3', side === 'before' ? 'Earlier reconciliation snapshot' : 'Later reconciliation snapshot'), importLabel, target);
    }
    const capture = make('button', 'Save current snapshot', 'secondary'); capture.id = 'snapshot-save';
    capture.addEventListener('click', () => { try { const text = JSON.stringify(C.reconciliationSnapshot(state.result, state.before, state.after), null, 2) + '\n'; right.value = text; download(text, 'rowdelta-snapshot.json', 'application/json'); } catch { diff.textContent = 'Compare sources first.'; } });
    const compare = make('button', 'Compare snapshots', 'secondary'); compare.id = 'snapshot-compare';
    const minimum = make('input'); minimum.type = 'number'; minimum.min = '0'; minimum.value = '0'; minimum.id = 'snapshot-minimum'; minimum.setAttribute('aria-label', 'Minimum absolute delta'); panel.append(minimum);
    const render = () => { try { diff.textContent = JSON.stringify(C.compareSnapshots(left.value, right.value, { minimumDelta: Number(minimum.value) }), null, 2); } catch { diff.textContent = 'Invalid snapshots or threshold. No input fragments are displayed.'; } };
    compare.addEventListener('click', render);
    const example = make('button', 'Run cross-run demo', 'secondary'); example.id = 'snapshot-demo';
    example.addEventListener('click', () => {
      const a = C.parseCSV('id,amount,stock\n1,10,1\n2,20,1\n,30,1\n9,90,1\n9,91,1');
      const b = C.parseCSV('id,amount,stock\n1,11,2\n3,30,1\n,30,1\n9,90,1\n9,92,1');
      const c = C.parseCSV('id,amount,stock\n1,10,1\n2,20,1\n4,40,1\n,30,1\n,31,1\n9,93,1\n9,94,1');
      left.value = JSON.stringify(C.reconciliationSnapshot(C.compare(a, b, { keys: ['id'] }), a, b), null, 2);
      right.value = JSON.stringify(C.reconciliationSnapshot(C.compare(a, c, { keys: ['id'] }), a, c), null, 2);
      render();
    });
    panel.append(capture, compare, example, diff);
    const saveDiff = make('button', 'Download snapshot differences', 'secondary'); saveDiff.id = 'snapshot-download'; saveDiff.addEventListener('click', () => { try { download(JSON.stringify(C.compareSnapshots(left.value, right.value, { minimumDelta: Number(minimum.value) }), null, 2) + '\n', 'rowdelta-snapshot-diff.json', 'application/json'); } catch { diff.textContent = 'Invalid snapshots.'; } }); panel.append(saveDiff);

  }

  setupMajor();
})();
