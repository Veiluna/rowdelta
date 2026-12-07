# rowdelta v3.0.0 candidate validation

The new regression failed against the previous candidate before implementation. The complete cumulative tests passed after implementation.

Real Chromium offline acceptance ran on the standalone HTML copied into an empty directory, including imports, downloads, malicious extra-field rejection and the visible version-specific demo. No simulated DOM result is described as a browser run.

- [MAJOR_CHECKS.json](MAJOR_CHECKS.json)
- [BROWSER_VALIDATION.json](BROWSER_VALIDATION.json)
- [ROUND2_DELTA.json](ROUND2_DELTA.json)
- [ROUND2_BROWSER.json](ROUND2_BROWSER.json)

SHA256 `rowdelta.html`: `14e845ec708e5a31b846f1ab73054fed4b9a79b72ff3614b95e19332e739341e`. Private candidate only; independent review and publication have not been implied by these checks.
