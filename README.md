# Order Orchestrator

Microsserviço de orquestração de pedidos com arquitetura limpa e processamento assíncrono via fila de mensagens.

## O que faz

Gerencia pedidos de forma desacoplada: a criação de um pedido publica uma mensagem no RabbitMQ, e um consumidor processa essa mensagem em background para persistir no MySQL. Isso garante escalabilidade e resiliência no processamento.

## Fluxo de dados

**Criar pedido:**
```
POST /orders → valida amount → publica na fila RabbitMQ → retorna resposta
```

**Processar pedido (assíncrono):**
```
Consumidor (inicia no boot) → lê fila RabbitMQ → salva no MySQL → confirma mensagem
```

**Buscar pedido:**
```
GET /orders/:id → consulta MySQL → retorna pedido ou 404
```

## Stack

- **Node.js 18** + **Express 5**
- **RabbitMQ 3** — fila de mensagens (`order_created`)
- **MySQL 8** — persistência dos pedidos
- **Docker Compose** — orquestração dos serviços

## Estrutura do projeto

```
order-orchestrator/
├── src/
│   ├── domain/                  # Entidades de negócio
│   │   └── order.js             # Entidade Order (id, amount, status)
│   ├── application/             # Casos de uso / regras de negócio
│   │   ├── createOrder.js       # Valida e publica pedido na fila
│   │   ├── processingOrder.js   # Salva pedido no banco após consumir fila
│   │   └── GetOrderById.js      # Busca pedido por ID
│   ├── infrastructure/          # Integrações externas
│   │   ├── database/
│   │   │   └── mysql.js         # Pool de conexões MySQL
│   │   ├── repositories/
│   │   │   └── orderRepository.js  # Insert e select de pedidos
│   │   └── queue/
│   │       ├── rabbitmq.js      # Conexão com retry (5 tentativas)
│   │       ├── orderPublisher.js   # Publica mensagens na fila
│   │       └── orderConsumer.js    # Consome e processa mensagens
│   └── interfaces/
│       └── http/
│           ├── server.js        # Servidor Express (porta 3000)
│           └── orderController.js  # Controller HTTP
├── Dockerfile
├── docker-compose.yml
└── package.json
```

## Arquitetura

O projeto segue os princípios de **Clean Architecture** com separação em quatro camadas:

| Camada | Responsabilidade |
|---|---|
| `domain` | Entidades puras sem dependências externas |
| `application` | Casos de uso e regras de negócio |
| `infrastructure` | Banco de dados, fila, repositórios |
| `interfaces` | API HTTP, controllers |

### Padrões utilizados

- **Repository Pattern** — abstração das operações de banco
- **Use Case Pattern** — cada operação de negócio em sua própria classe
- **Injeção de dependência** — dependências passadas via construtor
- **Event-driven** — criação desacoplada da persistência via mensageria

## Como rodar

### Pré-requisitos

- Docker
- Docker Compose

### Subindo o ambiente

```bash
docker-compose up --build
```

Isso sobe três serviços:

| Serviço | Porta |
|---|---|
| API (Node.js) | `3000` |
| MySQL | `3306` |
| RabbitMQ | `5672` (AMQP) / `15672` (Management UI) |

## Endpoints

### Health check

```
GET /health
```

### Criar pedido

```
POST /orders
Content-Type: application/json

{
  "amount": 150.00
}
```

**Resposta (201):**
```json
{
  "id": "uuid-gerado",
  "amount": 150.00,
  "status": "CREATED"
}
```

**Erro de validação (400):**
```json
{
  "error": "Amount must be greater than 0"
}
```

### Buscar pedido por ID

```
GET /orders/:id
```

**Resposta (200):**
```json
{
  "id": "uuid-gerado",
  "amount": 150.00,
  "status": "CREATED"
}
```

**Não encontrado (404):**
```json
{
  "error": "Order not found"
}
```

## Observações

- O consumidor RabbitMQ inicia automaticamente junto com a aplicação e fica escutando continuamente a fila `order_created`.
- A conexão com o RabbitMQ possui retry automático com até 5 tentativas em intervalos de 3 segundos.
- As mensagens na fila são persistentes e sobrevivem a reinicializações do broker.
- Um pedido só existe no banco de dados após o consumidor processar a mensagem da fila.
