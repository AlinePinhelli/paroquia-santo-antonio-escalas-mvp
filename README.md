# Escala & Repertório Musical — Paróquia Santo Antônio

MVP desenvolvido para organizar as escalas mensais dos 7 ministérios de música e a montagem de repertórios litúrgicos da **Paróquia Santo Antônio** (São José dos Pinhais - PR), alinhado ao **ODS 11 (Meta 11.4)**.

## Stack Tecnológica
- **Frontend:** Angular / SPA Mobile-First (WCAG 2.1 AA, contraste >= 4,5:1, alvos >= 44x44px)
- **Backend:** Node.js + Express.js + JWT/bcrypt
- **Banco de Dados:** Prisma ORM + PostgreSQL (Neon/Supabase)
- **Qualidade & CI:** Testes unitários/integração e pipeline automatizado via GitHub Actions

## Como Executar
```bash
npm install
npm test
npm start
```

## API (MVP)
- `GET /api/escalas` — lista as celebrações e ministérios escalados
- `POST /api/repertorios` — valida momentos litúrgicos obrigatórios e retorna roteiro para WhatsApp

## Qualidade
O pipeline de CI (GitHub Actions) executa `npm run build` e `npm test` em todo push e pull request para `main`.
