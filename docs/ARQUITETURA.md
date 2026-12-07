# Arquitetura — StockLab 1.5

Este documento descreve a arquitetura **real** da versão atual: uma aplicação web estática, executada inteiramente no navegador, sem back-end e sem banco de dados.

## 1. Componentes

| Arquivo | Responsabilidade |
|---|---|
| `index.html` | Estrutura das telas e dos diálogos (produto e movimentação). Contém os `id` e os atributos `data-perm` que o `app.js` usa. |
| `styles.css` | Estilo e responsividade de todas as telas. |
| `app.js` | Toda a lógica: dados, regras de negócio, login, perfis de acesso, tela Meu perfil e persistência. |

O `app.js` também **cria por conta própria** três partes da interface, sem precisar do HTML: o diálogo de exclusão, a tela de login e a aba Meu perfil (com o item no menu lateral).

### Organização interna do `app.js`

| Seção | Funções principais |
|---|---|
| Constantes e contas padrão | `KEY`, `USERS_KEY`, `SESSION_KEY`, `DEFAULT_USERS`, `SENHA_EXCLUSAO` |
| Níveis de acesso | `PERMISSIONS`, `can()`, `applyRole()` |
| Senhas e contas | `hashPassword()`, `loadUsers()`, `saveUsers()`, `seedUsers()` |
| Dados e persistência | `initialData()`, `persist()` |
| Navegação e exibição | `tab()`, `render()`, `renderProducts()`, `renderMovements()` |
| Produtos | `openProduct()`, `saveProduct()`, `filtered()` |
| Exclusão protegida | `buildDeleteDialog()`, `removeProduct()`, `confirmDelete()` |
| Login | `buildLoginScreen()`, `showLogin()`, `handleLogin()`, `startSession()`, `logout()` |
| Meu perfil | `buildProfileTab()`, `fillProfile()`, `saveProfile()`, `changePassword()` |
| Movimentações | `openMovement()`, `saveMovement()` |
| Exportação | `exportCsv()` |
| Inicialização | `init()` |

## 2. Fluxo de dados

```mermaid
flowchart LR
  U[Usuário] --> N["Navegador<br/>(Chrome ou Edge)"]
  N --> H["index.html + styles.css<br/>interface"]
  H --> J["app.js<br/>regras da aplicação"]
  J --> L[("localStorage<br/>produtos, movimentações e contas")]
  J --> S[("sessionStorage<br/>sessão atual")]
```

Não há chamadas de rede: nenhum dado sai do navegador.

## 3. Fluxo de acesso e permissões

```mermaid
flowchart TD
  A[Abrir o StockLab] --> B{Há sessão ativa?}
  B -- Não --> C[Tela de login]
  C --> D{Usuário e senha corretos?}
  D -- Não --> C
  D -- Sim --> E[Guarda a sessão e define o perfil]
  B -- Sim --> E
  E --> F{Perfil}
  F -- Administrador --> G["Todas as funções"]
  F -- Funcionário --> H["Consulta, alertas e movimentações"]
```

Cada ação sensível consulta `can('permissão')`. A verificação acontece em dois lugares: ao **montar a tela** (esconde botões e colunas) e **dentro de cada função** (bloqueia a execução).

| Permissão | Administrador | Funcionário |
|---|:---:|:---:|
| `movement:create` | ✅ | ✅ |
| `product:create` | ✅ | ❌ |
| `product:edit` | ✅ | ❌ |
| `product:delete` | ✅ | ❌ |
| `finance:view` | ✅ | ❌ |
| `data:export` | ✅ | ❌ |
| `data:reset` | ✅ | ❌ |

## 4. Origem dos dados e persistência

| Local | Chave | Conteúdo |
|---|---|---|
| `localStorage` | `stocklab.demo.v14` | Objeto com `products` e `movements` |
| `localStorage` | `stocklab.users.v1` | Lista de contas: `username`, `name`, `role`, `hash` |
| `sessionStorage` | `stocklab.session` | Usuário logado (some ao fechar a aba) |

- **Produto:** `id`, `name`, `sku`, `category`, `price`, `stock`.
- **Movimentação:** `id`, `product` (nome do produto), `type` (`entrada` ou `saida`), `quantity`, `note`, `date`.
- **Conta:** `username`, `name`, `role` (`admin` ou `funcionario`), `hash`.

Na primeira abertura, os dados iniciais (8 produtos e 3 movimentações) e as duas contas padrão são criados automaticamente. O botão **Restaurar dados** recria apenas produtos e movimentações; as contas não são afetadas.

### Senhas

O sistema não guarda a senha, e sim o hash **SHA-256** do texto `stocklab:<usuário>:<senha>`, calculado com a API `crypto.subtle` do navegador. Em contextos sem essa API, usa-se um hash simples de reserva (não criptográfico). Não há *salt* individual por conta.

A senha de autorização de exclusão é a constante `SENHA_EXCLUSAO` no `app.js`.

## 5. Dependências entre telas e arquivos

- O `app.js` depende de `id` que existem no `index.html` (por exemplo `product-table`, `movement-table`, `toast`, `role-btn`, `th-actions`). Se um deles for removido ou renomeado, o `app.js` gera erro no console e a tela pode ficar travada.
- Os atributos `data-perm="..."` no HTML ligam botões e cartões à tabela de permissões: `reset-btn`, `add-btn`, `export-btn` e o cartão **Valor em estoque**.
- As abas usam `data-tab` nos botões do menu e `id="tab-..."` nas seções (`inicio`, `produtos`, `movimentacoes`, `sobre`). A aba `perfil` é criada pelo próprio `app.js`.
- O `styles.css` fornece as classes usadas pelas telas. Os diálogos de exclusão e de login e a aba Meu perfil trazem seu próprio estilo, injetado pelo `app.js`.

## 6. Decisões e riscos

| Decisão | Motivo | Impacto | Risco ou pendência |
|---|---|---|---|
| Manter armazenamento local (`localStorage`) | Escopo da atividade, sem back-end | Simples de executar, sem instalação | Dados somem se o navegador for limpo; não há compartilhamento entre computadores |
| Login e perfis feitos no navegador | Demonstrar a lógica de níveis de acesso sem servidor | Permite testar os dois perfis | Não é segurança real; precisa de autenticação e autorização no servidor em uma versão futura |
| Guardar hash em vez da senha | Boa prática básica | Senha não fica legível no armazenamento | Sem *salt* individual; contas editáveis por quem acessa o navegador |
| Movimentações guardam o **nome** do produto | Simplicidade herdada da versão original | Histórico mostra o nome da época | Renomear ou excluir um produto não atualiza o histórico |
| Perfil criado e aplicado pelo `app.js` | Reduzir mudanças no HTML | Menos arquivos para alterar | Parte da interface não aparece no `index.html`, o que exige atenção de quem mantém |
