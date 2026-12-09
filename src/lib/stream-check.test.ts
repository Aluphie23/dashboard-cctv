import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { checkStream } from './stream-check';

test('checkStream maps playlist, bad response and no answer to a status', async () => {
  const server = http.createServer((req, res) => {
    if (req.url === '/ok.m3u8') return res.end('#EXTM3U\n#EXT-X-VERSION:3\n');
    if (req.url === '/html') return res.end('<html>login</html>');
    if (req.url === '/hang') return; // never answers
    res.statusCode = 404;
    res.end();
  });
  await new Promise<void>((r) => server.listen(0, r));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

  try {
    assert.equal(await checkStream(`${base}/ok.m3u8`), 'online');
    assert.equal(await checkStream(`${base}/html`), 'error');
    assert.equal(await checkStream(`${base}/missing`), 'error');
    assert.equal(await checkStream(`${base}/hang`, 200), 'offline');
    assert.equal(await checkStream('http://127.0.0.1:1/none'), 'offline');
  } finally {
    server.closeAllConnections();
    server.close();
  }
});
