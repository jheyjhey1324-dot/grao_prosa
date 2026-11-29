const form = document.getElementById("form-produto");
const mensagem = document.getElementById("mensagem-admin");
const lista = document.getElementById("lista-produtos");
const selectCategoria = document.getElementById("categoria_id");
const btnCancelar = document.getElementById("btn-cancelar");
const campoId = document.getElementById("id");

// chama a API e devolve o JSON
// 401 = a sessão caiu -> volta para o login; 403 = não é administrador -> volta para o início
async function chamarApi(arquivo, opcoes = {}) {
    const resposta = await fetch(API_URL + arquivo, { credentials: "include", ...opcoes });
    if (resposta.status === 401) {
        window.location.href = "entrar.html";
        return null;
    }
    if (resposta.status === 403) {
        window.location.href = "../index.html";
        return null;
    }
    return resposta.json();
}

function mostrarMensagem(texto, ok) {
    mensagem.textContent = texto;
    mensagem.className = "mensagem-admin " + (ok ? "sucesso" : "falha");
}

function formatarPreco(valor) {
    return Number(valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// SELECT: categorias para o select do formulário
async function carregarCategorias() {
    const categorias = await chamarApi("categorias.php");
    if (!categorias) return;
    categorias.forEach(function (c) {
        const opcao = document.createElement("option");
        opcao.value = c.id;
        opcao.textContent = c.nome;
        selectCategoria.appendChild(opcao);
    });
}

// SELECT: lista de produtos na tabela
async function carregarProdutos() {
    const produtos = await chamarApi("produtos.php");
    if (!produtos) return;

    lista.innerHTML = "";
    if (produtos.length === 0) {
        lista.innerHTML = '<tr><td colspan="5">Nenhum produto cadastrado.</td></tr>';
        return;
    }

    produtos.forEach(function (p) {
        const linha = document.createElement("tr");
        linha.innerHTML =
            "<td>" + p.id + "</td>" +
            "<td></td>" +
            "<td></td>" +
            "<td>" + formatarPreco(p.preco) + "</td>" +
            '<td class="acoes-tabela">' +
                '<button type="button" class="botao botao-secundario btn-editar">Editar</button> ' +
                '<button type="button" class="botao btn-excluir">Excluir</button>' +
            "</td>";
        linha.children[1].textContent = p.nome;
        linha.children[2].textContent = p.categoria;
        linha.querySelector(".btn-editar").addEventListener("click", function () { editarProduto(p.id); });
        linha.querySelector(".btn-excluir").addEventListener("click", function () { excluirProduto(p.id, p.nome); });
        lista.appendChild(linha);
    });
}

// SELECT de um registro para preencher o formulário (UPDATE)
async function editarProduto(id) {
    const p = await chamarApi("produtos.php?id=" + id);
    if (!p) return;

    campoId.value = p.id;
    form.nome.value = p.nome;
    form.categoria_id.value = p.categoria_id;
    form.preco.value = p.preco;
    form.imagem.value = p.imagem || "";
    form.descricao.value = p.descricao || "";

    document.getElementById("titulo-form").textContent = "Editar produto #" + p.id;
    document.getElementById("btn-salvar").textContent = "Salvar alterações";
    btnCancelar.hidden = false;
    form.scrollIntoView({ behavior: "smooth" });
}

function limparFormulario() {
    form.reset();
    campoId.value = "";
    document.getElementById("titulo-form").textContent = "Novo produto";
    document.getElementById("btn-salvar").textContent = "Cadastrar";
    btnCancelar.hidden = true;
}

// DELETE
async function excluirProduto(id, nome) {
    if (!confirm('Excluir o produto "' + nome + '"?')) return;

    const resultado = await chamarApi("produtos.php?id=" + id, { method: "DELETE" });
    if (!resultado) return;
    mostrarMensagem(resultado.mensagem, resultado.ok);
    carregarProdutos();
}

// INSERT (POST) ou UPDATE (PUT), conforme o campo id estiver vazio ou preenchido
form.addEventListener("submit", async function (e) {
    e.preventDefault();

    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    // os campos do formulário viram um JSON: { nome, categoria_id, preco, imagem, descricao }
    const dados = Object.fromEntries(new FormData(form));
    delete dados.id;

    // sem id = cadastro novo (POST); com id = edição (PUT ?id=)
    const editando = campoId.value !== "";
    const endereco = editando ? "produtos.php?id=" + campoId.value : "produtos.php";

    const resultado = await chamarApi(endereco, {
        method: editando ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dados)
    });
    if (!resultado) return;
    mostrarMensagem(resultado.mensagem, resultado.ok);

    if (resultado.ok) {
        limparFormulario();
        carregarProdutos();
    }
});

btnCancelar.addEventListener("click", limparFormulario);

// logout
document.getElementById("btn-sair").addEventListener("click", async function () {
    await chamarApi("logout.php");
    window.location.href = "entrar.html";
});

// nome de quem está logado
// só administrador fica nesta página; usuário comum volta para o início
chamarApi("sessao.php").then(function (s) {
    if (!s || !s.logado) return;
    if (!s.admin) {
        window.location.href = "../index.html";
        return;
    }
    document.getElementById("nome-usuario").textContent = s.nome;
    carregarCategorias();
    carregarProdutos();
});
