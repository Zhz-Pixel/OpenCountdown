# Instalação / Installation

## Português

Use um Worker Cloudflare com um Durable Object `Fotos`. Faça o binding do objeto e sirva os arquivos estáticos. O Worker deve preservar os contratos `/api/fotos`, `/api/foto/:id` e `/api/ao-vivo`; o front-end não depende de banco externo.

Para Smart TVs, use modo TV, HTTPS, cache dos assets estáticos e compressão Brotli. Desative animações com `prefers-reduced-motion` quando o aparelho for limitado.

## English

Deploy the static files with a Cloudflare Worker and bind the `Fotos` Durable Object. Keep the public API contracts `/api/fotos`, `/api/foto/:id`, and `/api/ao-vivo`. Enable HTTPS, Brotli and static asset caching for TV performance.

