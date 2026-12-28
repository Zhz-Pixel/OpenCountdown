<div align="center">

<img src="docs/assets/banner.svg" alt="OpenCountdown — a virada começa na sua TV" width="100%">

[![Versão](https://img.shields.io/badge/version-1.0.3-D4AF37)](CHANGELOG.md)
[![License: MIT](https://img.shields.io/badge/license-MIT-2f9e66)](LICENSE)
[![Node.js 22.22+](https://img.shields.io/badge/Node.js-22.22%2B-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-F38020?logo=cloudflare&logoColor=white)](https://workers.cloudflare.com/)

**Uma contagem regressiva de Réveillon que transforma a TV da sala em uma experiência compartilhada.**

[Começar](#comece-em-3-passos) · [Personalizar](#deixe-com-a-sua-cara) · [Como funciona](#por-trás-da-tela) · [Contribuir](CONTRIBUTING.md) · [English](README.en.md)

</div>

## Uma virada para lembrar

Abra o OpenCountdown na Smart TV. Enquanto o relógio se aproxima da meia-noite, os convidados enviam fotos pelo celular através de um QR Code que reaparece durante a apresentação. As novas fotos entram no álbum automaticamente. Na virada, a tela exibe uma contagem regressiva especial e fogos.

Não é preciso instalar um aplicativo nos celulares. Você hospeda sua própria instância e escolhe o ano, o fuso horário e a identidade visual.

| Experiência | O que está incluído |
|---|---|
| **Painel para TV** | Relógio, galeria sem cortes, transições e modo de menor carga gráfica. |
| **QR Code recorrente** | Gerado localmente; reaparece durante o ciclo, mesmo sem fotos. |
| **Álbum colaborativo** | Envio pelo navegador, fila, progresso, novas tentativas e prioridade para fotos recentes. |
| **Formatos de imagem** | JPG, PNG e HEIC/HEIF, quando o navegador ou conversor suporta a imagem; conversão para JPEG. |
| **Virada automática** | Dez segundos finais em tela cheia, 30 segundos de celebração e volta à apresentação. |
| **Tempo real** | WebSocket com Durable Objects e consulta HTTP de reserva. |

## Telas reais do OpenCountdown

**Contagem regressiva para 2027**

![Painel do OpenCountdown com relógio e contagem regressiva](docs/assets/contagem.jpg)

**Celebração da virada (modo de ensaio)**

![Tela de celebração de Ano-Novo com fogos dourados](docs/assets/celebracao.jpg)

## Comece em 3 passos

> **Requisitos:** Node.js 22.22.2+ (LTS 22), 24.15+ (LTS 24) ou 26+, npm e uma conta [Cloudflare](https://dash.cloudflare.com/) para hospedar. A arquitetura foi projetada para o plano gratuito; confira os [limites do Workers](https://developers.cloudflare.com/workers/platform/limits/) e [preços de Durable Objects](https://developers.cloudflare.com/durable-objects/platform/pricing/) antes de disponibilizar para muitas pessoas.

### 1. Baixe e teste

```bash
git clone https://github.com/Zhz-Pixel/OpenCountdown.git
cd OpenCountdown
npm ci
npm test
npm run dev
```

Abra o endereço exibido no terminal. Para ensaiar a virada, adicione `?ensaio=1` (inicia a simulação após 15 segundos).

### 2. Publique sua instância

```bash
npx wrangler login
npm run deploy
```

O `wrangler.jsonc` configura um Worker chamado `open-countdown`, Static Assets e um Durable Object SQLite independente. Se o nome já existir na conta, escolha outro antes de publicar. **Não reutilize armazenamento de um projeto que contém fotos pessoais.**

### 3. Abra na TV e compartilhe com seus convidados

1. Abra a URL HTTPS do Worker na TV, de preferência acrescida de `?k=nome-da-sua-sala`.
2. Ative o modo tela cheia, quando disponível.
3. Os convidados escaneiam o QR Code para enviar fotos. O QR inclui o código da sala.
4. Deixe o painel rodando até a virada.

**Atenção:** `localhost` só funciona no próprio dispositivo. Para convidados, use um endereço HTTPS acessível. Evite divulgar a URL de uma sala com fotos privadas.

## Deixe com a sua cara

Edite `public/config.js`. Não é necessário alterar o JavaScript do relógio:

```js
window.OPENCOUNTDOWN_CONFIG = {
  targetYear: 2027,
  timeZone: 'America/Sao_Paulo',
  locale: 'pt-BR',
  qr: { intervalSeconds: 60, durationSeconds: 15 },
  visual: {
    background: '#050505',
    gold: '#f3d588',
    silver: '#d9dde5',
    accent: '#ffffff'
  },
  labels: {
    title: 'OpenCountdown',
    subtitle: 'Uma nova história começa à meia-noite',
    celebration: 'Feliz Ano-Novo!'
  }
};
```

O ano indica o início de 1º de janeiro no fuso escolhido. Use um identificador IANA como `America/Bahia`, `Europe/Lisbon` ou `UTC`. O QR tem intervalo padrão de 60 segundos e permanece 15 segundos na tela; a troca aguarda o fim do slide atual e a virada tem prioridade.

### Atalhos de navegação

| Parâmetro | Resultado |
|---|---|
| `/` | Painel de apresentação |
| `/?enviar=1` | Upload de fotos pelo celular |
| `/?k=evento-2027` | Álbum separado pelo código informado |
| `/?leve=1` | Modo para aparelhos com menor desempenho |
| `/?ensaio=1` | Simulação da virada, sem consumir a celebração real |

Combine parâmetros com `&`, por exemplo `/?k=evento-2027&leve=1`. O QR carrega somente o código da sala e o parâmetro de envio.

## Por trás da tela

```mermaid
flowchart LR
    TV["TV · relógio e galeria"] <-->|WebSocket / HTTP| W["Cloudflare Worker"]
    Phone["Celular · QR e envio"] -->|JPEG| W
    W <-->|álbum por sala| DO["Durable Object · SQLite"]
    W --> A["Static Assets"]
```

- Front-end em HTML, CSS e JavaScript, sem framework.
- Worker serve os arquivos estáticos de `public/` e encaminha a API.
- Durable Object mantém fotos e IDs do álbum, com deduplicação SHA-256.
- Relógio usa data, ano e fuso configurados; não depende de um cron no servidor.
- QR gerado localmente por uma biblioteca vendorizada. A biblioteca de conversão HEIC/HEIF é carregada de CDN quando necessária; fontes externas têm fallback.

| Limite da aplicação | Valor |
|---|---|
| Fotos por sala | 200 |
| Tamanho de envio por foto | 1,35 MB (JPEG após compressão) |
| Código de sala | até 128 caracteres: letras, números, `_` e `-` |
| Plano | cotas da conta Cloudflare também se aplicam |

### Contrato da API

| Método e rota | Função |
|---|---|
| `GET /api/fotos` | Lista IDs do álbum. |
| `POST /api/fotos` | Envia JPEG no corpo da requisição. |
| `GET /api/foto/:id` | Recupera imagem armazenada. |
| `GET /api/ao-vivo` | Upgrade WebSocket para receber atualizações. |

As rotas aceitam o parâmetro `k`. Sem código, a sala padrão é compartilhada. Consulte [instalação e solução de problemas](docs/INSTALL.md) para detalhes.

## Privacidade e segurança

**O código de sala não é autenticação.** Nesta versão, quem tiver o endereço da sala pode acessar e enviar imagens. Não há login, expiração, moderação nem exclusão de fotos pela interface. Use somente com convidados de confiança; crie uma instância separada para cada evento quando necessário. Não compartilhe a URL de álbum privado em redes sociais.

Reportes de segurança: [SECURITY.md](SECURITY.md). Não publique fotos, tokens, arquivos de ambiente ou URLs privadas em issues.

## Desenvolvimento

```bash
npm ci
npm test
npm run dry-run
```

| Pasta / arquivo | Responsabilidade |
|---|---|
| `public/` | Interface de TV e celular, configurações e QR local |
| `worker.js` | API e armazenamento em tempo real |
| `tests/` | Relógio/fuso, QR, apresentação simulada e upload |
| `wrangler.jsonc` | Configuração de publicação |
| `docs/` | Guias e material visual |

Os arquivos de prévia na raiz espelham `public/`. Mantenha os dois conjuntos sincronizados se alterar interface ou configuração.

## Comunidade

O projeto é aberto a melhorias. Encontrou um bug? [Abra uma issue](https://github.com/Zhz-Pixel/OpenCountdown/issues/new/choose), sem dados pessoais. Quer contribuir? Leia [CONTRIBUTING.md](CONTRIBUTING.md). Veja o histórico em [CHANGELOG.md](CHANGELOG.md).

## Apoie o projeto

O OpenCountdown é gratuito e de código aberto. Se quiser apoiar voluntariamente o desenvolvimento, você pode contribuir pelo LivePix. Nenhuma contribuição é necessária para usar o projeto.

[![Apoiar via LivePix](https://img.shields.io/badge/Apoiar-LivePix-00BFA6?style=for-the-badge)](https://livepix.gg/ciadasec)

## Licença

Código do OpenCountdown sob a [MIT](LICENSE). Bibliotecas e ícones externos mantêm suas próprias licenças; consulte [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

<div align="center">

**Feito para transformar a contagem em boas memórias.**

Se o projeto for útil, uma estrela no GitHub ajuda outras pessoas a descobri-lo.

</div>
