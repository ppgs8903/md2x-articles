'use strict';
const assert = require('assert');
let sendCalls = 0; const injected = [];
global.chrome = {
  tabs: {
    query: async () => [{ id: 7, active: true, lastAccessed: 1 }],
    sendMessage: async () => {
      sendCalls++;
      if (sendCalls === 1) throw new Error('Could not establish connection. Receiving end does not exist.');
      return { ok: true, bodyFound: true, path: '/compose/articles/edit/123' };
    },
  },
  scripting: { executeScript: async (arg) => { injected.push(arg); return [{}]; } },
};
const shared = require('../shared.js');
(async () => {
  const r = await shared.askXPage('probe');
  assert(r.ok && r.bodyFound, 'auto-inject then probe succeeds');
  assert(r.autoInjected === true, 'marked autoInjected');
  assert(injected.length === 1 && injected[0].files[0] === 'content.js' && injected[0].target.tabId === 7, 'injected content.js into X tab');
  assert(sendCalls === 2, 'retried once');
  const manifest = require('../manifest.json');
  assert(manifest.permissions.includes('scripting'), 'manifest has scripting permission');
  console.log('connection auto-inject test passed');
})().catch((e) => { console.error(e); process.exit(1); });
