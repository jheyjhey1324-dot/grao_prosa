DROP DATABASE IF EXISTS grao_prosa;
CREATE DATABASE grao_prosa CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE grao_prosa;

CREATE TABLE usuarios (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(80) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    senha_hash VARCHAR(255) NOT NULL,
    criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE categorias (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(60) NOT NULL UNIQUE,
    descricao VARCHAR(255) NULL
) ENGINE=InnoDB;

CREATE TABLE produtos (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    categoria_id INT UNSIGNED NOT NULL,
    nome VARCHAR(100) NOT NULL,
    descricao VARCHAR(500) NULL,
    preco DECIMAL(8,2) NOT NULL,
    imagem VARCHAR(255) NULL,
    criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em DATETIME NULL ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_produtos_categoria
        FOREIGN KEY (categoria_id) REFERENCES categorias (id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,
    CONSTRAINT ck_produtos_preco CHECK (preco > 0)
) ENGINE=InnoDB;

INSERT INTO categorias (id, nome, descricao) VALUES
(1, 'Carros-chefes da Casa', 'Sobremesas e especialidades mais pedidas da casa'),
(2, 'Doces', 'Bolos, tortas e docinhos feitos na hora'),
(3, 'Salgados', 'Salgados artesanais assados na hora'),
(4, 'Bebidas e Especiais', 'Cafés e bebidas preparados no balcão'),
(5, 'Cafés para Levar', 'Cafés especiais em grãos ou moídos para levar para casa');

INSERT INTO produtos (categoria_id, nome, descricao, preco, imagem) VALUES
(1, 'Cheesecake de Frutas Vermelhas', 'Base crocante de biscoito, creme suave de iogurte grego e calda artesanal de frutas vermelhas.', 12.90, NULL),
(1, 'Cinnamon Rolls', 'Enroladinhos de canela fofinhos, assados na hora e cobertos com um glacê cremoso.', 6.00, NULL),
(1, 'Marta Rocha', 'Pão de ló de chocolate, nozes crocantes, suspiro, geleia de damasco e fios de ovos.', 19.00, NULL),
(1, 'Chocolate Quente com Suspiro', 'Chocolate quente servido com uma bola de suspiro coberta de chocolate.', 16.00, NULL),
(1, 'Tiramisù de Café', 'Camadas de biscoito embebido em café e creme de mascarpone, finalizado com cacau em pó.', 16.50, NULL),
(2, 'Bolo de Cenoura com Chocolate', 'Fofinho, feito na hora, coberto com uma generosa camada de chocolate caseiro.', 10.50, NULL),
(2, 'Tortinha de Limão', 'Massa crocante com recheio cremoso e equilibrado de limão fresco.', 11.90, NULL),
(2, 'Cookies', 'Crocantes por fora e macios por dentro, com recheio generoso e gotas de chocolate.', 9.00, NULL),
(3, 'Pão de Queijo Artesanal', 'Feito com queijo curado da serra, crocante por fora e macio por dentro.', 6.50, NULL),
(3, 'Quiche de Alho-Poró', 'Massa leve recheada com creme delicado e alho-poró refogado na manteiga.', 14.00, NULL),
(3, 'Mini Empada de Frango', 'Massa amanteigada recheada com frango desfiado e requeijão cremoso.', 8.00, NULL),
(4, 'Café Expresso da Casa', 'Grãos selecionados com notas de chocolate e aroma marcante.', 7.00, NULL),
(4, 'Cappuccino Cremoso', 'Café espresso, leite vaporizado, cacau em pó e um toque de canela.', 11.50, NULL),
(4, 'Coffee Tonic', 'Espresso duplo extraído sobre água tônica gelada e fatia de limão siciliano.', 14.00, NULL),
(5, 'Café Especial Torrado em Grãos (250g)', 'Grãos de arábica em torra média, sabor clássico, equilibrado e encorpado.', 24.50, 'assets/img/graocafe.png'),
(5, 'Café Especial Torrado e Moído (250g)', 'Grãos com aroma de chocolate ao leite e cacau, torra média.', 36.90, 'assets/img/graocafe.png'),
(5, 'Café Especial Torrado e Moído (250g)', 'Torra média com gengibre e cravo, picância equilibrada e final longo, doce e bem marcante.', 45.99, 'assets/img/graocafe.png'),
(5, 'Café Especial Torrado e Moído (250g)', 'Blend com canela, cardamomo, cravo e gengibre: um chai encorpado e reconfortante em grãos.', 54.70, 'assets/img/graocafe.png'),
(5, 'Café Especial Torrado e Moído (250g)', 'Baunilha, noz-moscada e anis-estrelado nos grãos aveludados, com toque doce e sofisticado.', 61.00, 'assets/img/graocafe.png'),
(5, 'Café Especial Torrado e Moído (250g)', 'Edição única com açafrão, pimenta-rosa, cardamomo e canela: exótico, denso e inesquecível.', 69.98, 'assets/img/graocafe.png');
