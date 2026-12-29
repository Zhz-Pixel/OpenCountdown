<div align="center">

<img src="docs/assets/banner.svg" alt="OpenCountdown — a virada começa na sua TV" width="100%">

# OpenCountdown

**A contagem regressiva que reúne todo mundo na frente da TV.**

[![Versão do código](https://img.shields.io/badge/version-1.2.0-D4AF37)](CHANGELOG.md)
[![Licença MIT](https://img.shields.io/badge/license-MIT-2f9e66)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-22.22.2%2B-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-F38020?logo=cloudflare&logoColor=white)](https://workers.cloudflare.com/)

[Começar](#comece-em-3-passos) · [Moderação](#moderação-de-fotos) · [Painel administrativo](#painel-administrativo) · [Personalizar](#personalização) · [English](README.en.md)

</div>

## O que é o OpenCountdown?

Uma experiência de Réveillon, de código aberto, para rodar na Smart TV: relógio, contagem regressiva, fotos enviadas pelos convidados e uma celebração com fogos visuais à meia-noite.

Cada convidado participa pelo navegador do celular, escaneando um QR Code que reaparece durante a apresentação. O anfitrião escolhe aprovação manual (padrão) ou automática para novos envios. Sem aplicativo nos celulares, sem VPS e sem necessidade de manter um computador ligado depois do deploy.

### Destaques

| Na TV | No celular |
|---|---|
| Relógio e contagem regressiva sincronizados com o fuso escolhido | QR Code recorrente e upload sem instalação |
| Galeria em tela cheia, fotos sem cortes e transições | Seleção de várias imagens, progresso e reenvio |
| Dez segundos finais e celebração de 30 segundos | JPG, PNG e HEIC/HEIF com conversão compatível |
| Modo leve para TVs com menos desempenho | Moderação manual ou automática, aprovação e recusa |
| Atualização ao vivo por WebSocket, com alternativa HTTP | Recuperação protegida da função de moderador |

## Veja na prática

**Contagem regressiva — Ano-Novo de 2027**

![Captura real do painel de relógio e contagem regressiva](docs/assets/contagem.jpg)

**Celebração da virada — modo de ensaio**

![Captura real da celebração com fogos dourados](docs/assets/celebracao.jpg)

## Como funciona

1. O anfitrião abre a apresentação na TV e escaneia o QR primeiro.
2. Os convidados acessam a mesma sala e escolhem suas fotos no celular.
3. No modo manual, cada foto nova fica **pendente** até ser moderada; no automático, novos envios válidos entram direto no álbum.
4. O anfitrião aprova ou recusa as pendentes. Somente fotos aprovadas manual ou automaticamente entram na galeria da TV.
5. À meia-noite, a celebração assume a tela; depois, a apresentação continua.

## Comece em 3 passos

**Requisitos:** Git (ou download do código), npm, Node.js compatível (`^22.22.2 || ^24.15.0 || >=26.0.0`) e uma conta [Cloudflare](https://dash.cloudflare.com/) para hospedar. O projeto foi pensado para a infraestrutura gratuita, respeitando as cotas da conta. Consulte os [limites de Workers](https://developers.cloudflare.com/workers/platform/limits/) e [preços de Durable Objects](https://developers.cloudflare.com/durable-objects/platform/pricing/).

### 1. Baixe e teste

```bash
git clone https://github.com/Zhz-Pixel/OpenCountdown.git
cd OpenCountdown
npm ci
npm test
npm run dev
```

Abra o endereço mostrado pelo Wrangler. Para simular a virada em 15 segundos, acrescente `?ensaio=1`. Testes locais não utilizam o álbum de produção.

### 2. Publique sua instância

Confira o nome do Worker em `wrangler.jsonc`; escolha um nome exclusivo se `open-countdown` já existir na sua conta. Não reutilize o armazenamento de um evento anterior sem querer.

```bash
npx wrangler login
npm run dry-run
npm run deploy
npx wrangler secret put MODERATOR_RESET_TOKEN
```

Ao ser solicitado, informe uma chave de recuperação **aleatória, forte e exclusiva**, com pelo menos 32 caracteres. Guarde-a em um gerenciador de senhas. Esse segredo habilita o painel de recuperação; não é necessário para o envio normal de fotos. Também é possível configurá-lo pelo painel da Cloudflare (veja abaixo).

### 3. Prepare a TV para a festa

- Abra a URL HTTPS do seu Worker na TV, preferencialmente com `?k=nome-da-sua-sala`.
- Ative a tela cheia, se disponível. O anfitrião deve abrir o QR antes dos convidados.
- Teste uma foto fictícia: envie de outro celular, aprove e confira se apareceu na TV.
- Retire o parâmetro `ensaio=1` para a virada real. Se a TV ficar lenta, use `leve=1`.

> O QR utiliza a URL da sala. `localhost` não é acessível aos convidados em outros aparelhos. Use a URL HTTPS do Worker publicado.

## Moderação de fotos

### Para o anfitrião

A primeira sessão de celular que abre a página de upload de uma sala assume a função de moderador. O botão **Moderação de fotos** aparecerá nesse navegador.

1. Abra **Moderação de fotos**.
2. Toque em **Atualizar fila** para carregar os envios pendentes.
3. Use **Aprovar** para liberar uma foto para a TV ou **Recusar** para excluí-la da fila.
4. Navegue pelas páginas quando houver muitos envios.

A identidade é vinculada a um token aleatório armazenado no navegador, não a uma conta ou à identidade física da pessoa. Use o mesmo navegador; limpar os dados do site ou trocar de aparelho pode causar perda de acesso à moderação.

### Aprovação automática (opcional)

No celular moderador, abra **Moderação de fotos** e toque em **Ativar aprovação automática**. Confirme o aviso. Novas fotos válidas passam direto para a TV, sem revisão; as fotos que já estavam pendentes continuam na fila. Para desligar, toque em **Voltar para manual**. O modo é salvo por sala e volta a manual quando a moderação é liberada ou zerada. Use o modo automático somente com convidados de confiança.

### Para os convidados

Escaneie o QR, escolha suas fotos e toque em **Enviar fotos**. Se o modo estiver manual, aguarde o anfitrião aprovar; no automático, o envio válido aparece na TV. Se um envio falhar, o site informa a falha e mantém a possibilidade de nova tentativa.

### Transferir a moderação

No celular moderador, abra o painel e toque em **Liberar moderação**. Confirme. A função fica disponível para o próximo navegador que abrir a página de envio da **mesma sala**. Peça ao novo responsável para abrir o QR imediatamente.

## Painel administrativo

Perdeu o celular moderador, limpou os dados do navegador ou alguém abriu o QR antes do anfitrião? O painel de recuperação permite zerar apenas a função, sem apagar o álbum.

### 1. Configure a chave de recuperação

No painel da Cloudflare:

1. Entre em **Workers & Pages** e selecione o Worker do OpenCountdown.
2. Abra **Settings → Variables and Secrets** (Configurações → Variáveis e segredos).
3. Adicione um **Secret** chamado `MODERATOR_RESET_TOKEN`, com valor aleatório de pelo menos 32 caracteres.
4. Salve e publique a configuração, se solicitado.

Alternativa pelo terminal, dentro do projeto:

```bash
npx wrangler secret put MODERATOR_RESET_TOKEN
```

**Nunca coloque a chave no README, no código, no GitHub, na URL ou no QR Code.**

### 2. Zere o moderador

Abra a URL do seu Worker com o parâmetro de administração, mantendo exatamente a sala da TV:

| Sala | Endereço do painel |
|---|---|
| Sala padrão (TV sem `k`) | `https://SEU-WORKER.workers.dev/?admin=1` |
| Sala personalizada | `https://SEU-WORKER.workers.dev/?admin=1&k=meu-reveillon` |

Substitua o domínio de exemplo pela URL real do seu Worker.

1. Digite a **Chave de recuperação** no campo do painel.
2. Toque em **Zerar moderador** e confirme.
3. O anfitrião abre novamente o QR da mesma sala antes de outras pessoas.

| O que acontece após o reset? | Resultado |
|---|---|
| Moderador anterior | Perde a autorização |
| Fotos já aprovadas | Continuam no álbum |
| Fotos pendentes | Continuam na fila |
| Próximo navegador que abrir o QR | Assume a moderação |
| Modo de aprovação | Volta ao manual |

O painel administrativo **não** assume a função por si só. Se aparecer “Chave de recuperação ainda não configurada no Worker”, verifique o Secret na Cloudflare. Se aparecer “Chave inválida”, confira a chave e o Worker correto. O reset é por sala.

## Personalização

Edite [public/config.js](public/config.js). Não é necessário reescrever o relógio:

```js
window.OPENCOUNTDOWN_CONFIG = {
  targetYear: 2027,
  timeZone: 'America/Sao_Paulo',
  locale: 'pt-BR',
  qr: { intervalSeconds: 60, durationSeconds: 15 },
  visual: { background: '#050505', gold: '#f3d588', silver: '#d9dde5', accent: '#ffffff' },
  labels: { title: 'OpenCountdown', subtitle: 'Uma nova história começa à meia-noite', celebration: 'Feliz Ano-Novo!' }
};
```

| Opção | O que altera |
|---|---|
| `targetYear` | Ano que começa à meia-noite de 1º de janeiro |
| `timeZone` | Fuso IANA, por exemplo `America/Bahia`, `America/Sao_Paulo`, `Europe/Lisbon` |
| `locale` | Idioma e formatação de datas e horas |
| `qr.intervalSeconds` / `durationSeconds` | Intervalo e duração do QR |
| `visual` | Fundo e paleta de cores |
| `labels` | Título, subtítulo e mensagem da virada |

O QR tenta reaparecer a cada 60 segundos, por 15 segundos, respeitando o fim do slide e a prioridade da virada. Sincronize o `config.js` da raiz se usar a cópia de prévia; publique novamente para aplicar mudanças no Worker.

## Atalhos de URL

| Parâmetro | Função |
|---|---|
| `/` | Apresentação na TV |
| `/?enviar=1` | Upload e moderação |
| `/?admin=1` | Recuperação na sala padrão (requer chave) |
| `/?admin=1&k=evento-2027` | Recuperação em uma sala específica |
| `/?k=evento-2027` | Álbum independente pelo código |
| `/?leve=1` | Modo leve |
| `/?ensaio=1` | Ensaio da virada após 15 segundos |

Combine parâmetros com `&`, por exemplo `/?k=evento-2027&leve=1`. O QR encaminha somente o parâmetro da sala e o de envio.

## Smart TV: recomendações

- Prefira abrir o site diretamente no navegador da TV, em vez de espelhar o celular.
- Se houver travamentos, use `?leve=1`. O modo reduz a carga das animações sem remover o relógio, a galeria ou o QR.
- O fundo animado limita a renderização; abas ocultas pausam a apresentação, e o relógio volta a se alinhar ao horário real.
- Teste a TV e o celular que serão usados na festa. Navegadores antigos podem ter limitações de WebSocket, fullscreen e formatos de imagem.

## Arquitetura

```mermaid
flowchart TD
    TV["TV: QR, relógio e galeria"] <-->|"WebSocket / HTTP"| W["Cloudflare Worker"]
    G["Celular do convidado"] -->|"Upload JPEG"| W
    M["Celular do moderador"] -->|"Aprovar / recusar"| W
    A["Painel de recuperação"] -->|"Chave secreta"| W
    W <-->|"Uma instância por sala"| DO["Durable Object · SQLite"]
    DO --> P["Fila pendente"]
    DO --> B["Álbum aprovado"]
    W --> S["Static Assets"]
```

- HTML, CSS e JavaScript, sem framework no navegador.
- Worker com arquivos estáticos e um Durable Object SQLite por sala; eleição e decisões de moderação transacionais.
- Deduplicação de fotos por SHA-256 e atualizações por WebSocket com hibernação e alternativa HTTP.
- QR local; fontes externas têm fallback. A conversão HEIC/HEIF pode carregar uma biblioteca de CDN quando necessário.
- Não exige cron para calcular a contagem, nem KV, D1 ou servidor próprio.

| Limites da aplicação | Valor |
|---|---|
| Fotos por sala | 200 no total (aprovadas + pendentes) |
| JPEG enviado | 1,35 MB por foto após compressão |
| Código da sala | Até 128 caracteres, letras/números/`_`/`-` |
| Infraestrutura | Sujeita às cotas da conta Cloudflare |

## Contrato da API

| Método e rota | Função |
|---|---|
| `GET /moderador` | Assume ou consulta a função de moderador; requer `x-aparelho`. |
| `POST /upload` | JPEG multipart `foto`; retorna `pendente: true/false` conforme o modo e estado da foto. |
| `GET /moderacao/modo` | Consulta o modo de aprovação da sala. |
| `POST /moderacao/modo/automatico` | Ativa aprovação automática para novos envios. |
| `POST /moderacao/modo/manual` | Volta à aprovação manual. |
| `GET /moderacao/pendentes` | Lista os IDs pendentes do moderador. |
| `GET /moderacao/fotos/:id` | Imagem pendente (somente moderador). |
| `POST /moderacao/fotos/:id/aprovar` | Aprova a foto e atualiza a TV. |
| `DELETE /moderacao/fotos/:id` | Recusa e remove a foto pendente. |
| `POST /moderacao/reset` | Libera a função, preservando álbum e fila. |
| `POST /admin/moderador/reset` | Recupera a função com `Authorization: Bearer <chave>` e `x-aparelho`. |
| `GET /api/fotos` | Lista exclusivamente IDs aprovados. |
| `POST /api/fotos` | Compatibilidade com envio JPEG bruto; respeita o modo de aprovação. |
| `GET /api/foto/:id` | Recupera exclusivamente uma imagem aprovada. |
| `GET /api/ao-vivo` | Upgrade WebSocket para receber atualizações. |

As rotas aceitam o parâmetro `k`. Sem código, a sala padrão é compartilhada. Todas as rotas de moderação requerem a identidade do aparelho no cabeçalho `x-aparelho` (token aleatório de pelo menos 128 bits); requisições de outros aparelhos retornam HTTP 401. A eleição e as decisões são transacionais no Durable Object da sala, sem Cloudflare KV. Fotos antigas continuam aprovadas.

## Privacidade e segurança

> **Uma sala não é um login.** Qualquer pessoa que tenha o endereço pode enviar fotos pendentes e visualizar as aprovadas. O primeiro navegador a abrir o envio pode assumir a moderação. Use o projeto com convidados de confiança e faça o anfitrião assumir antes de compartilhar. Não publique links de álbuns pessoais.

O modo manual impede a publicação automática de novas imagens; o modo automático libera novos envios válidos sem revisão. O projeto não substitui autenticação de usuários, controle de acesso ao álbum nem uma política de armazenamento. Não há expiração automática. Fotos antigas já aprovadas permanecem disponíveis. Nunca envie conteúdo confidencial para uma sala pública.

Para reportar problemas: [SECURITY.md](SECURITY.md). Não anexe fotos pessoais, credenciais, dados de convidados ou links privados a issues.

## Perguntas frequentes

| Problema | Solução |
|---|---|
| QR não aparece | Aguarde o próximo ciclo; a virada e os slides em andamento têm prioridade. |
| Foto não chegou à TV | Confira se a aprovação foi feita e se TV e celular estão na mesma sala. |
| Não apareceu o painel de moderação | Outro navegador pode ter assumido; use a recuperação administrativa. |
| Chave de recuperação não configurada | Adicione o Secret no Worker; não no arquivo de configuração público. |
| HEIC/HEIF não abre | O navegador ou conversor pode não suportar o arquivo; exporte para JPEG. |
| Álbum cheio ou imagem muito grande | Confira os limites de 200 fotos e 1,35 MB por JPEG. |
| TV lenta | Use `?leve=1`, teste o navegador e evite espelhamento. |
| Horário incorreto | Confira o ano, o fuso e a hora do dispositivo. |

Mais detalhes e o checklist antes do evento estão no [guia de instalação](docs/INSTALL.md).

## Desenvolvimento e contribuições

```bash
npm ci
npm test
npm run dry-run
```

| Arquivo ou pasta | Responsabilidade |
|---|---|
| `public/` | Interface da TV e celular, QR e configurações |
| `worker.js` | API, moderação, fotos e WebSocket |
| `tests/` | Relógio, fuso, QR, upload e moderação |
| `wrangler.jsonc` | Publicação e Durable Objects |
| `docs/` | Guias e imagens |
| `README.en.md` | Documentação em inglês |

Arquivos de prévia na raiz espelham `public/`. Mantenha-os sincronizados ao editar a interface. Faça um fork, crie uma branch, execute os testes e abra uma pull request. A main é protegida; mudanças passam por revisão e checks.

[Contribuir](CONTRIBUTING.md) · [Abrir uma issue](https://github.com/Zhz-Pixel/OpenCountdown/issues/new/choose) · [Histórico de versões](CHANGELOG.md) · [Releases](https://github.com/Zhz-Pixel/OpenCountdown/releases) · [Testes no GitHub Actions](https://github.com/Zhz-Pixel/OpenCountdown/actions)

## Apoie o projeto

OpenCountdown é gratuito e de código aberto. Apoiar é totalmente opcional; nenhuma contribuição é exigida para utilizar o projeto.

[![Apoiar via LivePix](https://img.shields.io/badge/Apoiar-LivePix-00BFA6?style=for-the-badge)](https://livepix.gg/ciadasec)

## Licença

[MIT](LICENSE). As bibliotecas e os ícones externos preservam suas licenças. Consulte [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

<div align="center">

**Que a próxima virada fique na memória.**

Se o OpenCountdown ajudou na sua festa, uma estrela no GitHub ajuda outras pessoas a encontrá-lo.

</div>
