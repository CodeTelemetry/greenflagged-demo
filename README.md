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
