# rowdelta v2.5.0 candidate validation

The new regression failed against the previous candidate before implementation. The complete cumulative tests passed after implementation.

Real Chromium offline acceptance ran on the standalone HTML copied into an empty directory, including imports, downloads, malicious extra-field rejection and the visible version-specific demo. No simulated DOM result is described as a browser run.

- [MAJOR_CHECKS.json](MAJOR_CHECKS.json)
- [BROWSER_VALIDATION.json](BROWSER_VALIDATION.json)

SHA256 `rowdelta.html`: `bf3b22e4320b44d76e9ee606be21e117b5bb8283ee5b230e1f0e96093daa0174`. Private candidate only; independent review and publication have not been implied by these checks.
