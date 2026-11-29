async function mostrarPerfil() {
    const resposta = await fetch(API_URL + "sessao.php", {
        credentials: "include"
    });
    const dados = await resposta.json();

    if (dados.logado) {
        document.querySelector("#conta-nome").textContent = dados.nome;
        document.querySelector("#conta-email").textContent = dados.email;
        document.querySelector("#conta-dados").hidden = false;
    }
}

mostrarPerfil();