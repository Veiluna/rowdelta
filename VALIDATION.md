# rowdelta v2.0.0 candidate validation

The new regression failed against the previous candidate before implementation. The complete cumulative tests passed after implementation.

Real Chromium offline acceptance ran on the standalone HTML copied into an empty directory, including imports, downloads, malicious extra-field rejection and the visible version-specific demo. No simulated DOM result is described as a browser run.

- [MAJOR_CHECKS.json](MAJOR_CHECKS.json)
- [BROWSER_VALIDATION.json](BROWSER_VALIDATION.json)

SHA256 `rowdelta.html`: `fc9bf34863b325e55f1e23fca1376ac8ac26db91179d6508a317edee2d46b33d`. Private candidate only; independent review and publication have not been implied by these checks.
