# rowdelta v3.5.0 candidate validation

The new regression failed against the previous candidate before implementation. The complete cumulative tests passed after implementation.

Real Chromium offline acceptance ran on the standalone HTML copied into an empty directory, including imports, downloads, malicious extra-field rejection and the visible version-specific demo. No simulated DOM result is described as a browser run.

- [MAJOR_CHECKS.json](MAJOR_CHECKS.json)
- [BROWSER_VALIDATION.json](BROWSER_VALIDATION.json)
- [ROUND2_DELTA.json](ROUND2_DELTA.json)
- [ROUND2_BROWSER.json](ROUND2_BROWSER.json)

SHA256 `rowdelta.html`: `0fdf7773e6b091b2c06f1b9f83f6adb295d6b48153d4415c7ea8ddb518d7932b`. Private candidate only; independent review and publication have not been implied by these checks.
