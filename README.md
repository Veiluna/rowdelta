# RowDelta 3.9.0

[Download single-file release](https://github.com/Veiluna/rowdelta/releases/download/v3.9.0/rowdelta.html) · [Try online](https://veiluna.github.io/rowdelta/) · [中文说明](README.zh-CN.md)

**Offline snapshot difference export.**

Download only `rowdelta.html` into an empty directory and open it locally. Click **Try the sample**, then **Run rulebook demo**. Edit the JSON, **Run acceptance rules**, import another rulebook, or **Download rulebook**. Click **Run cross-run demo** to populate two independently computed synthetic snapshots and compare them. **Save current snapshot** downloads the current comparison; import two saved snapshots or paste JSON and click **Compare snapshots**.

## New workflow

The editable demo rulebook intentionally fails budgets so the output demonstrates a decision. The unresolved-entry rule observes **3 unresolved entries** in the built-in rulebook demo (blank source keys remain separate unresolved entries). Use the resulting JSON and physical source evidence for review; change limits explicitly for your own policy. [Download the complete editable rulebook](examples/acceptance-rules.json).

```json
{
  "schema": "rowdelta.rules/1",
  "rules": [
    {
      "id": "budget-max-unresolved",
      "kind": "max-unresolved",
      "limit": 0
    },
    {
      "id": "budget-max-added",
      "kind": "max-added",
      "limit": 0
    },
    {
      "id": "budget-max-removed",
      "kind": "max-removed",
      "limit": 0
    },
    {
      "id": "budget-max-changed",
      "kind": "max-changed",
      "limit": 0
    },
    {
      "id": "budget-min-unchanged",
      "kind": "min-unchanged",
      "limit": 100
    },
    {
      "id": "budget-max-field-changes",
      "kind": "max-field-changes",
      "limit": 0,
      "column": "stock"
    },
    {
      "id": "budget-max-blank-keys",
      "kind": "max-blank-keys",
      "limit": 0,
      "side": "before"
    },
    {
      "id": "budget-max-duplicate-groups",
      "kind": "max-duplicate-groups",
      "limit": 0,
      "side": "before"
    },
    {
      "id": "budget-max-wide-changes",
      "kind": "max-wide-changes",
      "limit": 0,
      "width": 1
    }
  ]
}
```

## Behavior and evidence boundaries

Rulebooks use `rowdelta.rules/1`, distinct nonempty `id` values and exact supported fields. Counts are reconciliation entries, with unresolved groups left unpaired. Imported JSON is validated; errors do not echo cell values. The acceptance panel works on the full current comparison independently of display filters. Edited and imported rulebooks stay in this tab across source changes and comparison reruns; only an explicit rulebook demo replaces them. When the CSV comparison changes, its previous decision is marked for rerun. Field budgets count known changed entries only; an unknown/ignored field returns unknown. Blank-key budgets use the complete selected original key tuple per source. Duplicate-group budgets use complete nonblank selected original key tuples per source. Modification width counts known modified fields on changed entries. Snapshots use `rowdelta.snapshot/1`. Only metrics implemented in this version are captured. Both snapshots must have identical comparison rules and source headers for comparison-count deltas; mismatches yield unknown. Metrics not recorded on one side remain unknown. Within a metric recorded on both sides, a missing bucket means zero observations. These are aggregate evidence, not production correctness assertions. Snapshots contain field names, physical line indexes, aggregate counts and rule semantics; no cell or key values. The independent snapshot workspace is available immediately without loading CSV. Both imported drafts and their comparison output remain across CSV changes; capturing the current comparison only replaces the later snapshot. Imported metrics must satisfy the known count relationships available in this version. A column present on only one side after mapping and included in the comparison changes on every resolved matched row. The unchanged count must then be zero. Each such column must count every changed row when field metrics are present. Unmapped-column inventory is independently comparable structural metadata: additions/removals can be listed even when comparison-count semantics differ, and each row states this limited scope. The v3.3 demo adds newColumn on one source, so its inventory delta is +1 while status-count deltas stay unknown. The compatibility explanation compares rule and header identities separately. Minimum absolute delta is a nonnegative integer; zero retains unchanged counters and one hides zero deltas while retaining unknown results.

## Cumulative capabilities

- Executable acceptance rulebooks
- Added-entry budgets
- Removed-entry budgets
- Changed-entry budgets
- Minimum unchanged evidence
- Per-field change budgets
- Source blank-key budgets
- Composite duplicate-group budgets
- Modification width budgets
- Downloadable acceptance decisions
- Cross-run aggregate snapshots
- Per-field snapshot deltas
- Blank-key source line deltas
- Unmapped column lifecycle
- Composite-key quality deltas
- Modification width deltas
- Co-changing field pair deltas
- Comparison semantic explanations
- Absolute delta focus
- Offline snapshot difference export

## Retained 1.x comparison and review guide

The following reference documents established entry points that still run in this candidate. Historical release descriptions below refer to the retained 1.x workflow.

[Try online (latest)](https://veiluna.github.io/rowdelta/) · [Download offline HTML v1.30.0](https://github.com/Veiluna/rowdelta/releases/download/v1.30.0/rowdelta.html) · [中文说明](README.zh-CN.md)

**Download value-free review summary**. Download `rowdelta.html` and double-click it, or open source `index.html`. Click **Try the sample**, then use **Local review workbench → Download value-free review summary → Run review**. Zero install; the downloaded HTML works offline.

The built-in inventory demo produces **1 added, 1 removed, 2 changed, 1 unchanged and 0 unresolved entries**. The downloadable duplicate-key CSV fixture has different results, documented in the [comparison reference](docs/COMPARISON_REFERENCE.md). Each review view explains a separate question while retaining the same comparison and original source lines.

## Local review workflow

1. Load or paste Before and After CSV, select keys and rules, then Compare.
2. Select a view in **Local review workbench** and click **Run review**. Views cover the full comparison, independently of existing text/type/field filters.
3. For physical-line lookup, choose Before or After and the positive starting line of a source record. A multiline quoted record is located by its start line.
- For exact modification width, enter the number of known changed fields; only Changed entries participate.
- For source-side evidence, choose Before or After; entries without records on that side are omitted.
- For exact keys, enter a JSON array of strings in selected-key order, e.g. `["SKU-001"]`. Matching uses original text; `01` and `1` differ. Keys are used for lookup but omitted from the summary output.
- **Review synthetic demo** resets to the built-in example and computes its review summary through the real comparison pipeline.
- **Download value-free summary** saves aggregate full-comparison counts, with no cell values, key tuples or source filenames. Saving requires clicking the button.

## Available review views

- **Change type totals** (`types`)
- **Status proportions** (`shares`)
- **Matched physical line index** (`index`)
- **Locate a physical source line** (`line`)
- **Known field changes by status** (`field-cross`)
- **Field co-change matrix** (`cochange`)
- **Modified field count distribution** (`widths`)
- **Filter exact modification width** (`width-filter`)
- **Entries with source-side evidence** (`side`)
- **Exact selected key tuple lookup** (`key`)
- **Blank key component diagnostics** (`blanks`)
- **Unresolved residual group sizes** (`residual`)
- **Selected key mapping audit** (`mapping`)
- **Unmatched source columns** (`unmapped`)
- **Source column blank density** (`density`)
- **Exact nonblank distinct counts** (`distinct`)
- **Value-free frequency buckets** (`buckets`)
- **One-click synthetic review summary** (`demo`)
- **Download value-free review summary** (`summary`)

Counts are reconciliation entries unless a field explicitly says source rows. An unresolved entry can contain multiple original rows; its field differences remain unknown. No review summary includes cell or key values. Headers and line indexes can still be sensitive. The original comparison cards retain the source evidence. Unknown denominators are `null`, never zero.

Field/status counts use known differences in Changed, Added and Removed entries. The co-change matrix (when available) counts pairs within known Changed entries; it does not guess unresolved pairs.

Blank-key component counts use the full selected tuple and count a row once per blank component, so component counts may overlap. Residual group sizes (when available) describe post-cancellation unresolved groups; one-sided blank-key entries remain unpaired evidence.

Explicit mappings pair columns first. Among the remaining columns, matching names pair automatically. The view lists each unpaired column under its original name. Selected-key mapping audit (when available) lists the actual Before/After source names.

Blank density treats whitespace-only cells as blank and uses all source data rows as denominator.

Distinct counts use exact original nonblank text; normalization and tolerances do not alter source statistics.

Frequency buckets count distinct nonblank values occurring once, 2–4 times or 5+ times. Their denominator is the number of distinct nonblank values; values themselves never appear.

## Full comparison features and compatibility

All previous CSV features remain available: composite exact-text keys; duplicate cancellation using participating raw fields; ambiguous/blank identities retained as unresolved; ignored fields; optional non-key whitespace/case normalization; absolute numeric tolerances; explicit one-to-one column mapping; independent comma/semicolon/Tab parsing; UTF-8 files and pasted data; source swap; selected key quality; paginated evidence; type/text/known-field filters; protected visible CSV; full original-value JSON; reusable config import/export.

See [the complete established comparison guide](docs/COMPARISON_REFERENCE.md) for rules, examples, limits and configuration schema. Its original historical version headings are retained as reference. No hosted server is required.

## Validation

`node --test`, `node scripts/build.cjs`, `node scripts/lint.cjs`. Each standalone attachment is rebuilt from this version’s source. See [VALIDATION.md](VALIDATION.md). [MIT](LICENSE).
