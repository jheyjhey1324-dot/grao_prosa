async function verificarSessao() {
        const resposta = await fetch(API_URL + "sessao.php", {
        credentials: "include"
    });

    const dados = await resposta.json();
        if (!dados.logado) {
        window.location.href = "/grao_prosa/frontend/pages/entrar.html";
    }
}

verificarSessao();