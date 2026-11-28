<?php
// Usado pelas páginas .php protegidas: quem não está logado volta para o login.
// Na primeira linha da página: require 'config/sessao.php';
session_start();

if (!isset($_SESSION['usuario_id'])) {
    header('Location: entrar.html');
    exit;
}
