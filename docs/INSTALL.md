# Instalação / Installation

1. Instale Node.js 22+ e execute `npm install`.
2. Execute `npm test`, depois `npm run dev` para uma prévia local.
3. Edite `public/config.js`; sincronize `config.js` se usar a prévia na raiz.
4. Use `npx wrangler login`, confira o nome do Worker e execute `npm run deploy`.
5. Abra o endereço HTTPS na TV; escaneie o QR pelo celular.

A publicação usa Static Assets e um Durable Object SQLite (binding `FOTOS`, classe `Fotos`). Não compartilhe o Worker de outro projeto. O limite do álbum é de 200 fotos; a cota Cloudflare continua válida. Não há login ou moderação; use salas com convidados de confiança.

Teste a virada em `/?ensaio=1` (15 segundos até o instante simulado) e o desempenho com `/?leve=1`. O QR reaparece a cada 60 segundos aproximadamente, por 15 segundos, ajustável em configuração.

## English

Install Node.js 22+, run `npm install`, `npm test`, and `npm run dev`. Customize the settings, sign in via `npx wrangler login`, choose an independent Worker name and run `npm run deploy`. Open the HTTPS URL on the TV and scan the QR code with a phone. Never publish a room link with private family photos.
