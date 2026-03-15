# BeTalent - Teste Prático Back-end (Nível 2)

API RESTful em `AdonisJS` com `Prisma ORM` e `MySQL` para gerenciamento de pagamentos multi-gateway com fallback por prioridade.

## Stack

- AdonisJS (TypeScript)
- Prisma ORM
- MySQL
- VineJS (validação)
- JWT (autenticação)
- Docker Compose (app + mysql + gateways mock)
- Japa (testes)

## Requisitos

- Node.js 22+ (recomendado 24+ para ecossistema Adonis mais atual)
- NPM 10+
- Docker e Docker Compose

## Instalação local

1. Instalar dependências:
   - `npm install`
2. Copiar variáveis:
   - `cp .env.example .env`
3. Subir MySQL e mocks (opcional via docker):
   - `docker compose up -d mysql gateways-mock`
4. Gerar client Prisma:
   - `npm run prisma:generate`
5. Rodar migrações:
   - `npm run prisma:migrate`
6. Popular base:
   - `npm run prisma:seed`
7. Subir API:
   - `npm run dev`

API disponível em `http://localhost:3333`.

## Execução com Docker Compose

Subir todos os serviços:

- `docker compose up --build`

Serviços:

- API: `http://localhost:3333`
- MySQL: `localhost:3306`
- Gateway 1 mock: `http://localhost:3001`
- Gateway 2 mock: `http://localhost:3002`

## Usuário seed

- Email: `admin@betalent.local`
- Senha: `123456`
- Role: `ADMIN`

## Regras de negócio implementadas

- Compra pública com valor calculado no back a partir dos produtos e quantidades.
- Fallback de gateways por prioridade:
  - tenta gateway ativo de menor prioridade numérica;
  - em falha, tenta o próximo;
  - ao primeiro sucesso, finaliza sem erro.
- Reembolso de compra usando o gateway da transação.
- Ativação/desativação de gateway.
- Alteração de prioridade de gateway (com troca de prioridade quando necessário).
- Controle de acesso por role:
  - `ADMIN`: tudo
  - `MANAGER`: CRUD usuários e produtos
  - `FINANCE`: CRUD produtos e reembolso
  - `USER`: acesso ao restante permitido pelas rotas privadas sem restrição de role específica

## Rotas

Prefixo: `/api/v1`

### Públicas

- `POST /auth/login`
- `POST /purchases`

### Privadas (JWT Bearer)

- Gateways (ADMIN):
  - `GET /gateways`
  - `PATCH /gateways/:id/status`
  - `PATCH /gateways/:id/priority`
- Usuários (ADMIN, MANAGER):
  - `GET /users`
  - `POST /users`
  - `GET /users/:id`
  - `PUT /users/:id`
  - `DELETE /users/:id`
- Produtos (ADMIN, MANAGER, FINANCE):
  - `GET /products`
  - `POST /products`
  - `GET /products/:id`
  - `PUT /products/:id`
  - `DELETE /products/:id`
- Clientes (autenticado):
  - `GET /clients`
  - `GET /clients/:id`
- Compras (autenticado):
  - `GET /transactions`
  - `GET /transactions/:id`
- Reembolso (ADMIN, FINANCE):
  - `POST /transactions/:id/refund`

## Formatos principais de payload

### Login

`POST /api/v1/auth/login`

```json
{
  "email": "admin@betalent.local",
  "password": "123456"
}
```

### Compra

`POST /api/v1/purchases`

```json
{
  "client": {
    "name": "Cliente Teste",
    "email": "cliente@teste.com"
  },
  "cardNumber": "5569000000006063",
  "cvv": "010",
  "items": [
    { "productId": 1, "quantity": 2 },
    { "productId": 2, "quantity": 1 }
  ]
}
```

## Banco de dados

Schema Prisma contempla:

- `users`
- `gateways`
- `clients`
- `products`
- `transactions`
- `transaction_products`

Enums:

- `Role`
- `TransactionStatus`

## Testes (TDD)

Executar:

- `npm test`

Cobertura inicial adicionada:

- Serviço de tentativa em ordem de gateways (`tryGatewaysInOrder`)
  - sucesso no gateway de fallback
  - erro quando todos falham

## Observações

- O projeto usa autenticação JWT própria para desacoplar da camada de ORM interna do Adonis, mantendo o requisito de uso do Prisma como ORM principal.
- Em ambiente local, os mocks de gateway podem ser executados com os comandos do desafio original ou via `docker compose`.
