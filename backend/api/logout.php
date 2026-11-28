<?php
require 'funcoes.php';

$_SESSION = [];
session_destroy();

responder(['ok' => true, 'mensagem' => 'Você saiu da conta.']);
