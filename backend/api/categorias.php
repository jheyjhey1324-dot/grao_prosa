<?php
require 'funcoes.php';
exigir_login();

// GET    api/categorias.php        -> lista todas, com a quantidade de produtos (SELECT)
// GET    api/categorias.php?id=2   -> uma categoria (SELECT)
// POST   api/categorias.php        -> cadastra (INSERT)
// PUT    api/categorias.php?id=2   -> atualiza (UPDATE)
// DELETE api/categorias.php?id=2   -> exclui (DELETE)

$metodo = $_SERVER['REQUEST_METHOD'];
$id     = $_GET['id'] ?? '';

// valida os campos usados no INSERT e no UPDATE
function validar_categoria($dados)
{
    $categoria = [
        'nome'      => trim($dados['nome'] ?? ''),
        'descricao' => trim($dados['descricao'] ?? ''),
    ];
    if ($categoria['nome'] === '') {
        responder(['ok' => false, 'mensagem' => 'Informe o nome da categoria.'], 400);
    }
    return $categoria;
}

// INSERT, UPDATE e DELETE só para administradores
if ($metodo === 'POST' || $metodo === 'PUT' || $metodo === 'DELETE') {
    exigir_admin();
}

try {
    // ---------- SELECT ----------
    if ($metodo === 'GET') {
        if ($id !== '') {
            $sql = $pdo->prepare('SELECT * FROM categorias WHERE id = ?');
            $sql->execute([$id]);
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
              ORDER BY c.id'
        );
        responder($sql->fetchAll());
    }

    // ---------- INSERT ----------
    if ($metodo === 'POST') {
        $c = validar_categoria(ler_dados());
        $sql = $pdo->prepare('INSERT INTO categorias (nome, descricao) VALUES (?, ?)');
        $sql->execute([$c['nome'], $c['descricao']]);
        responder(['ok' => true, 'mensagem' => 'Categoria cadastrada com sucesso!', 'id' => $pdo->lastInsertId()], 201);
    }

    // PUT e DELETE precisam do id na URL
    if (($metodo === 'PUT' || $metodo === 'DELETE') && $id === '') {
        responder(['ok' => false, 'mensagem' => 'Informe o id da categoria na URL (?id=).'], 400);
    }

    // ---------- UPDATE ----------
    if ($metodo === 'PUT') {
        $c = validar_categoria(ler_dados());

        $existe = $pdo->prepare('SELECT id FROM categorias WHERE id = ?');
        $existe->execute([$id]);
        if (!$existe->fetch()) {
            responder(['ok' => false, 'mensagem' => 'Categoria não encontrada.'], 404);
        }

        $sql = $pdo->prepare('UPDATE categorias SET nome = ?, descricao = ? WHERE id = ?');
        $sql->execute([$c['nome'], $c['descricao'], $id]);
        responder(['ok' => true, 'mensagem' => 'Categoria atualizada com sucesso!']);
    }

    // ---------- DELETE ----------
    if ($metodo === 'DELETE') {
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

responder(['ok' => false, 'mensagem' => 'Método não permitido.'], 405);
