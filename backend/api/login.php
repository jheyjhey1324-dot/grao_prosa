<?php
require 'funcoes.php';

// "usuario" aceita o e-mail ou o nome
$usuario = trim($_POST['usuario'] ?? '');
$senha   = $_POST['senha'] ?? '';

$sql = $pdo->prepare('SELECT id, nome, email, senha_hash, admin FROM usuarios WHERE email = ? OR nome = ?');
$sql->execute([$usuario, $usuario]);
$linha = $sql->fetch();

if (!$linha || !password_verify($senha, $linha['senha_hash'])) {
    responder(['ok' => false, 'mensagem' => 'Usuário ou senha inválidos.'], 401);
}

session_regenerate_id(true);
$_SESSION['usuario_id']   = $linha['id'];
$_SESSION['usuario_nome'] = $linha['nome'];
$_SESSION['usuario_email'] = $linha['email'];
$_SESSION['usuario_admin'] = (bool) $linha['admin'];

responder(['ok' => true, 'mensagem' => 'Bem-vindo(a), ' . $linha['nome'] . '!', 'nome' => $linha['nome'], 'admin' => (bool) $linha['admin']]);
