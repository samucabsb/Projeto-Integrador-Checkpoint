Checkpoint — Diretrizes de Design (Versão Profissional)
Objetivo Geral
Evoluir o sistema para uma interface com padrão de produto real, com foco em:
●consistência visual
●identidade forte
●experiência fluida
●estética moderna (nível plataformas como Steam ou apps premium)

🎨 Identidade Visual
Implementar um sistema visual consistente baseado em:
●Tema: Dark UI com glassmorphism
●Estética: minimalista + gamer premium
●Sensação: imersiva, tecnológica e moderna
Paleta de cores (base)
●Background principal: tons escuros (azul/preto profundo)
●Cores de destaque:
○verde neon suave (ação principal)
○azul neon (ações secundárias)
●Texto:
○primário: claro (alto contraste)
○secundário: tons neutros dessaturados
Tipografia
●Títulos: Poppins (peso médio/alto)
●Corpo: Inter (legibilidade alta)
●Hierarquia clara entre títulos, subtítulos e texto

🧩 Componentização e Consistência
Padronizar todos os elementos da interface:
●botões com estilos reutilizáveis
●inputs e formulários consistentes
●cards com mesma estrutura visual
●espaçamento e grid padronizados
Evitar variações visuais não controladas.

🧠 Experiência do Usuário (UX)
Garantir:
●feedback visual imediato em todas as ações
●estados claros:
○loading
○sucesso
○erro
●navegação intuitiva
●ausência de elementos “mortos” (sem ação)

✨ Animações e Interações
Adicionar microinterações com foco em fluidez:
●hover com leve elevação e glow
●transições suaves (200ms–300ms)
●feedback ao clicar (scale, ripple ou highlight)
●uso de animações com framer-motion onde fizer sentido
Evitar exageros — priorizar elegância e performance.

🧱 Aplicação por Seção
Navbar
●efeito glass (blur + transparência)
●destaque sutil no item ativo
●transição suave ao navegar

Cards de Jogos
●efeito hover com elevação + glow
●imagem com overlay leve
●informações organizadas e legíveis

Feed
●diferenciação visual por tipo de evento
●uso de ícones e cores para leitura rápida
●animação ao carregar novos itens

Perfil
●identidade clara do usuário (avatar + nome)
●layout limpo e organizado
●separação visual de seções (reviews, listas, etc.)

Botões
●estados bem definidos:
○default
○hover
○active
○disabled
●uso de gradiente leve ou glow

Modais
●fundo com blur (glass)
●animação de entrada/saída suave
●foco visual claro no conteúdo

🚫 Evitar
●cores muito saturadas ou neon agressivo
●excesso de animações
●inconsistência entre componentes
●elementos sem função
●textos genéricos (ex: “pendente”)

🎯 Resultado Esperado
A interface deve transmitir:
●profissionalismo
●consistência
●fluidez
●identidade visual forte
Com aparência comparável a produtos reais do mercado.

🧠 Observação Final
Todas as melhorias devem:
●manter performance
●respeitar responsividade
●não quebrar funcionalidades existentes

================================================================================================================================================================================================================================

Plano de Implementação: Checkpoint Gaming Network (Fase Final)
Este plano descreve as etapas para transformar o protótipo do Checkpoint em um produto real utilizável, resolvendo falhas críticas no Feed e expandindo as funcionalidades principais para atender a todos os requisitos de UX e escalabilidade.

🔴 PRIORIDADE 1 — CORREÇÃO E MELHORIA DO FEED
O problema atual é que as ações (review, follow) não aparecem no feed. Resolvido ajustando o worker do BullMQ e as rotas da API.

[BACKEND]
Ajustar Feed Worker:
Além de inserir para cada seguidor, inserir também uma entrada de feed para o próprio "actor" (autor) da ação, permitindo que ele veja suas próprias postagens em seu feed ("My Feed").
Tratar erro de inserção se o payload for inválido/inconsistente.
Estruturação e Tipagem de Eventos:
Padronizar o tipo FeedEvent no backend para garantir consistência (actor, target, game, metadata como nota).
Performance e Banco:
Criar índice composto em (user_id, created_at DESC) na tabela feed para suporte eficiente ao infinite scroll.
Melhorar API (GET /feed):
Realizar JOIN com a tabela review e game para retornar mais metadados (nota da review, nome/imagem do jogo).
Suportar parâmetros limit e offset fixos para paginação consistente.
Verificar Worker Initialization:
Garantir que o processo worker seja explicitamente iniciado no entrypoint index.ts.
[FRONTEND]
Feed Dinâmico:
Atualizar card do Feed para mostrar o jogo avaliado (se for review).
Usar invalidateQueries(['feed']) em todas as mutações que alteram o estado social (follow, review, like).
🟠 PRIORIDADE 2 — CORREÇÃO DAS IMAGENS E DADOS DOS JOGOS
Auditoria e execução de um seed consistente.

[BACKEND]
Revisar seed.ts:
Mapear jogos reais com URLs de imagens estáticas verificadas (IGDB ou similares).
Garantir que cada jogo no catálogo tenha uma descrição imersiva e gênero correto.
Executar o script de seed para limpar e popular novamente com dados de qualidade.
🟠 PRIORIDADE 3 — SISTEMA COMPLETO DE LISTAS
Transformar as listas em uma feature central com navegação dedicada.

[BACKEND]
Repository e Service de Listas:
Adicionar método updateListName(listId, name).
Adicionar método removeGameFromList(listId, gameId).
Novas Rotas:
GET /lists/:id (retorna detalhes da lista + jogos).
PUT /lists/:id (renomear).
DELETE /lists/:id/jogos/:gameId (remover jogo).
Ordenação Interna:
Adicionar suporte a ordenação dos jogos dentro da lista (via created_at ou campo position).
[FRONTEND]
Página de Detalhes da Lista:
Rota /lists/:id. Renderizar lista de jogos e botão de edição.
Card de Lista (Preview):
Estilizar card com grid 2x2 mostrando as 4 primeiras capas de jogos da lista.
Navegação:
Adicionar Aba "Listas" ao Navbar acompanhando Feed e Catálogo.
🟡 PRIORIDADE 4 — PERFIL (FOLLOWERS / SEGUINDO)
Exibição visual das conexões sociais.

[FRONTEND]
Páginas de Conexões:
Criar rotas /profile/:id/followers e /profile/:id/following.
Renderizar lista de usuários com botões "Seguir/Unfollow" disponíveis lateralmente.
Perfil: tornar as contagens no cabeçalho clicáveis para navegar para estas páginas.
🟡 PRIORIDADE 5 — MELHORIAS DE UX (LOADING & FEEDBACK)
Remover a sensação de "protótipo" adicionando estados de transição.

Loading States:
Adicionar spinners (Lucide Loader2) no prop isLoading de todos os botões de ação.
Skeleton Screens:
Criar componentes de Skeleton para Feed, Catalog e Profile.
Toasts:
Garantir react-hot-toast em falhas de API (Catch) e sucessos de mutação.
🚀 NOVAS FUNCIONALIDADES
Expansão das funcionalidades rumo a um produto final.

🔍 Busca Global
Backend: Adicionar parâmetro search no GET /games?search=....
Performance: Criar índice GIN (com pg_trgm) para busca por nome de jogo: idx_game_name_search.
Frontend: Debounced input na Navbar para busca rápida.
🏆 Ranking (Top Jogos)
Backend: GET /games/top — ordena por média de reviews.rating.
Frontend: Página /ranking exibindo o Top 10-20.
❤️ Likes em Reviews
Backend: Tabela review_like com restrição UNIQUE(user_id, review_id).
API: Rotas POST /reviews/:id/like e DELETE.
Frontend: Botão de coração no card de review com contador.
📜 Infinite Scroll
Frontend: Migrar de useQuery para useInfiniteQuery nas listas de Jogos e Feed.
🛠️ VERIFICAÇÃO TÉCNICA
Build completo para detectar erros TS.
Auditoria de SELECT * para especificar colunas necessárias.
Garantir que o BullMQ está operando com Redis ativo.

================================================================================================================================================================================================================================

Checkpoint — Guia de Execução Local
1. Acessar o projeto
No terminal (PowerShell):
cd C:\Users\Samuel\Documents\checkpoint

2. Subir o ambiente (Docker)
docker-compose down -v
docker-compose up -d
Isso irá:
●recriar o banco de dados
●iniciar o PostgreSQL
●iniciar o Redis

3. Iniciar o Backend
cd backend
npm install
npm run dev
⚠️ Deixe esse terminal rodando.

4. Rodar o Seed (popular o banco)
Abra outro terminal:
cd C:\Users\Samuel\Documents\checkpoint\backend
npm run seed
Isso irá:
●criar usuários
●criar jogos
●criar reviews e follows
●popular o feed

5. Iniciar o Frontend
Em outro terminal:
cd C:\Users\Samuel\Documents\checkpoint\frontend
npm install
npm run dev

6. Acessar a aplicação
Abra no navegador:
http://localhost:5173

🔐 Credenciais de teste
Admin
●Email: admin@checkpoint.com
●Senha: admin123

⚠️ Observação importante (MUITO RELEVANTE)
Se você estiver usando caminho com:
.gemini\antigravity\scratch
👉 Isso é uma pasta temporária
 👉 Pode ser apagada a qualquer momento

✅ Recomendação (obrigatória)
Mover o projeto para um local seguro:
Exemplo:
C:\Users\Samuel\Desktop\checkpoint
Como fazer:
1.Copiar a pasta checkpoint
2.Colar no Desktop
3.Rodar o projeto a partir desse novo local

