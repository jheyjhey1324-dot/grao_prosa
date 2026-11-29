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
│       │   ├── api/         ← scripts que conversam com o backend (fetch)
│       │   └── interface/   ← scripts só de tela (menu, validação, efeitos)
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
| `usuarios` | id, nome, email (único), senha_hash, admin | senha gravada com `password_hash` (bcrypt); `admin` é booleano (padrão FALSE) |
| `categorias` | id, nome (único), descricao | lado **1** |
| `produtos` | id, categoria_id (FK), nome, descricao, preco, imagem | lado **N** |

Relacionamento: **1 categoria → N produtos**. Uma categoria que ainda tem produtos não pode ser excluída.

### Administrador

Todo usuário cadastrado pelo site nasce com `admin = FALSE`. Para dar acesso ao painel (engrenagem), rode no phpMyAdmin:

```sql
UPDATE usuarios SET admin = TRUE WHERE email = 'email@dousuario.com';
```

A pessoa precisa **sair e entrar de novo**, porque o valor é lido no login e guardado na sessão.

| | Usuário comum | Administrador |
|---|---|---|
| Ver as páginas e os produtos (`GET`) | ✅ | ✅ |
| Ícone da engrenagem / página Admin | ❌ (volta para o início) | ✅ |
| Cadastrar, editar e excluir (`POST`, `PUT`, `DELETE`) | ❌ responde **403** | ✅ |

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
| `api/login.php` | POST | `usuario` (e-mail ou nome), `senha` | `{ok, mensagem, nome, admin}` |
| `api/logout.php` | POST | — | `{ok, mensagem}` |
| `api/sessao.php` | GET | — | `{logado: true, nome, email, admin}` ou `{logado: false}` |

### CRUD (exigem login; POST, PUT e DELETE exigem administrador)

Cada operação usa o seu próprio método HTTP:

| Operação | Método + endereço | Corpo |
|---|---|---|
| **SELECT** todos | `GET api/produtos.php` | — |
| **SELECT** um (para preencher a edição) | `GET api/produtos.php?id=3` | — |
| **SELECT** por categoria (menu do Cardápio) | `GET api/produtos.php?categoria_id=2` | — |
| **INSERT** | `POST api/produtos.php` | `nome`, `descricao`, `preco`, `categoria_id`, `imagem` |
| **UPDATE** | `PUT api/produtos.php?id=3` | os mesmos campos do INSERT |
| **DELETE** | `DELETE api/produtos.php?id=3` | — |

O corpo pode ir em JSON ou formulário. O PHP só preenche `$_POST` no método POST, então a função
`ler_dados()` (em `api/funcoes.php`) lê o corpo de qualquer método. Exemplo de UPDATE:

```js
await fetch(API_URL + "produtos.php?id=3", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nome: "Pão de Mel", preco: "8.50", categoria_id: 2 }),
    credentials: "include"
});
```

`api/categorias.php` funciona igual (campos `nome`, `descricao`). O GET devolve também
`total_produtos` de cada categoria, útil para montar o `<select>` de categoria no formulário de produto.

Respostas: `200` ok, `201` criado, `400` dados inválidos ou id ausente, `401` sem login,
`403` não é administrador, `404` não encontrado, `405` método não aceito,
`409` conflito (nome repetido ou categoria com produtos).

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
