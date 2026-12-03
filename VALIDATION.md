# rowdelta v2.7.0 candidate validation

The new regression failed against the previous candidate before implementation. The complete cumulative tests passed after implementation.

Real Chromium offline acceptance ran on the standalone HTML copied into an empty directory, including imports, downloads, malicious extra-field rejection and the visible version-specific demo. No simulated DOM result is described as a browser run.

- [MAJOR_CHECKS.json](MAJOR_CHECKS.json)
- [BROWSER_VALIDATION.json](BROWSER_VALIDATION.json)

SHA256 `rowdelta.html`: `63184c7ef601ed62eac448241421193caed3e3a455f16892744e2dcd2b799b54`. Private candidate only; independent review and publication have not been implied by these checks.
