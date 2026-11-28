<?php
require 'funcoes.php';
exigir_login();

// ---------- SELECT ----------
// GET api/categorias.php       -> lista todas, com a quantidade de produtos de cada uma
// GET api/categorias.php?id=2  -> uma categoria
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if (isset($_GET['id'])) {
        $sql = $pdo->prepare('SELECT * FROM categorias WHERE id = ?');
        $sql->execute([$_GET['id']]);
        $categoria = $sql->fetch();
        if (!$categoria) {
            responder(['ok' => false, 'mensagem' => 'Categoria não encontrada.'], 404);
        }
        responder($categoria);
    }

    $sql = $pdo->query(
        'SELECT c.id, c.nome, c.descricao, COUNT(p.id) AS total_produtos
           FROM categorias c
           LEFT JOIN produtos p ON p.categoria_id = c.id
          GROUP BY c.id, c.nome, c.descricao
          ORDER BY c.nome'
    );
    responder($sql->fetchAll());
}

// ---------- INSERT / UPDATE / DELETE ----------
// POST com o campo "acao" = inserir | editar | excluir
$acao      = $_POST['acao'] ?? '';
$id        = $_POST['id'] ?? '';
$nome      = trim($_POST['nome'] ?? '');
$descricao = trim($_POST['descricao'] ?? '');

if (($acao === 'inserir' || $acao === 'editar') && $nome === '') {
    responder(['ok' => false, 'mensagem' => 'Informe o nome da categoria.'], 400);
}

try {
    if ($acao === 'inserir') {
        $sql = $pdo->prepare('INSERT INTO categorias (nome, descricao) VALUES (?, ?)');
        $sql->execute([$nome, $descricao]);
        responder(['ok' => true, 'mensagem' => 'Categoria cadastrada com sucesso!', 'id' => $pdo->lastInsertId()]);
    }

    if ($acao === 'editar') {
        $sql = $pdo->prepare('UPDATE categorias SET nome = ?, descricao = ? WHERE id = ?');
        $sql->execute([$nome, $descricao, $id]);
        responder(['ok' => true, 'mensagem' => 'Categoria atualizada com sucesso!']);
    }

    if ($acao === 'excluir') {
        $sql = $pdo->prepare('DELETE FROM categorias WHERE id = ?');
        $sql->execute([$id]);
        if ($sql->rowCount() === 0) {
            responder(['ok' => false, 'mensagem' => 'Categoria não encontrada.'], 404);
        }
        responder(['ok' => true, 'mensagem' => 'Categoria excluída com sucesso!']);
    }
} catch (PDOException $e) {
    // 23000 = violou chave única (nome repetido) ou chave estrangeira (categoria com produtos)
    if ($e->getCode() == 23000) {
        responder(['ok' => false, 'mensagem' => 'Não foi possível: nome já existe ou a categoria ainda tem produtos.'], 409);
    }
    responder(['ok' => false, 'mensagem' => 'Erro no banco de dados: ' . $e->getMessage()], 500);
}

responder(['ok' => false, 'mensagem' => 'Ação inválida.'], 400);
