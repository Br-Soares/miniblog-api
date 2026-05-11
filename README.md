# 📝 MiniBlog API
 
> Trabalho Prático Nº 1 — Desenvolvimento de Aplicações Web  
> Universidade do Mindelo · G4 — Bruno & Eder
 
API RESTful para uma plataforma de mini blogs, onde utilizadores autenticados podem publicar, editar e apagar artigos curtos (até 300 palavras), organizados por categorias. Inclui uma interface web integrada para interação direta no browser.
 
---
 
## 📑 Índice
 
- [Tecnologias](#-tecnologias)
- [Estrutura do Projeto](#-estrutura-do-projeto)
- [Instalação e Execução](#-instalação-e-execução)
- [Endereços da API](#-endereços-da-api)
- [Autenticação](#-autenticação)
- [Dados de Teste](#-dados-de-teste-pré-carregados)
- [Referência das Rotas](#-referência-das-rotas)
- [Testar com Insomnia](#-testar-com-insomnia)
- [Testar no Browser](#-testar-no-browser)
- [Exemplos de Respostas](#-exemplos-de-respostas)
- [Middlewares Implementados](#-middlewares-implementados)
- [Arquitetura](#-arquitetura)
---
 
## 🛠 Tecnologias
 
| Tecnologia | Versão | Função |
|---|---|---|
| **Node.js** | v18+ | Runtime JavaScript no servidor |
| **Express.js** | ^4.18.2 | Framework web para a API |
| **UUID** | ^9.0.0 | Geração de IDs únicos para utilizadores e artigos |
| **Nodemon** | ^3.0.1 | Reinício automático do servidor em desenvolvimento |
| **HTML5 / CSS3** | — | Interface web estática servida pelo Express |
| **JavaScript (ES6+)** | — | Lógica do frontend (`public/app.js`) |
 
> A base de dados é **em memória** (objeto JavaScript em `src/data/db.js`), sem necessidade de instalar qualquer sistema externo.
 
---
 
## 📁 Estrutura do Projeto
 
```
miniblog/
├── public/
│   ├── index.html          # Interface web (HTML + CSS)
│   └── app.js              # Lógica do frontend (JavaScript)
├── src/
│   ├── app.js              # Configuração do Express (CORS, rotas, static)
│   ├── controllers/
│   │   ├── article.controller.js   # CRUD de artigos
│   │   ├── auth.controller.js      # Registo, login e perfil
│   │   └── category.controller.js  # Listagem e criação de categorias
│   ├── data/
│   │   └── db.js           # Base de dados em memória (utilizadores, categorias, artigos)
│   ├── middleware/
│   │   ├── auth.middleware.js       # Verificação do token Bearer
│   │   ├── validate.middleware.js   # Validação dos dados de entrada
│   │   └── error.middleware.js      # Tratamento centralizado de erros
│   └── routes/
│       ├── article.routes.js        # GET /api/articles, POST, PUT, DELETE
│       ├── auth.routes.js           # POST /api/auth/register e /login
│       └── category.routes.js       # GET /api/categories, POST
├── server.js               # Ponto de entrada — inicia o servidor
├── package.json
└── README.md
```
 
---
 
## 🚀 Instalação e Execução
 
### Pré-requisitos
 
- [Node.js](https://nodejs.org/) versão 18 ou superior
- npm (incluído com o Node.js)
### Passos
 
```bash
# 1. Clonar o repositório
git clone https://github.com/<usuario>/miniblog.git
cd miniblog
 
# 2. Instalar dependências
npm install
 
# 3. Iniciar o servidor
npm start
```
 
O terminal deve mostrar:
 
```
MiniBlog API a correr em http://localhost:3000
Rotas disponíveis:
  GET    http://localhost:3000/api/articles
  GET    http://localhost:3000/api/categories
  POST   http://localhost:3000/api/auth/register
  POST   http://localhost:3000/api/auth/login
```
 
### Modo desenvolvimento (com auto-reload)
 
```bash
npm run dev
```
 
---
 
## 🌐 Endereços da API
 
| Tipo | URL |
|---|---|
| **Interface web** | `http://localhost:3000` |
| **Base da API** | `http://localhost:3000/api` |
| **Artigos** | `http://localhost:3000/api/articles` |
| **Categorias** | `http://localhost:3000/api/categories` |
| **Autenticação** | `http://localhost:3000/api/auth` |
 
---
 
## 🔐 Autenticação
 
A API utiliza autenticação por **token Bearer**. O token é gerado no registo e devolvido no login.
 
Para aceder a rotas protegidas, incluir o header:
 
```
Authorization: Bearer <token>
```
 
**Rotas públicas** (sem token): `GET /api/articles`, `GET /api/articles/:id`, `GET /api/categories`, `POST /api/auth/register`, `POST /api/auth/login`
 
**Rotas protegidas** (token obrigatório): `POST /api/articles`, `PUT /api/articles/:id`, `DELETE /api/articles/:id`, `POST /api/categories`, `GET /api/auth/me`
 
---
 
## 🗄 Dados de Teste Pré-carregados
 
A aplicação arranca com dados de exemplo prontos a usar:
 
### Utilizador admin
| Campo | Valor |
|---|---|
| Email | `admin@miniblog.cv` |
| Password | `admin123` |
| Token | `token-admin-secreto` |
 
### Categorias disponíveis
`Viagens` · `Tecnologia` · `Culinária` · `Desporto` · `Cultura`
 
### Artigos de exemplo
- *"A minha primeira viagem a Lisboa"* — categoria Viagens
- *"Por que uso Linux no dia a dia"* — categoria Tecnologia
> ⚠️ Os dados são reiniciados sempre que o servidor reinicia, pois a base de dados é em memória.
 
---
 
## 📋 Referência das Rotas
 
### Auth
 
| Método | Rota | Auth | Descrição |
|---|---|---|---|
| `POST` | `/api/auth/register` | ❌ | Criar nova conta |
| `POST` | `/api/auth/login` | ❌ | Fazer login e obter token |
| `GET` | `/api/auth/me` | ✅ | Ver perfil do utilizador autenticado |
 
### Articles
 
| Método | Rota | Auth | Descrição |
|---|---|---|---|
| `GET` | `/api/articles` | ❌ | Listar todos os artigos |
| `GET` | `/api/articles?categoriaId=c2` | ❌ | Filtrar por categoria |
| `GET` | `/api/articles?autor=<id>` | ❌ | Filtrar por autor |
| `GET` | `/api/articles/:id` | ❌ | Buscar artigo por ID |
| `POST` | `/api/articles` | ✅ | Criar novo artigo |
| `PUT` | `/api/articles/:id` | ✅ | Editar artigo (apenas o autor) |
| `DELETE` | `/api/articles/:id` | ✅ | Apagar artigo (apenas o autor) |
 
### Categories
 
| Método | Rota | Auth | Descrição |
|---|---|---|---|
| `GET` | `/api/categories` | ❌ | Listar todas as categorias |
| `POST` | `/api/categories` | ✅ | Criar nova categoria |
 
---
 
## 🧪 Testar com Insomnia
 
O projeto inclui o ficheiro `miniblog-insomnia.json` com todas as requisições prontas a importar.
 
### Importar coleção
 
1. Abrir o **Insomnia**
2. Clicar em **Import** → **From File**
3. Selecionar `miniblog-insomnia.json` na pasta do projeto
4. Todas as requisições ficam disponíveis organizadas por pasta
### Fluxo recomendado de testes
 
#### 1. Registar uma conta
```
POST http://localhost:3000/api/auth/register
Content-Type: application/json
 
{
  "nome": "Bruno Silva",
  "email": "bruno@exemplo.cv",
  "password": "senha123"
}
```
 
> Guarda o `token` devolvido na resposta — será necessário nos próximos passos.
 
#### 2. Fazer login (alternativa ao registo)
```
POST http://localhost:3000/api/auth/login
Content-Type: application/json
 
{
  "email": "admin@miniblog.cv",
  "password": "admin123"
}
```
 
> Token do admin para testes rápidos: `token-admin-secreto`
 
#### 3. Criar um artigo (rota protegida)
```
POST http://localhost:3000/api/articles
Content-Type: application/json
Authorization: Bearer token-admin-secreto
 
{
  "titulo": "O meu primeiro mini blog",
  "conteudo": "Este é o conteúdo do meu artigo. Pode ter até 300 palavras.",
  "categoriaId": "c2"
}
```
 
#### 4. Listar todos os artigos (público)
```
GET http://localhost:3000/api/articles
```
 
#### 5. Filtrar artigos por categoria
```
GET http://localhost:3000/api/articles?categoriaId=c2
```
 
#### 6. Editar artigo (só o autor)
```
PUT http://localhost:3000/api/articles/<id-do-artigo>
Content-Type: application/json
Authorization: Bearer token-admin-secreto
 
{
  "titulo": "Título atualizado",
  "conteudo": "Conteúdo atualizado.",
  "categoriaId": "c1"
}
```
 
#### 7. Apagar artigo (só o autor)
```
DELETE http://localhost:3000/api/articles/<id-do-artigo>
Authorization: Bearer token-admin-secreto
```
 
#### 8. Testar erro — sem token
```
POST http://localhost:3000/api/articles
Content-Type: application/json
 
{
  "titulo": "Teste sem token",
  "conteudo": "Deve falhar com 401.",
  "categoriaId": "c1"
}
```
> Resposta esperada: `401 Unauthorized`
 
#### 9. Testar erro — token inválido
```
POST http://localhost:3000/api/articles
Authorization: Bearer token-inventado-errado
Content-Type: application/json
 
{
  "titulo": "Teste token inválido",
  "conteudo": "Deve falhar com 403.",
  "categoriaId": "c1"
}
```
> Resposta esperada: `403 Forbidden`
 
#### 10. Testar validação — artigo com mais de 300 palavras
Enviar um artigo cujo campo `conteudo` tenha mais de 300 palavras.
> Resposta esperada: `400 Bad Request` com lista de erros
 
---
 
## 🌍 Testar no Browser
 
A interface web está disponível em `http://localhost:3000` e permite testar todas as funcionalidades sem ferramentas externas.
 
### Criar conta e publicar
 
1. Abrir `http://localhost:3000`
2. Clicar em **Entrar** (canto superior direito)
3. Ir ao separador **Criar conta** e preencher nome, email e password
4. Após o registo, clicar em **+ Escrever**
5. Preencher título, selecionar categoria e escrever o conteúdo (máximo 300 palavras — o contador é atualizado em tempo real)
6. Clicar em **Publicar**
### Navegar e filtrar
 
- Clicar nas abas de categoria na barra de filtros para ver artigos por tema
- Clicar em **Meus Blogs** para ver apenas os artigos da conta autenticada
- A barra lateral mostra o total de posts e a contagem por categoria em tempo real
### Editar e apagar
 
- Os artigos criados pela conta autenticada mostram os botões **Editar** e **Apagar**
- Apenas o autor de cada artigo pode editar ou apagar
---
 
## 📦 Exemplos de Respostas
 
### Registo bem-sucedido (`201 Created`)
```json
{
  "mensagem": "Conta criada com sucesso!",
  "user": {
    "id": "3f7a1c2b-...",
    "nome": "Bruno Silva",
    "email": "bruno@exemplo.cv",
    "token": "8d4e9f1a-...",
    "createdAt": "2026-05-11T10:00:00.000Z"
  }
}
```
 
### Login bem-sucedido (`200 OK`)
```json
{
  "mensagem": "Login efetuado com sucesso!",
  "user": { "id": "u1", "nome": "Admin", "email": "admin@miniblog.cv" },
  "token": "token-admin-secreto"
}
```
 
### Artigo criado (`201 Created`)
```json
{
  "mensagem": "Mini blog criado com sucesso!",
  "artigo": {
    "id": "9c2b4e1d-...",
    "titulo": "O meu primeiro mini blog",
    "conteudo": "Este é o conteúdo...",
    "autorId": "u1",
    "categoriaId": "c2",
    "createdAt": "2026-05-11T10:05:00.000Z",
    "updatedAt": "2026-05-11T10:05:00.000Z",
    "autor": { "id": "u1", "nome": "Admin" },
    "categoria": { "id": "c2", "nome": "Tecnologia" },
    "palavras": 9
  }
}
```
 
### Erro — sem token (`401 Unauthorized`)
```json
{
  "erro": "Acesso negado. Token não fornecido.",
  "dica": "Inclua o header: Authorization: Bearer <token>"
}
```
 
### Erro — token inválido (`403 Forbidden`)
```json
{
  "erro": "Token inválido ou expirado."
}
```
 
### Erro — validação (`400 Bad Request`)
```json
{
  "erros": [
    "Título é obrigatório (mínimo 3 caracteres).",
    "O mini blog só pode ter até 300 palavras. O teu tem 312."
  ]
}
```
 
### Erro — sem permissão (`403 Forbidden`)
```json
{
  "erro": "Não tens permissão para editar este artigo."
}
```
 
---
 
## ⚙️ Middlewares Implementados
 
### `auth.middleware.js` — Autenticação
Verifica se o header `Authorization: Bearer <token>` está presente e se o token corresponde a um utilizador registado. Rejeita com `401` se o header estiver ausente e com `403` se o token não for válido. Ao autenticar, injeta o objeto `req.user` para uso nos controllers.
 
### `validate.middleware.js` — Validação de Dados
Três funções de validação aplicadas antes dos controllers:
- **`validarRegisto`** — nome (mín. 2 chars), email válido, password (mín. 6 chars)
- **`validarLogin`** — email e password obrigatórios
- **`validarArtigo`** — título (mín. 3 chars), conteúdo obrigatório, máximo 300 palavras, categoria obrigatória
### `error.middleware.js` — Tratamento de Erros Centralizado
Captura qualquer erro não tratado nas rotas e controllers e devolve uma resposta JSON consistente, evitando que o servidor exponha stack traces ou quebre inesperadamente.
 
---
 
## 🏗 Arquitetura
 
O projeto segue o padrão **MVC simplificado** aplicado a APIs REST:
 
```
Request
   │
   ▼
Routes        → define os endpoints e encadeia middlewares
   │
   ▼
Middleware    → auth e validação (bloqueiam antes de chegar ao controller)
   │
   ▼
Controllers   → lógica de negócio, lê/escreve na DB em memória
   │
   ▼
Data (db.js)  → arrays em memória que simulam tabelas de uma base de dados
   │
   ▼
Response JSON
```
 
---
 
## 👥 Autores
 
| Nome | Papel |
|---|---|
| **Bruno** | Desenvolvimento da API e interface web |
| **Eder** | Desenvolvimento da API e testes |
 
**Universidade do Mindelo** — Desenvolvimento de Aplicações Web, 2026