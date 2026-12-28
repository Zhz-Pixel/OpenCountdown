# 🎆 OpenCountdown

**Transforme uma Smart TV em um painel interativo de Réveillon.**

[![License: MIT](https://img.shields.io/badge/License-MIT-gold.svg)](LICENSE)
![Version](https://img.shields.io/badge/version-1.0.1-blue.svg)

Uma experiência em tela cheia para reunir amigos e família: relógio, contagem regressiva, fogos e um álbum colaborativo atualizado ao vivo. Sem instalar aplicativo no celular.

## O que dá para fazer

- **TV:** relógio e contagem até a virada no fuso configurado.
- **QR Code recorrente:** aparece na abertura e reaparece durante a apresentação, inclusive com álbum vazio. É gerado no próprio navegador, sem enviar o endereço a um serviço de QR de terceiros.
- **Fotos colaborativas:** cada convidado escaneia o QR e envia fotos pelo celular; JPG, PNG e HEIC/HEIF são convertidos para JPEG quando o navegador/conversor suporta o arquivo.
- **Galeria:** fotos sem cortes, novas imagens com prioridade e sincronização via WebSocket, com consulta periódica de reserva.
- **À meia-noite:** últimos dez segundos em tela cheia, celebração de 30 segundos e retorno à apresentação. A preferência de movimento reduzido é respeitada nas animações CSS.
- **Código aberto:** licença MIT, configurável e independente de servidores pagos.

## Comece agora

Requisitos: Node.js 22+, npm e uma [conta Cloudflare](https://dash.cloudflare.com/). O projeto foi projetado para Workers Free; os limites e preços podem mudar. Não habilite serviços pagos para rodar o exemplo.

```bash
git clone https://github.com/Zhz-Pixel/OpenCountdown.git
cd OpenCountdown
npm install
npm test
npm run dev
```

Abra a URL da execução local no navegador. Para testar em outro dispositivo, publique em HTTPS ou use o endereço acessível pela rede. O QR deve apontar para um endereço que o celular consiga acessar, não para localhost.

### Publicar em um Worker próprio

```bash
npx wrangler login
npm run deploy
```

O `wrangler.jsonc` configura o Worker `open-countdown`, assets estáticos e um Durable Object SQLite `Fotos`. Escolha um nome exclusivo caso já exista um Worker com esse nome. Não reutilize o binding de outro projeto nem inclua credenciais no Git.

### Como usar

| Endereço | Função |
|---|---|
| `/` | Painel em tela cheia na TV |
| `/?enviar=1` | Envio pelo celular |
| `/?k=minha-sala` | Álbum separado por código de sala |
| `/?leve=1` | Modo de menor carga gráfica |
| `/?ensaio=1` | Simula a virada após 15 segundos, sem marcar a celebração real como concluída |

Em uma TV, abra o endereço HTTPS, pressione o botão de tela cheia e deixe o painel rodando. O QR mantém o código da sala, mas não leva os parâmetros de ensaio ou desempenho.

## Personalize a sua virada

Em `public/config.js`, ajuste os valores:

```js
targetYear: 2027,
timeZone: 'America/Sao_Paulo',
locale: 'pt-BR',
qr: { intervalSeconds: 60, durationSeconds: 15 },
```

- `targetYear`: ano que começa à meia-noite de 1º de janeiro.
- `timeZone`: identificador IANA, como `America/Bahia`, `Europe/Lisbon` ou `UTC`.
- `qr`: intervalo e tempo de tela em segundos. A troca respeita o fim do slide atual; a virada tem prioridade.
- `visual` e `labels`: cores principais, nome, subtítulo e mensagem da celebração.

Os arquivos na raiz espelham os assets em `public/` para prévias estáticas; mantenha-os sincronizados ao editar. A versão hospedada serve os arquivos de `public/`.

## Arquitetura e limites

```text
Celular ── JPEG ──► Worker ──► Durable Object (uma sala)
TV      ◄── WebSocket + fallback HTTP ─┘
```

- `GET /api/fotos`: IDs do álbum.
- `POST /api/fotos`: armazena JPEG, até 1,35 MB, com deduplicação SHA-256.
- `GET /api/foto/:id`: busca uma foto.
- `/api/ao-vivo`: WebSocket para receber a lista atualizada.
- Até 200 fotos por sala. O limite é da aplicação; as cotas da conta Cloudflare também se aplicam.
- A chave `k` separa álbuns, **não é autenticação**. Qualquer pessoa que tenha o link pode ver e enviar fotos. Use apenas com convidados de confiança; não publique fotos privadas nem exponha o link do evento publicamente. Não há moderação, exclusão ou login prontos nesta versão.
- HEIC pode depender de acesso à biblioteca de conversão externa; fontes também têm fallback local. O QR não depende de rede externa.
- Nenhum áudio de terceiros é incluído.

## Desenvolvimento

```bash
npm test
npm run dry-run
```

Consulte [docs/INSTALL.md](docs/INSTALL.md) e [CHANGELOG.md](CHANGELOG.md). Abra issues com passos para reproduzir, dispositivo/navegador e comportamento esperado. PRs são bem-vindos: mantenha os dados dos usuários separados do código.

## English

OpenCountdown is an MIT-licensed New Year's Eve display for Smart TVs. It combines a timezone-aware countdown, recurring local QR code, shared photo gallery, real-time updates and a midnight fireworks celebration. Clone the repo, install dependencies, run `npm test` and `npm run dev`, then deploy with `npm run deploy`. Edit `public/config.js` to customize the year, timezone, QR timing and labels. Room codes are not authentication; only share event links with trusted guests.

## Licença

[MIT](LICENSE). O gerador de QR Code incluído é [qrcode-generator 1.4.4](https://github.com/kazuhikoarase/qrcode-generator) (Kazuhiko Arase, MIT); consulte [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
