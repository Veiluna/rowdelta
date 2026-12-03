# rowdelta v2.3.0 candidate validation

The new regression failed against the previous candidate before implementation. The complete cumulative tests passed after implementation.

Real Chromium offline acceptance ran on the standalone HTML copied into an empty directory, including imports, downloads, malicious extra-field rejection and the visible version-specific demo. No simulated DOM result is described as a browser run.

- [MAJOR_CHECKS.json](MAJOR_CHECKS.json)
- [BROWSER_VALIDATION.json](BROWSER_VALIDATION.json)

SHA256 `rowdelta.html`: `2254abd8c58072a55dea2a00169b35f4e7a690b52d7e07f636717b491a55c938`. Private candidate only; independent review and publication have not been implied by these checks.
