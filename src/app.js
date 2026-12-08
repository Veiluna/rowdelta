'use strict';
(() => {
  const english = typeof location !== 'undefined' && new URLSearchParams(location.search).get('lang') === 'en';
  const chinese = document.documentElement?.lang === 'zh-CN' && !english;
  const L = (en, zh) => chinese ? zh : en;
  const enumLabels = {"before": "旧文件", "after": "新文件", "added": "新增", "removed": "移除", "changed": "已修改", "unchanged": "未变化", "unresolved": "待核对", "differences": "所有差异", "all": "全部记录", "empty-key": "空主键", "duplicate-key": "重复主键", "Empty key: identity is unknown.": "空主键，记录身份未知。", "unknown": "未知", "pass": "通过", "fail": "未通过", "none": "无", "missing": "缺失", "entries": "条记录", "fields": "个字段", "tab": "制表符", "comma": "逗号", "semicolon": "分号", "Change type totals": "按变化类型计数", "Status proportions": "各状态占比", "Matched physical line index": "匹配记录的物理行索引", "Locate a physical source line": "按物理行号定位", "Known field changes by status": "各状态的已知字段变化", "Field co-change matrix": "字段共同变化矩阵", "Modified field count distribution": "修改字段数分布", "Filter exact modification width": "按修改字段数筛选", "Entries with source-side evidence": "含指定侧源行的记录", "Exact selected key tuple lookup": "按精确主键组合查找", "Blank key component diagnostics": "主键分量为空的记录", "Unresolved residual group sizes": "待核对组的剩余行数", "Selected key mapping audit": "核对已选主键的列映射", "Unmatched source columns": "未配对的源列", "Source column blank density": "各源列的空值占比", "Exact nonblank distinct counts": "非空原值的不同取值数", "Value-free frequency buckets": "不含原值的频次分组", "One-click synthetic review summary": "合成示例复核摘要", "Download value-free review summary": "不含单元格值的复核摘要"};
  const enumText = value => chinese && Object.hasOwn(enumLabels, value) ? enumLabels[value] : value;
  if (english && document.documentElement) {
    // Only the initial bundled markup exists here. Imported CSV is never passed through this lookup.
    const staticEnglish = {"RowDelta — 比较 CSV 文件": "RowDelta — Compare CSV files", "本地离线使用": "OFFLINE BY DESIGN", "比较 CSV 文件": "Compare CSV files", "选择旧文件与新文件，再指定主键列。": "Choose a baseline and a revision, then select the key columns.", "文件只在本标签页中处理，无需登录或上传。": "Files stay in this tab. No account or upload required.", "试用示例": "Try the sample", "源文件": "Source files", "旧文件": "BEFORE", "新文件": "AFTER", "选择文件": "Browse file", "按主键匹配": "Match by identity", "选择一个或多个共有列作为主键。": "Select one or more shared key columns.", "比较文件": "Compare files", "交换新旧文件 ⇄": "Swap before and after ⇄", "导出比较配置 JSON ↓": "Export comparison config JSON ↓", "导入比较配置 JSON ↑": "Import comparison config JSON ↑", "比较结果": "Comparison results", "选择两份文件开始比较": "Choose two files to begin", "使用上方文件选择框，或点击“试用示例”查看一次完整的比较。": "Use Browse file above, or try the sample to explore a completed comparison.", "✓ 保留原始文本": "✓ Values stay as text", "✓ 可核对源行号": "✓ Source lines included", "✓ 可离线工作": "✓ Works without internet", "CSV 导出包括所有页面中符合筛选的条目。待核对条目保留全部原始字段（含已忽略列）并维持未配对状态。为避免表格软件执行公式，疑似公式的单元格会在开头加单引号。完整 JSON 包含全部原始记录、规则、结构和源行号，也包含未变化及待核对记录。": "CSV exports all filter-matching entries across every page. Unresolved entries include all original source fields, including ignored columns, without pairing rows. CSV exports only filter-matching entries and prefixes formula-like cells with an apostrophe for spreadsheet safety. JSON exports the full reconciliation, including unchanged and unresolved entries, original values, rules, structure, and source lines. JSON always includes all records regardless of the active filters.", "RowDelta · 离线 CSV 比较": "RowDelta · Offline CSV comparison", "本地文件 · UTF-8 · 无遥测": "Local files · UTF-8 · No telemetry", "选择旧文件": "Choose your baseline", "选择新文件": "Choose your revision", "选择 UTF-8 编码的 CSV 文件": "Select a UTF-8 CSV file"};
    const walker = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode, key = node.nodeValue.trim();
      if (Object.hasOwn(staticEnglish, key)) node.nodeValue = node.nodeValue.replace(key, staticEnglish[key]);
    }
    for (const node of document.querySelectorAll('[aria-label]')) {
      const key = node.getAttribute('aria-label');
      if (Object.hasOwn(staticEnglish,key)) node.setAttribute('aria-label', staticEnglish[key]);
    }
    document.documentElement.lang = 'en';
    document.title = 'RowDelta — Compare CSV files';
    const link = document.getElementById('interface-language'); link.href = '?lang=zh-CN';
    link.textContent = '简体中文 ↗'; link.lang = 'zh-CN'; link.title = 'Open the Chinese interface in a new tab';
  }
  function displayError(message) {
    if (!chinese) return message;
    const errors = {
      'Expected UTF-8 text.': '请输入 UTF-8 文本。',
      'The file is empty. Add a header row.': '文件没有内容，请先添加表头。',
      'Column names must be non-empty and unique.': '表头的列名必须非空且不能重复。',
      'Ambiguous delimiter. Choose comma, semicolon, or tab explicitly.': '无法确定分隔符。请手动选择逗号、分号或制表符。',
      'Choose comma, semicolon, or tab as the delimiter.': '请选择逗号、分号或制表符。',
      'Column mapping collision. Every source column must retain a distinct identity.': '列映射存在冲突，每个源列须保留独立身份。',
      'Column mapping must be one-to-one and refer to existing source headers.': '请对两个实际存在的列建立一对一映射。',
      'Choose distinct key columns present in both files.': '请选择两份文件共有且不重复的主键列。',
      'Key columns cannot be ignored.': '不能忽略已选主键。',
      'Unknown ignored column.': '待忽略的列不存在。',
      'Key columns cannot use numeric tolerance.': '不能为主键列设置数值容差。',
      'Tolerance columns must participate and be unique.': '容差列必须参与比较，且不能重复。',
      'Absolute tolerance must be a non-negative decimal.': '绝对容差须为非负十进制数。',
      'Unsupported RowDelta configuration format.': '不支持此比较配置的格式。',
      'Invalid source delimiter.': '配置中的源文件分隔符无效。',
      'Normalization flags must be booleans.': '配置中的规范化选项须使用布尔值。',
      'Invalid tolerance or mapping list.': '配置中的容差或映射清单无效。',
      'Invalid numeric tolerance.': '数值容差无效。',
      'Invalid column mapping.': '列映射无效。'
    };
    if (Object.hasOwn(errors, message)) return errors[message];
    if (message.startsWith('Could not detect delimiter. ')) return '自动检测分隔符失败。' + displayError(message.slice(28));
    const row = message.match(/^Line (\d+): expected (\d+) fields, received (\d+)/);
    if (row) return '第 ' + row[1] + ' 行应有 ' + row[2] + ' 列，实际为 ' + row[3] + ' 列，请检查分隔符。';
    const line = message.match(/(?:at line|starting at line) (\d+)/);
    if (line) return '第 ' + line[1] + ' 行附近的 CSV 引号格式有误，请检查成对引号及分隔符。';
    if (/^Config (before|after) headers/.test(message)) return '配置中的源表头与当前文件的列名或顺序不一致。';
    if (/encoding|encoded|utf-?8/i.test(message)) return '文件编码无效，请选择 UTF-8 文本文件。';
    return '输入格式或配置无效，请核对文件内容、分隔符和当前设置。';
  }

  // Human-facing reports have a separate renderer. JSON download handlers keep their versioned schemas.
  function reportText(report, snapshots) {
    if (!chinese) return JSON.stringify(report, null, 2);
    const fields = {
      type:'状态',entries:'条目数',denominator:'分母',fraction:'占比',beforeLines:'旧文件行号',afterLines:'新文件行号',
      changedFields:'修改字段数',column:'字段',changed:'修改',added:'新增',removed:'移除',unchanged:'未变化',
      unresolved:'待核对',fields:'字段',width:'修改字段数',side:'源文件',blankRows:'空值行数',beforeRows:'旧文件行数',
      afterRows:'新文件行数',before:'旧文件',after:'新文件',exactKeyText:'精确匹配原文',rate:'比例',nonemptyRows:'非空行数',
      distinctNonempty:'不同非空值数',comparison:'比较口径',singletons:'出现一次',repeated2to4:'出现二至四次',
      repeated5plus:'出现至少五次',counts:'各状态计数',knownDifferenceFields:'已知变化字段数',unresolvedEntries:'待核对条目数',sourceRows:'源文件行数'
    };
    function itemText(obj) {
      return Object.entries(obj).map(([key, value]) => {
        let shown;
        if (value === null) shown = '未知';
        else if (Array.isArray(value)) shown = JSON.stringify(value);
        else if (typeof value === 'object') shown = itemText(value);
        else if (key === 'side' || key === 'type') shown = enumText(value);
        else if (key === 'comparison' && value === 'exact original nonblank text') shown = '精确比较非空原文';
        else if (typeof value === 'boolean') shown = value ? '是' : '否';
        else shown = typeof value === 'string' ? JSON.stringify(value) : String(value);
        return (fields[key] || key) + '：' + shown;
      }).join('；');
    }
    if (report.checks) {
      function condition(rule) {
        switch (rule.kind) {
          case 'max-unresolved': return '待核对条目数';
          case 'max-added': return '新增条目数';
          case 'max-removed': return '移除条目数';
          case 'max-changed': return '已修改条目数';
          case 'min-unchanged': return '未变化条目数';
          case 'max-field-changes': return '列 ' + JSON.stringify(rule.column) + ' 的修改条目数';
          case 'max-blank-keys': return enumText(rule.side) + '的空主键行数';
          case 'max-duplicate-groups': return enumText(rule.side) + '的重复主键组数';
          case 'max-wide-changes': return '修改至少 ' + rule.width + ' 个字段的条目数';
        }
      }
      const lines = ['验收结果：' + enumText(report.status), '适用范围：仅本次比较。计数无法证明生产数据正确。'];
      for (const { rule, observed, status } of report.checks) {
        const bound = rule.kind === 'min-unchanged' ? '下限' : '上限';
        lines.push('规则 ' + JSON.stringify(rule.id) + '：' + condition(rule) + '，' + bound + ' ' + rule.limit +
          '，观测值 ' + (observed ?? '未知') + '，' + enumText(status));
      }
      return lines.join('\n');
    }
    if (report.compatibility) {
      const metrics = {statuses:'记录状态', fields:'字段变化','blank-lines':'空主键源行', unmapped:'未映射列','key-quality':'主键质量',widths:'修改字段数',cochange:'共同变化字段'};
      const diagnostics = {duplicateGroups:'重复主键组数', duplicateRows:'重复主键行数', emptyRows:'空主键行数', distinctNonEmpty:'不同非空主键数'};
      function identity(metric, [first, second]) {
        switch (metric) {
          case 'statuses': return enumText(first);
          case 'fields': return JSON.stringify(first);
          case 'blank-lines': return enumText(first) + '第 ' + second + ' 行';
          case 'unmapped': return enumText(first) + '的列 ' + JSON.stringify(second);
          case 'key-quality': return enumText(first) + '的' + diagnostics[second];
          case 'widths': return first + ' 个字段';
          case 'cochange': return JSON.stringify(first) + ' 与 ' + JSON.stringify(second);
        }
      }
      const { rulesEqual, headersEqual } = report.compatibility;
      const rules = '比较规则' + (rulesEqual ? '一致' : '不一致');
      const headers = '源表头' + (headersEqual ? '一致' : '不一致');
      const lines = [
        '适用范围：两份快照之间的汇总计数变化。比较规则及源表头一致时可比较计数，未映射列清单可独立核对。',
        rules + '，' + headers + '。'
      ];
      if (report.minimumDelta !== undefined) lines.push('最小绝对变化量：' + report.minimumDelta);
      for (const row of report.items) {
        const name = metrics[row.metric];
        if (row.status === 'unknown') {
          const reasons = [];
          if (row.metric !== 'unmapped') {
            if (!rulesEqual) reasons.push(rules);
            if (!headersEqual) reasons.push(headers);
          }
          if (!Object.hasOwn(snapshots.earlier.metrics, row.metric)) reasons.push('较早快照未记录该指标');
          if (!Object.hasOwn(snapshots.later.metrics, row.metric)) reasons.push('较晚快照未记录该指标');
          lines.push(name + '：变化未知（' + reasons.join('，') + '）');
        } else {
          lines.push(name + ' ' + identity(row.metric, row.identity) + '：较早 ' + row.before +
            '，较晚 ' + row.after + '，变化 ' + row.delta);
        }
      }
      return lines.join('\n');
    }
    const mode = C.reviewModes.find(item => item.id === report.mode);
    return [mode ? enumText(mode.title) : '复核结果', '条目数：' + report.items.length, ...report.items.map(itemText)].join('\n');
  }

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
    const messages = ['before', 'after'].filter(side => fileErrors[side]).map(side => (side === 'before' ? L('Before: ', "旧文件：") : L('After: ', "新文件：")) + fileErrors[side]);
    if (comparisonError) messages.push(comparisonError);
    $('error').textContent = messages.join(' | '); $('error').hidden = !messages.length; refreshUx();
  }
  function error(message) { comparisonError = message; showErrors(); }
  function invalidate() { if (uxReady) { uxSelection.clear(); uxFocusedRecord = null; } settingsRevision++; $('ux-line-output')?.replaceChildren(); if ($('trim-values')) Object.assign(savedRules, options()); state.result = null; const decision = $('acceptance-output'); if (decision && decision.textContent) decision.textContent = L('Comparison changed. Run acceptance rules again.', "比较内容已变化，请重新执行验收规则。"); $('results').hidden = true; $('empty').hidden = false; error(''); }
  function options() { return { keys: [...document.querySelectorAll('input[name="key"]:checked')].map(input => input.value), ignoreColumns: [...document.querySelectorAll('input[name="ignore"]:checked')].map(input => input.value), trimValues: !!$('trim-values')?.checked, ignoreCase: !!$('ignore-case')?.checked, tolerances: [...document.querySelectorAll('input[name="tolerance"]')].filter(input => input.value !== '' && !input.disabled).map(input => ({ column: input.columnName, absolute: input.value })), columnMapping }; }
  function effectiveAfter() { return { ...state.after, headers: C.mappedHeaders(state.before, state.after, columnMapping) }; }
  function renderMapping(open = false) {
    columnMapping = columnMapping.filter(pair => state.before.headers.includes(pair.before) && state.after.headers.includes(pair.after));
    const panel = make('details', undefined, 'key-profiles'); panel.id = 'column-mapping'; panel.open = open;
    panel.append(make('summary', L('Map differently named columns · explicit one-to-one pairs', "映射不同名称的列（一对一）")));
    panel.append(make('p', L('Unmapped columns retain their own names. A mapping collision blocks comparison so no source column is hidden.', "未映射的列沿用原名。映射有冲突时须先修正，再进行比较。"), 'muted'));
    for (const column of state.before.headers) {
      const label = make('label', undefined, 'choice'); label.append(document.createTextNode(L('Before ', "旧列 ") + column + L(' → After', " → 新列")));
      const select = make('select'); select.mappingColumn = column; select.setAttribute('aria-label', L('After column for ', "选择对应的新列：") + column);
      const unchanged = make('option', state.after.headers.includes(column) ? L('Same name: ', "同名列：") + column : L('Not mapped', "不映射")); unchanged.value = ''; select.append(unchanged);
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
    const group = make('div', undefined, 'rule-group'); group.append(make('span', L('Ignore fields', "忽略字段"), 'muted'));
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
    for (const [id, title] of [['trim-values', L('Trim value whitespace', "忽略值两端的空白")], ['ignore-case', L('Ignore value case', "忽略值的大小写")]]) {
      const label = make('label', undefined, 'choice'); const input = make('input');
      input.type = 'checkbox'; input.id = id; input.checked = id === 'trim-values' ? savedRules.trimValues : savedRules.ignoreCase; input.addEventListener('change', invalidate);
      label.append(input, document.createTextNode(title)); normalization.append(label);
    }
    normalization.append(make('span', L('Non-key values only · original text is retained', "仅适用于非主键值，保留原文"), 'muted'));
    $('more-rules').append(normalization);
    const tolerance = make('details'); tolerance.append(make('summary', L('Numeric absolute tolerances · optional', "数值绝对容差（可选）")));
    tolerance.append(make('p', L('Only strict decimal or scientific-notation values participate. Keys, blanks and non-numeric text stay exact. Leave a field empty to disable its tolerance.', "容差仅适用于十进制或科学计数法数值。主键、空值和其他文本精确比较。留空表示禁用该字段的容差。"), 'muted'));
    for (const column of columns.filter(value => !savedRules.ignoreColumns.includes(value))) {
      const label = make('label', undefined, 'choice'); label.append(document.createTextNode(column));
      const input = make('input'); input.type = 'text'; input.name = 'tolerance'; input.columnName = column; input.placeholder = L('e.g. 0.01', "例如 0.01");
      input.value = savedRules.tolerances.find(item => item.column === column)?.absolute || '';
      input.setAttribute('aria-label', L('Absolute tolerance for ', "绝对容差：") + column); input.addEventListener('input', invalidate);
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
    panel.append(make('h3', L('Selected key tuple quality', "当前组合主键的质量")));
    const keys = options().keys;
    if (!keys.length) panel.append(make('p', L('Select at least one key to inspect the full tuple.', "至少选择一个主键列以检查组合质量。"), 'muted'));
    else {
      const profile = C.selectedKeyProfile(state.before, state.after, keys, columnMapping);
      for (const side of ['before', 'after']) {
        panel.append(make('p', (chinese ? `${enumText(side)}实际主键列：${JSON.stringify(profile.columns[side])}` : `${side === 'before' ? 'Before' : 'After'} tuple: ${JSON.stringify(profile.columns[side])}`), 'tuple-columns'));
        const value = profile[side];
        panel.append(make('p', (chinese ? `${enumText(side)}：${value.emptyRows} 个空键行，${value.distinctNonEmpty} 个不同非空组，${value.duplicateGroups} 个重复组（共 ${value.duplicateRows} 行）` : `${side}: ${value.emptyRows} empty key rows · ${value.distinctNonEmpty} distinct non-empty key groups · ${value.duplicateGroups} duplicate groups / ${value.duplicateRows} rows`)));
      }
      panel.append(make('p', L('Counts use the entire selected tuple, with exact original text. Any blank or whitespace-only component makes an empty key row; duplicate rows include every row in repeated non-empty tuples.', "按完整主键组合的原文统计。任何分量为空或仅含空白均计为空键行。非空组合重复时，计入组内所有行。"), 'muted'));
    }
  }
  function updateKeys(requestedKeys, allowDefault = requestedKeys === undefined) {
    const inspected = $('ux-candidate-quality');
    if (inspected) inspected.textContent = '';
    const mappingOpen = !!$('column-mapping')?.open, profilesOpen = !!$('key-profiles')?.open;
    $('key-profiles')?.remove();
    if ($('selected-key-profile')) { $('selected-key-profile').replaceChildren(); $('selected-key-profile').hidden = true; }
    $('column-mapping')?.remove();
    $('keys').replaceChildren();
    $('more-rules').replaceChildren();
    $('swap').disabled = !state.before || !state.after;
    $('export-config').disabled = !state.before || !state.after;
    $('import-config').disabled = !state.before || !state.after;
    if (!state.before || !state.after) { $('compare').disabled = true; refreshUx(); return; }
    renderMapping(mappingOpen);
    let mapped;
    try { mapped = effectiveAfter(); }
    catch (cause) { $('compare').disabled = true; error(displayError(cause.message)); return; }
    const common = state.before.headers.filter(column => mapped.headers.includes(column));
    const profiles = make('details', undefined, 'key-profiles'); profiles.id = 'key-profiles'; profiles.open = profilesOpen;
    profiles.append(make('summary', L('Key column profiles · each column separately', "各候选列的主键质量")));
    profiles.append(make('p', L('Empty counts include blank or whitespace-only cells. Duplicate row counts include all records in repeated non-empty values. Composite key uniqueness may differ.', "空值包含纯空白单元格。重复行数包含每个重复非空值的所有源行。组合键的唯一性可能与单列不同。"), 'muted'));
    const profileList = make('div'); profiles.append(profileList); $('keys').after(profiles);
    paged(profileList, C.keyProfiles(state.before, mapped), item => {
      const row = make('div', undefined, 'field-frequency'); row.append(make('code', item.column));
      for (const side of ['before', 'after']) { const value = item[side]; row.append(make('span', (chinese ? `${enumText(side)}：${value.emptyRows} 个空值，${value.duplicateGroups} 个重复组／${value.duplicateRows} 行，${value.unique ? '唯一' : '不唯一'}` : `${side}: ${value.emptyRows} empty · ${value.duplicateGroups} duplicate groups / ${value.duplicateRows} rows · ${value.unique ? 'unique' : 'not unique'}`))); }
      return row;
    }, L('candidate columns', "个候选列"));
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
    refreshUx();
    if (!common.length) error(L('No shared columns. Choose files with a common identity column.', "没有共有列。请选择包含同一主键列的文件，或显式映射列名。"));
  }
  function parseSource(side, text) {
    const choice = $(side + '-delimiter').value;
    const delimiter = choice === 'auto' ? C.detectDelimiter(text).delimiter : choice;
    return C.parseCSV(text, delimiter);
  }
  function loaded(side, data, name, original) {
    uxPreviousKeys = null;
    $('ux-candidate-quality').textContent = '';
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
    $(side + '-hint').textContent = (chinese ? `${data.rows.length} 条记录 · ${data.headers.length} 列 · ${data.delimiter === '\t' ? '制表符' : data.delimiter === ';' ? '分号' : '逗号'}${$(side + '-delimiter').value === 'auto' ? '（自动检测）' : ''}` : `${data.rows.length} records · ${data.headers.length} columns · ${data.delimiter === '\t' ? 'tab' : data.delimiter === ';' ? 'semicolon' : 'comma'}${$(side + '-delimiter').value === 'auto' ? ' (detected)' : ''}`);
  }
  for (const side of ['before', 'after']) {
    const wrapper = make('label', undefined, 'delimiter-wrap'); wrapper.append(document.createTextNode(L('Separator', "分隔符")));
    const select = make('select', undefined, 'delimiter'); select.id = side + '-delimiter';
    select.setAttribute('aria-label', (chinese ? `${enumText(side)}分隔符` : `${side} file delimiter`));
    for (const [value, title] of [['auto', L('Auto-detect', "自动检测")], [',', L('CSV · comma', "CSV · 逗号")], ['\t', L('TSV · tab', "TSV · 制表符")], [';', L('CSV · semicolon', "CSV · 分号")]]) {
      const option = make('option', title); option.value = value; select.append(option);
    }
    wrapper.append(select); $(side + '-file').closest('label').after(wrapper);
    const card = $(side + '-file').closest('label'); const container = make('div'); card.before(container); container.append(card, wrapper);
    const paste = make('details', undefined, 'paste-panel'); paste.append(make('summary', L('Paste CSV text', "粘贴 CSV 文本")));
    const area = make('textarea'); area.id = side + '-paste'; area.rows = 5; area.spellcheck = false;
    area.setAttribute('aria-label', enumText(side) + L(' CSV text', "的 CSV 文本")); area.placeholder = 'id,value\n001,example';
    const use = make('button', L('Use pasted text', "使用粘贴内容"), 'secondary'); use.id = side + '-use-paste';
    use.addEventListener('click', () => {
      const text = area.value;
      let parsed;
      try { parsed = parseSource(side, text); }
      catch (cause) { fileErrors[side] = displayError(cause.message); showErrors(); return; }
      generation[side]++; invalidate(); $(side + '-file').value = '';
      loaded(side, parsed, side + '-pasted.csv', text);
    });
    const discard = make('button', L('Discard paste draft', '放弃粘贴草稿'), 'secondary');
    discard.id = side + '-discard-paste';
    discard.addEventListener('click', () => {
      area.value = ''; fileErrors[side] = ''; showErrors();
    });
    paste.append(area, use, discard);
    const optionsPanel = make('details', undefined, 'ux-source-options');
    optionsPanel.append(make('summary', L('Separator and pasted text', "分隔符与粘贴输入")), wrapper, paste);
    container.append(optionsPanel);
    card.style.display = 'block'; $(side + '-file').accept = '.csv,.tsv,.txt,text/csv,text/tab-separated-values';
    select.addEventListener('change', () => {
      fileErrors[side] = ''; invalidate(); state[side] = null; updateKeys();
      if (originals[side] === null) return;
      try { loaded(side, parseSource(side, originals[side]), names[side]); }
      catch (cause) { $(side + '-hint').textContent = L('Check the separator', "请检查分隔符"); fileErrors[side] = displayError(cause.message); showErrors(); }
    });
    $(side + '-file').addEventListener('change', async event => {
      const file = event.target.files[0]; if (!file) return;
      const token = ++generation[side]; fileErrors[side] = ''; invalidate(); state[side] = null; originals[side] = null; updateKeys();
      $(side + '-name').textContent = file.name; $(side + '-hint').textContent = L('Reading locally…', "正在本地读取…");
      try {
        const text = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer());
        if (token !== generation[side]) return;
        originals[side] = text; names[side] = file.name;
        loaded(side, parseSource(side, text), file.name, text);
      } catch (cause) {
        if (token !== generation[side]) return;
        $(side + '-hint').textContent = L('Could not read this file', "无法读取此文件");
        fileErrors[side] = displayError(cause.message); showErrors();
      }
    });
  }
  function mayReplaceSources() {
    return (!state.before && !state.after && !originals.before && !originals.after &&
      !$('before-file').files?.length && !$('after-file').files?.length) ||
      globalThis.confirm(L('Replace both current sources and comparison settings with the sample?', "用样例替换当前两侧文件和比较设置？"));
  }
  function loadInventorySample() {
    for (const side of ['before', 'after']) { generation[side]++; $(side + '-file').value = ''; $(side + '-delimiter').value = ','; }
    fileErrors.before = ''; fileErrors.after = ''; invalidate(); columnMapping = [];
    const before = 'id,item,stock,price\nSKU-001,Desk lamp,24,38.00\nSKU-002,Notebook,120,8.50\nSKU-003,Canvas bag,36,18.00\nSKU-004,Pencil set,60,6.00';
    const after = 'id,item,stock,price\nSKU-001,Desk lamp,18,38.00\nSKU-002,Notebook,120,9.00\nSKU-004,Pencil set,60,6.00\nSKU-005,Ceramic mug,48,16.00';
    loaded('before', C.parseCSV(before), 'inventory-before.csv', before);
    loaded('after', C.parseCSV(after), 'inventory-after.csv', after);
    run();
  }
  $('example').addEventListener('click', () => { if (mayReplaceSources()) loadInventorySample(); });
  function lineText(rows) { return rows.length ? rows.slice(0, 5).map(row => `L${row.line} (#${row.record})`).join(', ') + (rows.length > 5 ? (chinese ? `，另有 ${rows.length - 5} 条源记录` : ` … ${rows.length - 5} more source records`) : '') : '—'; }
  function showCell(value, className) {
    const cell = make('td', undefined, className);
    if (!value.present) cell.append(make('span', enumText('missing'), 'missing'));
    else if (value.value === '') cell.append(make('span', L('empty string', "空字符串"), 'blank'));
    else cell.textContent = value.value;
    return cell;
  }
  function renderRecord(record) {
    const card = make('article', undefined, 'record');
    const head = make('div', undefined, 'record-head');
    const identity = make('div', undefined, 'identity');
    identity.append(make('span', enumText(record.type), 'badge ' + record.type), make('code', record.key.map(value => JSON.stringify(value)).join(' / ')));
    head.append(identity, make('span', (chinese ? `旧文件 ${lineText(record.before)} → 新文件 ${lineText(record.after)}` : `Before ${lineText(record.before)} → After ${lineText(record.after)}`), 'source-lines'));
    card.append(head);
    const selected = make('input'); selected.type = 'checkbox'; selected.name = 'ux-selected'; selected.value = String(state.result.records.indexOf(record)); selected.checked = uxSelection.has(Number(selected.value)); selected.setAttribute('aria-label', L('Select entry ', "选择第 ") + (Number(selected.value) + 1) + L(' for handoff', " 条用于交接"));
    selected.addEventListener('change', () => { const index = Number(selected.value); if (selected.checked) uxSelection.add(index); else uxSelection.delete(index); refreshUx(); }); card.append(uxLabel(L('Select for worklist', "加入交接清单"), selected));
    if (record.fields.length) {
      const table = make('table'); const thead = make('thead'); const headings = make('tr');
      for (const title of [L('Field', "字段"), L('Before', "旧文件"), L('After', "新文件")]) { const th = make('th', title); th.scope = 'col'; headings.append(th); }
      thead.append(headings); table.append(thead); const body = make('tbody');
      for (const field of record.fields) { const row = make('tr'); const title = field.beforeColumn && field.afterColumn && field.beforeColumn !== field.afterColumn ? `${field.beforeColumn} ↔ ${field.afterColumn}` : field.column; row.append(make('td', title), showCell(field.before, 'old'), showCell(field.after, 'new')); body.append(row); }
      table.append(body); card.append(table);
    } else if (record.type === 'unresolved') {
      card.append(make('p', (record.reason && enumText(record.reason)) || L('Multiple residual records share this key. Pairing remains unresolved; inspect the original rows below.', "相同主键仍有多条记录，配对关系待定。请核对下方的原始行。"), 'explanation'));
      for (const side of ['before', 'after']) {
        const rows = make('div'); card.append(rows);
        paged(rows, record[side], row => {
          const evidence = make('div');
          evidence.append(make('div', (side === 'before' ? L('Before', "旧文件") : L('After', "新文件")) + L(' · line ', " · 源行 ") + row.line + L(' · record #', " · 记录编号 ") + row.record, 'raw-title'));
          evidence.append(make('pre', JSON.stringify(state[side].headers.map((column, index) => [column, row.values[index]]), null, 2), 'raw'));
          return evidence;
        }, enumText(side) + L(' source records', "的原始记录"));
      }
    } else card.append(make('p', L('All compared fields are equal.', "所有参与比较的字段均相同。"), 'explanation'));
    if (record.type !== 'unresolved') {
      const full = make('div', undefined, 'ux-full-fields'); full.hidden = true;
      full.append(make('p', L('All original fields, including unchanged and ignored fields. Changed fields are listed first; source column names are retained.', "以下列出所有原始字段，包括未变化和已忽略的字段。变更字段优先显示，并保留两侧真实列名。")));
      const columns = [...new Set([...record.fields.map(x => x.column), ...state.before.headers, ...effectiveAfter().headers])]; const table = make('table');
      for (const column of columns) { const beforeIndex = state.before.headers.indexOf(column), afterIndex = effectiveAfter().headers.indexOf(column); const row = make('tr');
        const actualAfter = afterIndex < 0 ? null : state.after.headers[afterIndex]; row.append(make('th', actualAfter && actualAfter !== column ? column + ' ↔ ' + actualAfter : column));
        for (const [side, fieldIndex] of [['before', beforeIndex], ['after', afterIndex]]) { const source = record[side][0]; row.append(showCell(source && fieldIndex >= 0 ? { present: true, value: source.values[fieldIndex] } : { present: false }, side === 'before' ? 'old' : 'new')); } table.append(row);
      } full.append(table);
      const toggle = uxButton('', L('Show all original fields', "显示全部原始字段"), () => { full.hidden = !full.hidden; toggle.textContent = full.hidden ? L('Show all original fields', "显示全部原始字段") : L('Show changed fields only', "仅显示变化字段"); toggle.setAttribute('aria-expanded', String(!full.hidden)); }); toggle.className = 'ux-full-toggle'; toggle.setAttribute('aria-expanded', 'false'); card.append(toggle, full);
    }
    return card;
  }
  function paged(container, items, renderer, label = enumText('entries'), id = '') {
    const size = 100, pages = Math.max(1, Math.ceil(items.length / size));
    let page = 1;
    const body = make('div'), nav = make('div', undefined, 'pagination');
    if (id) nav.id = id;
    const previous = make('button', L('Previous', "上一页"), 'secondary');
    const next = make('button', L('Next', "下一页"), 'secondary');
    if (id) { previous.id = id + '-previous'; next.id = id + '-next'; }
    const status = make('span', undefined, 'muted');
    const number = make('input'); number.type = 'number'; number.min = '1'; number.max = String(pages); number.value = '1';
    number.setAttribute('aria-label', L('Page number for ', "页码：") + label);
    if (id) number.id = id + '-number';
    const go = make('button', L('Go', "跳转"), 'secondary');
    go.setAttribute('aria-label', L('Go to page for ', "跳转到页码：") + label);
    if (id) go.id = id + '-go';
    nav.append(previous, status, next, number, go); nav.hidden = pages === 1;
    container.replaceChildren(body, nav);
    function draw() {
      body.replaceChildren();
      for (const item of items.slice((page - 1) * size, page * size)) body.append(renderer(item));
      status.textContent = L('Page ', "页码 ") + page + L(' of ', " / ") + pages + ' · ' + items.length + ' ' + label;
      number.value = String(page); previous.disabled = page === 1; next.disabled = page === pages;
    }
    previous.addEventListener('click', () => { page--; draw(); });
    next.addEventListener('click', () => { page++; draw(); });
    go.addEventListener('click', () => { page = Math.min(pages, Math.max(1, Math.trunc(Number(number.value)) || 1)); draw(); });
    draw();
  }
  function renderRecords() {
    const visible = C.filterRecords(state.result, currentFilter());
    paged($('records'), visible, renderRecord, L('reconciliation entries', "条对账记录"), 'record-page');
    $('visible-count').textContent = (chinese ? `当前显示 ${visible.length} / ${state.result.records.length} 条对账记录。上方为全量计数；一条待核对记录可能包含多条源记录。` : `Showing ${visible.length} of ${state.result.records.length} reconciliation entries · totals above include all entries · unresolved entries may contain multiple records`);
    if (!visible.length) $('records').append(make('p', L('No entries match these filters.', "没有符合当前筛选的记录。"), 'muted')); refreshUx();
  }
  function currentFilter() { return { type: $('type-filter')?.value || 'differences', query: $('text-filter')?.value || '', field: $('field-filter')?.value || '' }; }
  function setupFilters() {
    $('filters').replaceChildren(); const type = make('select'); type.id = 'type-filter'; type.setAttribute('aria-label', L('Filter by change type', "按变化类型筛选"));
    for (const [value, title] of [['differences', L('All differences', "所有差异")], ['all', L('All records', "全部记录")], ['changed', L('Changed', "已修改")], ['added', L('Added', "新增")], ['removed', L('Removed', "移除")], ['unresolved', L('Unresolved', "待核对")], ['unchanged', L('Unchanged', "未变化")]]) {
      const option = make('option', title); option.value = value; type.append(option);
    }
    const query = make('input'); query.type = 'search'; query.id = 'text-filter'; query.placeholder = L('Search keys, columns, or original values…', "搜索主键、列名或原始值…"); query.setAttribute('aria-label', L('Search comparison', "搜索比较结果"));
    type.addEventListener('change', renderRecords); query.addEventListener('input', renderRecords);
    const field = make('select'); field.id = 'field-filter'; field.setAttribute('aria-label', L('Filter by field with difference', "筛选存在已知差异的字段"));
    const allFields = make('option', L('All fields', "全部字段")); allFields.value = ''; field.append(allFields);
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
    const button = make('button', L('Export visible CSV ↓', "导出筛选结果 CSV ↓"), 'secondary');
    button.addEventListener('click', () => download(C.exportCSV(state.result, currentFilter()), 'rowdelta-visible.csv', 'text/csv;charset=utf-8'));
    $('exports').append(button);
    const json = make('button', L('Export full JSON ↓', "导出完整 JSON ↓"), 'secondary');
    json.addEventListener('click', () => download(C.exportJSON(state.result, currentFilter()), 'rowdelta-full.json', 'application/json;charset=utf-8'));
    $('exports').append(json);
  }
  function render() {
    $('results').hidden = false; $('empty').hidden = true; const decision = $('acceptance-output'); if (decision && decision.textContent) decision.textContent = L('Comparison changed. Run acceptance rules again.', "比较内容已变化，请重新执行验收规则。");
    $('counts').replaceChildren();
    for (const [type, count] of Object.entries(state.result.counts)) {
      const metric = make('div', undefined, 'metric'); metric.append(make('strong', String(count)), make('span', type === 'unresolved' ? L('unresolved groups', "待核对组") : enumText(type))); $('counts').append(metric);
    }
    $('diagnostics').replaceChildren();
    const schema = state.result.schema;
    $('schema').hidden = !(schema.added.length || schema.removed.length || schema.reordered);
    $('schema').textContent = (chinese ? `列结构 · 新增：${schema.added.length ? JSON.stringify(schema.added) : '无'}；移除：${schema.removed.length ? JSON.stringify(schema.removed) : '无'}；共有列顺序变化：${schema.reordered ? '是' : '否'}。缺失列与空字符串分别处理。` : `Column structure · Added: ${schema.added.length ? JSON.stringify(schema.added) : 'none'} · Removed: ${schema.removed.length ? JSON.stringify(schema.removed) : 'none'} · Shared column order changed: ${schema.reordered ? 'yes' : 'no'}. Missing columns differ from empty strings.`);
    if (columnMapping.length) { $('schema').hidden = false; $('schema').textContent += L(' Explicit source mappings: ', " 手动指定的源列映射：") + (chinese ? columnMapping.map(pair=>JSON.stringify(pair.before)+' → '+JSON.stringify(pair.after)).join('，') : JSON.stringify(columnMapping)); }
    if (state.result.diagnostics.length) {
      const panel = make('details', undefined, 'diagnostic');
      panel.append(make('summary', (chinese ? `${state.result.diagnostics.length} 条主键诊断。参与比较的字段原值先精确抵消，仍有歧义的行保留待核对状态。` : `${state.result.diagnostics.length} key diagnostics · exact original values in compared fields cancel first; ambiguous rows stay unresolved`)));
      const entries = make('div'); panel.append(entries);
      paged(entries, state.result.diagnostics, entry => make('p', (chinese ? `${enumText(entry.side)} · ${enumText(entry.kind)} · ${JSON.stringify(entry.key)} · ${lineText(entry.rows)}` : `${entry.side} · ${entry.kind} · ${JSON.stringify(entry.key)} · ${lineText(entry.rows)}`)), L('key diagnostics', "条主键诊断"));
      $('diagnostics').append(panel);
    }
    let frequencies = $('field-summary');
    if (!frequencies) { frequencies = make('details', undefined, 'schema'); frequencies.id = 'field-summary'; $('filters').before(frequencies); }
    frequencies.replaceChildren(make('summary', L('Field change frequency · full comparison', "全部记录的字段变化次数")));
    frequencies.append(make('p', L('Counts include known changed, added and removed entries. Unresolved pairings are excluded. Filters do not alter these totals.', "仅统计已知的修改、新增和移除。未确定的配对不计入，筛选不改变总数。"), 'muted'));
    const list = make('div'); frequencies.append(list);
    paged(list, C.summarizeFields(state.result), field => {
      const row = make('div', undefined, 'field-frequency');
      row.append(make('code', field.column), make('span', (chinese ? `共 ${field.total} 次 · 修改 ${field.changed} 次 · 新增 ${field.added} 次 · 移除 ${field.removed} 次` : `${field.total} total · ${field.changed} changed · ${field.added} added · ${field.removed} removed`)));
      return row;
    }, enumText('fields'));
    setupFilters(); setupExports(); renderRecords(); setupReview(); setupMajor(); refreshUx();
  }
  function run() {
    error('');
    try { state.result = C.compare(state.before, state.after, options()); render(); }
    catch (cause) { invalidate(); error(displayError(cause.message)); }
  }
  $('compare').addEventListener('click', run);
  $('export-config').addEventListener('click', () => {
    try { const text = C.exportConfig(state.before, state.after, options()); error(''); download(text, 'rowdelta-config.json', 'application/json;charset=utf-8'); }
    catch (cause) { error(displayError(cause.message)); }
  });
  $('import-config').addEventListener('change', async event => {
    const file = event.target.files[0]; if (!file) return;
    const token = ++configGeneration, revision = settingsRevision, before = state.before, after = state.after;
    try {
      const text = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer());
      if (token !== configGeneration) return;
      if (settingsRevision !== revision || state.before !== before || state.after !== after) throw new Error(L('Sources or rules changed while reading config. Import it again for the current settings.', "读取配置期间输入或比较规则已变更。请针对当前设置重新导入。"));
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
      $('config-status').textContent = L('Configuration imported. Review the restored rules, then compare again.', "配置已导入。请检查恢复的规则，再次比较。");
    } catch (cause) { error(L('Config: ', "配置：") + displayError(cause.message)); }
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
      error(L('Cannot swap sources: ', "无法交换文件：") + displayError(cause.message));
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
    panel.append(make('h2', L('Local review workbench', "本地复核工作台")));
    panel.append(
      make(
        'p',
        L('Value-free summaries across the full comparison. Physical line numbers retain source evidence. Unresolved pairs have unknown field differences.', "下方汇总覆盖全部记录，省略单元格值。物理行号可追溯到源文件。待核对条目的字段变化未知。"),
        'muted',
      ),
    );
    const mode = make('select');
    mode.id = 'review-mode';
    mode.setAttribute('aria-label', L('Review view', "复核视图"));
    for (const item of C.reviewModes) {
      const option = make('option', enumText(item.title));
      option.value = item.id;
      mode.append(option);
    }
    const side = make('select');
    side.id = 'review-side';
    side.setAttribute('aria-label', L('Review source side', "复核哪一侧的文件"));
    for (const value of ['before', 'after']) {
      const option = make('option', enumText(value));
      option.value = value;
      side.append(option);
    }
    const line = make('input');
    line.id = 'review-line';
    line.type = 'number';
    line.min = '1';
    line.value = '2';
    line.setAttribute('aria-label', L('Physical source line', "源文件物理行"));
    const width = make('input');
    width.id = 'review-width';
    width.type = 'number';
    width.min = '0';
    width.value = '1';
    width.setAttribute('aria-label', L('Exact modified field count', "已修改字段的精确数量"));
    const key = make('input');
    key.id = 'review-key';
    key.value = '';
    key.placeholder = L('["exact-key"]', "[\"主键原文\"]");
    key.setAttribute('aria-label', L('Exact key JSON tuple', "精确主键组合（JSON）"));
    const run = make('button', L('Run review', "执行复核"), 'secondary');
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
    const sideLabel = wrap(L('Source', "源文件"), side);
    const lineLabel = wrap(L('Physical line', "物理行号"), line);
    const widthLabel = wrap(L('Modified fields', "修改字段数"), width);
    const keyLabel = wrap(L('Exact key tuple (JSON)', "精确主键组合（JSON）"), key);
    panel.append(wrap(L('View', "视图"), mode));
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
        output.textContent = reportText(
          C.review(state.result, state.before, state.after, mode.value, reviewOptions),
          null,
          2,
        );
      } catch {
        output.textContent = L('Invalid review input. Check the selected view and its inputs.', "复核输入无效，请检查所选视图和参数。");
      }
    }
    run.addEventListener('click', draw);
    mode.addEventListener('change', draw);
    {
      const demo = make('button', L('Review synthetic demo', "运行合成复核示例"), 'secondary');
      demo.id = 'review-demo';
      demo.addEventListener('click', () => {
        if (!mayReplaceSources()) return;
      loadInventorySample();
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
      const save = make('button', L('Download value-free summary ↓', "下载不含单元格值的摘要 ↓"), 'secondary');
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
    panel.append(make('h2', L('Acceptance rulebook', "验收规则簿")));
    panel.append(make('p', L('Edit local JSON rules, import a rulebook, then run against the current comparison. Rule IDs and column names appear in reports; no cell values are exported.', "编辑或导入本地 JSON 规则，然后对当前比较执行验收。报告将列出规则标识与列名，省略单元格值。"), 'muted'));
    const book = make('textarea'); book.id = 'acceptance-book'; book.rows = 12; book.setAttribute('aria-label', L('Acceptance rulebook JSON', "验收规则簿 JSON")); book.value = JSON.stringify(C.acceptanceDemo(), null, 2);
    const output = make('pre'); output.id = 'acceptance-output'; output.className = 'raw'; output.setAttribute('aria-live', 'polite');
    const run = make('button', L('Run acceptance rules', "执行验收规则"), 'secondary'); run.id = 'acceptance-run';
    const execute = () => { try { output.textContent = reportText(C.acceptance(state.result, state.before, state.after, book.value), null, 2); } catch { output.textContent = L('Invalid rulebook or comparison. No input fragments are displayed.', "规则簿或比较无效。请检查规则及当前比较。"); } };
    run.addEventListener('click', execute);
    const save = make('button', L('Download rulebook', "下载规则簿"), 'secondary'); save.id = 'acceptance-save';
    save.addEventListener('click', () => { try { download(JSON.stringify(C.rulebook(book.value), null, 2) + '\n', 'rowdelta-rules.json', 'application/json'); } catch { output.textContent = L('Invalid rulebook.', "规则簿无效。"); } });
    const file = make('input'); file.type = 'file'; file.id = 'acceptance-import'; file.accept = '.json,application/json'; file.setAttribute('aria-label', L('Import rulebook', "导入规则簿"));
    file.addEventListener('change', async () => { try { const text = await file.files[0].text(); book.value = JSON.stringify(C.rulebook(text), null, 2); execute(); } catch { output.textContent = L('Invalid rulebook import.', "无法导入此规则簿。"); } });
    const demo = make('button', L('Run rulebook demo', "运行规则簿示例"), 'secondary'); demo.id = 'acceptance-demo';
    demo.addEventListener('click', () => {
      if (!mayReplaceSources()) return;
      loadInventorySample();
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
    const importLabel = make('label', L('Import rulebook ', "导入规则簿 ")); importLabel.append(file);
    panel.append(book, importLabel, run, save, demo, output);
    const decision = make('button', L('Download acceptance decisions', "下载验收判定"), 'secondary'); decision.id = 'acceptance-download'; decision.addEventListener('click', () => { try { download(JSON.stringify(C.acceptance(state.result, state.before, state.after, book.value), null, 2) + '\n', 'rowdelta-acceptance.json', 'application/json'); } catch { output.textContent = L('Invalid rulebook.', "规则簿无效。"); } }); panel.append(decision);
        panel.append(make('h2', L('Cross-run reconciliation snapshots', "跨轮次对账快照")));
    panel.append(make('p', L('Save a value-free snapshot, then import two snapshot JSON files for an offline count comparison. Different rules or headers produce unknown deltas.', "保存不含单元格值的快照，或导入两份快照 JSON 离线比较计数。规则或表头不同时，相关增减量未知。"), 'muted'));
    const left = make('textarea'); left.id = 'snapshot-before'; left.rows = 10; left.setAttribute('aria-label', L('Before snapshot JSON', "早期快照 JSON"));
    const right = make('textarea'); right.id = 'snapshot-after'; right.rows = 10; right.setAttribute('aria-label', L('After snapshot JSON', "后期快照 JSON"));
    const diff = make('pre'); diff.id = 'snapshot-output'; diff.className = 'raw'; diff.setAttribute('aria-live', 'polite');
    for (const [side, target] of [['before', left], ['after', right]]) {
      const input = make('input'); input.id = 'snapshot-import-' + side; input.type = 'file'; input.accept = '.json,application/json'; input.setAttribute('aria-label', L('Import ', "导入") + enumText(side) + L(' snapshot', "快照"));
      input.addEventListener('change', async () => { try { target.value = JSON.stringify(C.loadSnapshot(await input.files[0].text()), null, 2); } catch { diff.textContent = L('Invalid snapshot import.', "无法导入此快照。"); } });
      const importLabel = make('label', L('Import ', "导入") + enumText(side) + L(' snapshot ', "快照 ")); importLabel.append(input);
      panel.append(make('h3', side === 'before' ? L('Earlier reconciliation snapshot', "早期对账快照") : L('Later reconciliation snapshot', "后期对账快照")), importLabel, target);
    }
    const capture = make('button', L('Save current snapshot', "保存当前快照"), 'secondary'); capture.id = 'snapshot-save';
    capture.addEventListener('click', () => { try { const text = JSON.stringify(C.reconciliationSnapshot(state.result, state.before, state.after), null, 2) + '\n'; right.value = text; download(text, 'rowdelta-snapshot.json', 'application/json'); } catch { diff.textContent = L('Compare sources first.', "请先比较两份文件。"); } });
    const compare = make('button', L('Compare snapshots', "比较快照"), 'secondary'); compare.id = 'snapshot-compare';
    const minimum = make('input'); minimum.type = 'number'; minimum.min = '0'; minimum.value = '0'; minimum.id = 'snapshot-minimum'; minimum.setAttribute('aria-label', L('Minimum absolute delta', "最小绝对变化量")); panel.append(minimum);
    const render = () => {
      try {
        const report = C.compareSnapshots(left.value, right.value, { minimumDelta: Number(minimum.value) });
        const snapshots = chinese && report.items.some(row => row.status === 'unknown')
          ? { earlier: JSON.parse(left.value), later: JSON.parse(right.value) } : null;
        diff.textContent = reportText(report, snapshots);
      } catch {
        diff.textContent = L('Invalid snapshots or threshold. No input fragments are displayed.', "快照或阈值无效，请检查输入。");
      }
    };
    compare.addEventListener('click', render);
    const example = make('button', L('Run cross-run demo', "运行跨轮次示例"), 'secondary'); example.id = 'snapshot-demo';
    example.addEventListener('click', () => {
      const a = C.parseCSV('id,amount,stock\n1,10,1\n2,20,1\n,30,1\n9,90,1\n9,91,1');
      const b = C.parseCSV('id,amount,stock\n1,11,2\n3,30,1\n,30,1\n9,90,1\n9,92,1');
      const c = C.parseCSV('id,amount,stock\n1,10,1\n2,20,1\n4,40,1\n,30,1\n,31,1\n9,93,1\n9,94,1');
      left.value = JSON.stringify(C.reconciliationSnapshot(C.compare(a, b, { keys: ['id'] }), a, b), null, 2);
      right.value = JSON.stringify(C.reconciliationSnapshot(C.compare(a, c, { keys: ['id'] }), a, c), null, 2);
      render();
    });
    panel.append(capture, compare, example, diff);
    const saveDiff = make('button', L('Download snapshot differences', "下载快照差异"), 'secondary'); saveDiff.id = 'snapshot-download'; saveDiff.addEventListener('click', () => { try { download(JSON.stringify(C.compareSnapshots(left.value, right.value, { minimumDelta: Number(minimum.value) }), null, 2) + '\n', 'rowdelta-snapshot-diff.json', 'application/json'); } catch { diff.textContent = L('Invalid snapshots.', "快照无效。"); } }); panel.append(saveDiff);

  }


  var uxReady = false;
  let uxPairDraft = null;
  let uxPreviousKeys = null;
  let uxFocusedRecord = null;
  const uxSelection = new Set();
  const UX_ORDERS_BEFORE = "order_id,customer,status,total\nORD-100,Ada,pending,29.00\nORD-101,Bo,paid,50.00\nORD-102,Cy,paid,12.00\nORD-103,Di,paid,8.00";
  const UX_ORDERS_AFTER = "order_id,customer,status,total\nORD-100,Ada,paid,29.00\nORD-101,Bo,paid,55.00\nORD-103,Di,paid,8.00\nORD-104,Eli,pending,20.00";
  function uxButton(id, text, action) { const button = make('button', text, 'secondary'); button.id = id; button.type = 'button'; button.addEventListener('click', action); return button; }
  function uxLabel(text, control) { const label = make('label', text + ' '); label.append(control); return label; }
  function uxPanel(id, title) { const panel = make('details', undefined, 'ux-panel'); panel.id = id; panel.append(make('summary', title)); $('empty').before(panel); return panel; }
  function uxEndLine(row) { return row.line + row.values.reduce((count, value) => count + (value.match(/\r\n|\r|\n/g) || []).length, 0); }
  function uxMove(delta) { if (!state.result) return; const entries = C.filterRecords(state.result, currentFilter()), current = Math.max(0, entries.indexOf(uxFocusedRecord)); uxFocusedRecord = entries[Math.max(0, Math.min(entries.length - 1, current + delta))] || null; refreshUx(); }
  function uxWorklist() { return [L('RowDelta selected worklist', "RowDelta 所选记录清单"), L('Selected entries: ', "已选条目数：") + uxSelection.size, ...[...uxSelection].sort((a, b) => a - b).map(index => { const record = state.result.records[index]; return L('Entry ', "第 ") + (index + 1) + ' · ' + enumText(record.type) + L(' · before lines ', " · 旧文件行号 ") + (record.before.map(x => x.line).join(', ') || enumText('none')) + L(' · after lines ', " · 新文件行号 ") + (record.after.map(x => x.line).join(', ') || enumText('none')); }), L('Original keys and cell values omitted. Unresolved rows remain unpaired.', "本清单省略原始键值及单元格值。待核对记录保持未配对。")].join('\n') + '\n'; }
  function sourceRecordsTable(source, rows) {
    const table = make('table'), head = make('tr');
    for (const label of [L('Line', '行号'), ...source.headers]) head.append(make('th', label));
    table.append(head);
    for (const row of rows) {
      const tr = make('tr');
      for (const value of [String(row.line), ...row.values]) tr.append(make('td', value));
      table.append(tr);
    }
    return table;
  }

  let refreshColumnQuality;
  function setupColumnQualityRules(currentPair) {
    const panel = make('details', undefined, 'quality-detail');
    panel.id = 'quality-rules';
    const threshold = make('input');
    threshold.id = 'quality-rule-threshold';
    threshold.type = 'number';
    threshold.min = '0';
    threshold.max = '100';
    threshold.step = '0.01';
    const current = make('p');
    current.id = 'quality-rule-columns';
    const status = make('p');
    status.id = 'quality-rule-status';
    status.setAttribute('role', 'status');
    const decisions = make('div');
    decisions.id = 'quality-rule-decisions';
    const importFile = make('input');
    importFile.id = 'quality-rules-import';
    importFile.type = 'file';
    importFile.accept = '.json,application/json';
    let book = { schema: C.columnQualityRuleSchema, rules: [] }, generation = 0;
    const render = () => {
      const pair = currentPair();
      current.textContent = pair?.before && pair?.after ? pair.before + ' → ' + pair.after : L('Select a column with a valid pair of sources.', '请选择两侧均存在且映射有效的源列。');
      save.disabled = !pair?.before || !pair.after;
      exportRules.disabled = book.rules.length === 0;
      decisions.replaceChildren();
      if (!book.rules.length) {
        decisions.append(make('p', L('No quality rules saved.', '尚未保存质量约束。')));
        return;
      }
      const results = C.assessQualityRules(state.before, state.after, book);
      for (const [index, result] of results.entries()) {
        const rule = result.rule;
        const row = make('section', undefined, 'quality-group');
        row.append(make('strong', rule.before + ' → ' + rule.after + ' · ≤ ' + (rule.maxBasisPoints / 100) + '%'));
        for (const side of ['before', 'after']) {
          const observed = result[side];
          let text;
          if (observed.status === 'unknown') {
            const reasons = {
              'missing-column': L('column missing', '缺少源列'),
              'missing-source': L('file missing', '尚未载入文件'),
              'no-rows': L('zero records', '没有源记录')
            };
            text = L('Undetermined', '不可判定') + ' · ' + reasons[observed.reason];
          } else {
            text = (observed.status === 'pass' ? L('Pass', '通过') : L('Over limit', '超限')) + ' · ' + observed.empty + '/' + observed.total;
          }
          row.append(make('p', enumText(side) + ' · ' + text));
        }
        row.append(uxButton('', L('Remove rule', '移除此约束'), () => {
          generation++;
          book = { ...book, rules: book.rules.filter((_, position) => position !== index) };
          render();
        }));
        decisions.append(row);
      }
    };
    const save = uxButton('quality-rule-save', L('Save and test limit', '保存并检查上限'), () => {
      const pair = currentPair();
      if (!pair?.before || !pair.after) return;
      const field = threshold.value;
      const percent = Number(field);
      if (!/^(?:[0-9]+|[0-9]*\.[0-9]{1,2})$/.test(field) || !Number.isFinite(percent) || percent > 100) {
        status.textContent = L('Enter 0 to 100 with up to two decimal places.', '请输入 0 至 100，最多保留两位小数。');
        return;
      }
      const rules = book.rules.filter(rule => rule.before !== pair.before || rule.after !== pair.after);
      rules.push({ before: pair.before, after: pair.after, maxBasisPoints: Math.round(percent * 100) });
      generation++;
      book = { ...book, rules };
      status.textContent = L('Quality limit saved and checked.', '已保存并检查质量上限。');
      render();
    });
    const exportRules = uxButton('quality-rules-export', L('Download reusable quality rules', '下载可复用的质量约束'), () => {
      if (book.rules.length) download(JSON.stringify(book, null, 2) + '\n', 'rowdelta-column-quality-rules.json', 'application/json;charset=utf-8');
    });
    importFile.addEventListener('change', async () => {
      const file = importFile.files?.[0];
      if (!file) return;
      importFile.value = '';
      const revision = ++generation;
      try {
        const contents = await file.text();
        if (revision !== generation) return;
        book = C.readQualityRules(contents);
        status.textContent = L('Quality rules loaded and checked against current files.', '已载入质量约束并核对当前文件。');
        render();
      } catch {
        if (revision === generation) status.textContent = L('The quality rules file could not be loaded. Check the JSON document.', '无法载入质量约束，请检查 JSON 文件。');
      }
    });
    panel.append(make('summary', L('Set reusable empty-rate limits', '设置可复用的空字符串率上限')),
      current, uxLabel(L('Maximum empty rate (%)', '空字符串率上限（%）'), threshold), save, status, decisions,
      exportRules, uxLabel(L('Load saved quality rules', '载入已保存的质量约束'), importFile));
    return { panel, render };
  }

  function setupColumnQuality() {
    const panel = make('details', undefined, 'ux-panel');
    panel.id = 'column-quality';
    const title = make('summary', L('Check source column quality', '检查源列质量'));
    const column = make('select');
    column.id = 'quality-column';
    const sides = make('div', undefined, 'quality-sides');
    const areas = {};
    for (const side of ['before', 'after']) {
      const area = make('section', undefined, 'quality-side');
      area.id = 'quality-' + side;
      areas[side] = area;
      sides.append(area);
    }
    const crossSource = make('div');
    crossSource.id = 'quality-cross-source';
    const lengthPanel = make('details', undefined, 'quality-detail');
    lengthPanel.id = 'quality-length-panel';
    const limit = make('input');
    limit.id = 'quality-length-limit';
    limit.type = 'number';
    limit.min = '0';
    limit.step = '1';
    const lengthStatus = make('p');
    lengthStatus.id = 'quality-length-status';
    lengthStatus.setAttribute('role', 'status');
    const lengthResults = make('div', undefined, 'quality-sides');
    lengthPanel.append(make('summary', L('Check a maximum length', '检查长度上限')),
      uxLabel(L('Maximum Unicode code points', '最多允许的 Unicode 码点'), limit), lengthStatus, lengthResults);
    const rankingArea = make('div');
    const exportEvidence = uxButton('quality-evidence-download', L('Download column quality JSON', '下载逐列质量证据 JSON'), () => {
      if (mappingConflict || (!state.before && !state.after)) return;
      const report = C.qualityEvidence(state.before, state.after, columnMapping);
      download(JSON.stringify(report, null, 2) + '\n', 'rowdelta-column-quality.json', 'application/json;charset=utf-8');
    });
    panel.append(title, make('p', L('Read the original column in each loaded file before comparing. An empty cell contains zero characters.', '可在比较前检查任一已载入文件的原始列。空字符串含零个字符。'), 'muted'), uxLabel(L('Source column', '源列'), column), sides, lengthPanel, crossSource, rankingArea, exportEvidence);
    $('ux-preflight').before(panel);
    const metric = (list, side, id, title, value) => {
      const name = make('dt', title);
      const count = make('dd', String(value));
      count.id = 'quality-' + side + '-' + id;
      list.append(name, count);
    };
    const evidence = (side, id, title, lines, source) => {
      const details = make('details', undefined, 'quality-detail');
      details.id = 'quality-' + side + '-' + id + '-lines';
      details.append(make('summary', title + ' (' + lines.length + ')'));
      if (!lines.length) {
        details.append(make('p', L('No matching source rows.', '没有符合条件的源记录。')));
        return details;
      }
      const entries = make('div', undefined, 'quality-lines');
      details.append(entries);
      const original = make('div', undefined, 'quality-source-row');
      original.id = 'quality-' + side + '-' + id + '-original';
      original.hidden = true;
      original.tabIndex = -1;
      if (source) details.append(original);
      const token = line => {
        const number = make('span', String(line));
        if (!source) return number;
        const button = uxButton('', '', () => {
          const row = source.rows.find(item => item.line === line);
          if (!row) return;
          original.hidden = false;
          original.replaceChildren(
            make('h4', L('Original record starting at line ', '原始记录的物理起始行：') + line),
            sourceRecordsTable(source, [row]));
          original.focus?.();
        });
        button.className = 'secondary quality-line-button';
        button.setAttribute('aria-label', L('Show original record starting at line ', '查看物理起始行为以下行号的原始记录：') + line);
        button.append(number);
        return button;
      };
      const label = L('physical source lines', '个物理起始行号');
      if (lines.length <= 100) entries.append(...lines.map(token));
      else paged(entries, lines, token, label, details.id + '-page');
      return details;
    };
    const valueDetails = (id, title, items, renderer, empty = L('No matching categories.', '没有符合条件的类别。')) => {
      const details = make('details', undefined, 'quality-detail');
      details.id = id;
      details.append(make('summary', title + ' (' + items.length + ')'));
      const entries = make('div', undefined, 'quality-groups');
      details.append(entries);
      let rendered = false;
      details.addEventListener('toggle', () => {
        if (!details.open || rendered) return;
        rendered = true;
        if (items.length === 0) entries.append(make('p', empty));
        else if (items.length <= 100) entries.append(...items.map(renderer));
        else paged(entries, items, renderer, L('categories', '个类别'), id + '-page');
      });
      return details;
    };
    const renderValue = group => {
      const item = make('div', undefined, 'quality-group');
      item.append(make('strong', JSON.stringify(group.value)));
      const label = L('Starting lines', '物理起始行');
      const lines = make('div', undefined, 'quality-group-lines');
      const asLine = line => make('span', String(line));
      item.append(make('p', label + ' · ' + group.lines.length), lines);
      if (group.lines.length <= 100) lines.textContent = group.lines.join(', ');
      else paged(lines, group.lines, asLine, L('physical source lines', '个物理起始行号'));
      return item;
    };
    const renderVariants = group => {
      const item = make('div', undefined, 'quality-group');
      item.append(make('strong', L('Diagnostic value ', '诊断分组值 ') + JSON.stringify(group.value)));
      const variants = make('div');
      item.append(variants);
      if (group.variants.length <= 100) variants.append(...group.variants.map(renderValue));
      else paged(variants, group.variants, renderValue, L('original spellings', '种原始写法'));
      return item;
    };
    const sharedDetails = (id, title, values, renderer) => {
      if (values !== null) return valueDetails(id, title, values, renderer);
      const unavailable = make('p', title + ' · ' + L('Unavailable until the column is present in both loaded files.', '两侧均有对应源列时可核对。'));
      unavailable.id = id;
      return unavailable;
    };
    let pairs = [], mappingConflict = false, inspected = {};
    const limits = setupColumnQualityRules(() => mappingConflict ? null : pairs.find(pair => pair.id === column.value));
    panel.append(limits.panel);
    const renderLimit = () => {
      lengthResults.replaceChildren();
      if (!limit.value) {
        lengthStatus.textContent = L('Enter a whole number to locate over-limit records.', '输入整数以定位超限记录。');
        return;
      }
      const maximum = /^[0-9]+$/.test(limit.value) ? Number(limit.value) : NaN;
      if (!Number.isSafeInteger(maximum)) {
        lengthStatus.textContent = L('Enter a nonnegative whole number.', '请输入非负整数。');
        return;
      }
      lengthStatus.textContent = L('Records equal to the maximum pass this check.', '长度等于上限的记录通过。');
      for (const side of ['before', 'after']) {
        const section = make('section', undefined, 'quality-side');
        section.append(make('h3', enumText(side)));
        const quality = inspected[side];
        if (quality) {
          const lines = quality.lengthRows.filter(row => row.length > maximum).map(row => row.line);
          const counts = make('dl', undefined, 'quality-metrics');
          metric(counts, side, 'over-limit', L('Records over limit', '超限记录数'), lines.length);
          section.append(counts, evidence(side, 'over-limit', L('Over-limit starting lines', '超限记录的物理起始行'), lines));
        } else section.append(make('p', L('Column unavailable.', '此侧源列不可用。')));
        lengthResults.append(section);
      }
    };
    limit.addEventListener('input', renderLimit);
    const signedPercent = delta => (delta > 0 ? '+' : '') + delta.toLocaleString(chinese ? 'zh-CN' : 'en', { maximumFractionDigits: 4 });
    const renderRates = result => {
      const card = make('section', undefined, 'quality-detail');
      card.id = 'quality-empty-rates';
      card.append(make('h3', L('Strict empty-string rates', '严格空字符串率')));
      for (const side of ['before', 'after']) {
        const current = result[side];
        const unknown = L('unknown', '未知');
        const shown = current ? current.empty + '/' + current.total + ' · ' + (current.rate === null ? unknown : signedPercent(current.rate * 100).replace(/^\+/, '') + '%') : unknown;
        card.append(make('p', enumText(side) + ' · ' + shown));
      }
      const delta = result.delta === null ? L('Unknown. Both mapped columns need at least one source record.', '未知。两侧对应列均须至少有一条源记录。') : signedPercent(result.delta) + L(' percentage points', ' 个百分点');
      card.append(make('p', L('Change: ', '变化：') + delta));
      return card;
    };
    const render = () => {
      const results = {};
      inspected = {};
      const pair = pairs.find(item => item.id === column.value);
      for (const side of ['before', 'after']) {
        const area = areas[side], source = state[side];
        area.replaceChildren(make('h3', enumText(side)));
        if (!source) {
          area.append(make('p', L('Load a source file to see its figures.', '载入此侧文件后可查看统计。')));
          continue;
        }
        const quality = C.columnQuality(source, pair?.[side]);
        inspected[side] = quality;
        if (!mappingConflict) results[side] = quality;
        if (!quality) {
          area.append(make('p', L('Column unavailable in this file.', '此文件没有所选列。')));
          continue;
        }
        area.append(make('p', L('Original column: ', '实际源列：') + pair[side], 'quality-column-name'));
        const numbers = make('dl', undefined, 'quality-metrics');
        metric(numbers, side, 'total', L('Source rows', '源记录数'), quality.total);
        metric(numbers, side, 'empty', L('Empty strings', '空字符串'), quality.empty);
        metric(numbers, side, 'nonempty', L('Nonempty strings', '非空字符串'), quality.nonempty);
        metric(numbers, side, 'whitespace', L('Whitespace-only strings', '纯空白字符串'), quality.whitespaceLines.length);
        metric(numbers, side, 'padded', L('Text padded with whitespace', '首尾带空白的文本'), quality.paddedLines.length);
        metric(numbers, side, 'distinct', L('Distinct nonempty values', '不同非空原值'), quality.distinct);
        metric(numbers, side, 'repeat-rows', L('Extra repeated rows', '重复出现的额外行'), quality.repeatRows);
        metric(numbers, side, 'multiline', L('Embedded line breaks', '内嵌换行的文本'), quality.multilineLines.length);
        metric(numbers, side, 'leading-zero', L('Digit strings with leading zeroes', '带前导零的纯数字文本'), quality.leadingZeroLines.length);
        const showLength = item => make('p', item.length + L(' code points · ', ' 个 Unicode 码点 · ') + item.count + L(' records', ' 条记录'));
        area.append(numbers,
          valueDetails('quality-' + side + '-lengths', L('Nonempty length distribution by Unicode code point', '非空文本的 Unicode 码点长度分布'), quality.lengths, showLength, L('No nonempty values.', '此列没有非空值。')),
          evidence(side, 'leading-zero', L('Leading-zero starting lines', '带前导零记录的物理起始行'), quality.leadingZeroLines),
          evidence(side, 'multiline', L('Embedded line break starting lines', '含内嵌换行记录的物理起始行'), quality.multilineLines),
          evidence(side, 'empty', L('Empty string starting lines', '空字符串的物理起始行'), quality.emptyLines),
          evidence(side, 'whitespace', L('Whitespace-only starting lines', '纯空白字符串的物理起始行'), quality.whitespaceLines),
          evidence(side, 'padded', L('Padded text starting lines', '首尾带空白文本的物理起始行'), quality.paddedLines, source),
          valueDetails('quality-' + side + '-duplicates', L('Repeated original values', '重复原值组'), quality.duplicates, renderValue),
          valueDetails('quality-' + side + '-trim-groups', L('Different originals that match after trimming', '去首尾空白后合并的原值组'), quality.trimGroups, renderVariants),
          valueDetails('quality-' + side + '-case-groups', L('Different originals that match after default lowercasing', '默认转换为小写后合并的原值组'), quality.caseGroups, renderVariants),
          valueDetails('quality-' + side + '-most-frequent', L('Highest-frequency categories', '频次最高的类别'), quality.mostFrequent, renderValue, L('No nonempty values.', '此列没有非空值。')));
      }
      renderLimit();
      limits.render();
      const beforeOnly = C.onlyColumnValues(results.before, results.after);
      const afterOnly = C.onlyColumnValues(results.after, results.before);
      const frequency = C.compareColumnQuality(results.before, results.after);
      const renderChange = group => {
        const item = make('div', undefined, 'quality-group');
        const delta = group.delta > 0 ? '+' + group.delta : String(group.delta);
        item.append(make('strong', JSON.stringify(group.value)),
          make('p', enumText('before') + ' ' + group.before + ' · ' + enumText('after') + ' ' + group.after + L(' · Delta ', ' · 变化 ') + delta));
        return item;
      };
      crossSource.replaceChildren(
        renderRates(C.compareEmptyRates(inspected.before, mappingConflict ? null : inspected.after)),
        sharedDetails('quality-before-only', L('Categories in before only', '仅旧文件出现的类别'), beforeOnly, renderValue),
        sharedDetails('quality-after-only', L('Categories in after only', '仅新文件出现的类别'), afterOnly, renderValue),
        sharedDetails('quality-shared', L('Count changes in shared categories', '共有类别频次变化'), frequency?.shared ?? null, renderChange));
      if (mappingConflict) crossSource.append(make('p', L('Resolve the column mapping conflict to compare both sources.', '修正列映射冲突后可核对两侧类别。')));
    };
    const renderRanking = () => {
      const placement = make('details', undefined, 'quality-detail');
      placement.id = 'quality-ranking';
      placement.append(make('summary', L('Rank shared columns by empty-rate change', '按空字符串率变化排列共有列')));
      const entries = make('div');
      placement.append(entries);
      rankingArea.replaceChildren(placement);
      let rendered = false;
      placement.addEventListener('toggle', () => {
        if (!placement.open || rendered) return;
        rendered = true;
        if (mappingConflict) {
          entries.append(make('p', L('Resolve the column mapping conflict before ranking.', '修正列映射冲突后可排列共有列。')));
          return;
        }
        const rows = C.rankEmptyRates(state.before, state.after, pairs);
        if (!rows.length) {
          entries.append(make('p', L('Load two files with at least one shared column.', '请载入两份至少有一列共有列的文件。')));
          return;
        }
        const rowButton = item => {
          const label = item.before === item.after ? item.before : item.before + ' → ' + item.after;
          const delta = item.rate.delta === null ? L('unknown', '未知') : signedPercent(item.rate.delta) + L(' pp', ' 个百分点');
          return uxButton('', label + ' · ' + delta, () => {
            column.value = item.id;
            render();
            column.focus?.();
            column.scrollIntoView?.({ block: 'center' });
          });
        };
        if (rows.length <= 100) entries.append(...rows.map(rowButton));
        else paged(entries, rows, rowButton, L('columns', '个源列'), placement.id + '-page');
      });
    };
    let lastBefore, lastAfter, lastMapping;
    refreshColumnQuality = () => {
      if (state.before === lastBefore && state.after === lastAfter && columnMapping === lastMapping) return;
      lastBefore = state.before;
      lastAfter = state.after;
      lastMapping = columnMapping;
      mappingConflict = false;
      try { pairs = C.qualityColumnPairs(lastBefore, lastAfter, lastMapping); }
      catch {
        mappingConflict = true;
        pairs = C.qualityColumnPairs(lastBefore, lastAfter);
      }
      const headers = pairs.map(item => item.id);
      const selected = column.value;
      column.replaceChildren();
      for (const pair of pairs) {
        const label = pair.before && pair.after && pair.before !== pair.after ? pair.before + ' → ' + pair.after : pair.id;
        const option = make('option', label);
        option.value = pair.id;
        column.append(option);
      }
      column.disabled = headers.length === 0;
      exportEvidence.disabled = mappingConflict || headers.length === 0;
      column.value = headers.includes(selected) ? selected : headers[0] || '';
      render();
      renderRanking();
    };
    column.addEventListener('change', render);
  }

  function refreshUx() { if (!uxReady) return;
    refreshColumnQuality();
{

    const ready = !!state.before && !!state.after;
    $('ux-progress').textContent = state.result ? L('Comparison ready. Review differences, then export.', "比较已完成。可核对差异并导出结果。") : ready ? L('Both sources loaded. Choose key columns and compare.', "两份文件已就绪。请选择主键列并比较。") : L('Add ', "请添加") + (!state.before && !state.after ? L('a baseline and a revision', "旧文件和新文件") : !state.before ? L('the baseline', "旧文件") : L('the revision', "新文件")) + L(' to continue.', "。");
    $('ux-step-rules').disabled = !ready;
    $('ux-step-results').disabled = !state.result;
    for (const id of ['sources', 'rules', 'results']) $('ux-step-' + id).setAttribute('aria-current', id === (state.result ? 'results' : ready ? 'rules' : 'sources') ? 'step' : 'false');

}
{

}
{

}
{

    for (const side of ['before', 'after']) {
      const area = $('ux-preview-' + side); area.replaceChildren(make('h3', enumText(side))); const data = state[side];
      if (!data) { area.append(make('p', L('No parsed source yet.', "尚未载入已解析的文件。"))); continue; }
      area.append(make('p', L('Previewing ', "预览记录：") + Math.min(5, data.rows.length) + L(' of ', " / ") + data.rows.length + L(' records. Physical source line is shown first.', " 条。首列为源文件中的物理行号。")));
      area.append(sourceRecordsTable(data, data.rows.slice(0, 5)));
    }

}
{

    for (const id of ['more-rules', 'column-mapping', 'key-profiles', 'selected-key-profile']) { const node = $(id); if (node && node.parentNode !== $('ux-rules-advanced')) $('ux-rules-advanced').append(node); }
    if ($('review-panel') && $('review-panel').parentNode !== $('ux-advanced')) $('ux-advanced').append($('review-panel'));

}
{

    const candidateColumns = state.before && state.after ? state.before.headers.filter(column => { try { return effectiveAfter().headers.includes(column); } catch { return false; } }) : [];
    const candidateValue = $('ux-candidate').value;
    $('ux-candidate').replaceChildren(); for (const column of candidateColumns) { const option = make('option', column); option.value = column; $('ux-candidate').append(option); }
    if (candidateColumns.includes(candidateValue)) $('ux-candidate').value = candidateValue;
    $('ux-candidate-apply').disabled = !candidateColumns.length; $('ux-candidate-undo').disabled = !uxPreviousKeys;

}
{

    const inventory = $('ux-schema-columns'); inventory.replaceChildren();
    if (!state.before || !state.after) inventory.append(make('p', L('Load both sources to inspect shared and side-only columns.', "请载入两份文件，再检查共有列和单侧列。")));
    else {
      let mapped; try { mapped = effectiveAfter().headers; } catch { inventory.append(make('p', L('Resolve the mapping collision before comparing.', "请先修正列映射冲突，再进行比较。"))); }
      if (mapped) for (const [title, columns] of [[L('Shared', "共有列"), state.before.headers.filter(x => mapped.includes(x))], [L('Before only', "仅旧文件存在"), state.before.headers.filter(x => !mapped.includes(x))], [L('After only', "仅新文件存在"), mapped.filter(x => !state.before.headers.includes(x))]]) {
        const group = make('div'); group.append(make('strong', title + ': ' + columns.length + ' '));
        for (const column of columns) group.append(uxButton('', column, () => { $('ux-rules-advanced').open = true; $('column-mapping').open = true; const controls = [...$('column-mapping').children].flatMap(x => [...x.children]).filter(x => x.mappingColumn !== undefined);
          const control = controls.find(x => x.mappingColumn === column) ||
            controls.find(x => [...x.children].some(option => option.value === column) && !state.after.headers.includes(x.mappingColumn)) ||
            controls.find(x => [...x.children].some(option => option.value === column));
          if (control) { control.focus?.(); control.scrollIntoView?.({ block: 'center' }); } })); inventory.append(group);
      }
    }

}
{

    $('ux-handoff-counts').replaceChildren();
    if (state.result) for (const type of ['added', 'removed', 'changed', 'unchanged', 'unresolved']) $('ux-handoff-counts').append(uxButton('', (chinese ? enumText(type) + ' ' + state.result.counts[type] + (type === 'unresolved' ? ' 条／组' : ' 条') : state.result.counts[type] + ' ' + type + (type === 'unresolved' ? ' entries / groups' : ' entries')), () => { $('type-filter').value = type; $('field-filter').value = ''; $('text-filter').value = ''; renderRecords(); $('records').scrollIntoView?.({ block: 'start' }); }));

}
{

    const empty = $('ux-result-empty'); empty.replaceChildren(); empty.hidden = true;
    if (state.result && !C.filterRecords(state.result, currentFilter()).length) {
      empty.hidden = false;
      const records = state.result.records.length, filter = currentFilter();
      const equal = records > 0 && state.result.counts.unchanged === records;
      if (!records) {
        empty.append(make('p', L('Both files contain headers and no data rows.', '两份文件均只有表头，没有数据行。')));
        empty.append(uxButton('ux-empty-recover', L('Choose a file with data rows', '选择含数据的文件'), () => { $('before-file').focus?.(); $('source-inputs').scrollIntoView?.({block: 'center'}); }));
      } else {
        const natural = equal && filter.type === 'differences' && !filter.query && !filter.field;
        empty.append(make('p', natural ? L('No differences under the selected comparison rules. Inspect unchanged records or start another pair.', "按当前规则，两侧没有差异。可查看未变化的记录，或开始下一次比较。") : L('No entries match the current filters. Clear filters to return to differences.', "没有记录符合当前筛选。清除筛选即可返回差异列表。")));
        empty.append(uxButton('ux-empty-recover', natural ? L('Show unchanged records', "查看未变化记录") : L('Clear filters', "清除筛选"), () => {
          $('type-filter').value = equal ? 'unchanged' : 'differences'; $('field-filter').value = ''; $('text-filter').value = ''; renderRecords();
        }));
      }
    }

}
{

    $('ux-filter-chips').replaceChildren();
    if (state.result) for (const [id, label, base] of [['type-filter', L('Type', "类型"), 'differences'], ['field-filter', L('Field', "字段"), ''], ['text-filter', L('Search', "搜索"), '']]) { const control = $(id); if (control.value !== base) $('ux-filter-chips').append(uxButton('ux-clear-' + id, label + ': ' + (id === 'type-filter' ? enumText(control.value) : control.value) + ' ×', () => { control.value = base; renderRecords(); })); }

}
{

    if (state.result) $('ux-field-count').textContent = ($('field-filter').value ? L('Field ', "字段 ") + $('field-filter').value : L('All changed fields', "全部变更字段")) + ': ' + C.filterRecords(state.result, currentFilter()).length + L(' matching entries under current type and search filters. Unresolved entries have unknown field differences.', " 条符合当前类型和搜索条件。待核对记录的字段变化未知。");

}
{

}
{

}
{

    if (state.result) { const entries = C.filterRecords(state.result, currentFilter()); let index = entries.indexOf(uxFocusedRecord); if (index < 0) index = 0; uxFocusedRecord = entries[index] || null;
      $('ux-position').textContent = entries.length ? L('Entry ', "第 ") + (index + 1) + L(' of ', " / ") + entries.length + L(' in the current filters.', " 条（当前筛选范围）。") : L('No matching entry.', "没有匹配的条目。"); $('ux-previous').disabled = index === 0 || !entries.length; $('ux-next').disabled = index >= entries.length - 1 || !entries.length;
      $('ux-focused-entry').replaceChildren();
      if (uxFocusedRecord) {
        const evidence = renderRecord(uxFocusedRecord);
        evidence.className = 'ux-navigation-evidence';
        $('ux-focused-entry').append(evidence);
      }
    }

}
{

    $('ux-field-frequency').replaceChildren(make('h3', L('Known field differences', "已知字段变化")));
    if (state.result) { $('ux-field-frequency').append(make('p', L('Full-comparison counts. Unresolved pairings are excluded; their field differences remain unknown.', "以下为全部记录的计数。待核对组的字段变化未知，不计入汇总。"), 'muted')); for (const field of C.summarizeFields(state.result)) { const button = uxButton('', field.column + ': ' + field.changed + L(' changed, ', " 次修改，") + field.added + L(' added, ', " 次新增，") + field.removed + L(' removed', " 次移除"), () => { $('type-filter').value = 'differences'; $('field-filter').value = field.column; $('text-filter').value = ''; renderRecords(); }); button.disabled = field.total === 0; $('ux-field-frequency').append(button); } }

}
{

    $('ux-unresolved-list').replaceChildren(); if (state.result) { const unresolved = state.result.records.filter(x => x.type === 'unresolved'); $('ux-unresolved-list').append(make('p', unresolved.length + L(' unresolved entries / groups. No rows are automatically paired.', " 条／组待核对。系统保留原始行，未自动配对。"))); for (const record of unresolved) $('ux-unresolved-list').append(make('p', ((record.reason && enumText(record.reason)) || L('Ambiguous residual duplicate identity.', "同一主键仍有多条记录，无法确定配对。")) + L(' Before lines: ', " 旧文件行号：") + (record.before.map(x => x.line).join(', ') || enumText('none')) + L('. After lines: ', "；新文件行号：") + (record.after.map(x => x.line).join(', ') || enumText('none')) + '.')); }

}
{

    $('ux-selection-count').textContent = uxSelection.size + L(' entries selected for handoff. Selection stays across filters and clears when sources or comparison rules change.', " 条已加入交接清单。切换筛选会保留选择，更换文件或规则会清空选择。");
    for (const box of document.querySelectorAll('input[name="ux-selected"]')) box.checked = uxSelection.has(Number(box.value));

}
{

    $('ux-worklist-download').disabled = !state.result || !uxSelection.size;

}
{

}
{

    $('ux-summary-download').disabled = !state.result;

}
  }
  function setupUx() {
{

    const nav = make('nav'); nav.id = 'ux-nav'; nav.setAttribute('aria-label', L('Comparison workflow', "比较流程"));
    for (const [id, label, target] of [['sources', L('1 · Add sources', "1 · 添加文件"), 'before-file'], ['rules', L('2 · Choose identity', "2 · 选择主键"), 'compare'], ['results', L('3 · Review and export', "3 · 核对与导出"), 'results']]) {
      const button = uxButton('ux-step-' + id, label, () => { const element = id === 'sources' && state.before && !state.after
          ? $('after-file') : id === 'rules' ? (document.querySelectorAll('input[name="key"]')[0] || $('identity-rules')) : $(target); element.focus?.(); element.scrollIntoView?.({ block: 'center' }); }); nav.append(button);
    }
    $('source-inputs').before(nav);
    const status = make('p'); status.id = 'ux-progress'; status.setAttribute('role', 'status'); nav.append(status);

}
{

    const pair = uxPanel('ux-pair', L('Paste a CSV pair', "成对粘贴 CSV"));
    pair.append(make('p', L('Paste both sources, preview their structure, then replace the current pair together. Existing sources stay intact when preview fails.', "分别粘贴两侧内容，预览结构后一次替换两份文件。预览失败时保留当前文件。"), 'muted'));
    for (const side of ['before', 'after']) { const area = make('textarea'); area.id = 'ux-pair-' + side; area.rows = 4; area.setAttribute('aria-label', L('Pair ', "成对粘贴：") + enumText(side) + L(' CSV', " CSV")); area.addEventListener('input', () => { uxPairDraft = null; $('ux-pair-apply').disabled = true; }); pair.append(uxLabel(enumText(side), area)); }
    const output = make('p'); output.id = 'ux-pair-output'; output.setAttribute('role', 'status');
    pair.append(uxButton('ux-pair-preview', L('Preview pair', "预览两侧内容"), () => {
      uxPairDraft = null; $('ux-pair-apply').disabled = true;
      let failingSide = 'before';
      try { const a = C.parseCSV($('ux-pair-before').value); failingSide = 'after'; const b = C.parseCSV($('ux-pair-after').value); uxPairDraft = { a, b, left: $('ux-pair-before').value, right: $('ux-pair-after').value }; output.textContent = L('Before: ', "旧文件：") + a.rows.length + L(' rows / ', " 行／") + a.headers.length + L(' columns. After: ', " 列；新文件：") + b.rows.length + L(' rows / ', " 行／") + b.headers.length + L(' columns. Confirm to replace both sources.', " 列。确认后将替换两侧文件。"); $('ux-pair-apply').disabled = false; }
      catch (cause) { output.textContent = (failingSide === 'before' ? L('Before: ', "旧文件：") : L('After: ', "新文件：")) + displayError(cause.message); }
    }), uxButton('ux-pair-apply', L('Apply previewed pair', "应用已预览的两侧内容"), () => {
      const draft = uxPairDraft; if (!draft || draft.left !== $('ux-pair-before').value || draft.right !== $('ux-pair-after').value) { output.textContent = L('Preview the current pair before applying.', "请预览当前草稿后再应用。"); return; }
      for (const side of ['before', 'after']) { generation[side]++; $(side + '-file').value = ''; $(side + '-delimiter').value = 'auto'; }
      invalidate(); columnMapping = []; loaded('before', draft.a, 'pair-before.csv', draft.left); loaded('after', draft.b, 'pair-after.csv', draft.right); output.textContent = L('Pair applied. Review key columns, then compare.', "两侧文件已替换。请检查主键再比较。"); uxPairDraft = null; $('ux-pair-apply').disabled = true;
    }), uxButton('ux-pair-cancel', L('Cancel pair draft', "取消两侧草稿"), () => { uxPairDraft = null; $('ux-pair-before').value = ''; $('ux-pair-after').value = ''; $('ux-pair-apply').disabled = true; output.textContent = L('Draft cancelled. Current sources are unchanged.', "已取消草稿，当前文件仍可使用。"); }), output); $('ux-pair-apply').disabled = true;

}
{

    const scenarios = uxPanel('ux-scenarios', L('Start with an example', "用示例开始")); scenarios.open = true;
    scenarios.append(make('p', L('Synthetic order reconciliation: two changed orders, one addition, one removal, one unchanged order. Download the same inputs from examples/orders-before.csv and examples/orders-after.csv.', "合成订单包含 2 条修改、1 条新增、1 条移除及 1 条未变化。两个 CSV 下载按钮提供同一组示例数据。"), 'muted'));
    const orderConfirm = make('div'); orderConfirm.id = 'ux-orders-confirm'; orderConfirm.hidden = true; orderConfirm.append(make('p', L('Loading the example replaces both current sources and comparison rules.', "载入示例将替换两侧文件和比较规则。")));
    const loadOrders = () => {
      const a = UX_ORDERS_BEFORE, b = UX_ORDERS_AFTER;
      invalidate(); columnMapping = []; Object.assign(savedRules, { keys: ['order_id'], ignoreColumns: [], trimValues: false, ignoreCase: false, tolerances: [] });
      for (const side of ['before', 'after']) { generation[side]++; $(side + '-delimiter').value = ','; $(side + '-file').value = ''; }
      loaded('before', C.parseCSV(a), 'orders-before.csv', a); loaded('after', C.parseCSV(b), 'orders-after.csv', b); updateKeys(['order_id']); run();
      orderConfirm.hidden = true;
    };
    scenarios.append(uxButton('ux-orders', L('Compare order example', "比较示例订单"), () => { if (state.before || state.after || originals.before || originals.after || $('before-file').files?.length || $('after-file').files?.length) orderConfirm.hidden = false; else loadOrders(); }), uxButton('ux-orders-before', L('Download orders before CSV', "下载旧订单 CSV"), () => download(UX_ORDERS_BEFORE + '\n', 'orders-before.csv', 'text/csv')), uxButton('ux-orders-after', L('Download orders after CSV', "下载新订单 CSV"), () => download(UX_ORDERS_AFTER + '\n', 'orders-after.csv', 'text/csv')));
    orderConfirm.append(uxButton('ux-orders-accept', L('Replace with order example', "替换为订单示例"), loadOrders), uxButton('ux-orders-cancel', L('Keep current sources', "保留当前文件"), () => { orderConfirm.hidden = true; })); scenarios.append(orderConfirm);

}
{

    const previews = uxPanel('ux-previews', L('Preview source structure and rows', "预览表头和原始记录")); $('identity-rules').before(previews);
    for (const side of ['before', 'after']) { const area = make('section'); area.id = 'ux-preview-' + side; previews.append(area); }

}
{

    const advanced = make('details', undefined, 'ux-panel'); advanced.id = 'ux-advanced'; advanced.append(make('summary', L('Advanced rules, review and snapshots', "高级规则、复核与快照"))); $('results').after(advanced); advanced.append($('major-panel'));
    const rulesAdvanced = make('details', undefined, 'ux-panel'); rulesAdvanced.id = 'ux-rules-advanced'; rulesAdvanced.append(make('summary', L('Advanced matching rules and key quality', "高级匹配规则与主键质量"))); $('compare').before(rulesAdvanced);
    $('results').before(uxButton('ux-collapse', L('Collapse advanced workspaces', "收起高级工具"), () => { advanced.open = false; rulesAdvanced.open = false; }));

}
{

    const candidate = uxPanel('ux-candidates', L('Inspect a candidate identity column', "检查候选主键列")); $('identity-rules').before(candidate);
    const select = make('select'); select.id = 'ux-candidate'; select.setAttribute('aria-label', L('Candidate key column', "候选主键列")); candidate.append(uxLabel(L('Candidate', "候选列"), select));
    const quality = make('p'); quality.id = 'ux-candidate-quality'; candidate.append(quality);
    const inspect = () => { if (!state.before || !state.after || !select.value) return; try { const profile = C.selectedKeyProfile(state.before, state.after, [select.value], columnMapping); quality.textContent = ['before', 'after'].map(side => enumText(side) + ' ' + JSON.stringify(profile.columns[side]) + ': ' + profile[side].emptyRows + L(' blank rows; ', " 个空键行，") + profile[side].duplicateGroups + L(' duplicate groups', " 个重复组")).join(' · ') + L('. Inspection does not change selected keys.', "。检查不会更改已选主键。"); } catch { quality.textContent = L('Candidate unavailable under current mappings.', "当前映射下无法使用该候选列。"); } };
    select.addEventListener('change', inspect);
    candidate.append(uxButton('ux-candidate-inspect', L('Inspect candidate', "检查候选列"), inspect), uxButton('ux-candidate-apply', L('Use this single key', "使用该列作为唯一主键"), () => { if (!select.value) return; uxPreviousKeys = options().keys; invalidate(); updateKeys([select.value], false); }), uxButton('ux-candidate-undo', L('Restore previous key selection', "恢复先前主键"), () => { if (!uxPreviousKeys) return; const previous = uxPreviousKeys; uxPreviousKeys = null; invalidate(); updateKeys(previous, false); }));

}
{

    const preflight = uxPanel('ux-schema', L('Check columns before comparison', "比较前检查列结构")); $('identity-rules').before(preflight); preflight.append(make('div')); preflight.children[1].id = 'ux-schema-columns';

}
{

    const summary = make('section', undefined, 'ux-panel'); summary.id = 'ux-handoff'; summary.append(make('h3', L('Reconciliation handoff', "对账交接"))); const totals = make('div'); totals.id = 'ux-handoff-counts'; summary.append(totals); $('counts').before(summary);

}
{

    const empty = make('div', undefined, 'ux-panel'); empty.id = 'ux-result-empty'; $('records').before(empty);

}
{

    const chips = make('div'); chips.id = 'ux-filter-chips'; chips.setAttribute('aria-label', L('Active filters', "当前筛选")); $('filters').after(chips);

}
{

    const count = make('p'); count.id = 'ux-field-count'; count.setAttribute('role', 'status'); $('filters').after(count);

}
{

}
{

    const locator = uxPanel('ux-locator', L('Locate a physical source line', "按物理行号定位"));
    const side = make('select'); side.id = 'ux-line-side'; for (const value of ['before', 'after']) { const option = make('option', enumText(value)); option.value = value; side.append(option); }
    const line = make('input'); line.id = 'ux-line-number'; line.type = 'number'; line.min = '1'; line.value = '2'; const output = make('div'); output.id = 'ux-line-output';
    locator.append(uxLabel(L('Source', "源文件"), side), uxLabel(L('Physical line', "物理行号"), line), uxButton('ux-line-find', L('Locate evidence', "定位原始证据"), () => {
      output.replaceChildren(); const n = Number(line.value); if (!state.result || !Number.isSafeInteger(n) || n < 1) { output.append(make('p', L('Compare sources and enter a positive whole physical line number.', "请先比较文件，再输入正整数物理行号。"))); return; }
      const found = state.result.records.filter(record => record[side.value].some(row => n >= row.line && n <= uxEndLine(row)));
      output.append(make('p', found.length + L(' matching reconciliation entries. Quoted multiline records cover every physical line in their original fields.', " 条匹配记录。带引号的多行字段按原始文件中的所有物理行定位。")));
      for (const record of found) {
        const evidence = renderRecord(record); evidence.className = 'ux-line-evidence'; output.append(evidence);
      }
    }), output);

}
{

    const navigator = make('section', undefined, 'ux-panel'); navigator.id = 'ux-navigator';
    navigator.append(make('h3', L('Inspect matching entries', "逐条查看当前结果")), uxButton('ux-previous', L('Previous entry', "上一条"), () => uxMove(-1)), uxButton('ux-next', L('Next entry', "下一条"), () => uxMove(1)));
    const position = make('p'); position.id = 'ux-position'; const detail = make('div'); detail.id = 'ux-focused-entry'; navigator.append(position, detail); $('records').before(navigator);

}
{

    const frequencies = make('section', undefined, 'ux-panel'); frequencies.id = 'ux-field-frequency'; $('filters').before(frequencies);

}
{

    const queue = uxPanel('ux-unresolved', L('Investigate unresolved identities', "调查待核对主键")); const list = make('div'); list.id = 'ux-unresolved-list'; queue.append(list);
    queue.append(uxButton('ux-unresolved-focus', L('Show unresolved entries', "查看待核对条目"), () => { if (!state.result) return; $('type-filter').value = 'unresolved'; $('field-filter').value = ''; $('text-filter').value = ''; renderRecords(); }));

}
{

    const selection = make('p'); selection.id = 'ux-selection-count'; selection.setAttribute('role', 'status'); $('filters').before(selection);

}
{

    const worklist = uxPanel('ux-worklist', L('Export the selected worklist', "导出已选清单"));
    worklist.append(make('p', L('The text worklist contains stable comparison entry numbers, status and physical source lines. Original keys and cell values are omitted.', "文本清单包含本次比较内的条目编号、状态与物理行号，省略原始键值及单元格值。")));
    worklist.append(uxButton('ux-worklist-download', L('Download selected worklist', "下载所选工作清单"), () => { if (!state.result || !uxSelection.size) return; download(uxWorklist(), 'rowdelta-worklist.txt', 'text/plain;charset=utf-8'); }));

}
{

    const reset = uxPanel('ux-reset', L('Start another comparison', "开始下一次比较")); const confirm = make('div'); confirm.id = 'ux-reset-confirm'; confirm.hidden = true;
    reset.append(uxButton('ux-reset-request', L('Reset current comparison', "重置当前比较"), () => { confirm.hidden = false; }));
    confirm.append(make('p', L('Reset clears both sources, pasted drafts, matching rules, results and selected worklist entries. Rulebook and snapshot drafts stay available in Advanced tools.', "重置将清除两侧文件、粘贴草稿、匹配规则、结果和交接选择。高级工具中的规则簿和快照草稿会保留。")));
    confirm.append(uxButton('ux-reset-cancel', L('Cancel reset', "取消重置"), () => { confirm.hidden = true; }), uxButton('ux-reset-accept', L('Clear sources and start again', "清空文件并重新开始"), () => {
      invalidate(); columnMapping = []; Object.assign(savedRules, { keys: [], ignoreColumns: [], trimValues: false, ignoreCase: false, tolerances: [] }); uxPreviousKeys = null; uxPairDraft = null;
      for (const side of ['before', 'after']) { generation[side]++; state[side] = null; originals[side] = null; names[side] = ''; fileErrors[side] = ''; $(side + '-file').value = ''; $(side + '-paste').value = ''; $(side + '-delimiter').value = 'auto'; $(side + '-name').textContent = side === 'before' ? L('Choose your baseline', "选择旧文件") : L('Choose your revision', "选择新文件"); $(side + '-hint').textContent = L('Select a UTF-8 CSV file', "选择 UTF-8 编码的 CSV 文件"); $('ux-pair-' + side).value = ''; }
      $('review-panel')?.remove();
      for (const id of ['acceptance-output','snapshot-output','counts','records','schema','diagnostics','filters','exports','visible-count','field-summary','ux-handoff-counts','ux-filter-chips','ux-field-count','ux-focused-entry','ux-position','ux-field-frequency','ux-unresolved-list','ux-result-empty']) $(id)?.replaceChildren();
      $('ux-orders-confirm').hidden = true;
      $('ux-pair-apply').disabled = true; $('ux-pair-output').textContent = ''; $('config-status').textContent = ''; $('ux-line-output').replaceChildren(); updateKeys([], false); showErrors(); confirm.hidden = true;
    })); reset.append(confirm);

}
{

    const handoff = uxPanel('ux-summary', L('Download a human-readable handoff', "下载可读交接摘要"));
    handoff.append(make('p', L('Includes input labels, selected key column names, full counts and current display scope. Original keys and cell values are omitted. Input filenames and column names can still identify your data.', "摘要包含文件名、主键列名、完整计数和当前显示范围。省略原始键值及单元格值；文件名和列名仍可能标识数据来源。")));
    handoff.append(uxButton('ux-summary-download', L('Download handoff summary', "下载交接摘要"), () => { if (!state.result) return; const filter = currentFilter(), count = C.filterRecords(state.result, filter).length;
      const text = [L('RowDelta reconciliation handoff', "RowDelta 对账交接摘要"), L('Before source: ', "旧文件：") + JSON.stringify(names.before), L('After source: ', "新文件：") + JSON.stringify(names.after), L('Before key columns: ', '旧文件的实际主键列：') + JSON.stringify(state.result.rules.keys), L('After key columns: ', '新文件的实际主键列：') + JSON.stringify(state.result.rules.keys.map(key => columnMapping.find(pair => pair.before === key)?.after || key)), L('Full comparison counts: ', "完整比较计数：") + (chinese ? Object.entries(state.result.counts).map(([kind,count])=>enumText(kind)+' '+count).join('，') : JSON.stringify(state.result.counts)), L('Display scope: type=', "显示范围：类型＝") + enumText(filter.type) + L('; field=', "，字段＝") + JSON.stringify(filter.field) + (filter.field ? L(' (source columns before / after: ', '（实际旧列／新列：') + JSON.stringify(state.before.headers.includes(filter.field) ? filter.field : null) + ' / ' + JSON.stringify(state.after.headers[effectiveAfter().headers.indexOf(filter.field)] ?? null) + L(')', '）') : '') + L('; search=', "，搜索＝") + (filter.query ? L('[active; query text omitted]', "已启用（省略搜索词）") : L('[none]', "无")), L('Matching entries: ', "匹配条目：") + count + L(' of ', " / ") + state.result.records.length, L('Selected entries: ', "已选条目数：") + uxSelection.size, L('Unresolved entries are unpaired. Known field changes exclude unresolved pairings.', "待核对记录保持未配对，字段变化汇总仅含已知差异。"), L('Original keys, search query and cell values are omitted. Source filenames and column names are included.', "摘要省略原始主键值、搜索词及单元格值，保留文件名和列名。"), L('This handoff is comparison evidence, not an acceptance or correctness certificate.', "本摘要用于核对比较证据。请结合业务规则自行验收。")].join('\n') + '\n'; download(text, 'rowdelta-handoff.txt', 'text/plain;charset=utf-8');
    }));

}
    const preflight = make('details', undefined, 'ux-panel'); preflight.id = 'ux-preflight';
    preflight.append(make('summary', L('Inspect inputs before comparison', "比较前检查输入")));
    $('identity-rules').before(preflight);
    for (const id of ['ux-previews', 'ux-candidates', 'ux-schema']) {
      const panel = $(id); if (panel) preflight.append(panel);
    }
    setupColumnQuality();
    uxReady = true; refreshUx();
  }

  setupMajor(); setupUx();
})();
