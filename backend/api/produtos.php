<?php
require 'funcoes.php';
exigir_login();

// GET    api/produtos.php        -> lista todos (SELECT)
// GET    api/produtos.php?id=3   -> um produto (SELECT)
// GET    api/produtos.php?categoria_id=2 -> só os produtos dessa categoria (SELECT)
// POST   api/produtos.php        -> cadastra (INSERT)
// PUT    api/produtos.php?id=3   -> atualiza (UPDATE)
// DELETE api/produtos.php?id=3   -> exclui (DELETE)

$metodo = $_SERVER['REQUEST_METHOD'];
$id     = $_GET['id'] ?? '';

// valida os campos usados no INSERT e no UPDATE
function validar_produto($dados)
{
    $produto = [
        'nome'         => trim($dados['nome'] ?? ''),
        'descricao'    => trim($dados['descricao'] ?? ''),
        'preco'        => str_replace(',', '.', $dados['preco'] ?? ''),
        'categoria_id' => $dados['categoria_id'] ?? '',
        'imagem'       => trim($dados['imagem'] ?? ''),
    ];
    if ($produto['nome'] === '' || !is_numeric($produto['preco']) || $produto['preco'] <= 0 || $produto['categoria_id'] === '') {
        responder(['ok' => false, 'mensagem' => 'Preencha nome, categoria e um preço maior que zero.'], 400);
    }
    return $produto;
}

// INSERT, UPDATE e DELETE só para administradores
if ($metodo === 'POST' || $metodo === 'PUT' || $metodo === 'DELETE') {
    exigir_admin();
}

try {
    // ---------- SELECT ----------
    if ($metodo === 'GET') {
        if ($id !== '') {
            $sql = $pdo->prepare('SELECT * FROM produtos WHERE id = ?');
            $sql->execute([$id]);
            $produto = $sql->fetch();
            if (!$produto) {
                responder(['ok' => false, 'mensagem' => 'Produto não encontrado.'], 404);
            }
            responder($produto);
        }

        // ?categoria_id=2 -> só os produtos daquela categoria (usado no menu lateral do Cardápio)
        $categoria_id = $_GET['categoria_id'] ?? '';
        $filtro = $categoria_id !== '' ? 'WHERE p.categoria_id = ?' : '';

        $sql = $pdo->prepare(
            "SELECT p.id, p.nome, p.descricao, p.preco, p.imagem, p.categoria_id, c.nome AS categoria
               FROM produtos p
               JOIN categorias c ON c.id = p.categoria_id
               $filtro
              ORDER BY c.id, p.preco, p.nome"
        );
        $sql->execute($categoria_id !== '' ? [$categoria_id] : []);
        responder($sql->fetchAll());
    }

    // ---------- INSERT ----------
    if ($metodo === 'POST') {
        $p = validar_produto(ler_dados());
        $sql = $pdo->prepare('INSERT INTO produtos (nome, descricao, preco, categoria_id, imagem) VALUES (?, ?, ?, ?, ?)');
        $sql->execute([$p['nome'], $p['descricao'], $p['preco'], $p['categoria_id'], $p['imagem']]);
        responder(['ok' => true, 'mensagem' => 'Produto cadastrado com sucesso!', 'id' => $pdo->lastInsertId()], 201);
    }

    // PUT e DELETE precisam do id na URL
    if (($metodo === 'PUT' || $metodo === 'DELETE') && $id === '') {
        responder(['ok' => false, 'mensagem' => 'Informe o id do produto na URL (?id=).'], 400);
    }

    // ---------- UPDATE ----------
    if ($metodo === 'PUT') {
        $p = validar_produto(ler_dados());

        $existe = $pdo->prepare('SELECT id FROM produtos WHERE id = ?');
        $existe->execute([$id]);
        if (!$existe->fetch()) {
            responder(['ok' => false, 'mensagem' => 'Produto não encontrado.'], 404);
        }

        $sql = $pdo->prepare('UPDATE produtos SET nome = ?, descricao = ?, preco = ?, categoria_id = ?, imagem = ? WHERE id = ?');
        $sql->execute([$p['nome'], $p['descricao'], $p['preco'], $p['categoria_id'], $p['imagem'], $id]);
        responder(['ok' => true, 'mensagem' => 'Produto atualizado com sucesso!']);
    }

    // ---------- DELETE ----------
    if ($metodo === 'DELETE') {
        $sql = $pdo->prepare('DELETE FROM produtos WHERE id = ?');
        $sql->execute([$id]);
        if ($sql->rowCount() === 0) {
            responder(['ok' => false, 'mensagem' => 'Produto não encontrado.'], 404);
        }
        responder(['ok' => true, 'mensagem' => 'Produto excluído com sucesso!']);
    }
} catch (PDOException $e) {
    // 23000 = categoria informada não existe (chave estrangeira)
    if ($e->getCode() == 23000) {
        responder(['ok' => false, 'mensagem' => 'Categoria inválida.'], 409);
    }
    responder(['ok' => false, 'mensagem' => 'Erro no banco de dados: ' . $e->getMessage()], 500);
}

responder(['ok' => false, 'mensagem' => 'Método não permitido.'], 405);
