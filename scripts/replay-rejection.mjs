// Replay one registry policy decision. All other metadata comes from npm.
import http from 'node:http';
import { spawn } from 'node:child_process';
import { mkdtemp, copyFile, rm } from 'node:fs/promises';
import { once } from 'node:events';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const work = await mkdtemp(join(tmpdir(), 'dependency-policy-'));
let rejected = false;
const server = http.createServer((req, res) => {
  if (req.url === '/elliptic') {
    rejected = true;
    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'elliptic has no vetted versions. curated remediation: shimmed by @soatok/elliptic-to-noble' }));
  } else {
    res.writeHead(307, { location: 'https://registry.npmjs.org' + req.url });
    res.end();
  }
});
try {
  await copyFile(new URL('../package.json', import.meta.url), join(work, 'package.json'));
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  console.log('Replaying the elliptic policy decision on localhost');
  const child = spawn('npm', ['install', '--registry', 'http://127.0.0.1:' + server.address().port,
    '--cache', join(work, 'cache'), '--ignore-scripts', '--no-audit', '--no-fund', '--fetch-retries=0'],
    { cwd: work, stdio: 'inherit' });
  const [code] = await once(child, 'exit');
  console.log('npm exit:', code, '| elliptic rejection served:', rejected);
  process.exitCode = code ?? 1;
} finally {
  server.close();
  await rm(work, { recursive: true, force: true });
}
