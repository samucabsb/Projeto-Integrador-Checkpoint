# Checkpoint Gaming Network

Checkpoint é uma rede social focada em games com alta performance, utilizando Node.js, Express, Kysely, PostgreSQL, Redis e BullMQ (para processamento assíncrono do Feed Interativo) no back-end, e React com TailwindCSS no front-end.

## Pré-requisitos
- Node.js (v18+)
- Docker e Docker Compose

## 🚀 Como Iniciar o Projeto (Passo a Passo)

### 1. Iniciar os Serviços Base (Banco de Dados e Redis)
Este comando baixará as imagens do Postgres e Redis e as executará em segundo plano.

```bash
docker-compose up -d
```

> **Atenção:** Se você já tinha rodado o docker antes dessa atualização, precisará deletar o volume antigo para que as tabelas atualizadas (como o campo `role` de admin) sejam criadas. Use:
> `docker-compose down -v` e depois `docker-compose up -d`.

### 2. Instalar Dependências
Você precisará instalar as dependências de ambas as partes do sistema. Abra **dois terminais**:

**Terminal 1 (Backend):**
```bash
cd backend
npm install
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm install
```

### 3. Popular o Banco de Dados (Seed)
O projeto conta com um script automatizado que cria Usuários, Jogos, Avaliações e Relacionamentos entre usuários, disparando filas reais no BullMQ.
Isso deixa a aplicação pronta para uso e testes!

No terminal do **backend**, rode:
```bash
npm run seed
```

Este script criará a conta de Administrador:
- **Email:** `admin@checkpoint.com`
- **Senha:** `admin123`

E criará vários jogos reais com capas (The Witcher, Elden Ring, etc), além de simular avaliações e "follows" de outros usuários fictícios para popular a timeline.

### 4. Rodar o Sistema
No terminal do **backend**, inicie o servidor da API e o processador de Filas:
```bash
npm run dev
```

No terminal do **frontend**, inicie a interface:
```bash
npm run dev
```

Acesse **`http://localhost:5173`** no seu navegador!

---

## 🧪 Testando o Fluxo Completo

Para validar todo o sistema, siga este fluxo:

1. Acesse o sistema e faça Login com a conta de usuário comum fictícia preenchida pelo Seed (`samuel@checkpoint.com` / `password123`) ou acesse via Admin (`admin@checkpoint.com` / `admin123`).
2. Acesse a aba **Feed**. Você notará que o sistema de Filas assíncronas do BullMQ processou automaticamente quem seguiu quem e quais reviews foram criados no Seed.
3. Acesse a aba **Games** e veja as capas dos jogos da vida real carregadas no Grid de vidro.
4. Experimente dar **Review** em algum jogo (se não for o Admin). Outro evento vai pro BullMQ gerar notificação/feed.
5. (Para o Admin) Você é o único usuário com o campo `role: 'admin'`. É possível chamar as APIs protegidas de criação/deleção.

## 🗄️ Visualizando o Banco de Dados (Para Leigos)
Para ver os dados diretamente nas tabelas (ver a tabela "User", "Game", etc):

1. Baixe o [DBeaver Community](https://dbeaver.io/download/) (é gratuito e fácil).
2. Clique no ícone de "Nova Conexão" (Tomada) no DBeaver.
3. Escolha **PostgreSQL**.
4. Preencha as configurações conforme o `docker-compose.yml`:
   - **Host:** `localhost`
   - **Database:** `checkpoint_db`
   - **Username:** `checkpoint_user`
   - **Password:** `checkpoint_password`
5. Clique em "Finish". Pronto, agora clique em `Tables` para ver seus dados!
