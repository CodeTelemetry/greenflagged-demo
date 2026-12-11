# Greenflagged dependency remediation pilot

What should a coding agent do after a registry rejects a dependency? Start with the registry’s decision, install its suggested alternative, and test the behavior the application relies on. This pilot has two examples with different outcomes.

## 1. A recommended JWT upgrade passes the checks

On December 11, 2026, Greenflagged reported this decision for a request for `jsonwebtoken@8.5.1` in an empty project:

```text
npm error 404 Not Found - GET https://greenflagged.dev/npm/jsonwebtoken/-/jsonwebtoken-8.5.1.tgz - jsonwebtoken@8.5.1 is rejected. greenflagged alternative: jsonwebtoken@9.0.3
```

Greenflagged’s `check_package` response identified the same package and version, returned `rejected` for that version, and suggested `9.0.3`. Both excerpts came from the partner’s live registry check. [Decision record](examples/jsonwebtoken/registry-decision.json)

**Verify the remedy.** From a checkout of this repo, use Node.js 24 and npm:

```sh
cd examples/jsonwebtoken
npm ci --ignore-scripts --no-audit
npm test
```

The lockfile resolves the recommended release from public npm, so this part works without a Greenflagged account. The tests check the installed version, verify a correctly signed token with its configured key, and confirm verification rejects that same token when the key is missing. The test key is generated in memory. The expected result is three passing tests. [Test source](examples/jsonwebtoken/verify.test.cjs) · [CI runs](https://github.com/CodeTelemetry/greenflagged-demo/actions/workflows/jwt-pilot.yml)

Greenflagged also reported that its own advisory regression check passed on 9.0.3. The CI checks above cover the installation and normal application behavior. [Upstream advisory](https://github.com/advisories/GHSA-qwph-4952-7xr6)

## 2. A suggested crypto shim installs but fails a browser test

In the original agent run, a local registry replayed the earlier Greenflagged rejection for a transitive dependency of `crypto-browserify@3.12.1`. The agent applied the suggested shim, installed from public npm and verified the resolved dependency. SHA-256 passed. Browser ECDH key generation failed with `bn.toArray is not a function`. Greenflagged reproduced the failure and updated its advice for the browser polyfill path: remove or replace the polyfill and use an implementation that supports the required curves.

[Watch the original CodeTelemetry replay](https://codetelemetry.com/public/sessions/pub_GyIfzujF0sO76XizlMaLUJZ6WJc0_wQ-IOi9DdjKItI) · [Inspect the eight agent commands](https://github.com/CodeTelemetry/greenflagged-demo/blob/codex/remediate-elliptic/evidence/agent-run.json) · [Inspect the failing compatibility test on PR #1](https://github.com/CodeTelemetry/greenflagged-demo/pull/1) · [Original reproduction instructions](https://github.com/CodeTelemetry/greenflagged-demo/blob/f97f89f/README.md)
