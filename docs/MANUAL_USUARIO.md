# Manual do usuário — StockLab 1.5

## Introdução

- **Software:** StockLab.
- **Finalidade:** controlar produtos e movimentações de estoque (entradas e saídas) de um comércio de bairro, com alerta de estoque baixo.
- **Perfis de usuário:**
  - **Administrador:** gerencia o catálogo, vê o valor em estoque e cuida dos dados.
  - **Funcionário:** consulta produtos e alertas e registra movimentações.
- **Requisitos de acesso:** navegador moderno (Chrome ou Edge) e uma conta. Contas de demonstração: `admin` / `admin123` e `funcionario` / `func123`.

> O login é uma **tela demonstrativa**, sem validação em servidor.

## Procedimento 1: entrar no sistema

**Objetivo:** acessar o StockLab com o seu perfil.
**Pré-condição:** sistema aberto conforme o README.

1. Abra o StockLab. A tela de login aparece.
2. Digite o **usuário** e a **senha**.
3. Clique em **Entrar**.
4. Se aparecer "Usuário ou senha incorretos", confira os dados e tente de novo.

**Resultado visível:** o painel "Visão geral do estoque" é exibido, com o seu perfil ativo. Para sair, clique em **Sair**, no topo.

**Captura de tela:** [INSERIR CAPTURA REAL: tela de login e painel após entrar]

## Procedimento 2: cadastrar produto (administrador)

**Objetivo:** incluir um novo item no catálogo.
**Pré-condição:** estar logado como administrador.

1. Abra o menu **Produtos**.
2. Clique em **＋ Novo produto**.
3. Preencha **Nome**, **Código (SKU)**, **Categoria**, **Preço unitário** e **Quantidade**.
4. Clique em **Salvar produto**.

**Resultado visível:** aparece a mensagem "Produto cadastrado." e o item surge na tabela. Se algum campo estiver incorreto, aparece "Revise os campos do produto."

**Captura de tela:** [INSERIR CAPTURA REAL: formulário e produto na tabela]

## Procedimento 3: registrar uma movimentação (administrador ou funcionário)

**Objetivo:** registrar uma entrada ou saída de estoque.
**Pré-condição:** estar logado e haver pelo menos um produto cadastrado.

1. Abra o menu **Movimentações**.
2. Clique em **＋ Registrar movimentação**.
3. Escolha o **Produto**, o **Tipo de operação** (Entrada ou Saída) e a **Quantidade**. A observação é opcional.
4. Clique em **Registrar movimentação**.

**Resultado visível:** aparece "Movimentação registrada com sucesso.", a operação entra no histórico e o estoque do produto aumenta (entrada) ou diminui (saída). Exemplo: uma saída de 1 unidade do Teclado compacto muda o estoque de 12 para 11.

Se a quantidade da saída for maior que o estoque, aparece "A quantidade solicitada supera o estoque disponível." e nada é registrado.

**Captura de tela:** [INSERIR CAPTURA REAL: histórico de movimentações após a saída]

## Procedimento 4: excluir produto (administrador)

**Objetivo:** remover um produto do catálogo.
**Pré-condição:** estar logado como administrador e conhecer a senha de autorização.

1. Abra o menu **Produtos**.
2. Na linha do produto, clique em **Excluir**.
3. Digite a **senha de autorização** (os caracteres aparecem como pontos).
4. Clique em **Excluir**.

**Resultado visível:** com a senha correta, aparece "Produto excluído." e o item some da lista. Com a senha errada, o diálogo mostra "Senha incorreta. O produto não foi excluído." e o produto continua no catálogo. **Cancelar** ou a tecla `Esc` fecham o diálogo sem excluir.

**Captura de tela:** [INSERIR CAPTURA REAL: diálogo de exclusão]

## Procedimento 5: alterar nome e senha (Meu perfil)

**Objetivo:** atualizar seus dados de conta.
**Pré-condição:** estar logado.

1. Clique em **Meu perfil** no menu lateral (ou no círculo com as suas iniciais, no topo).
2. Para mudar o nome, edite **Nome de exibição** e clique em **Salvar alterações**.
3. Para mudar a senha, preencha **Senha atual**, **Nova senha** (mínimo de 6 caracteres) e **Confirmar nova senha**, e clique em **Alterar senha**.

**Resultado visível:** aparecem as mensagens "Perfil atualizado." ou "Senha alterada com sucesso." Na mesma tela, a lista **O que o seu perfil pode fazer** mostra o que o seu perfil permite (✓) e o que não permite (✕).

**Captura de tela:** [INSERIR CAPTURA REAL: tela Meu perfil]

## Dúvidas e limitações

- **O sistema precisa de internet?** Não. Ele funciona sem conexão e não envia dados para fora do navegador.
- **Os dados podem ser perdidos?** Sim. Eles ficam no navegador; se o histórico e os dados do site forem limpos, produtos, movimentações e contas voltam ao estado inicial. Outro computador ou outro navegador não vê os mesmos dados.
- **Existe login real?** Não. É uma tela demonstrativa, sem validação em servidor. Não use senhas reais.
- **Esqueci a senha de uma conta.** Veja a solução no README, na seção "Problemas comuns".
- **Limitações conhecidas:** o valor em estoque soma só os preços; o preço não muda ao editar um produto; a busca diferencia maiúsculas de minúsculas. Os três estão registrados como pendência no CHANGELOG.
- **Onde comunicar um problema?** [PREENCHER: cartão do Trello ou contato definido pela equipe]
