# Backend — Grão & Prosa (PHP + MySQL)

## Estrutura do projeto

```
grao_prosa/
├── frontend/                ← interface (colega)
│   ├── index.html           ← página inicial
│   ├── pages/               ← demais páginas (entrar, produtos, cardapio, carrinho...)
│   └── assets/
│       ├── css/
│       ├── js/
│       ├── img/
│       └── fonts/
└── backend/
    ├── api/                 ← endpoints PHP que respondem JSON
    ├── config/              ← conexão com o banco e guarda de sessão
    ├── database/
    │   └── banco.sql        ← criação das tabelas + dados iniciais
    └── docs/                ← documentação Swagger da API
```

O campo `imagem` dos produtos guarda o caminho a partir de `frontend/` (ex.: `assets/img/graocafe.png`).
Numa página dentro de `pages/`, use `'../' + produto.imagem`.

## Como rodar (XAMPP)

1. Copie a pasta `grao_prosa` para `C:\xampp\htdocs\`.
2. No XAMPP Control Panel, inicie **Apache** e **MySQL**.
3. Abra http://localhost/phpmyadmin → aba **Importar** → escolha `backend/database/banco.sql` → Executar.
4. Acesse http://localhost/grao_prosa/frontend/index.html

Se o MySQL tiver senha, ajuste em `backend/config/conexao.php`.

## Banco (`database/banco.sql`)

| Tabela | Campos | Observação |
|---|---|---|
| `usuarios` | id, nome, email (único), senha_hash | senha gravada com `password_hash` (bcrypt) |
| `categorias` | id, nome (único), descricao | lado **1** |
| `produtos` | id, categoria_id (FK), nome, descricao, preco, imagem | lado **N** |

Relacionamento: **1 categoria → N produtos**. Uma categoria que ainda tem produtos não pode ser excluída.

## Documentação interativa (Swagger)

http://localhost/grao_prosa/backend/docs/ — lista todos os endpoints e permite testar cada um
pelo navegador ("Try it out" → "Execute"). Faça cadastro e login por lá antes de testar produtos/categorias.

## API — como o front usa

Todas as respostas são JSON. A partir de uma página em `frontend/pages/`, o caminho da API é
`../../backend/api/...` (do `index.html` é `../backend/api/...`). Para enviar dados, use `FormData`: os nomes dos campos do formulário
são os mesmos da tabela.

```js
const resposta = await fetch('../../backend/api/login.php', { method: 'POST', body: new FormData(form) });
const dados = await resposta.json();   // { ok: true/false, mensagem: "..." }
alert(dados.mensagem);
```

### Login / cadastro (não exigem login)

| Arquivo | Método | Campos | Resposta |
|---|---|---|---|
| `api/cadastro.php` | POST | `nome`, `email`, `senha` (mín. 6) | `{ok, mensagem}` |
| `api/login.php` | POST | `usuario` (e-mail ou nome), `senha` | `{ok, mensagem, nome}` |
| `api/logout.php` | POST | — | `{ok, mensagem}` |
| `api/sessao.php` | GET | — | `{logado: true, nome}` ou `{logado: false}` |

> O formulário de cadastro em `frontend/entrar.html` hoje só tem e-mail. Ele precisa ganhar os campos `nome` e `senha`.

### CRUD (exigem login; sem login respondem 401)

| Ação | Como chamar |
|---|---|
| **SELECT** todos | `GET api/produtos.php` |
| **SELECT** um (para preencher a edição) | `GET api/produtos.php?id=3` |
| **INSERT** | `POST api/produtos.php` com `acao=inserir`, `nome`, `descricao`, `preco`, `categoria_id`, `imagem` |
| **UPDATE** | `POST api/produtos.php` com `acao=editar`, `id` + os mesmos campos |
| **DELETE** | `POST api/produtos.php` com `acao=excluir`, `id` |

`api/categorias.php` funciona igual (campos `nome`, `descricao`). O GET devolve também
`total_produtos` de cada categoria, útil para montar o `<select>` de categoria no formulário de produto.

O campo `acao` pode ir como `<input type="hidden" name="acao" value="inserir">` no formulário.

## Bloquear páginas para quem não está logado

Duas opções (o front escolhe):

1. **PHP (recomendado, é o que o roteiro pede):** renomeie a página de `.html` para `.php` e coloque
   na primeira linha:
   ```php
   <?php require __DIR__ . '/../../backend/config/sessao.php'; ?>
   ```
   Quem não está logado é redirecionado para `entrar.html`.
2. **JavaScript:** no início do JS da página:
   ```js
   fetch('../../backend/api/sessao.php').then(r => r.json()).then(s => { if (!s.logado) location.href = 'entrar.html'; });
   ```

`index.html` e `entrar.html` ficam livres (são a entrada do site).
