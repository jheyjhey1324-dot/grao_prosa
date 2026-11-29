<?php
require 'funcoes.php';
exigir_login();

// ---------- SELECT ----------
// GET api/produtos.php        -> lista todos (com o nome da categoria)
// GET api/produtos.php?id=3   -> um produto (para preencher o formulário de edição)
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if (isset($_GET['id'])) {
        $sql = $pdo->prepare('SELECT * FROM produtos WHERE id = ?');
        $sql->execute([$_GET['id']]);
        $produto = $sql->fetch();
        if (!$produto) {
            responder(['ok' => false, 'mensagem' => 'Produto não encontrado.'], 404);
        }
        responder($produto);
    }

    $sql = $pdo->query(
        'SELECT p.id, p.nome, p.descricao, p.preco, p.imagem, p.categoria_id, c.nome AS categoria
           FROM produtos p
           JOIN categorias c ON c.id = p.categoria_id
          ORDER BY c.nome, p.preco, p.nome'
    );
    responder($sql->fetchAll());
}

// ---------- INSERT / UPDATE / DELETE ----------
// POST com o campo "acao" = inserir | editar | excluir
$acao         = $_POST['acao'] ?? '';
$id           = $_POST['id'] ?? '';
$nome         = trim($_POST['nome'] ?? '');
$descricao    = trim($_POST['descricao'] ?? '');
$preco        = str_replace(',', '.', $_POST['preco'] ?? '');
$categoria_id = $_POST['categoria_id'] ?? '';
$imagem       = trim($_POST['imagem'] ?? '');

if ($acao === 'inserir' || $acao === 'editar') {
    if ($nome === '' || !is_numeric($preco) || $preco <= 0 || $categoria_id === '') {
        responder(['ok' => false, 'mensagem' => 'Preencha nome, categoria e um preço maior que zero.'], 400);
    }
}

try {
    if ($acao === 'inserir') {
        $sql = $pdo->prepare('INSERT INTO produtos (nome, descricao, preco, categoria_id, imagem) VALUES (?, ?, ?, ?, ?)');
        $sql->execute([$nome, $descricao, $preco, $categoria_id, $imagem]);
        responder(['ok' => true, 'mensagem' => 'Produto cadastrado com sucesso!', 'id' => $pdo->lastInsertId()]);
    }

    if ($acao === 'editar') {
        $sql = $pdo->prepare('UPDATE produtos SET nome = ?, descricao = ?, preco = ?, categoria_id = ?, imagem = ? WHERE id = ?');
        $sql->execute([$nome, $descricao, $preco, $categoria_id, $imagem, $id]);
        responder(['ok' => true, 'mensagem' => 'Produto atualizado com sucesso!']);
    }

    if ($acao === 'excluir') {
        $sql = $pdo->prepare('DELETE FROM produtos WHERE id = ?');
        $sql->execute([$id]);
        if ($sql->rowCount() === 0) {
            responder(['ok' => false, 'mensagem' => 'Produto não encontrado.'], 404);
        }
        responder(['ok' => true, 'mensagem' => 'Produto excluído com sucesso!']);
    }
} catch (PDOException $e) {
    responder(['ok' => false, 'mensagem' => 'Erro no banco de dados: ' . $e->getMessage()], 500);
}

responder(['ok' => false, 'mensagem' => 'Ação inválida.'], 400);
