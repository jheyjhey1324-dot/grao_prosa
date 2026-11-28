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
