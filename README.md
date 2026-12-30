<div align="center">

<img src="docs/assets/banner.svg" alt="OpenCountdown — a virada começa na sua TV" width="100%">

# OpenCountdown

**O telão que transforma a virada do ano em uma celebração compartilhada.**

Relógio ao vivo · Contagem regressiva · Fotos pelo QR Code · Fogos à meia-noite

[![Checks](https://github.com/Zhz-Pixel/OpenCountdown/actions/workflows/checks.yml/badge.svg?branch=main)](https://github.com/Zhz-Pixel/OpenCountdown/actions/workflows/checks.yml)
[![Última release](https://img.shields.io/github/v/release/Zhz-Pixel/OpenCountdown?label=release&color=d4af37)](https://github.com/Zhz-Pixel/OpenCountdown/releases)
[![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-2f9e66)](LICENSE)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-F38020?logo=cloudflare&logoColor=white)](https://workers.cloudflare.com/)
[![Estrelas](https://img.shields.io/github/stars/Zhz-Pixel/OpenCountdown?style=flat&color=d4af37)](https://github.com/Zhz-Pixel/OpenCountdown/stargazers)

[**Experimentar a virada em 15 segundos**](https://opencountdown.ciadasec.workers.dev/?k=demo-publico&ensaio=1) · [**Instalar minha própria versão**](#comece-em-3-passos) · [English](README.en.md)

</div>

> [!NOTE]
> A demonstração é pública: use somente imagens fictícias. Para um evento real, prefira publicar sua própria instância e compartilhar a sala apenas com os convidados. O código da branch `main` contém os ajustes mais recentes; a release estável é uma versão publicada separadamente.

## Uma experiência para o Réveillon

O OpenCountdown é um projeto de código aberto que transforma uma TV, um projetor ou um monitor em um telão de Ano-Novo. Enquanto o relógio avança, os convidados enviam fotos pelo celular, o anfitrião decide o que aparece e todos acompanham a virada na mesma tela.

Não é preciso instalar aplicativos nos celulares, contratar uma VPS nem manter um computador ligado após publicar a instância. Basta um navegador na TV e internet para compartilhar as fotos.

| **Na TV** | **No celular** |
|---|---|
| Relógio local e contagem regressiva com fuso IANA | QR Code recorrente e envio em lote |
| Galeria com molduras adaptadas à proporção de cada imagem | Prévia, progresso e nova tentativa em caso de falha |
| Mosaico de memórias quando há pelo menos duas fotos diferentes | JPG, PNG e conversão compatível de HEIC/HEIF |
| Avanço por toque, clique ou tecla OK/Enter do controle | Moderação manual ou aprovação automática |
| Fogos digitais animados com rastros, brilho e formas variadas | Recuperação do moderador sem apagar o álbum |
| Tela cheia e modo leve para equipamentos menos potentes | Acesso pelo próprio navegador, sem cadastro de convidado |

## Veja na prática

<table>
<tr>
<td width="50%"><img src="docs/assets/contagem.jpg" alt="Relógio e contagem regressiva do OpenCountdown" width="100%"></td>
<td width="50%"><img src="docs/assets/celebracao.jpg" alt="Celebração do Ano-Novo em uma versão anterior" width="100%"></td>
</tr>
<tr>
<td align="center"><b>01 · Contagem regressiva</b></td>
<td align="center"><b>02 · Celebração da virada</b></td>
</tr>
</table>

*Capturas reais de uma versão anterior. Os fogos animados e as molduras proporcionais mais recentes estão na versão ao vivo.*

### Experimente sem esperar até meia-noite

| Quer testar… | Abra |
|---|---|
| Apresentação | [Relógio, QR e galeria de demonstração](https://opencountdown.ciadasec.workers.dev/?k=demo-publico) |
| A virada | [Ensaio de 45 segundos](https://opencountdown.ciadasec.workers.dev/?k=demo-publico&ensaio=1) |
| Uma TV mais antiga | [Ensaio no modo leve](https://opencountdown.ciadasec.workers.dev/?k=demo-publico&ensaio=1&leve=1) |

## Navegação

[Instalação](#comece-em-3-passos) · [Teste antes da festa](#teste-antes-da-festa) · [Moderação](#moderação-de-fotos) · [Painel administrativo](#painel-administrativo) · [Personalização](#personalização) · [Smart TV](#smart-tv-recomendações) · [Arquitetura](#arquitetura) · [API](#contrato-da-api) · [Privacidade](#privacidade-e-segurança) · [FAQ](#perguntas-frequentes) · [Contribuir](#desenvolvimento-e-contribuições)

## Como funciona

| 01 · Prepare a TV | 02 · Compartilhe pelo QR | 03 · Modere as fotos | 04 · Celebre |
|---|---|---|---|
| Abra a sua sala e deixe a apresentação em tela cheia, se disponível. | O anfitrião escaneia primeiro; os convidados abrem o mesmo QR depois. | Aprove ou recuse os envios, ou ative aprovação automática para pessoas de confiança. | À meia-noite, o telão prioriza a celebração e volta à galeria após 30 segundos. |

### A virada, segundo a segundo

| Horário no fuso configurado | O que aparece |
|---|---|
| Antes de 23:59:50 | Relógio, QR Code, fotos e mosaico em ciclos automáticos. |
| 23:59:50 → 23:59:59 | Dez segundos finais em tela cheia, sem permitir avanço acidental. |
| 00:00:00 → 00:00:29 | Mensagem de Ano-Novo e fogos animados em Canvas, sem áudio. |
| A partir de 00:00:30 | O telão retoma a apresentação automaticamente. |

O relógio usa a hora do dispositivo e o fuso configurado para calcular a virada. Os fogos só são renderizados na celebração. Em navegadores incompatíveis com Canvas ou com movimento reduzido, a apresentação preserva o visual alternativo em SVG.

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

Abra o endereço mostrado pelo Wrangler. Para simular a virada em 15 segundos, acrescente `?k=ensaio-local&ensaio=1`. Testes locais não utilizam o álbum de produção. Para testar com dois aparelhos através da internet, primeiro publique uma instância.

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

## Teste antes da festa

Separe uma sala de teste da sua sala real, por exemplo `/?k=ensaio-familia&ensaio=1`. O parâmetro `ensaio=1` muda somente o tempo da virada, **não isola o armazenamento**; é o parâmetro `k` que separa as salas.

- [ ] Na TV, confirme o horário automático e desative o descanso de tela se necessário.
- [ ] Abra primeiro o QR com o celular do anfitrião e confirme o acesso à moderação.
- [ ] Em outro celular, envie duas imagens fictícias, uma horizontal e outra vertical. Aprove ambas e confira as molduras e o mosaico.
- [ ] Toque ou pressione OK/Enter para passar o conteúdo. A virada não deve ser interrompida.
- [ ] Aguarde o ensaio: contagem final após cerca de 5 s, virada em 15 s e retorno à apresentação em 45 s.
- [ ] Se os fogos pesarem na TV, mantenha o código `k` e acrescente `&leve=1`.
- [ ] Para o Réveillon real, abra a sala real **sem** `ensaio=1` e confira se o QR está disponível.

> [!TIP]
> Exemplo para uma TV lenta: `https://SEU-WORKER.workers.dev/?k=meu-reveillon&leve=1`. Use o mesmo código no celular. Nenhum parâmetro impede outras pessoas que conheçam o link de acessarem a sala.

## Moderação de fotos

### Para o anfitrião

O primeiro navegador que abre a página de upload de uma sala assume a função de moderador. O botão **Moderação de fotos** aparecerá nesse navegador.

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
| `/?ensaio=1` | Ensaio da virada após 15 segundos (retorno em ~45 s) |
| `/?k=ensaio-familia&ensaio=1` | Ensaio em uma sala separada |

Combine parâmetros com `&`, por exemplo `/?k=evento-2027&leve=1`. O QR encaminha somente o parâmetro da sala e o de envio; não encaminha `admin`, `ensaio` ou `leve`.

## Smart TV: recomendações

- Prefira abrir o site diretamente no navegador da TV, em vez de espelhar o celular.
- Se houver travamentos, use `?leve=1`. O modo reduz a carga das animações sem remover o relógio, a galeria ou o QR.
- O fundo animado limita a renderização; abas ocultas pausam a apresentação, e o relógio volta a se alinhar ao horário real.
- Os fogos têm limite de partículas, resolução e ritmo de renderização adaptáveis; o modo leve usa buffers menores. Os recursos do Canvas são liberados no fim da festa.
- A moldura individual e do mosaico acompanha a proporção natural da foto, inclusive na horizontal, vertical e quadrada.
- Clique/toque na tela ou pressione OK/Enter, seta direita ou espaço para avançar. Os dez segundos finais e a celebração não podem ser pulados. Links e botões mantêm suas próprias ações.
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
- O motor visual dos fogos e as transições executam no navegador: não geram requisições ao Worker a cada quadro.
- O envio e a leitura das imagens continuam sujeitos a cotas; múltiplas telas e eventos simultâneos aumentam o consumo. Monitore os dados no painel de sua conta Cloudflare.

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
| Fotos parecem repetir | O mosaico só aparece com duas ou mais imagens distintas; o álbum volta a repetir no próximo ciclo. Atualize a TV se estiver usando uma versão antiga. |
| Fogos não foram exibidos | Confirme o fuso, o relógio e o ensaio; TVs incompatíveis ou com movimento reduzido usam a alternativa SVG. |
| O ensaio abriu o álbum real | O parâmetro `ensaio` muda o relógio, não a sala. Use um código `k` dedicado. |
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
| `tests/` | Relógio, fuso, QR, upload, moderação, molduras e ciclo da virada |
| `wrangler.jsonc` | Publicação e Durable Objects |
| `docs/` | Guias e imagens |
| `README.en.md` | Documentação em inglês |

A suíte automatizada da versão atual na main tem **43 testes**. Ela verifica também o avanço manual, a deduplicação, as proporções das molduras, os fogos, o modo leve e a retomada após a virada. Testes automatizados não substituem o ensaio em uma TV física.

Arquivos de prévia na raiz espelham `public/`. Mantenha-os sincronizados ao editar a interface. Faça um fork, crie uma branch, execute os testes e abra uma pull request. A main é protegida; mudanças passam por revisão e checks.

[Contribuir](CONTRIBUTING.md) · [Abrir uma issue](https://github.com/Zhz-Pixel/OpenCountdown/issues/new/choose) · [Histórico de versões](CHANGELOG.md) · [Releases](https://github.com/Zhz-Pixel/OpenCountdown/releases) · [Testes no GitHub Actions](https://github.com/Zhz-Pixel/OpenCountdown/actions)

### Documentação e manutenção

| Documento | Conteúdo |
|---|---|
| [Guia de instalação](docs/INSTALL.md) | Publicação e checklist do evento |
| [Manual de contribuição](CONTRIBUTING.md) | Regras para enviar PRs e rodar testes |
| [Política de segurança](SECURITY.md) | Como reportar uma falha sem expor dados |
| [Changelog](CHANGELOG.md) e [releases](https://github.com/Zhz-Pixel/OpenCountdown/releases) | Histórico das versões publicadas |
| [Avisos de terceiros](THIRD_PARTY_NOTICES.md) | Licenças de bibliotecas utilizadas |

## Apoie o projeto

OpenCountdown é gratuito e de código aberto. Apoiar é totalmente opcional; nenhuma contribuição é exigida para utilizar o projeto.

[![Apoiar via LivePix](https://img.shields.io/badge/Apoiar-LivePix-00BFA6?style=for-the-badge)](https://livepix.gg/ciadasec)

## Licença

[MIT](LICENSE). As bibliotecas e os ícones externos preservam suas licenças. Consulte [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

<div align="center">

**Que a próxima virada fique na memória.**

Se o OpenCountdown ajudou na sua festa, uma estrela no GitHub ajuda outras pessoas a encontrá-lo.

</div>
