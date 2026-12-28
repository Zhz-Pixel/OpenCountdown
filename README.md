# OpenCountdown v1.0.0

Experiência cinematográfica de Réveillon para Smart TVs, com contagem regressiva para 2027, fogos, QR Code, envio de fotos e sincronização em tempo real via Durable Object.

## Configuração

Edite `config.js` para definir ano, fuso horário, textos e paleta. O padrão é `America/Sao_Paulo` e a virada para `2027-01-01T00:00:00`.

## Instalação gratuita na Cloudflare

1. Instale Node.js 18+.
2. Execute `npm install` e `npm run deploy` neste diretório; o `wrangler.jsonc` cria o Worker `open-countdown` e o Durable Object SQLite `Fotos` independente.
3. O Worker mantém as rotas `/api/fotos`, `/api/foto/:id` e `/api/ao-vivo`; o front-end usa esses contratos para QR Code, upload e modo TV.
4. O deploy usa somente Worker Static Assets e Durable Objects; não há R2, D1, filas ou recursos pagos configurados.

Não inclua fotos pessoais, tokens, chaves ou credenciais no repositório.

## English

OpenCountdown is a cinematic New Year's Eve experience for Smart TVs, with a 2027 countdown, fireworks, QR upload flow and real-time photo synchronization through a `Fotos` Durable Object.

See `docs/INSTALL.md` for Cloudflare deployment notes. This copy contains no personal photos or credentials.

## License

MIT. See `LICENSE`.

