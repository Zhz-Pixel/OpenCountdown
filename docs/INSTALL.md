# Guia de instalação

## Requisitos
- Node.js 22.22.2, 24.15 ou superior compatível e npm.
- Conta Cloudflare para publicação. Não é necessário VPS.
- Navegador atualizado na TV e no celular. TVs mais antigas podem precisar do modo leve.

## Executar localmente

```bash
npm ci
npm test
npm run dev
```

Abra o endereço exibido pelo Wrangler. Use imagens fictícias durante testes. O armazenamento local não é o álbum de produção. Aponte o QR para HTTPS acessível aos convidados se forem usar celulares separados.

## Configuração e deploy

1. Edite `public/config.js` com ano, fuso, textos e cores do evento; sincronize `config.js` na raiz.
2. Confira `wrangler.jsonc`: escolha um nome exclusivo para o Worker. A classe SQLite `Fotos` será vinculada como `FOTOS`; não aponte para armazenamento de outro evento.
3. Rode `npx wrangler login` e `npm run dry-run`.
4. Rode `npm run deploy` e abra a URL HTTPS informada pelo Wrangler.
5. Configure o segredo de recuperação `MODERATOR_RESET_TOKEN` com `npx wrangler secret put MODERATOR_RESET_TOKEN` (valor forte, aleatório e de pelo menos 32 caracteres). Guarde a chave fora do código. Consulte o [painel administrativo](../README.md#painel-administrativo).
6. Abra o painel na TV com `?k=seu-evento`. Escaneie o QR primeiro no celular do anfitrião; outro celular envia uma foto de teste. Aprove no painel e confira a TV.

## Prévias de pull requests

O bloco `previews` configura a mesma classe Fotos em um namespace isolado por prévia, sem reutilizar o álbum da produção. Não envie fotos reais nem segredos para prévias; as URLs são públicas salvo quando um controle de acesso é configurado.

## Checklist antes da festa

- [ ] Hora e fuso corretos na TV; teste `?ensaio=1` (15 segundos até a virada simulada).
- [ ] QR abre a mesma sala no celular e volta a aparecer durante os slides.
- [ ] O primeiro celular é moderador e o segundo não consegue acessar a fila.
- [ ] Uma foto fictícia não aparece antes da aprovação; depois aparece na TV.
- [ ] Recusar uma foto impede sua publicação; reset libera o moderador, volta ao modo manual e preserva as fotos.
- [ ] Se desejar, ative **Aprovação automática** pelo painel do moderador e teste um envio fictício. Novos envios válidos vão direto para a TV; pendências antigas ficam na fila. Volte ao modo manual se necessário.
- [ ] Teste JPEG, PNG e HEIC/HEIF se os convidados utilizarem iPhone.
- [ ] Confira cotas da conta Cloudflare e use somente links compartilhados com convidados de confiança.
- [ ] Reabra o painel sem `ensaio=1` antes da celebração real.

## Solução de problemas

| Sintoma | Confira |
|---|---|
| QR aponta para endereço inacessível | Abra na TV a URL HTTPS pública do Worker, não localhost. |
| Fotos não aparecem | Confirme o mesmo parâmetro `k` e se a foto foi aprovada pelo moderador; depois confira a conexão. |
| HEIC não abre | O navegador/conversor pode não suportar o arquivo ou estar sem acesso ao CDN. Tente exportar JPEG. |
| Imagem muito grande ou álbum cheio | Limite de 1,35 MB por JPEG e 200 fotos por sala. |
| Animações pesadas | Abra com `?leve=1` ou ative movimento reduzido no dispositivo. |
| Virada fora do horário | Confira o ano, o fuso IANA em `public/config.js` e o relógio do dispositivo. |

**Privacidade:** Links de sala não exigem login. O primeiro celular a abrir o QR assume a moderação; pendentes ficam privados até serem aprovadas. O moderador pode recusar pendentes e liberar sua função pelo painel. Configure `MODERATOR_RESET_TOKEN` como segredo forte de 32+ caracteres no Worker para recuperação do anfitrião em `/?admin=1&k=seu-evento`. Não divulgue publicamente links de álbuns pessoais. Cotas da conta Cloudflare também se aplicam; veja os [limites oficiais](https://developers.cloudflare.com/workers/platform/limits/).

## English

Install Node.js 22.22.2+ (LTS 22), 24.15+ (LTS 24) or 26+, run `npm ci`, `npm test` and `npm run dev`. Customize `public/config.js`, choose a unique Worker name, sign in with `npx wrangler login`, run `npm run dry-run` and deploy with `npm run deploy`. Open its HTTPS URL on the TV with a room code, scan the recurring QR with a phone, send a test image and rehearse using `?ensaio=1`. Use `?leve=1` on low-performance TVs. Room links are not authenticated; use only with trusted guests.
