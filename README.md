# WaiterApp — Frontend

Interface web para o WaiterApp. Construída com **React + Vite**.

## Pré-requisitos

- Node.js 18 ou superior
- Backend rodando em `http://localhost:3000`

## Como rodar

```bash
# 1. Instale as dependências (só precisa fazer uma vez)
npm install

# 2. Inicie o servidor de desenvolvimento
npm run dev
```

Abra http://localhost:5173 no navegador.

---

## Estrutura das páginas

| Página    | Função                                                                      |
|-----------|-----------------------------------------------------------------------------|
| Garçom    | Seleciona mesa → navega por categorias/produtos → monta carrinho → envia pedido |
| Cozinha   | Kanban com os pedidos (Aguardando → Em Preparo → Pronto), auto-atualiza a cada 10s |
| Admin     | Cadastra categorias (com emoji) e produtos (com imagem)                     |

---

## Importante: servir as imagens no backend

Para que as fotos dos produtos apareçam, adicione esta linha no seu `server.ts`
(ou `app.ts`) **antes** das rotas, logo após criar o `app`:

```typescript
import path from 'node:path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname  = path.dirname(__filename)

app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')))
```

---

## Build para produção

```bash
npm run build
```

Os arquivos gerados ficam em `dist/` e podem ser servidos por qualquer servidor estático (Nginx, Vercel, etc.).
