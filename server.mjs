import { execFileSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer as http } from 'node:http';
import { createServer as https } from 'node:https';
import { networkInterfaces } from 'node:os';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { activityStore } from './activity-store.mjs';

const folder = fileURLToPath(new URL('.', import.meta.url));
const tls = resolve(folder, '.tls');
const activity = activityStore(resolve(folder, '.data'));
const port = 8765;
const tlsPort = 8766;
const files = new Map([
  ['/', ['index.html', 'text/html']],
  ['/style.css', ['style.css', 'text/css']],
  ['/lessons.js', ['lessons.js', 'text/javascript']],
  ['/practice.js', ['practice.js', 'text/javascript']],
  ['/rewards.js', ['rewards.js', 'text/javascript']],
  ['/reward-games.js', ['reward-games.js', 'text/javascript']],
  ['/words', ['words.html', 'text/html']],
  ['/words-data.js', ['words-data.js', 'text/javascript']],
  ['/words.js', ['words.js', 'text/javascript']],
  ['/activity.js', ['activity.js', 'text/javascript']],
  ['/report', ['report.html', 'text/html']],
  ['/report.js', ['report.js', 'text/javascript']],
  ['/pronunciation.js', ['pronunciation.js', 'text/javascript']],
]);
const addresses = [...new Set(Object.entries(networkInterfaces())
  .filter(([name]) => /^en\d+$/.test(name))
  .flatMap(([, entries]) => entries)
  .filter(entry => entry.family === 'IPv4' && !entry.internal)
  .map(entry => entry.address))];

function serveDemo(req, res, pathname) {
  const filename = resolve(folder, '.' + pathname);
  if (!existsSync(filename)) {
    res.writeHead(404).end();
    return;
  }
  const data = readFileSync(filename);
  const headers = { 'Content-Type': 'audio/mp4', 'Accept-Ranges': 'bytes' };
  const range = req.headers.range;
  if (!range) {
    res.writeHead(200, { ...headers, 'Content-Length': data.length });
    res.end(req.method === 'HEAD' ? undefined : data);
    return;
  }
  const match = /^bytes=(\d*)-(\d*)$/.exec(range);
  const start = match?.[1] ? Number(match[1]) : Math.max(0, data.length - Number(match?.[2]));
  const end = match?.[1] && match[2] ? Math.min(Number(match[2]), data.length - 1) : data.length - 1;
  if ((!match?.[1] && !match?.[2]) || start > end) {
    res.writeHead(416, { 'Content-Range': 'bytes */' + data.length }).end();
    return;
  }
  res.writeHead(206, {
    ...headers,
    'Content-Range': 'bytes ' + start + '-' + end + '/' + data.length,
    'Content-Length': end - start + 1,
  });
  res.end(req.method === 'HEAD' ? undefined : data.subarray(start, end + 1));
}

function json(res, status, value) {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(value));
}

async function recordActivity(req, res) {
  const origin = (req.socket.encrypted ? 'https://' : 'http://') + req.headers.host;
  if (req.headers.origin !== origin || req.headers['content-type'] !== 'application/json') {
    json(res, 403, { ok: false });
    return;
  }
  let body = '';
  try {
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 1024) {
        json(res, 413, { ok: false });
        return;
      }
    }
    const event = JSON.parse(body);
    if (!activity.add(event)) json(res, 400, { ok: false });
    else json(res, 200, { ok: true });
  } catch (error) {
    if (error instanceof SyntaxError) json(res, 400, { ok: false });
    else {
      console.error('学习记录写入失败', error.message);
      json(res, 503, { ok: false });
    }
  }
}

function serve(req, res) {
  const pathname = req.url?.split('?')[0];
  const localReport = !req.socket.encrypted &&
    (req.headers.host === 'localhost:' + port || req.headers.host === '127.0.0.1:' + port);
  if (['/report', '/report.js', '/api/report'].includes(pathname) && !localReport) {
    res.writeHead(404).end();
    return;
  }
  if (pathname === '/api/report' && req.method === 'GET') {
    json(res, 200, activity.summary());
    return;
  }
  if (pathname === '/api/checkin' && req.method === 'GET') {
    json(res, 200, { checked: activity.today() });
    return;
  }
  if (pathname === '/api/activity' && req.method === 'POST') {
    void recordActivity(req, res);
    return;
  }
  const audioPath = /^\/demo\/(?:[1-9]\d?|100)-[12]\.m4a$|^\/words-audio\/(?:[1-9]\d?|1\d{2}|200|starter-(?:[1-9]|10))\.m4a$/;
  if (['HEAD', 'GET'].includes(req.method) && audioPath.test(pathname)) {
    serveDemo(req, res, pathname);
    return;
  }
  const file = files.get(pathname);
  if (!file || !['HEAD', 'GET'].includes(req.method)) {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, {
    'Content-Type': file[1] + '; charset=utf-8',
    'Cache-Control': 'no-cache',
    'Permissions-Policy': 'microphone=(self)',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(req.method === 'HEAD' ? undefined : readFileSync(resolve(folder, file[0])));
}

function openssl(...args) {
  execFileSync('/usr/bin/openssl', args, { cwd: tls, stdio: ['ignore', 'ignore', 'pipe'] });
}

function certificates() {
  mkdirSync(tls, { recursive: true, mode: 0o700 });
  chmodSync(tls, 0o700);
  if (!existsSync(resolve(tls, 'root.cer')) || !existsSync(resolve(tls, 'root.key'))) {
    writeFileSync(resolve(tls, 'root.cnf'), [
      '[req]', 'distinguished_name=dn', 'prompt=no', 'x509_extensions=ca',
      '[dn]', 'CN=Bear English Local', '[ca]', 'basicConstraints=critical,CA:TRUE,pathlen:0',
      'keyUsage=critical,keyCertSign,cRLSign', 'subjectKeyIdentifier=hash', '',
    ].join('\n'));
    openssl('req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-sha256', '-days', '1825',
      '-config', 'root.cnf', '-keyout', 'root.key', '-out', 'root.pem');
    openssl('x509', '-in', 'root.pem', '-outform', 'der', '-out', 'root.cer');
  }
  const altNames = ['DNS:localhost', 'IP:127.0.0.1', ...addresses.map(address => 'IP:' + address)];
  writeFileSync(resolve(tls, 'server.cnf'), [
    'basicConstraints=critical,CA:FALSE', 'keyUsage=critical,digitalSignature,keyEncipherment',
    'extendedKeyUsage=serverAuth', 'subjectAltName=' + altNames.join(','), '',
  ].join('\n'));
  openssl('req', '-new', '-newkey', 'rsa:2048', '-nodes', '-subj', '/CN=localhost',
    '-keyout', 'server.key', '-out', 'server.csr');
  openssl('x509', '-req', '-in', 'server.csr', '-CA', 'root.pem', '-CAkey', 'root.key',
    '-CAcreateserial', '-days', '90', '-sha256', '-extfile', 'server.cnf', '-out', 'server.pem');
  return { key: readFileSync(resolve(tls, 'server.key')), cert: readFileSync(resolve(tls, 'server.pem')) };
}

const mac = http(serve);
mac.on('error', error => {
  console.error('Mac 服务启动失败。', error.message);
  process.exit(1);
});
mac.listen(port, '127.0.0.1', () => {
  console.log('Mac 访问：http://localhost:' + port);
  if (process.argv.includes('--open')) {
    try { execFileSync('/usr/bin/open', ['http://localhost:' + port]); }
    catch { console.log('请在浏览器中手动打开上面的地址。'); }
  }
});

try {
  const lan = https(certificates(), serve);
  lan.on('error', error => console.error('iPad 服务启动失败。', error.message));
  lan.listen(tlsPort, '0.0.0.0', () => {
    for (const address of addresses) console.log('iPad 访问：https://' + address + ':' + tlsPort);
    console.log('通过隔空投送发送到 iPad 的证书：' + resolve(tls, 'root.cer'));
    if (!addresses.length) console.log('请连接家庭 Wi-Fi 后重新启动。');
  });
} catch (error) {
  console.error('无法生成 iPad 所需的 HTTPS 证书。', error.stderr?.toString().trim() || error.message);
}
