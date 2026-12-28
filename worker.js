const MAX_PHOTO_BYTES = 1_350_000;
const MAX_PHOTOS = 200;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      const key = url.searchParams.get('k') || 'public';
      const id = env.FOTOS.idFromName(`open-countdown:${key}`);
      return env.FOTOS.get(id).fetch(request);
    }
    return env.ASSETS.fetch(request);
  },
};

export class Fotos {
  constructor(state) {
    this.state = state;
    this.storage = state.storage;
  }

  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === '/api/ao-vivo' && request.headers.get('Upgrade') === 'websocket') {
      const pair = new WebSocketPair();
      const [client, server] = Object.values(pair);
      server.accept();
      server.send(JSON.stringify(await this.ids()));
      return new Response(null, { status: 101, webSocket: client });
    }
    if (url.pathname === '/api/fotos' && request.method === 'GET') {
      return Response.json(await this.ids(), { headers: { 'Cache-Control': 'no-store' } });
    }
    if (url.pathname === '/api/fotos' && request.method === 'POST') {
      const body = await request.arrayBuffer();
      if (!body.byteLength || body.byteLength > MAX_PHOTO_BYTES) return Response.json({ erro: 'Imagem inválida ou acima de 1,35 MB.' }, { status: 413 });
      const digest = await crypto.subtle.digest('SHA-256', body);
      const hash = [...new Uint8Array(digest)].map(x => x.toString(16).padStart(2, '0')).join('');
      if (await this.storage.get(`hash:${hash}`)) return Response.json({ ok: true, repetida: true });
      const ids = await this.ids();
      if (ids.length >= MAX_PHOTOS) return Response.json({ erro: 'Álbum cheio' }, { status: 507 });
      const id = (ids.at(-1) || 0) + 1;
      await this.storage.put(`foto:${id}`, { bytes: body, hash, createdAt: Date.now() });
      await this.storage.put(`hash:${hash}`, id);
      await this.storage.put('ids', [...ids, id]);
      const payload = JSON.stringify([...ids, id]);
      for (const socket of this.state.getWebSockets()) {
        try { socket.send(payload); } catch { /* socket já fechado */ }
      }
      return Response.json({ ok: true, id });
    }
    const match = url.pathname.match(/^\/api\/foto\/(\d+)$/);
    if (match && request.method === 'GET') {
      const foto = await this.storage.get(`foto:${Number(match[1])}`);
      if (!foto?.bytes) return new Response('Foto não encontrada', { status: 404 });
      return new Response(foto.bytes, { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, immutable' } });
    }
    return new Response('Not found', { status: 404 });
  }

  async ids() { return (await this.storage.get('ids')) || []; }
}

