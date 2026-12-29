# Segurança / Security

## Escopo atual

O OpenCountdown foi projetado para experiências de eventos com convidados de confiança. A chave de sala separa álbuns, mas não autentica usuários. O primeiro aparelho com o QR assume a função de moderador. O token aleatório é armazenado em hash no Durable Object; fotos pendentes não são públicas. O modo manual é padrão; ativar aprovação automática publica novos envios válidos sem revisão. Use somente com convidados de confiança. Liberar ou redefinir o moderador desativa a aprovação automática. Ainda assim, não use o aplicativo para fotos confidenciais ou uploads de desconhecidos. Configure um segredo de recuperação forte fora do código e faça o anfitrião assumir a moderação antes de compartilhar o QR.

## Relatando uma vulnerabilidade

Use o recurso de relato privado em [Security](https://github.com/Zhz-Pixel/OpenCountdown/security), caso esteja habilitado. Se não estiver disponível, abra uma issue **sem detalhes exploráveis**, apenas sinalizando que deseja um canal privado de contato. Não publique tokens, credenciais, fotos, URLs de álbuns nem provas de conceito contra instalações de terceiros.

Não há SLA de suporte ou promessa de resposta em prazo determinado.

## English

Room codes are not authentication. Do not store sensitive photos or permit untrusted uploads. Use GitHub's private vulnerability reporting when available; otherwise ask for a private contact channel without posting exploit details or private data. Test only your own instance or an authorized environment.
