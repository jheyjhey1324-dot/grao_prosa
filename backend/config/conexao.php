<?php
// Conexão com o MySQL do XAMPP (padrão: usuário root, sem senha)
$pdo = new PDO('mysql:host=localhost;dbname=grao_prosa;charset=utf8mb4', 'root', '');
$pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
$pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
