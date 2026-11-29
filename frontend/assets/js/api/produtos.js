// =========================================
// CONFIGURAÇÕES DO CARRINHO
// =========================================

const CHAVE_CARRINHO = "graoEProsa_carrinho";
const CHAVE_CUPOM = "graoEProsa_cupom";


// =========================================
// OBTER PRODUTOS ARMAZENADOS
// =========================================

function obterCarrinho() {

    try {

        return JSON.parse(
            localStorage.getItem(CHAVE_CARRINHO)
        ) || [];

    } catch {

        return [];

    }

}


// =========================================
// SALVAR PRODUTOS
// =========================================

function salvarCarrinho(carrinho) {

    localStorage.setItem(
        CHAVE_CARRINHO,
        JSON.stringify(carrinho)
    );

}


// =========================================
// CONVERTER PREÇO
// =========================================

function converterPreco(texto) {

    return Number(
        texto
            .replace(/[^\d,]/g, "")
            .replace(",", ".")
    );

}


// =========================================
// FORMATAR PREÇO EM REAL
// =========================================

function formatarPreco(valor) {

    return valor.toLocaleString("pt-BR", {

        style: "currency",

        currency: "BRL"

    });

}


// =========================================
// PROTEGER TEXTO INSERIDO NO HTML
// =========================================

function escaparHTML(texto) {

    return String(texto).replace(/[&<>"']/g, caractere => ({

        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"

    })[caractere]);

}


// =========================================
// ADICIONAR PRODUTO AO CARRINHO
// =========================================

function adicionarProduto(card) {

    const titulo = card
        .querySelector(".produto-titulo")
        .textContent
        .trim();

    const imagem = card
        .querySelector(".produto-imagem img")
        .getAttribute("src");

    const precoTexto = card
        .querySelector(".produto-preco")
        .textContent
        .trim();

    const preco = converterPreco(precoTexto);

    // Identificação do produto

    const id = `${titulo}-${preco}`;

    const carrinho = obterCarrinho();

    // Verifica se o produto já existe

    const existente = carrinho.find(
        item => item.id === id
    );

    if (existente) {

        // Aumenta a quantidade

        existente.quantidade += 1;

    } else {

        // Adiciona um novo produto

        carrinho.push({

            id,
            titulo,
            imagem,
            preco,
            quantidade: 1

        });

    }

    // Salva as informações

    salvarCarrinho(carrinho);


    // Feedback visual no botão

    const botao = card.querySelector(
        ".btn-adicionar-carrinho"
    );

    const textoOriginal = botao.textContent;

    botao.textContent = "Adicionado!";

    setTimeout(() => {

        botao.textContent = textoOriginal;

    }, 900);

}


// =========================================
// ABRIR PRÉVIA DO CARRINHO
// =========================================

function abrirPrevia() {

    const fundo = document.getElementById(
        "fundo-previa"
    );

    if (!fundo) return;

    // Atualiza os produtos antes de abrir

    renderizarPrevia();

    fundo.classList.add("aberto");

    fundo.setAttribute("aria-hidden", "false");

    document.body.classList.add("modal-aberto");

    document.getElementById("fechar-previa")?.focus();

}


// =========================================
// FECHAR PRÉVIA
// =========================================

function fecharPrevia() {

    const fundo = document.getElementById(
        "fundo-previa"
    );

    if (!fundo) return;

    fundo.classList.remove("aberto");

    fundo.setAttribute("aria-hidden", "true");

    document.body.classList.remove("modal-aberto");

}


// =========================================
// RENDERIZAR PRÉVIA DO CARRINHO
// =========================================

function renderizarPrevia() {

    const lista = document.getElementById(
        "itens-previa"
    );

    if (!lista) return;

    const carrinho = obterCarrinho();


    // Verifica se está vazio

    if (!carrinho.length) {

        lista.innerHTML = `
            <p class="carrinho-vazio">
                Seu carrinho ainda está vazio.
            </p>
        `;

    } else {

        // Exibe os produtos adicionados

        lista.innerHTML = carrinho.map(item => `

            <article class="item-previa">

                <img
                    src="${escaparHTML(item.imagem)}"
                    alt=""
                >

                <div>

                    <h3>
                        ${escaparHTML(item.titulo)}
                    </h3>

                    <p>
                        ${formatarPreco(item.preco)}
                        × ${item.quantidade}
                    </p>

                </div>

                <strong>
                    ${formatarPreco(
                        item.preco * item.quantidade
                    )}
                </strong>

            </article>

        `).join("");

    }


    // Calcula o total

    const total = carrinho.reduce(

        (soma, item) => {

            return soma + (
                item.preco * item.quantidade
            );

        },

        0

    );


    document.getElementById(
        "total-previa"
    ).textContent = `Total: ${formatarPreco(total)}`;

}


// =========================================
// RENDERIZAR PÁGINA COMPLETA DO CARRINHO
// =========================================

function renderizarCarrinhoCompleto() {

    const lista = document.getElementById(
        "lista-carrinho"
    );

    if (!lista) return;

    const carrinho = obterCarrinho();


    // CARRINHO VAZIO

    if (!carrinho.length) {

        lista.innerHTML = `

            <p class="carrinho-vazio">

                Seu carrinho está vazio.

                <a href="cardapio.html">
                    Ver produtos
                </a>.

            </p>

        `;

    } else {

        // PRODUTOS ADICIONADOS

        lista.innerHTML = carrinho.map(item => `

            <article
                class="item-carrinho"
                data-id="${escaparHTML(item.id)}"
            >

                <img
                    src="${escaparHTML(item.imagem)}"
                    alt=""
                >

                <div class="detalhes-item">

                    <h2>
                        ${escaparHTML(item.titulo)}
                    </h2>

                    <p>
                        ${formatarPreco(item.preco)} / unidade
                    </p>


                    <!-- CONTROLE DE QUANTIDADE -->

                    <div class="controles-item">

                        <button
                            type="button"
                            data-acao="diminuir"
                            aria-label="Diminuir quantidade"
                        >
                            −
                        </button>

                        <span class="quantidade-item">
                            ${item.quantidade}
                        </span>

                        <button
                            type="button"
                            data-acao="aumentar"
                            aria-label="Aumentar quantidade"
                        >
                            +
                        </button>

                    </div>

                </div>


                <!-- PREÇO TOTAL DO PRODUTO -->

                <strong class="preco-item">

                    ${formatarPreco(
                        item.preco * item.quantidade
                    )}

                </strong>


                <!-- REMOVER PRODUTO -->

                <button
                    type="button"
                    class="remover-item"
                    data-acao="remover"
                >

                    Remover

                </button>

            </article>

        `).join("");

    }


    // Atualiza os valores da compra

    atualizarTotais();

}


// =========================================
// ATUALIZAR SUBTOTAL, DESCONTO E TOTAL
// =========================================

function atualizarTotais() {

    const carrinho = obterCarrinho();

    // Calcula subtotal

    const subtotal = carrinho.reduce(

        (soma, item) => {

            return soma + (
                item.preco * item.quantidade
            );

        },

        0

    );


    // Verifica cupom aplicado

    const cupom = localStorage.getItem(
        CHAVE_CUPOM
    ) || "";


    // Calcula desconto

    const desconto = cupom === "GRAO10"
        ? subtotal * 0.10
        : 0;


    // Atualiza os valores na página

    document.getElementById(
        "subtotal-carrinho"
    ).textContent = formatarPreco(subtotal);


    document.getElementById(
        "desconto-carrinho"
    ).textContent = `− ${formatarPreco(desconto)}`;


    document.getElementById(
        "total-carrinho"
    ).textContent = formatarPreco(
        subtotal - desconto
    );

}


// =========================================
// PRODUTOS VINDOS DO BANCO (API)
// =========================================

const URL_API_PRODUTOS = "../../backend/api/produtos.php";
const IMAGEM_PADRAO = "assets/img/graocafe.png";

// Liga os botões de um card ao carrinho
function ligarCard(card) {

    card.querySelector(".btn-adicionar-carrinho")
        ?.addEventListener("click", () => adicionarProduto(card));

    card.querySelector(".link-ver-carrinho")
        ?.addEventListener("click", abrirPrevia);

}

// Monta um card no mesmo modelo para todos os produtos
function criarCard(produto) {

    const card = document.createElement("article");
    card.className = "caixa card-produto";

    const imagem = "../" + (produto.imagem || IMAGEM_PADRAO);

    card.innerHTML = `
        <div class="produto-imagem">
            <img src="${escaparHTML(imagem)}" alt="${escaparHTML(produto.nome)}">
        </div>
        <h2 class="produto-titulo">${escaparHTML(produto.nome)}</h2>
        <p class="produto-descricao">${escaparHTML(produto.descricao || "")}</p>
        <p class="produto-preco">${formatarPreco(Number(produto.preco))}</p>
        <button type="button" class="botao btn-adicionar-carrinho">Adicionar ao carrinho</button>
        <button type="button" class="link-ver-carrinho">Ver resumo do carrinho</button>
    `;

    ligarCard(card);

    return card;

}

// Busca os produtos no banco e preenche a grade
// categoriaId vazio = todos; com valor = só os daquela categoria (menu lateral do Cardápio)
let numeroDaBusca = 0;

async function carregarProdutos(categoriaId = "") {

    const grade = document.getElementById("grade-produtos");

    // A página de carrinho também usa este arquivo, mas não tem a grade
    if (!grade) {
        return;
    }

    // se a pessoa trocar de categoria antes da resposta chegar, só a última busca preenche a grade
    const estaBusca = ++numeroDaBusca;

    grade.innerHTML = "<p>Carregando produtos...</p>";

    try {

        const endereco = categoriaId
            ? URL_API_PRODUTOS + "?categoria_id=" + encodeURIComponent(categoriaId)
            : URL_API_PRODUTOS;

        const resposta = await fetch(endereco);

        // Sem login, a API responde 401
        if (resposta.status === 401) {
            window.location.href = "entrar.html";
            return;
        }

        const produtos = await resposta.json();

        if (estaBusca !== numeroDaBusca) {
            return;
        }

        grade.innerHTML = "";

        if (!Array.isArray(produtos) || produtos.length === 0) {
            grade.innerHTML = "<p>Nenhum produto nesta categoria.</p>";
            return;
        }

        produtos.forEach(produto => {
            grade.appendChild(criarCard(produto));
        });

    } catch (erro) {

        grade.innerHTML = "<p>Não foi possível carregar os produtos.</p>";

    }

}


// =========================================
// EVENTOS DA PÁGINA
// =========================================

document.addEventListener("DOMContentLoaded", () => {


    // -------------------------------------
    // BOTÕES ADICIONAR AO CARRINHO
    // -------------------------------------

    carregarProdutos();


    // -------------------------------------
    // FECHAR PRÉVIA PELO BOTÃO
    // -------------------------------------

    document.getElementById(
        "fechar-previa"
    )?.addEventListener("click", fecharPrevia);


    // -------------------------------------
    // FECHAR CLICANDO FORA DO PAINEL
    // -------------------------------------

    document.getElementById(
        "fundo-previa"
    )?.addEventListener("click", event => {

        if (event.target.id === "fundo-previa") {

            fecharPrevia();

        }

    });


    // -------------------------------------
    // FECHAR PRESSIONANDO ESC
    // -------------------------------------

    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {

            fecharPrevia();

        }

    });


    // =====================================
    // CONTROLE DE QUANTIDADE E REMOÇÃO
    // =====================================

    const lista = document.getElementById(
        "lista-carrinho"
    );


    lista?.addEventListener("click", event => {

        const botao = event.target.closest(
            "button[data-acao]"
        );

        if (!botao) return;


        const itemEl = botao.closest("[data-id]");

        const id = itemEl.dataset.id;

        let carrinho = obterCarrinho();


        const item = carrinho.find(
            produto => produto.id === id
        );

        if (!item) return;


        // AUMENTAR QUANTIDADE

        if (botao.dataset.acao === "aumentar") {

            item.quantidade += 1;

        }


        // DIMINUIR QUANTIDADE

        if (botao.dataset.acao === "diminuir") {

            item.quantidade -= 1;

        }


        // REMOVER PRODUTO

        if (
            botao.dataset.acao === "remover" ||
            item.quantidade <= 0
        ) {

            carrinho = carrinho.filter(
                produto => produto.id !== id
            );

        }


        // Salva as alterações

        salvarCarrinho(carrinho);


        // Atualiza a página

        renderizarCarrinhoCompleto();

    });


    // =====================================
    // APLICAR CUPOM DE DESCONTO
    // =====================================

    document.getElementById(
        "form-cupom"
    )?.addEventListener("submit", event => {

        event.preventDefault();


        const campo = document.getElementById(
            "campo-cupom"
        );

        const mensagem = document.getElementById(
            "mensagem-cupom"
        );


        const codigo = campo.value
            .trim()
            .toUpperCase();


        // CUPOM VÁLIDO

        if (codigo === "GRAO10") {

            localStorage.setItem(
                CHAVE_CUPOM,
                codigo
            );

            mensagem.textContent =
                "Cupom GRAO10 aplicado: 10% de desconto.";

        } else {

            // CUPOM INVÁLIDO

            localStorage.removeItem(
                CHAVE_CUPOM
            );

            mensagem.textContent = codigo
                ? "Cupom inválido. Tente GRAO10."
                : "Digite um código de cupom.";

        }


        // Atualiza valores

        atualizarTotais();

    });


    // =====================================
    // BOTÃO FINALIZAR COMPRA
    // =====================================

    document.querySelector(
        ".btn-finalizar"
    )?.addEventListener("click", () => {

        alert(
            "Esta é uma demonstração visual. " +
            "A integração de pagamento pode ser implementada posteriormente."
        );

    });


    // =====================================
    // INICIALIZAÇÃO DO CARRINHO
    // =====================================

    renderizarCarrinhoCompleto();

});