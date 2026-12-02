# Validation v1.11.0

- Node cumulative suite: 57 tests passed, no skips. Includes full-tuple metrics, delimiter-collision cases, three-key identity, mapped/reordered source columns, selection clearing, swaps and JSON release-version consistency.
- Standalone build and project lint passed (syntax, whitespace, safe DOM and offline artifact checks).
- Real Chromium 159.0.8154.6: inherited base and later-series acceptance passed, plus selected-key quality checks through actual file input and rendered UI. Config import preserves tuple order, mapped names and swapped counts stay on the correct sides, and normalization does not change keys. No page errors or HTTP(S) requests. Widths 1440, 760 and 390 had no horizontal document overflow.
- New behavior first failed on the preceding copied implementation. Browser acceptance also caught and prompted correction of the inherited JSON toolVersion string; final report and visible artifact use 1.11.0.
- Browser evidence uses synthetic records only. Node DOM harness tests are separate from real Chromium tests.
- MIT license retained unchanged. Independent diff review is still required before release.

Workspace evidence: .portfolio-qa/v1.11/rowdelta-red.txt, rowdelta-tests.txt, rowdelta-lint.txt, rowdelta-browser.json and rowdelta-tuple-*.png. The browser script reuses the preceding cumulative harness against only this new snapshot.

Review regression: the same aria-live region stays connected across key changes, mapping collision/recovery, config import, swaps and clearing the selection. Node object identity and real Chromium DOM identity were checked; no screen-reader announcement claim is made. See rowdelta-live-review-red.txt for the failing pre-fix test.
