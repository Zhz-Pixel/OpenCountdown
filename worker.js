const MAX_PHOTO_BYTES = 1_350_000;
const MAX_PHOTOS = 200;
const json = (body, status = 200) => Response.json(body, {status, headers:{'Cache-Control':'no-store'}});

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      const key = url.searchParams.get('k') || 'public';
      if (!/^[a-zA-Z0-9_-]{1,128}$/.test(key)) return json({erro:'Código de sala inválido.'},400);
      const id = env.FOTOS.idFromName(`open-countdown:${key}`);
      return env.FOTOS.get(id).fetch(request);
    }
    return env.ASSETS.fetch(request);
  },
};

async function readLimited(request) {
  if (!request.body) return null;
  const declared = Number(request.headers.get('Content-Length'));
  if (declared > MAX_PHOTO_BYTES) return null;
  const reader = request.body.getReader();
  const chunks = [];
  let size = 0;
  try {
    while (true) {
      const {value,done} = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_PHOTO_BYTES) { await reader.cancel(); return null; }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(size);
  let pos = 0;
  for (const chunk of chunks) { bytes.set(chunk,pos); pos += chunk.byteLength; }
  return bytes;
}

export class Fotos {
  constructor(state) {
    this.state = state;
    this.storage = state.storage;
  }

  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === '/api/ao-vivo' && request.headers.get('Upgrade')?.toLowerCase() === 'websocket') {
      const [client, server] = Object.values(new WebSocketPair());
      this.state.acceptWebSocket(server);
      server.send(JSON.stringify(await this.ids()));
      return new Response(null, { status: 101, webSocket: client });
    }
    if (url.pathname === '/api/fotos' && request.method === 'GET') return json(await this.ids());
    if (url.pathname === '/api/fotos' && request.method === 'POST') {
      if (!request.headers.get('Content-Type')?.toLowerCase().startsWith('image/jpeg')) return json({erro:'Envie uma imagem JPEG.'},415);
      const body = await readLimited(request);
      if (!body || body.length > MAX_PHOTO_BYTES) return json({erro:'Imagem acima de 1,35 MB.'},413);
      if (body.length < 4 || body[0]!==255 || body[1]!==216 || body[body.length-2]!==255 || body[body.length-1]!==217) return json({erro:'Imagem JPEG inválida.'},400);
      const digest = await crypto.subtle.digest('SHA-256', body);
      const hash = [...new Uint8Array(digest)].map(x => x.toString(16).padStart(2, '0')).join('');
      const result = await this.storage.transaction(async txn => {
        const existing = await txn.get(`hash:${hash}`);
        if (existing) return {ok:true,repetida:true,id:existing};
        const ids = (await txn.get('ids')) || [];
        if (ids.length >= MAX_PHOTOS) return {erro:'Álbum cheio'};
        const id = (ids.at(-1) || 0) + 1;
        const updated = [...ids,id];
        await txn.put(`foto:${id}`, { bytes: body.buffer, hash, createdAt: Date.now() });
        await txn.put(`hash:${hash}`, id);
        await txn.put('ids', updated);
        return {ok:true,id,updated};
      });
      if (!result.ok) return json(result,507);
      if (result.updated) {
        const payload = JSON.stringify(result.updated);
        for (const socket of this.state.getWebSockets()) {
          try { socket.send(payload); } catch { /* socket fechado */ }
        }
      }
      return json({ok:true,id:result.id,...(result.repetida?{repetida:true}:{})});
    }
    const match = url.pathname.match(/^\/api\/foto\/(\d+)$/);
    if (match && request.method === 'GET') {
      const foto = await this.storage.get(`foto:${Number(match[1])}`);
      if (!foto?.bytes) return new Response('Foto não encontrada', { status: 404 });
      return new Response(foto.bytes, { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, max-age=86400', 'X-Content-Type-Options':'nosniff' } });
    }
    return new Response('Not found', { status: 404 });
  }

  webSocketMessage() { /* O canal apenas distribui atualizações do álbum. */ }
  webSocketClose(socket,code,reason) { try { socket.close(code,reason); } catch {} }
  async ids() { return (await this.storage.get('ids')) || []; }
}
