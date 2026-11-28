<?php
require 'funcoes.php';

$nome  = trim($_POST['nome'] ?? '');
$email = trim($_POST['email'] ?? '');
$senha = $_POST['senha'] ?? '';

if ($nome === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($senha) < 6) {
    responder(['ok' => false, 'mensagem' => 'Informe nome, e-mail válido e senha com pelo menos 6 caracteres.'], 400);
}

$busca = $pdo->prepare('SELECT id FROM usuarios WHERE email = ?');
$busca->execute([$email]);
if ($busca->fetch()) {
    responder(['ok' => false, 'mensagem' => 'Este e-mail já está cadastrado.'], 409);
}

// A senha é gravada criptografada (hash bcrypt), nunca em texto puro
$hash = password_hash($senha, PASSWORD_DEFAULT);

$sql = $pdo->prepare('INSERT INTO usuarios (nome, email, senha_hash) VALUES (?, ?, ?)');
$sql->execute([$nome, $email, $hash]);

responder(['ok' => true, 'mensagem' => 'Cadastro realizado! Agora é só entrar.']);
