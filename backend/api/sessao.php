<?php
require 'funcoes.php';

// Diz ao front se tem alguém logado
if (isset($_SESSION['usuario_id'])) {
    responder(['logado' => true, 'nome' => $_SESSION['usuario_nome']]);
}
responder(['logado' => false]);
