# rowdelta v2.9.0 candidate validation

The new regression failed against the previous candidate before implementation. The complete cumulative tests passed after implementation.

Real Chromium offline acceptance ran on the standalone HTML copied into an empty directory, including imports, downloads, malicious extra-field rejection and the visible version-specific demo. No simulated DOM result is described as a browser run.

- [MAJOR_CHECKS.json](MAJOR_CHECKS.json)
- [BROWSER_VALIDATION.json](BROWSER_VALIDATION.json)

SHA256 `rowdelta.html`: `69afa63372a2a9ef9512ca9a23f531b6efcd4ab1ca448a7d5fb3d9d1aafe7613`. Private candidate only; independent review and publication have not been implied by these checks.
