<?php
session_start();
require __DIR__ . '/../config/conexao.php';
header('Content-Type: application/json; charset=utf-8');

// Devolve um JSON para o front e encerra
function responder($dados, $codigo = 200)
{
    http_response_code($codigo);
    echo json_encode($dados);
    exit;
}

// Bloqueia quem não está logado
function exigir_login()
{
    if (!isset($_SESSION['usuario_id'])) {
        responder(['ok' => false, 'mensagem' => 'Faça login para continuar.'], 401);
    }
}

// Lê os dados enviados no corpo da requisição.
// O PHP só preenche $_POST no método POST; no PUT é preciso ler o corpo "na mão".
// Aceita JSON ou formulário (FormData / x-www-form-urlencoded).
function ler_dados()
{
    if (!empty($_POST)) {
        return $_POST;
    }
    $corpo = file_get_contents('php://input');
    $dados = json_decode($corpo, true);
    if (!is_array($dados)) {
        parse_str($corpo, $dados);
    }
    return $dados;
}

// Bloqueia quem está logado mas não é administrador (usuarios.admin = FALSE)
function exigir_admin()
{
    exigir_login();
    if (empty($_SESSION['usuario_admin'])) {
        responder(['ok' => false, 'mensagem' => 'Acesso restrito a administradores.'], 403);
    }
}
