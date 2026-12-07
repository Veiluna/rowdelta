# rowdelta v3.1.0 candidate validation

The new regression failed against the previous candidate before implementation. The complete cumulative tests passed after implementation.

Real Chromium offline acceptance ran on the standalone HTML copied into an empty directory, including imports, downloads, malicious extra-field rejection and the visible version-specific demo. No simulated DOM result is described as a browser run.

- [MAJOR_CHECKS.json](MAJOR_CHECKS.json)
- [BROWSER_VALIDATION.json](BROWSER_VALIDATION.json)
- [ROUND2_DELTA.json](ROUND2_DELTA.json)
- [ROUND2_BROWSER.json](ROUND2_BROWSER.json)

SHA256 `rowdelta.html`: `faae2a47ee06785dedd45ec0291b5c7553afaf504177aed507644d9279235a82`. Private candidate only; independent review and publication have not been implied by these checks.
