const MAX_PHOTO_BYTES = 1_350_000;
const MAX_MULTIPART_BYTES = MAX_PHOTO_BYTES + 65_536;
const MAX_PHOTOS = 200;
const json = (body, status = 200) => Response.json(body, {status, headers:{'Cache-Control':'no-store'}});
const unauthorized = () => json({erro:'Apenas o moderador pode acessar.'},401);
const digest = async bytes => [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');
const hashText = value => digest(new TextEncoder().encode(value));
const isApi = p => p.startsWith('/api/') || p === '/moderador' || p === '/upload' || p.startsWith('/moderacao/') || p === '/admin/moderador/reset';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (isApi(url.pathname)) {
      const key = url.searchParams.get('k') || 'public';
      if (!/^[a-zA-Z0-9_-]{1,128}$/.test(key)) return json({erro:'Código de sala inválido.'},400);
      // Reject cross-origin browser requests, including multipart form submissions.
      const origin = request.headers.get('Origin');
      if (origin && origin !== url.origin) return json({erro:'Origem não permitida.'},403);
      const id = env.FOTOS.idFromName(`open-countdown:${key}`);
      return env.FOTOS.get(id).fetch(request);
    }
    return env.ASSETS.fetch(request);
  },
};

async function readLimited(request, limit = MAX_PHOTO_BYTES) {
  if (!request.body) return null;
  const declared = Number(request.headers.get('Content-Length'));
  if (declared > limit) return null;
  const reader = request.body.getReader();
  const chunks = [];
  let size = 0;
  try {
    while (true) {
      const {value,done} = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) { await reader.cancel(); return null; }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(size);
  let pos = 0;
  for (const chunk of chunks) { bytes.set(chunk,pos); pos += chunk.byteLength; }
  return bytes;
}

async function extractPhoto(request, multipart) {
  const contentType = request.headers.get('Content-Type') || '';
  let bytes;
  if (multipart) {
    if (!/^multipart\/form-data\s*;/i.test(contentType)) return {error:json({erro:'Envie o campo foto em multipart/form-data.'},415)};
    const body = await readLimited(request, MAX_MULTIPART_BYTES);
    if (!body) return {error:json({erro:'Imagem acima de 1,35 MB.'},413)};
    try {
      const form = await new Response(body,{headers:{'Content-Type':contentType}}).formData();
      const file = form.get('foto');
      if (!file || typeof file === 'string' || form.getAll('foto').length !== 1) return {error:json({erro:'Envie uma foto por requisição.'},400)};
      if (file.type !== 'image/jpeg') return {error:json({erro:'Converta a imagem para JPEG antes de enviar.'},415)};
      if (file.size > MAX_PHOTO_BYTES) return {error:json({erro:'Imagem acima de 1,35 MB.'},413)};
      bytes = new Uint8Array(await file.arrayBuffer());
    } catch { return {error:json({erro:'Formulário de foto inválido.'},400)}; }
  } else {
    if (!/^image\/jpeg(?:\s*;|$)/i.test(contentType)) return {error:json({erro:'Envie uma imagem JPEG.'},415)};
    bytes = await readLimited(request);
    if (!bytes) return {error:json({erro:'Imagem acima de 1,35 MB.'},413)};
  }
  if (bytes.length < 4 || bytes[0]!==255 || bytes[1]!==216 || bytes[bytes.length-2]!==255 || bytes[bytes.length-1]!==217) return {error:json({erro:'Imagem JPEG inválida.'},400)};
  return {bytes};
}

const imageResponse = (foto, pending=false) => new Response(foto.bytes, {headers:{
  'Content-Type':'image/jpeg',
  'Cache-Control':pending?'no-store':'private, max-age=86400',
  'X-Content-Type-Options':'nosniff',
  'Cross-Origin-Resource-Policy':'same-origin'
}});

export class Fotos {
  constructor(state, env={}) {
    this.state = state;
    this.storage = state.storage;
    this.env = env;
  }

  async fetch(request) {
    const url = new URL(request.url), path=url.pathname, method=request.method;
    if (path === '/api/ao-vivo' && request.headers.get('Upgrade')?.toLowerCase() === 'websocket') {
      const [client, server] = Object.values(new WebSocketPair());
      this.state.acceptWebSocket(server);
      server.send(JSON.stringify(await this.ids()));
      return new Response(null, { status: 101, webSocket: client });
    }
    if (path === '/api/fotos' && method === 'GET') return json(await this.ids());
    if ((path === '/api/fotos' || path === '/upload') && method === 'POST') return this.upload(request, path === '/upload');
    const match = path.match(/^\/api\/foto\/(\d+)$/);
    if (match && method === 'GET') {
      // Pending images use a separate keyspace; legacy approved records are preserved.
      const foto = await this.storage.get(`foto:${Number(match[1])}`);
      if (!foto?.bytes) return new Response('Foto não encontrada', { status: 404, headers:{'Cache-Control':'no-store'} });
      return imageResponse(foto);
    }
    if (path === '/moderador' && method === 'GET') {
      const token = await this.device(request);
      if (!token) return unauthorized();
      const moderator = await this.storage.transaction(async txn => {
        const current = await txn.get('moderator');
        if (current) return current === token;
        await txn.put('moderator', token);
        return true;
      });
      return json({moderador:moderator});
    }
    if (path === '/admin/moderador/reset' && method === 'POST') {
      // A distinct recovery route is disabled unless the deployer configured a secret.
      const configured = this.env.MODERATOR_RESET_TOKEN;
      if (typeof configured !== 'string' || configured.length < 32) return json({erro:'Recuperação não configurada.'},503);
      const candidate = request.headers.get('Authorization') || '';
      if (!candidate.startsWith('Bearer ') || candidate.length > 512 || !await this.device(request)) return unauthorized();
      // Compare fixed-length digests without returning on a mismatching byte.
      const [a,b] = await Promise.all([hashText(candidate.slice(7)),hashText(configured)]);
      let diff=0; for (let i=0;i<a.length;i++) diff |= a.charCodeAt(i)^b.charCodeAt(i);
      if (diff) return unauthorized();
      await this.storage.transaction(async txn=>{ await txn.delete('moderator'); await txn.delete('autoApprove'); });
      return json({ok:true});
    }
    if (path.startsWith('/moderacao/')) return this.moderate(request, path, method);
    return new Response('Not found', { status: 404 });
  }

  async device(request) {
    const value = request.headers.get('x-aparelho') || '';
    return /^[a-f0-9]{32,128}$/i.test(value) ? hashText(value) : null;
  }

  async upload(request, multipart) {
    const {bytes,error} = await extractPhoto(request,multipart);
    if (error) return error;
    const hash = await digest(bytes);
    const result = await this.storage.transaction(async txn => {
      const existing = await txn.get(`hash:${hash}`);
      const pending = (await txn.get('pending:ids')) || [];
      if (existing) return {ok:true,repetida:true,id:existing,pendente:pending.includes(existing)};
      const approved = (await txn.get('ids')) || [];
      if (approved.length + pending.length >= MAX_PHOTOS) return {erro:'Álbum cheio'};
      // Existing installations have no sequence yet. Start above every legacy ID.
      const previous = (await txn.get('nextPhotoId')) || Math.max(0,...approved,...pending);
      const id = previous + 1;
      await txn.put('nextPhotoId', id);
      const automatico = (await txn.get('autoApprove')) === true;
      const foto = {bytes:bytes.buffer,hash,createdAt:Date.now()};
      await txn.put(`hash:${hash}`, id);
      if (automatico) {
        await txn.put(`foto:${id}`, foto);
        await txn.put('ids', [...approved,id]);
      } else {
        await txn.put(`pending:${id}`, foto);
        await txn.put('pending:ids', [...pending,id]);
      }
      return {ok:true,id,pendente:!automatico};
    });
    if (result.ok && !result.repetida && !result.pendente) await this.broadcast();
    return json(result,result.ok?200:507);
  }

  async moderate(request,path,method) {
    const token=await this.device(request);
    if (!token) return unauthorized();
    const photo=path.match(/^\/moderacao\/fotos\/(\d+)(\/aprovar)?$/);
    // Authorize and mutate under the same transaction, so a reset cannot race approval.
    const result=await this.storage.transaction(async txn=>{
      if ((await txn.get('moderator')) !== token) return {status:401};
      if (path==='/moderacao/reset' && method==='POST') {
        await txn.delete('moderator');
        await txn.delete('autoApprove');
        return {status:200,body:{ok:true}};
      }
      if (path==='/moderacao/modo' && method==='GET') {
        return {status:200,body:{automatico:(await txn.get('autoApprove'))===true}};
      }
      if (method==='POST' && (path==='/moderacao/modo/automatico' || path==='/moderacao/modo/manual')) {
        const automatico=path.endsWith('/automatico');
        const atual=(await txn.get('autoApprove'))===true;
        if (automatico!==atual) {
          if (automatico) await txn.put('autoApprove',true);
          else await txn.delete('autoApprove');
        }
        return {status:200,body:{automatico}};
      }
      const pending=(await txn.get('pending:ids'))||[];
      if(path==='/moderacao/pendentes' && method==='GET') return {status:200,body:pending.map(String)};
      if(!photo) return {status:404};
      const id=Number(photo[1]), approving=photo[2] && method==='POST', rejecting=!photo[2] && method==='DELETE';
      if(!pending.includes(id)) {
        if(approving && (await txn.get('ids')||[]).includes(id)) return {status:200,body:{ok:true,id,repetida:true}};
        return {status:404};
      }
      const foto=await txn.get(`pending:${id}`);
      if(!foto?.bytes) return {status:404};
      if(!photo[2] && method==='GET') return {status:200,foto};
      if(!approving&&!rejecting) return {status:405};
      if(approving) {
        const approved=(await txn.get('ids'))||[];
        await txn.put(`foto:${id}`,foto);
        await txn.put('ids',[...approved,id]);
      } else {
        await txn.delete(`hash:${foto.hash}`);
      }
      await txn.delete(`pending:${id}`);
      await txn.put('pending:ids',pending.filter(value=>value!==id));
      return {status:200,body:{ok:true,id},broadcast:Boolean(approving)};
    });
    if(result.status===401) return unauthorized();
    if(result.foto) return imageResponse(result.foto,true);
    if(result.broadcast) await this.broadcast();
    return json(result.body||{erro:'Foto ou rota não encontrada.'},result.status);
  }

  async broadcast() {
    const message=JSON.stringify(await this.ids());
    for(const socket of this.state.getWebSockets()) { try { socket.send(message); } catch {} }
  }

  webSocketMessage() {}
  webSocketClose(socket,code,reason) { try { socket.close(code,reason); } catch {} }
  async ids() { return (await this.storage.get('ids')) || []; }
}
