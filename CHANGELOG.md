# Histórico de mudanças (CHANGELOG)

Formato inspirado em [Keep a Changelog](https://keepachangelog.com/). Registra apenas o que está **implementado**; o que não foi feito aparece como **Pendente**.

## [1.5.0] — em preparação

### Adicionado
- **Exclusão protegida por senha:** o botão Excluir abre um diálogo com campo de senha oculto; senha incorreta não exclui o produto.
- **Níveis de acesso:** perfis Administrador e Funcionário, com tabela central de permissões (`PERMISSIONS`) e função `can()`. As permissões são conferidas dentro das funções e também escondem os elementos da interface (atributo `data-perm`).
- **Tela de login demonstrativa:** usuário e senha, com senhas guardadas como hash SHA-256 e botão **Sair**.
- **Tela Meu perfil:** edição do nome de exibição, troca de senha e lista das permissões do perfil.

### Alterado
- **Restaurar dados** e **Exportar CSV** passaram a ser exclusivos do administrador.
- O botão do topo, antes "Perfil", passou a ser **Sair**; o avatar abre a tela Meu perfil.
- Cartão **Valor em estoque** visível apenas para o administrador.

### Corrigido
- **Saída de estoque:** a movimentação de saída era registrada, mas o saldo do produto não diminuía.

### Pendente
- Valor em estoque soma só os preços, sem multiplicar pela quantidade.
- Editar produto não atualiza o preço.
- Busca diferencia maiúsculas de minúsculas.
- Tela para o administrador criar e gerenciar usuários.
- Validação de SKU duplicado.
- Confirmar com o cliente se o funcionário pode registrar entradas.
- Autenticação e permissões validadas em servidor (fora do escopo desta versão).

## Mudanças registradas por demanda (Trello)

| ID no Trello | O que mudou | Arquivos afetados | Situação |
|---|---|---|---|
| [STOCK-__] | Correção da saída de estoque | `app.js` (`saveMovement`) | Concluído |
| [STOCK-__] | Exclusão protegida por senha | `app.js` (diálogo de exclusão) | Concluído |
| [STOCK-__] | Divisão entre perfil Administrador e Funcionário | `app.js`, `index.html` (`data-perm`, `th-actions`) | Concluído |
| [STOCK-__] | Tela de login demonstrativa | `app.js` | Concluído |
| [STOCK-__] | Tela Meu perfil | `app.js`, `index.html` (`role-btn`) | Concluído |
| [STOCK-__] | Valor em estoque, preço na edição e busca | `app.js` | Pendente |

> Preencha os IDs dos cartões e, se houver, os links dos commits.

## [1.4.0] — versão recebida

- Versão original do projeto: cadastro e edição de produtos, movimentações, alerta de estoque baixo, exportação em CSV e dados no `localStorage`, sem login.
