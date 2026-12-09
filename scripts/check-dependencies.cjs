const assert = require('node:assert/strict');
const { packages } = require('../package-lock.json');
const aliases = Object.entries(packages).filter(([path]) => path.endsWith('/node_modules/elliptic') || path === 'node_modules/elliptic');
assert.ok(aliases.length, 'expected a transitive elliptic dependency');
for (const [path, entry] of aliases) {
  const installed = require('../' + path + '/package.json');
  for (const pkg of [entry, installed]) {
    assert.equal(pkg.name, '@soatok/elliptic-to-noble');
    assert.equal(pkg.version, '9999.0.0');
  }
  console.log(path, '=>', installed.name, installed.version);
}
