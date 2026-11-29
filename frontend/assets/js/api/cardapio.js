// Cardápio: menu lateral de categorias (vem do banco) + produtos da categoria escolhida.
// Os cards e o carrinho ficam no api/produtos.js; aqui só trocamos a categoria.

const listaCategorias = document.getElementById("lista-categorias");
const tituloCategoria = document.getElementById("titulo-categoria");
const descricaoCategoria = document.getElementById("descricao-categoria");

const TEXTO_TODOS = {
    nome: "Todos os produtos",
    descricao: "Tudo o que a casa oferece, do balcão para a sua mesa."
};

// marca o botão escolhido, troca o título e busca os produtos daquela categoria
function escolherCategoria(botao, categoria) {
    listaCategorias.querySelectorAll(".categoria-botao").forEach(function (b) {
        b.classList.remove("ativa");
        b.setAttribute("aria-pressed", "false");
    });
    botao.classList.add("ativa");
    botao.setAttribute("aria-pressed", "true");

    tituloCategoria.textContent = categoria.nome;
    descricaoCategoria.textContent = categoria.descricao || "";

    carregarProdutos(categoria.id || "");
}

// SELECT das categorias para montar o menu lateral
async function carregarCategorias() {
    const resposta = await fetch(API_URL + "categorias.php", { credentials: "include" });
    if (!resposta.ok) return;      // sem login o sessao.js já manda para a tela de entrar

    const categorias = await resposta.json();

    // botão "Todos" já existe no HTML
    const botaoTodos = listaCategorias.querySelector('[data-id=""]');
    botaoTodos.addEventListener("click", function () {
        escolherCategoria(botaoTodos, TEXTO_TODOS);
    });

    categorias.forEach(function (categoria) {
        const item = document.createElement("li");
        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = "categoria-botao";
        botao.dataset.id = categoria.id;
        botao.setAttribute("aria-pressed", "false");
        botao.innerHTML = '<span></span><small></small>';
        botao.querySelector("span").textContent = categoria.nome;
        botao.querySelector("small").textContent = categoria.total_produtos;

        botao.addEventListener("click", function () {
            escolherCategoria(botao, categoria);
        });

        item.appendChild(botao);
        listaCategorias.appendChild(item);
    });
}

carregarCategorias();
