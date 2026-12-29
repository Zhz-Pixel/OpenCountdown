# Changelog

## 1.2.0 — 2026-12-29
- Aprovação automática opcional por sala, controlada exclusivamente pelo moderador; modo manual continua sendo o padrão.
- Novos envios válidos entram imediatamente no álbum quando ativada, com atualização ao vivo e deduplicação preservadas.
- Pendências existentes não são aprovadas em massa; desativar ou zerar a moderação restaura o modo manual sem apagar fotos.
- Mensagens de envio distinguem fotos aprovadas e pendentes; testes e documentação PT/EN atualizados.

## 1.1.0 — 2026-12-28
- Moderação de fotos por sala, com eleição transacional do primeiro aparelho no Durable Object.
- Upload multipart e compatibilidade com JPEG bruto: todas as novas fotos ficam pendentes; a TV recebe somente aprovadas.
- Painel de aprovação/recusa, paginação, liberação de moderador e recuperação protegida por segredo.
- Fotos anteriormente aprovadas, conversão HEIC/HEIF, deduplicação, QR e WebSocket preservados.
- Sem novas dependências ou recursos Cloudflare.

## 1.0.3 — 2026-12-28
- Configuração de prévias da Cloudflare com namespace Durable Object isolado e binding FOTOS separado.
- Atualização das dependências de teste para corrigir o alerta de segurança do parse5.
- Capturas reais da apresentação e da celebração nos READMEs PT-BR e EN.

## 1.0.2 — 2026-12-28
- Renderização adaptativa e limitada a 20 quadros/s no fundo animado, 10 no modo leve; telas estáticas não redesenham continuamente.
- Pausa de animação, relógio e apresentação em aba oculta; retomada alinhada ao horário real.
- Reutilização da imagem carregada, cancelamento de carregamentos obsoletos e limite de slides simultâneos.
- Galeria e fogos com menos elementos no modo leve, preservando apresentação e QR.
- README bilíngue, identidade visual, guias e modelos para a comunidade.

## 1.0.1 — 2026-12-28
- QR Code local recorrente no painel, com intervalo e duração configuráveis; URL preserva apenas a sala.
- Celebração de virada reativada, com ano e fuso configuráveis e modo de ensaio.
- Identidade de Réveillon, galeria sem árvore natalina automática, ícone local e redução de movimento.
- WebSocket com hibernação e broadcast pelo Durable Object.
- Upload com limite de bytes, checagem do tipo, deduplicação e gravação transacional.
- Documentação de instalação, limites, privacidade e contribuição; testes automatizados.
- Preparação do repositório público: README em português e inglês, ilustração de marca, guias de contribuição e segurança, modelos de issues e PR, avisos de terceiros e CI.

## 1.0.0
- Versão inicial do OpenCountdown.
