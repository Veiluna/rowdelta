'use strict';
(function (root) {
  function parseCSV(source, delimiter = ',') {
    if (typeof source !== 'string') throw new Error('Expected UTF-8 text.');
    if (![',', ';', '\t'].includes(delimiter)) throw new Error('Choose comma, semicolon, or tab as the delimiter.');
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
      } else if (char === delimiter) {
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
    return { headers, rows, delimiter };
  }

  function columnVariants(values, transform) {
    const buckets = new Map();
    for (const group of values.values()) {
      const value = transform(group.value);
      if (!buckets.has(value)) buckets.set(value, []);
      buckets.get(value).push(group);
    }
    return [...buckets].filter(([, variants]) => variants.length > 1).map(([value, variants]) => ({ value, variants }));
  }

  function codePointLength(value) {
    let length = 0;
    for (const _ of value) length++;
    return length;
  }

  function columnQuality(source, column) {
    const index = source.headers.indexOf(column);
    if (index === -1) return null;
    const emptyLines = [], whitespaceLines = [], paddedLines = [], multilineLines = [], leadingZeroLines = [];
    const values = new Map(), lengthCounts = new Map(), lengthRows = [];
    let highestCount = 0;
    for (const row of source.rows) {
      const value = row.values[index];
      if (value === '') {
        emptyLines.push(row.line);
        continue;
      }
      if (!values.has(value)) values.set(value, { value, lines: [] });
      const group = values.get(value);
      group.lines.push(row.line);
      highestCount = Math.max(highestCount, group.lines.length);
      if (/[\r\n]/.test(value)) multilineLines.push(row.line);
      if (/^0[0-9]+$/.test(value)) leadingZeroLines.push(row.line);
      const length = codePointLength(value);
      lengthRows.push({ line: row.line, length });
      lengthCounts.set(length, (lengthCounts.get(length) || 0) + 1);
      const trimmed = value.trim();
      if (trimmed === '') whitespaceLines.push(row.line);
      else if (trimmed !== value) paddedLines.push(row.line);
    }
    const empty = emptyLines.length;
    const nonempty = source.rows.length - empty;
    const lengths = [...lengthCounts].sort(([left], [right]) => left - right)
      .map(([length, count]) => ({ length, count }));
    const duplicates = [...values.values()].filter(group => group.lines.length > 1);
    return { total: source.rows.length, empty, nonempty, emptyLines, whitespaceLines, paddedLines, multilineLines, leadingZeroLines, lengths, lengthRows,
      distinct: values.size, repeatRows: nonempty - values.size, values, duplicates,
      trimGroups: columnVariants(values, value => value.trim()),
      caseGroups: columnVariants(values, value => value.toLowerCase()),
      mostFrequent: [...values.values()].filter(group => group.lines.length === highestCount) };
  }

  function onlyColumnValues(source, other) {
    if (!source || !other) return null;
    return [...source.values.values()].filter(group => !other.values.has(group.value));
  }

  function qualityColumnPairs(before, after, mappings = []) {
    const beforeHeaders = new Set(before?.headers || []);
    const afterHeaders = after?.headers || [];
    const aligned = before && after ? mappedHeaders(before, after, mappings) : afterHeaders;
    const afterNames = new Map(aligned.map((name, index) => [name, afterHeaders[index]]));
    return [...new Set([...beforeHeaders, ...aligned])].map(id => ({
      id, before: beforeHeaders.has(id) ? id : null, after: afterNames.get(id) ?? null
    }));
  }

  function compareColumnQuality(before, after) {
    if (!before || !after) return null;
    const shared = [];
    for (const [value, group] of before.values) {
      if (!after.values.has(value)) continue;
      const left = group.lines.length, right = after.values.get(value).lines.length;
      shared.push({ value, before: left, after: right, delta: right - left });
    }
    shared.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta) || (a.value < b.value ? -1 : Number(a.value > b.value)));
    return { shared };
  }

  function compareEmptyRates(before, after) {
    const ratio = data => data ? { empty: data.empty, total: data.total, rate: data.total > 0 ? data.empty / data.total : null } : null;
    const left = ratio(before), right = ratio(after);
    const hasRows = left && right && left.total > 0 && right.total > 0;
    const delta = hasRows ? (right.empty * left.total - left.empty * right.total) / (left.total * right.total) * 100 : null;
    return { before: left, after: right, delta };
  }

  function qualityEmptyCounters(source) {
    if (!source) return new Map();
    const empty = new Array(source.headers.length).fill(0);
    for (const row of source.rows) {
      for (let index = 0; index < empty.length; index++) {
        if (row.values[index] === '') empty[index]++;
      }
    }
    return new Map(source.headers.map((column, index) => [column, {
      total: source.rows.length, empty: empty[index], nonempty: source.rows.length - empty[index]
    }]));
  }

  function rankEmptyRates(before, after, pairs) {
    const left = qualityEmptyCounters(before), right = qualityEmptyCounters(after);
    return pairs.filter(pair => pair.before !== null && pair.after !== null).map(pair => ({
      ...pair, rate: compareEmptyRates(left.get(pair.before), right.get(pair.after))
    })).sort((a, b) =>
      (b.rate.delta === null ? -1 : Math.abs(b.rate.delta)) -
      (a.rate.delta === null ? -1 : Math.abs(a.rate.delta)) || (a.id < b.id ? -1 : Number(a.id > b.id)));
  }

  function qualityEvidence(before, after, mappings = []) {
    const pairs = qualityColumnPairs(before, after, mappings);
    const left = qualityEmptyCounters(before), right = qualityEmptyCounters(after);
    const availability = (source, column, counters) => {
      const count = counters.get(column);
      if (count) return { column, status: count.total > 0 ? 'available' : 'no-rows', ...count };
      return { column, status: source ? 'missing-column' : 'missing-source', total: null, empty: null, nonempty: null };
    };
    return { schema: 'rowdelta.column-quality/1', toolVersion: '3.49.0', columns: pairs.map(pair => {
      const old = availability(before, pair.before, left), next = availability(after, pair.after, right);
      return {
        before: old,
        after: next,
        emptyRateDelta: compareEmptyRates(left.get(pair.before), right.get(pair.after)).delta
      };
    }) };
  }

  const columnQualityRuleSchema = 'rowdelta.column-quality-rules/1';
  function readQualityRules(input) {
    const book = typeof input === 'string' ? JSON.parse(input) : input;
    if (!book || book.schema !== columnQualityRuleSchema || !Array.isArray(book.rules)) throw new Error('Invalid column-quality rulebook.');
    const pairs = new Set();
    const rules = book.rules.map(rule => {
      if (!rule || typeof rule.before !== 'string' || !rule.before.trim() || typeof rule.after !== 'string' || !rule.after.trim() ||
        !Number.isInteger(rule.maxBasisPoints) || rule.maxBasisPoints < 0 || rule.maxBasisPoints > 10000) {
        throw new Error('Invalid column-quality rule.');
      }
      const { before, after, maxBasisPoints } = rule;
      const key = JSON.stringify([before, after]);
      if (pairs.has(key)) throw new Error('Duplicate column-quality rule.');
      pairs.add(key);
      return { before, after, maxBasisPoints };
    });
    return { schema: columnQualityRuleSchema, rules };
  }

  function assessQualityRules(before, after, input) {
    const { rules } = readQualityRules(input);
    const left = qualityEmptyCounters(before), right = qualityEmptyCounters(after);
    function test(source, counters, column, maxBasisPoints) {
      if (!source) return { status: 'unknown', reason: 'missing-source' };
      const count = counters.get(column);
      if (!count) return { status: 'unknown', reason: 'missing-column' };
      if (!count.total) return { status: 'unknown', reason: 'no-rows', ...count };
      const pass = BigInt(count.empty) * 10000n <= BigInt(count.total) * BigInt(maxBasisPoints);
      return { status: pass ? 'pass' : 'fail', ...count };
    }
    return rules.map(rule => ({
      rule,
      before: test(before, left, rule.before, rule.maxBasisPoints),
      after: test(after, right, rule.after, rule.maxBasisPoints)
    }));
  }

  function compare(before, after, options = {}) {
    const originalAfter = after;
    const columnMapping = options.columnMapping || [];
    after = { ...after, headers: mappedHeaders(before, after, columnMapping) };
    const keys = options.keys || [];
    if (!keys.length || new Set(keys).size !== keys.length || keys.some(key => !before.headers.includes(key) || !after.headers.includes(key))) throw new Error('Choose distinct key columns present in both files.');
    const ignoreColumns = options.ignoreColumns || [];
    if (ignoreColumns.some(column => keys.includes(column))) throw new Error('Key columns cannot be ignored.');
    if (ignoreColumns.some(column => !before.headers.includes(column) && !after.headers.includes(column))) throw new Error('Unknown ignored column.');
    const columns = [...new Set([...before.headers, ...after.headers])].filter(column => !ignoreColumns.includes(column));
    const tolerances = options.tolerances || [];
    const toleranceMap = new Map();
    for (const tolerance of tolerances) {
      if (keys.includes(tolerance.column)) throw new Error('Key columns cannot use numeric tolerance.');
      if (!columns.includes(tolerance.column) || toleranceMap.has(tolerance.column)) throw new Error('Tolerance columns must participate and be unique.');
      const absolute = decimal(String(tolerance.absolute));
      if (!absolute || absolute.coefficient < 0n) throw new Error('Absolute tolerance must be a non-negative decimal.');
      toleranceMap.set(tolerance.column, absolute);
    }
    const schema = {
      before: before.headers, after: after.headers,
      added: after.headers.filter(column => !before.headers.includes(column)),
      removed: before.headers.filter(column => !after.headers.includes(column)),
      reordered: JSON.stringify(before.headers.filter(column => after.headers.includes(column))) !== JSON.stringify(after.headers.filter(column => before.headers.includes(column)))
    };
    const records = [], diagnostics = [];
    function cell(data, row, column) {
      const index = data.headers.indexOf(column);
      return index < 0 ? { present: false } : { present: true, value: row.values[index] };
    }
    function normalize(value) {
      if (options.trimValues) value = value.trim();
      if (options.ignoreCase) value = value.toLowerCase();
      return value;
    }
    function equal(a, b, column) {
      if (a.present !== b.present) return false;
      if (!a.present) return true;
      if (keys.includes(column)) return a.value === b.value;
      const left = normalize(a.value), right = normalize(b.value);
      if (left === right) return true;
      const tolerance = toleranceMap.get(column);
      if (!tolerance) return false;
      const x = decimal(left), y = decimal(right); if (!x || !y) return false;
      const scale = Math.max(x.scale, y.scale, tolerance.scale);
      const difference = x.coefficient * 10n ** BigInt(scale - x.scale) - y.coefficient * 10n ** BigInt(scale - y.scale);
      return (difference < 0n ? -difference : difference) <= tolerance.coefficient * 10n ** BigInt(scale - tolerance.scale);
    }
    function group(data, side) {
      const groups = new Map();
      for (const row of data.rows) {
        const key = keys.map(column => row.values[data.headers.indexOf(column)]);
        if (key.some(value => value.trim() === '')) {
          diagnostics.push({ kind: 'empty-key', side, key, rows: [row] });
          records.push({ type: 'unresolved', key, before: side === 'before' ? [row] : [], after: side === 'after' ? [row] : [], fields: [], reason: 'Empty key: identity is unknown.' });
          continue;
        }
        const id = JSON.stringify(key);
        if (!groups.has(id)) groups.set(id, { key, rows: [] });
        groups.get(id).rows.push(row);
      }
      for (const entry of groups.values()) if (entry.rows.length > 1) diagnostics.push({ kind: 'duplicate-key', side, key: entry.key, rows: entry.rows });
      return groups;
    }
    const left = group(before, 'before'), right = group(after, 'after');
    function emit(type, key, oldRows, newRows) {
      const fields = type === 'unresolved' ? [] : columns.map(column => ({ column, beforeColumn: before.headers.includes(column) ? column : null, afterColumn: after.headers.includes(column) ? (columnMapping.find(pair => pair.before === column)?.after || column) : null, before: oldRows.length ? cell(before, oldRows[0], column) : { present: false }, after: newRows.length ? cell(after, newRows[0], column) : { present: false } })).filter(field => !equal(field.before, field.after, field.column));
      records.push({ type, key, before: oldRows, after: newRows, fields });
    }
    for (const id of new Set([...left.keys(), ...right.keys()])) {
      const a = left.get(id), b = right.get(id);
      const key = (a || b).key;
      const oldRows = [...(a ? a.rows : [])], newRows = [...(b ? b.rows : [])];
      // Cancel only fully identical original values; never infer duplicate pairings.
      const signatures = new Map();
      for (const row of newRows) {
        const signature = JSON.stringify(columns.map(column => cell(after, row, column)));
        if (!signatures.has(signature)) signatures.set(signature, { rows: [], used: 0 });
        signatures.get(signature).rows.push(row);
      }
      const remainingOld = [], used = new Set();
      for (const row of oldRows) {
        const signature = JSON.stringify(columns.map(column => cell(before, row, column)));
        const bucket = signatures.get(signature);
        if (bucket && bucket.used < bucket.rows.length) {
          const match = bucket.rows[bucket.used++]; used.add(match);
          emit('unchanged', key, [row], [match]);
        } else remainingOld.push(row);
      }
      const remainingNew = newRows.filter(row => !used.has(row));
      if (remainingOld.length === 1 && remainingNew.length === 1) {
        const same = columns.every(column => equal(cell(before, remainingOld[0], column), cell(after, remainingNew[0], column), column));
        emit(same ? 'unchanged' : 'changed', key, remainingOld, remainingNew);
      }
      else if (!remainingNew.length) for (const row of remainingOld) emit('removed', key, [row], []);
      else if (!remainingOld.length) for (const row of remainingNew) emit('added', key, [], [row]);
      else emit('unresolved', key, remainingOld, remainingNew);
    }
    const counts = { added: 0, removed: 0, changed: 0, unchanged: 0, unresolved: 0 };
    for (const record of records) counts[record.type]++;
    return { rules: { keys, ignoreColumns, columnMapping: columnMapping.map(pair => ({ before: pair.before, after: pair.after })), tolerances: tolerances.map(item => ({ column: item.column, absolute: String(item.absolute) })), trimValues: !!options.trimValues, ignoreCase: !!options.ignoreCase, keyNormalization: 'none', duplicateMatching: 'raw-compared-fields' }, schema, sources: { before: { name: before.name ?? null, headers: before.headers, rows: before.rows.length, delimiter: before.delimiter }, after: { name: after.name ?? null, headers: originalAfter.headers, rows: after.rows.length, delimiter: after.delimiter } }, records, counts, diagnostics };
  }
  function filterRecords(result, filter = {}) {
    const type = filter.type || 'differences';
    const query = (filter.query || '').toLowerCase();
    return result.records.filter(record => {
      const matchesType = type === 'all' || (type === 'differences' ? record.type !== 'unchanged' : record.type === type);
      const values = [...record.key, ...result.schema.before, ...result.schema.after, ...record.before.flatMap(row => row.values), ...record.after.flatMap(row => row.values)];
      const matchesField = !filter.field || record.fields.some(field => field.column === filter.field);
      return matchesType && matchesField && (!query || values.some(value => value.toLowerCase().includes(query)));
    });
  }
  function exportCSV(result, filter = {}) {
    const rows = [['type', 'key', 'field', 'before_present', 'before', 'after_present', 'after', 'before_record', 'before_line', 'after_record', 'after_line', 'note', 'before_column', 'after_column']];
    function output(record, field, beforeRow, afterRow, note = '') {
      const beforeColumn = field.beforeColumn ?? (field.before.present ? field.column : '');
      const afterColumn = field.afterColumn ?? (field.after.present ? field.column : '');
      rows.push([record.type, JSON.stringify(record.key), field.column, String(field.before.present), field.before.value ?? '', String(field.after.present), field.after.value ?? '', beforeRow?.record ?? '', beforeRow?.line ?? '', afterRow?.record ?? '', afterRow?.line ?? '', note, beforeColumn, afterColumn]);
    }
    for (const record of filterRecords(result, filter)) {
      if (record.type === 'unresolved') {
        for (const side of ['before', 'after']) for (const row of record[side]) {
          result.sources[side].headers.forEach((column, index) => output(record, { column, before: side === 'before' ? { present: true, value: row.values[index] } : { present: false }, after: side === 'after' ? { present: true, value: row.values[index] } : { present: false } }, side === 'before' ? row : undefined, side === 'after' ? row : undefined, 'Unresolved identity; all original source fields are included, even ignored fields; rows are not paired.'));
        }
      } else {
        const fields = record.fields.length ? record.fields : [...new Set([...result.schema.before, ...result.schema.after])].filter(column => !result.rules.ignoreColumns.includes(column)).map(column => {
          const field = { column };
          for (const side of ['before', 'after']) {
            const index = result.schema[side].indexOf(column);
            field[side] = index < 0 || !record[side].length ? { present: false } : { present: true, value: record[side][0].values[index] };
            field[side + 'Column'] = index < 0 ? null : (side === 'after' ? result.sources.after.headers[index] : column);
          }
          return field;
        });
        for (const field of fields) output(record, field, record.before[0], record.after[0]);
      }
    }
    function escape(value) {
      let text = String(value);
      if (/^[\s\uFEFF]*[=+@-]|^[\t\r\n]/u.test(text)) text = "'" + text;
      return '"' + text.replace(/"/g, '""') + '"';
    }
    return '\uFEFF' + rows.map(row => row.map(escape).join(',')).join('\r\n') + '\r\n';
  }
  function exportJSON(result, filter = {}) {
    const report = {
      tool: 'RowDelta', toolVersion: '3.49.0', formatVersion: 1,
      scope: { kind: 'full', includesUnchanged: true, includesUnresolved: true, entryCount: result.records.length, visibleEntryCount: filterRecords(result, filter).length, viewFilter: { type: filter.type || 'differences', field: filter.field || null, searchActive: !!filter.query } },
      parsing: { encoding: 'UTF-8', values: 'strings', blankLines: 'ignored', lineNumbers: 'physical-1-based', recordNumbers: 'data-records-1-based', formulas: 'original-text' },
      rules: result.rules, sources: result.sources, schema: result.schema, counts: result.counts, diagnostics: result.diagnostics, records: result.records
    };
    return JSON.stringify(report, null, 2) + '\n';
  }
  function detectDelimiter(source) {
    function width(delimiter) {
      let quoted = false, fields = 1, touched = false;
      for (let index = 0; index < source.length; index++) {
        const char = source[index];
        if (char === '"') { if (quoted && source[index + 1] === '"') index++; else quoted = !quoted; touched = true; }
        else if (!quoted && (char === '\r' || char === '\n')) { if (touched) break; }
        else if (!quoted && char === delimiter) { fields++; touched = true; }
        else if (char !== '\uFEFF') touched = true;
      }
      return fields;
    }
    const candidates = [',', ';', '\t'].map(delimiter => {
      try { return { delimiter, width: width(delimiter), data: parseCSV(source, delimiter) }; }
      catch (error) { return { delimiter, width: width(delimiter), error }; }
    });
    const valid = candidates.filter(candidate => candidate.data && candidate.data.headers.length > 1);
    if (valid.length > 1) throw new Error('Ambiguous delimiter. Choose comma, semicolon, or tab explicitly.');
    if (valid.length === 1) return { delimiter: valid[0].delimiter, singleColumn: false };
    const widest = candidates.reduce((best, candidate) => candidate.width > best.width ? candidate : best);
    if (widest.width > 1 || !widest.data) throw new Error('Could not detect delimiter. ' + widest.error.message);
    return { delimiter: ',', singleColumn: true };
  }
  function summarizeFields(result) {
    const columns = [...new Set([...result.schema.before, ...result.schema.after])].filter(column => !result.rules.ignoreColumns.includes(column));
    const summary = new Map(columns.map(column => [column, { column, changed: 0, added: 0, removed: 0, total: 0 }]));
    for (const record of result.records) {
      if (!['changed', 'added', 'removed'].includes(record.type)) continue;
      for (const field of record.fields) { const entry = summary.get(field.column); entry[record.type]++; entry.total++; }
    }
    return [...summary.values()].sort((a, b) => b.total - a.total);
  }
  function mappedHeaders(before, after, mappings = []) {
    const left = new Set(), right = new Set();
    for (const pair of mappings) {
      if (!before.headers.includes(pair.before) || !after.headers.includes(pair.after) || left.has(pair.before) || right.has(pair.after)) throw new Error('Column mapping must be one-to-one and refer to existing source headers.');
      left.add(pair.before); right.add(pair.after);
    }
    const headers = after.headers.map(column => mappings.find(pair => pair.after === column)?.before || column);
    if (new Set(headers).size !== headers.length) throw new Error('Column mapping collision. Every source column must retain a distinct identity.');
    return headers;
  }
  function decimal(text) {
    if (text.length > 1024 || !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(text)) return null;
    const [mantissa, exponent = '0'] = text.toLowerCase().split('e');
    if (Math.abs(Number(exponent)) > 1000) return null;
    const parts = mantissa.replace(/^[+-]/, '').split('.');
    const coefficient = BigInt(parts.join('')) * (mantissa.startsWith('-') ? -1n : 1n);
    return { coefficient, scale: (parts[1]?.length || 0) - Number(exponent) };
  }
  function keyProfiles(before, after) {
    function profile(data, column) {
      const index = data.headers.indexOf(column), counts = new Map();
      let emptyRows = 0;
      for (const row of data.rows) { const value = row.values[index]; if (!value.trim()) emptyRows++; else counts.set(value, (counts.get(value) || 0) + 1); }
      const duplicates = [...counts.values()].filter(count => count > 1);
      return { rows: data.rows.length, emptyRows, duplicateGroups: duplicates.length, duplicateRows: duplicates.reduce((total, count) => total + count, 0), distinctNonEmpty: counts.size, unique: !emptyRows && !duplicates.length };
    }
    return before.headers.filter(column => after.headers.includes(column)).map(column => ({ column, before: profile(before, column), after: profile(after, column) }));
  }
  function selectedKeyProfile(before, after, keys, columnMapping = []) {
    const headers = mappedHeaders(before, after, columnMapping);
    if (!Array.isArray(keys) || !keys.length || new Set(keys).size !== keys.length || keys.some(key => !before.headers.includes(key) || !headers.includes(key))) throw new Error('Choose distinct key columns present in both files.');
    const columns = { before: [...keys], after: keys.map(key => after.headers[headers.indexOf(key)]) };
    function profile(data, names) {
      const indices = names.map(name => data.headers.indexOf(name)), counts = new Map();
      let emptyRows = 0;
      for (const row of data.rows) {
        const tuple = indices.map(index => row.values[index]);
        if (tuple.some(value => !value.trim())) { emptyRows++; continue; }
        const identity = JSON.stringify(tuple);
        counts.set(identity, (counts.get(identity) || 0) + 1);
      }
      const duplicates = [...counts.values()].filter(count => count > 1);
      return { rows: data.rows.length, emptyRows, distinctNonEmpty: counts.size, duplicateGroups: duplicates.length, duplicateRows: duplicates.reduce((total, count) => total + count, 0), unique: !emptyRows && !duplicates.length };
    }
    return { columns, before: profile(before, columns.before), after: profile(after, columns.after) };
  }
  function exportConfig(before, after, options) {
    const validated = compare({ ...before, rows: [] }, { ...after, rows: [] }, options).rules;
    const rules = {};
    for (const name of ['keys', 'ignoreColumns', 'trimValues', 'ignoreCase', 'tolerances', 'columnMapping']) rules[name] = validated[name];
    return JSON.stringify({ tool: 'RowDelta', kind: 'comparison-config', formatVersion: 1, headers: { before: before.headers, after: after.headers }, delimiters: { before: before.delimiter, after: after.delimiter }, rules }, null, 2) + '\n';
  }
  function importConfig(text, before, after) {
    const config = JSON.parse(text);
    function shape(value, names, label) {
      if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).length !== names.length || names.some(name => !Object.prototype.hasOwnProperty.call(value, name))) throw new Error('Unsupported ' + label + ' fields.');
    }
    function strings(value, label) {
      if (!Array.isArray(value) || value.some(item => typeof item !== 'string' || !item.trim()) || new Set(value).size !== value.length) throw new Error('Invalid ' + label + ' list.');
    }
    shape(config, ['tool', 'kind', 'formatVersion', 'headers', 'delimiters', 'rules'], 'config');
    if (config.tool !== 'RowDelta' || config.kind !== 'comparison-config' || config.formatVersion !== 1) throw new Error('Unsupported RowDelta configuration format.');
    shape(config.headers, ['before', 'after'], 'header'); shape(config.delimiters, ['before', 'after'], 'delimiter');
    for (const side of ['before', 'after']) {
      strings(config.headers[side], side + ' headers');
      const source = side === 'before' ? before : after;
      if (JSON.stringify(config.headers[side]) !== JSON.stringify(source.headers)) throw new Error('Config ' + side + ' headers do not match the loaded source names and order.');
      if (![',', ';', '\t'].includes(config.delimiters[side])) throw new Error('Invalid source delimiter.');
    }
    shape(config.rules, ['keys', 'ignoreColumns', 'trimValues', 'ignoreCase', 'tolerances', 'columnMapping'], 'rule');
    const rules = config.rules; strings(rules.keys, 'key'); strings(rules.ignoreColumns, 'ignored column');
    if (typeof rules.trimValues !== 'boolean' || typeof rules.ignoreCase !== 'boolean') throw new Error('Normalization flags must be booleans.');
    if (!Array.isArray(rules.tolerances) || !Array.isArray(rules.columnMapping)) throw new Error('Invalid tolerance or mapping list.');
    for (const item of rules.tolerances) { shape(item, ['column', 'absolute'], 'tolerance'); if (typeof item.column !== 'string' || typeof item.absolute !== 'string') throw new Error('Invalid numeric tolerance.'); }
    for (const item of rules.columnMapping) { shape(item, ['before', 'after'], 'mapping'); if (typeof item.before !== 'string' || typeof item.after !== 'string') throw new Error('Invalid column mapping.'); }
    const sanitized = JSON.parse(exportConfig(before, after, rules));
    sanitized.delimiters = { before: config.delimiters.before, after: config.delimiters.after };
    return sanitized;
  }
  const reviewModes = [
    { id: 'types', title: 'Change type totals' },
    { id: 'shares', title: 'Status proportions' },
    { id: 'index', title: 'Matched physical line index' },
    { id: 'line', title: 'Locate a physical source line' },
    { id: 'field-cross', title: 'Known field changes by status' },
    { id: 'cochange', title: 'Field co-change matrix' },
    { id: 'widths', title: 'Modified field count distribution' },
    { id: 'width-filter', title: 'Filter exact modification width' },
    { id: 'side', title: 'Entries with source-side evidence' },
    { id: 'key', title: 'Exact selected key tuple lookup' },
    { id: 'blanks', title: 'Blank key component diagnostics' },
    { id: 'residual', title: 'Unresolved residual group sizes' },
    { id: 'mapping', title: 'Selected key mapping audit' },
    { id: 'unmapped', title: 'Unmatched source columns' },
    { id: 'density', title: 'Source column blank density' },
    { id: 'distinct', title: 'Exact nonblank distinct counts' },
    { id: 'buckets', title: 'Value-free frequency buckets' },
    { id: 'demo', title: 'One-click synthetic review summary' },
    { id: 'summary', title: 'Download value-free review summary' },
  ];
  function review(result, before, after, mode, options = {}) {
    if (!reviewModes.some((item) => item.id === mode)) throw new Error('Unknown review view.');
    const known = result.records.filter((record) => record.type !== 'unresolved');
    const changed = known.filter((record) => record.type === 'changed');
    const index = (record) => ({
      type: record.type,
      beforeLines: record.before.map((row) => row.line),
      afterLines: record.after.map((row) => row.line),
      changedFields: record.type === 'unresolved' ? null : record.fields.length,
    });
    const fields = [
      ...new Set(known.flatMap((record) => record.fields.map((field) => field.column))),
    ].sort();
    const items = [];
    const report = {
      mode,
      scope:
        'Full comparison; entry counts are reconciliation entries, not source rows. Unresolved fields are unknown. No cell or key values are included.',
      items,
    };
    if (mode === 'types' || mode === 'shares')
      for (const [type, entries] of Object.entries(result.counts))
        items.push({
          type,
          entries,
          ...(mode === 'shares'
            ? {
                denominator: result.records.length,
                fraction: result.records.length ? entries / result.records.length : null,
              }
            : {}),
        });
    if (mode === 'index') for (const record of result.records) items.push(index(record));
    if (mode === 'line') {
      if (
        !['before', 'after'].includes(options.side || 'before') ||
        !Number.isInteger(Number(options.line)) ||
        Number(options.line) < 1
      )
        throw new Error('Choose a source and a positive physical line.');
      for (const record of result.records)
        if (record[options.side || 'before'].some((row) => row.line === Number(options.line)))
          items.push(index(record));
    }
    if (mode === 'field-cross')
      for (const column of fields)
        items.push({
          column,
          ...Object.fromEntries(
            ['changed', 'added', 'removed'].map((type) => [
              type,
              known.filter(
                (record) =>
                  record.type === type && record.fields.some((field) => field.column === column),
              ).length,
            ]),
          ),
        });
    if (mode === 'cochange') {
      const pairs = new Map();
      for (const record of changed) {
        const columns = record.fields.map((field) => field.column).sort();
        for (let i = 0; i < columns.length; i++)
          for (let j = i + 1; j < columns.length; j++) {
            const pair = [columns[i], columns[j]],
              id = JSON.stringify(pair);
            if (!pairs.has(id)) pairs.set(id, { fields: pair, entries: 0 });
            pairs.get(id).entries++;
          }
      }
      for (const id of [...pairs.keys()].sort()) items.push(pairs.get(id));
    }
    if (mode === 'widths')
      for (const width of [...new Set(changed.map((record) => record.fields.length))].sort(
        (a, b) => a - b,
      ))
        items.push({
          width,
          entries: changed.filter((record) => record.fields.length === width).length,
        });
    if (mode === 'width-filter') {
      if (!Number.isInteger(Number(options.width)) || Number(options.width) < 0)
        throw new Error('Width must be a non-negative integer.');
      for (const record of changed)
        if (record.fields.length === Number(options.width)) items.push(index(record));
    }
    if (mode === 'side') {
      if (!['before', 'after'].includes(options.side || 'before'))
        throw new Error('Choose before or after.');
      for (const record of result.records)
        if (record[options.side || 'before'].length) items.push(index(record));
    }
    if (mode === 'key') {
      if (
        !Array.isArray(options.key) ||
        options.key.length !== result.rules.keys.length ||
        options.key.some((value) => typeof value !== 'string')
      )
        throw new Error('Enter an exact JSON array of key strings in selected key order.');
      for (const record of result.records)
        if (JSON.stringify(record.key) === JSON.stringify(options.key)) items.push(index(record));
    }
    if (mode === 'blanks')
      for (const side of ['before', 'after']) {
        const data = side === 'before' ? before : after;
        const columns = result.rules.keys.map((column) =>
          side === 'before'
            ? column
            : result.rules.columnMapping.find((pair) => pair.before === column)?.after || column,
        );
        for (const column of columns)
          items.push({
            side,
            column,
            blankRows: data.rows.filter(
              (row) => row.values[data.headers.indexOf(column)].trim() === '',
            ).length,
            denominator: data.rows.length,
          });
      }
    if (mode === 'residual')
      for (const record of result.records)
        if (record.type === 'unresolved')
          items.push({
            ...index(record),
            beforeRows: record.before.length,
            afterRows: record.after.length,
          });
    if (mode === 'mapping')
      for (const column of result.rules.keys)
        items.push({
          before: column,
          after: result.rules.columnMapping.find((pair) => pair.before === column)?.after || column,
          exactKeyText: true,
        });
    if (mode === 'unmapped')
      for (const side of ['before', 'after'])
        for (const column of result.schema[side === 'before' ? 'removed' : 'added'])
          items.push({ side, column });
    if (['density', 'distinct', 'buckets'].includes(mode))
      for (const [side, data] of [
        ['before', before],
        ['after', after],
      ])
        for (let i = 0; i < data.headers.length; i++) {
          const values = data.rows.map((row) => row.values[i]);
          const nonempty = values.filter((value) => value.trim() !== '');
          if (mode === 'density')
            items.push({
              side,
              column: data.headers[i],
              blankRows: values.length - nonempty.length,
              denominator: values.length,
              rate: values.length ? (values.length - nonempty.length) / values.length : null,
            });
          if (mode === 'distinct')
            items.push({
              side,
              column: data.headers[i],
              nonemptyRows: nonempty.length,
              distinctNonempty: new Set(nonempty).size,
              comparison: 'exact original nonblank text',
            });
          if (mode === 'buckets') {
            const counts = new Map();
            for (const value of nonempty) counts.set(value, (counts.get(value) || 0) + 1);
            items.push({
              side,
              column: data.headers[i],
              singletons: [...counts.values()].filter((n) => n === 1).length,
              repeated2to4: [...counts.values()].filter((n) => n >= 2 && n <= 4).length,
              repeated5plus: [...counts.values()].filter((n) => n >= 5).length,
              denominator: counts.size,
            });
          }
        }
    if (mode === 'demo' || mode === 'summary')
      items.push({
        entries: result.records.length,
        counts: { ...result.counts },
        knownDifferenceFields: fields.length,
        unresolvedEntries: result.counts.unresolved,
        sourceRows: { before: before.rows.length, after: after.rows.length },
      });
    return report;
  }

  const acceptanceSpecs = [{"kind": "max-unresolved", "args": []}, {"kind": "max-added", "args": []}, {"kind": "max-removed", "args": []}, {"kind": "max-changed", "args": []}, {"kind": "min-unchanged", "args": []}, {"kind": "max-field-changes", "args": ["column"]}, {"kind": "max-blank-keys", "args": ["side"]}, {"kind": "max-duplicate-groups", "args": ["side"]}, {"kind": "max-wide-changes", "args": ["width"]}];
  function rulebook(value) {
    const book = typeof value === 'string' ? JSON.parse(value) : value;
    const exact = (item, names) => item && typeof item === 'object' && !Array.isArray(item) && Object.keys(item).sort().join('|') === names.sort().join('|');
    if (!exact(book, ['schema', 'rules']) || book.schema !== 'rowdelta.rules/1' || !Array.isArray(book.rules) || !book.rules.length) throw new Error('Invalid rulebook.');
    const ids = new Set();
    for (const item of book.rules) {
      const spec = acceptanceSpecs.find(entry => entry.kind === item.kind);
      if (!spec || !exact(item, ['id', 'kind', 'limit', ...spec.args]) || typeof item.id !== 'string' || !item.id.trim() || ids.has(item.id) || !Number.isSafeInteger(item.limit) || item.limit < 0) throw new Error('Invalid acceptance rule.');
      ids.add(item.id);
      if (spec.args.includes('side') && !['before', 'after'].includes(item.side)) throw new Error('Invalid source side.');
      if (spec.args.includes('column') && (typeof item.column !== 'string' || !item.column)) throw new Error('Invalid column.');
      if (spec.args.includes('width') && (!Number.isSafeInteger(item.width) || item.width < 1)) throw new Error('Invalid width.');
    }
    return JSON.parse(JSON.stringify(book));
  }
  function acceptance(result, before, after, value) {
    if (!result) throw new Error('Compare sources first.');
    const book = rulebook(value);
    const quality = selectedKeyProfile(before, after, result.rules.keys, result.rules.columnMapping);
    const fields = summarizeFields(result);
    const checks = book.rules.map(rule => {
      let observed;
      if (rule.kind === 'max-unresolved') observed = result.counts['unresolved'];
      if (rule.kind === 'max-added') observed = result.counts['added'];
      if (rule.kind === 'max-removed') observed = result.counts['removed'];
      if (rule.kind === 'max-changed') observed = result.counts['changed'];
      if (rule.kind === 'min-unchanged') observed = result.counts['unchanged'];
      if (rule.kind === 'max-field-changes') observed = fields.find(item => item.column === rule.column)?.changed;
      if (rule.kind === 'max-blank-keys') observed = quality[rule.side].emptyRows;
      if (rule.kind === 'max-duplicate-groups') observed = quality[rule.side].duplicateGroups;
      if (rule.kind === 'max-wide-changes') observed = result.records.filter(item => item.type === 'changed' && item.fields.length >= rule.width).length;
      const minimum = rule.kind === 'min-unchanged';
      return { rule, observed: observed ?? null, status: observed === undefined ? 'unknown' : (minimum ? observed >= rule.limit : observed <= rule.limit) ? 'pass' : 'fail' };
    });
    return { schema: 'rowdelta.acceptance/1', toolVersion: '3.49.0', scope: 'Current comparison; counts do not certify production correctness.', status: checks.some(item => item.status === 'fail') ? 'fail' : checks.some(item => item.status === 'unknown') ? 'unknown' : 'pass', checks };
  }
  function acceptanceDemo() {
    return { schema: 'rowdelta.rules/1', rules: [{"id": "budget-max-unresolved", "kind": "max-unresolved", "limit": 0}, {"id": "budget-max-added", "kind": "max-added", "limit": 0}, {"id": "budget-max-removed", "kind": "max-removed", "limit": 0}, {"id": "budget-max-changed", "kind": "max-changed", "limit": 0}, {"id": "budget-min-unchanged", "kind": "min-unchanged", "limit": 100}, {"id": "budget-max-field-changes", "kind": "max-field-changes", "limit": 0, "column": "stock"}, {"id": "budget-max-blank-keys", "kind": "max-blank-keys", "limit": 0, "side": "before"}, {"id": "budget-max-duplicate-groups", "kind": "max-duplicate-groups", "limit": 0, "side": "before"}, {"id": "budget-max-wide-changes", "kind": "max-wide-changes", "limit": 0, "width": 1}] };
  }
  const snapshotMetrics = ["statuses", "fields", "blank-lines", "unmapped", "key-quality", "widths", "cochange"];
  function plain(value) { return value !== null && typeof value === 'object' && !Array.isArray(value); }
  function safeCounter(value) { return Number.isSafeInteger(value) && value >= 0; }
  function canonical(value) {
    if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
    if (plain(value)) return '{' + Object.keys(value).sort().map(key => JSON.stringify(key) + ':' + canonical(value[key])).join(',') + '}';
    return JSON.stringify(value);
  }
  function reconciliationSnapshot(result, before, after) {
    if (!result) throw new Error('Compare sources first.');
    const metrics = { statuses: Object.entries(result.counts).map(([key, count]) => ({ identity: [key], count })) };
    metrics.fields = summarizeFields(result).map(row => ({ identity: [row.column], count: row.changed }));
    metrics['blank-lines'] = result.diagnostics.filter(row => row.kind === 'empty-key').flatMap(row => row.rows.map(source => ({ identity: [row.side, String(source.line)], count: 1 })));
    metrics.unmapped = [...result.schema.removed.map(name => ({ identity: ['before', name], count: 1 })), ...result.schema.added.map(name => ({ identity: ['after', name], count: 1 }))];
    const quality = selectedKeyProfile(before, after, result.rules.keys, result.rules.columnMapping); metrics['key-quality'] = ['before', 'after'].flatMap(side => ['duplicateGroups', 'duplicateRows', 'emptyRows', 'distinctNonEmpty'].map(name => ({ identity: [side, name], count: quality[side][name] })));
    metrics.widths = review(result, before, after, 'widths').items.map(row => ({ identity: [String(row.width)], count: row.entries }));
    metrics.cochange = review(result, before, after, 'cochange').items.map(row => ({ identity: row.fields, count: row.entries }));
    return { schema: 'rowdelta.snapshot/1', toolVersion: '3.49.0', semantics: JSON.parse(JSON.stringify({ rules: result.rules, headers: { before: before.headers, after: after.headers } })), metrics };
  }
  function loadSnapshot(value) {
    const item = typeof value === 'string' ? JSON.parse(value) : value;
    const keys = ['schema', 'toolVersion', 'semantics', 'metrics'];
    if (!plain(item) || Object.keys(item).sort().join('|') !== keys.sort().join('|') || item.schema !== 'rowdelta.snapshot/1' || typeof item.toolVersion !== 'string' || !plain(item.metrics) || !plain(item.semantics) || Object.keys(item.semantics).sort().join('|') !== 'headers|rules') throw new Error('Invalid snapshot.');
    const headers = item.semantics.headers;
    if (!plain(headers) || Object.keys(headers).sort().join('|') !== 'after|before' || ['before', 'after'].some(side => !Array.isArray(headers[side]) || headers[side].some(name => typeof name !== 'string' || !name.trim()) || new Set(headers[side]).size !== headers[side].length)) throw new Error('Invalid snapshot headers.');
    const empty = side => ({ headers: headers[side], rows: [], delimiter: ',' });
    const parsed = compare(empty('before'), empty('after'), item.semantics.rules);
    const normalized = parsed.rules;
    const columns = [...new Set([...parsed.schema.before, ...parsed.schema.after])].filter(column => !normalized.ignoreColumns.includes(column));
    if (canonical(normalized) !== canonical(item.semantics.rules)) throw new Error('Invalid snapshot rules.');
    if (!Array.isArray(item.metrics.statuses) || Object.keys(item.metrics).some(name => !snapshotMetrics.includes(name))) throw new Error('Unsupported snapshot metrics.');
    for (const [name, rows] of Object.entries(item.metrics)) {
      if (!Array.isArray(rows)) throw new Error('Invalid metric rows.');
      const seen = new Set();
      for (const row of rows) {
        if (!plain(row) || Object.keys(row).sort().join('|') !== 'count|identity' || !Array.isArray(row.identity) || !row.identity.length || row.identity.some(v => typeof v !== 'string') || !safeCounter(row.count) || seen.has(canonical(row.identity))) throw new Error('Invalid metric counter.');
        seen.add(canonical(row.identity));
        if (name === 'fields' && (row.identity.length !== 1 || !columns.includes(row.identity[0]))) throw new Error('Invalid field identity.');
        if (name === 'blank-lines' && (row.identity.length !== 2 || !['before', 'after'].includes(row.identity[0]) || !/^[1-9][0-9]*$/.test(row.identity[1]) || !Number.isSafeInteger(Number(row.identity[1])) || row.count !== 1)) throw new Error('Invalid source line.');
        if (name === 'unmapped' && (row.identity.length !== 2 || !['before', 'after'].includes(row.identity[0]) || !parsed.schema[row.identity[0] === 'before' ? 'removed' : 'added'].includes(row.identity[1]) || row.count !== 1)) throw new Error('Invalid unmatched column.');
        if (name === 'key-quality' && (row.identity.length !== 2 || !['before', 'after'].includes(row.identity[0]) || !['duplicateGroups', 'duplicateRows', 'emptyRows', 'distinctNonEmpty'].includes(row.identity[1]))) throw new Error('Invalid key quality identity.');
        if (name === 'widths' && (row.identity.length !== 1 || !/^[1-9][0-9]*$/.test(row.identity[0]) || !Number.isSafeInteger(Number(row.identity[0])))) throw new Error('Invalid width.');
        if (name === 'cochange' && (row.identity.length !== 2 || row.identity[0] >= row.identity[1] || row.identity.some(column => !columns.includes(column)))) throw new Error('Invalid cochange pair.');
      }
      if (name === 'statuses' && (rows.length !== 5 || rows.some(row => row.identity.length !== 1 || !['added', 'removed', 'changed', 'unchanged', 'unresolved'].includes(row.identity[0])))) throw new Error('Invalid status counters.');
    }
    const status = Object.fromEntries(item.metrics.statuses.map(row => [row.identity[0], row.count]));
    if (!safeCounter(Object.values(status).reduce((sum, value) => sum + value, 0))) throw new Error('Status total exceeds exact counter range.');
    const oneSided = new Set([...parsed.schema.added, ...parsed.schema.removed].filter(column => !normalized.ignoreColumns.includes(column)));
    if (oneSided.size && status.unchanged) throw new Error('Unchanged entries contradict participating one-sided columns.');
    if (item.metrics.fields?.some(row => oneSided.has(row.identity[0]) && row.count !== status.changed)) throw new Error('One-sided field count contradicts changed entries.');
    const maximumWidth = columns.length - normalized.keys.length; if (!maximumWidth && status.changed) throw new Error('Changed entries need a participating non-key field.');
    const fields = item.metrics.fields; if (fields) { if (fields.length !== columns.length || fields.some(row => row.count > status.changed || normalized.keys.includes(row.identity[0]) && row.count !== 0)) throw new Error('Field counts contradict changed entries.'); const total = fields.reduce((sum, row) => sum + BigInt(row.count), 0n); if (total < BigInt(status.changed) || total > BigInt(status.changed) * BigInt(maximumWidth)) throw new Error('Impossible field change total.'); }
    const blanks = item.metrics['blank-lines']; if (blanks && blanks.length > status.unresolved) throw new Error('Blank source rows exceed unresolved entries.');
    if (item.metrics.unmapped) { const expected = [...parsed.schema.removed.map(name => ['before', name]), ...parsed.schema.added.map(name => ['after', name])]; if (canonical(item.metrics.unmapped.map(row => row.identity).sort((a, b) => canonical(a).localeCompare(canonical(b)))) !== canonical(expected.sort((a, b) => canonical(a).localeCompare(canonical(b))))) throw new Error('Unmatched inventory is incomplete.'); }
    const quality = item.metrics['key-quality']; if (quality) { if (quality.length !== 8) throw new Error('Incomplete source key quality.'); let empty = 0, duplicateGroups = 0; for (const side of ['before', 'after']) { const q = Object.fromEntries(quality.filter(row => row.identity[0] === side).map(row => [row.identity[1], row.count])); if (Object.keys(q).length !== 4 || q.duplicateGroups > q.distinctNonEmpty || BigInt(q.duplicateRows) < 2n * BigInt(q.duplicateGroups) || !q.duplicateGroups && q.duplicateRows) throw new Error('Impossible duplicate key counters.'); if (blanks && blanks.filter(row => row.identity[0] === side).length !== q.emptyRows) throw new Error('Blank line and key quality disagree.'); empty += q.emptyRows; duplicateGroups += q.duplicateGroups; } if (!safeCounter(empty) || empty > status.unresolved || status.unresolved - empty > duplicateGroups) throw new Error('Key quality contradicts unresolved entries.'); }
    const widths = item.metrics.widths; if (widths) { if (widths.some(row => Number(row.identity[0]) > maximumWidth || !row.count) || widths.reduce((sum, row) => sum + BigInt(row.count), 0n) !== BigInt(status.changed)) throw new Error('Width distribution contradicts changed entries.'); if (fields && widths.reduce((sum, row) => sum + BigInt(row.identity[0]) * BigInt(row.count), 0n) !== fields.reduce((sum, row) => sum + BigInt(row.count), 0n)) throw new Error('Width and field totals disagree.'); }
    const pairs = item.metrics.cochange; if (pairs) { for (const row of pairs) { if (!row.count || row.count > status.changed) throw new Error('Pair count exceeds changed entries.'); if (fields) { const a = fields.find(field => field.identity[0] === row.identity[0]).count, b = fields.find(field => field.identity[0] === row.identity[1]).count; if (row.count > Math.min(a, b) || BigInt(row.count) < BigInt(a) + BigInt(b) - BigInt(status.changed)) throw new Error('Pair and field counts disagree.'); } } if (widths && pairs.reduce((sum, row) => sum + BigInt(row.count), 0n) !== widths.reduce((sum, row) => { const width = BigInt(row.identity[0]); return sum + width * (width - 1n) / 2n * BigInt(row.count); }, 0n)) throw new Error('Pair totals and widths disagree.'); }
    return JSON.parse(JSON.stringify(item));
  }
  function compareSnapshots(beforeValue, afterValue, options = {}) {
    const before = loadSnapshot(beforeValue), after = loadSnapshot(afterValue);
    const compatible = canonical(before.semantics) === canonical(after.semantics);
    const report = { schema: 'rowdelta.snapshot-diff/1', toolVersion: '3.49.0', compatible, scope: 'Aggregate count changes between supplied snapshots; unrecorded metrics stay unknown.', items: [] };
    report.compatibility = { rulesEqual: canonical(before.semantics.rules) === canonical(after.semantics.rules), headersEqual: canonical(before.semantics.headers) === canonical(after.semantics.headers), reason: compatible ? 'same exact rule semantics and source headers' : 'rules or source headers differ; no comparable deltas' };
    for (const metric of snapshotMetrics) {
      const left = before.metrics[metric], right = after.metrics[metric];
      const independent = metric === 'unmapped';
      if (!left || !right || (!compatible && !independent)) { report.items.push({ metric, status: 'unknown', reason: !compatible ? 'incompatible comparison semantics' : 'metric not recorded on both sides' }); continue; }
      const a = new Map(left.map(row => [canonical(row.identity), row]));
      const b = new Map(right.map(row => [canonical(row.identity), row]));
      for (const key of [...new Set([...a.keys(), ...b.keys()])].sort()) {
        const l = a.get(key)?.count || 0, r = b.get(key)?.count || 0;
        report.items.push({ metric, identity: (a.get(key) || b.get(key)).identity, before: l, after: r, delta: r - l, scope: independent ? 'source column inventory; independent of comparison count semantics' : 'same comparison semantics' });
      }
    }
    if (options.minimumDelta !== undefined) { if (!safeCounter(options.minimumDelta)) throw new Error('Invalid absolute delta threshold.'); report.minimumDelta = options.minimumDelta; report.items = report.items.filter(item => item.status === 'unknown' || Math.abs(item.delta) >= options.minimumDelta); }
    return report;
  }

  const api = { columnQuality, onlyColumnValues, compareColumnQuality, qualityColumnPairs, compareEmptyRates, rankEmptyRates, qualityEvidence, readQualityRules, assessQualityRules, columnQualityRuleSchema, rulebook, acceptance, acceptanceDemo, reconciliationSnapshot, loadSnapshot, compareSnapshots,  review, reviewModes, parseCSV, compare, filterRecords, exportCSV, exportJSON, detectDelimiter, summarizeFields, keyProfiles, selectedKeyProfile, mappedHeaders, exportConfig, importConfig };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.RowDelta = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
