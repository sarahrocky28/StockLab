# StockLab

Sistema fictício de controle de estoque para um comércio de bairro, desenvolvido como atividade da unidade curricular **Projetos de Software** (SENAI). Esta versão dá continuidade ao projeto recebido (versão 1.4) e corresponde à **versão 1.5**.

> **Aviso:** software demonstrativo. O login é uma **tela demonstrativa**, sem validação em servidor. Não use dados reais.

## Identificação

| Item | Informação |
|---|---|
| Projeto | StockLab |
| Versão | 1.5 (em preparação) |
| Equipe | [PREENCHER: nomes dos integrantes] |
| Repositório | https://github.com/sarahrocky28/StockLab |
| Backlog (Trello) | [PREENCHER: link do quadro] |
| Data desta documentação | 03/12/2026 |
| Status | Entrega parcial: funcionalidades da 1.5 concluídas, pendências listadas abaixo |

## Objetivo

Permitir a gestão simplificada de produtos e de movimentações de estoque (entradas e saídas), com alerta de estoque baixo e acesso dividido entre dois perfis de usuário: **Administrador** e **Funcionário**.

## Tecnologias

- HTML, CSS e JavaScript puro.
- Sem dependências, sem Node.js, sem banco de dados e sem servidor.
- Dados guardados no navegador (`localStorage` e `sessionStorage`).
- Ferramentas usadas no desenvolvimento: VS Code, Git/GitHub, Trello e Figma.

## Como executar

**Pré-requisito:** navegador moderno (Google Chrome ou Microsoft Edge).

1. Baixe ou clone o repositório e mantenha `index.html`, `styles.css` e `app.js` na mesma pasta.
2. Abra o `index.html` no navegador (duplo clique), **ou** abra a pasta no VS Code e use a extensão **Live Server** ("Go Live"), que serve em `http://127.0.0.1:5500`.
3. A tela de **login** deve aparecer. Entre com uma conta de demonstração:

| Perfil | Usuário | Senha |
|---|---|---|
| Administrador | `admin` | `admin123` |
| Funcionário | `funcionario` | `func123` |

**Como saber que está funcionando:** após o login, aparece o painel "Visão geral do estoque" com quatro cartões de números, a lista "Estoque em atenção" e as últimas movimentações.

**Problemas comuns**

| Problema | Solução |
|---|---|
| A tela não muda depois de editar o código | Recarregue sem cache com `Ctrl + Shift + R` |
| A página abre sem estilo ou nada funciona | Confira se `index.html`, `styles.css` e `app.js` estão na mesma pasta, com esses nomes |
| Os dados são diferentes ao abrir de outro jeito | Cada endereço (arquivo direto e Live Server) guarda seus próprios dados no navegador |
| Esqueceu a senha de uma conta | No navegador: `F12` > Aplicativo > Armazenamento local > apague a chave `stocklab.users.v1` e recarregue. As contas padrão são recriadas |
| Produtos e movimentações bagunçados | Entre como administrador e clique em **Restaurar dados** |

## Funcionalidades implementadas

| Funcionalidade | Administrador | Funcionário |
|---|:---:|:---:|
| Login e logout (demonstrativo) | ✅ | ✅ |
| Visualizar produtos e alertas de estoque | ✅ | ✅ |
| Registrar movimentações de entrada e saída | ✅ | ✅ |
| Cadastrar produto | ✅ | ❌ |
| Alterar produto | ✅ | ❌ |
| Excluir produto (com senha de autorização) | ✅ | ❌ |
| Ver o valor em estoque | ✅ | ❌ |
| Exportar lista de produtos em CSV | ✅ | ❌ |
| Restaurar dados da demonstração | ✅ | ❌ |
| Meu perfil: alterar nome e senha | ✅ | ✅ |

Regras implementadas: a saída não pode ser maior que o estoque disponível; quantidades devem ser números inteiros a partir de 1; produto com menos de 5 unidades aparece como "Estoque baixo" e com 0 como "Sem estoque".

## Limitações conhecidas e pendências

- **Login demonstrativo:** as contas e as senhas (guardadas como hash SHA-256) ficam no navegador; qualquer pessoa com acesso ao navegador pode alterá-las. Não é autenticação segura.
- **Permissões no navegador:** esconder botões e checar permissões em JavaScript não impede quem abre as ferramentas do desenvolvedor de contornar as regras.
- **Valor em estoque:** o cálculo soma apenas os preços unitários, sem multiplicar pela quantidade. *Pendente.*
- **Editar produto:** o campo de preço não é atualizado ao salvar. *Pendente.*
- **Busca:** diferencia letras maiúsculas e minúsculas. *Pendente.*
- Não há tela para o administrador criar ou remover usuários (só as duas contas padrão).
- A senha de autorização de exclusão é uma constante no código (`SENHA_EXCLUSAO`), visível a quem abrir o `app.js`.
- Não há validação de SKU duplicado.
- A decisão de o funcionário poder registrar **entradas** (que aumentam o estoque sem conferência) precisa ser confirmada com o cliente.

Veja a lista completa e o status em [CHANGELOG.md](CHANGELOG.md).

## Estrutura do projeto

```
StockLab/
├── index.html            estrutura das telas
├── styles.css            aparência
├── app.js                regras, login, perfis de acesso e armazenamento local
├── LEIA-ME.txt           instruções iniciais
├── README.md             este arquivo
├── CHANGELOG.md          histórico de mudanças e pendências
└── docs/
    ├── ARQUITETURA.md    componentes, fluxo de dados e persistência
    └── MANUAL_USUARIO.md manual de uso com procedimentos
```

## Documentação

- [Arquitetura](docs/ARQUITETURA.md)
- [Manual do usuário](docs/MANUAL_USUARIO.md)
- [Histórico de mudanças](CHANGELOG.md)
