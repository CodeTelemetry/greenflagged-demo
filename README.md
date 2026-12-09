# Greenflagged dependency remediation

An agent is adding `crypto-browserify@3.12.1`. Its browser ECDH implementation depends on `elliptic`. Follow [the remediation pull request](https://github.com/CodeTelemetry/greenflagged-demo/pull/1) from the rejected install to the replacement, dependency check and interoperability test.

## Reproduce the rejection

With Node.js 24 and npm, run `node scripts/replay-rejection.mjs` on this branch. A temporary local registry returns the example Greenflagged policy response for elliptic and redirects other package requests to public npm. Expect npm E404 and a nonzero exit. This is a replay of one policy decision. Registry policies can change.

For a live check with a Greenflagged account, use a fresh checkout and run:

```sh
npm login --registry=https://greenflagged.dev/npm/
npm install --registry=https://greenflagged.dev/npm/ --ignore-scripts --no-audit
```

See [Greenflagged](https://greenflagged.dev/) for registry access.

## Remediation run

This branch applies the suggested npm override and pins the resolved dependency tree. The [agent run](evidence/agent-run.json) contains the timestamped commands and selected output recorded before the PR opened. Reproduce the checks with Node 24:

```sh
npm ci --ignore-scripts --no-audit
npm run check:dependencies
npm test
```

The installed alias is `@soatok/elliptic-to-noble@9999.0.0`. SHA-256 passes. Browser ECDH fails during key generation with `bn.toArray is not a function`. The same two tests pass against the original dependency tree on main with `elliptic@6.6.1`. The failing test stays enabled so reviewers can see the effect of the override.

The remediation install used public npm. To check current Greenflagged policy after applying the override, use a fresh checkout of this branch, sign in as above, and run `npm install --package-lock=false --registry=https://greenflagged.dev/npm/ --ignore-scripts --no-audit`. This resolves through Greenflagged independently of the public npm URLs in the lockfile.
