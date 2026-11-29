// roda em todas as páginas logadas:
// - sem login: manda para a tela de entrar
// - administrador (usuarios.admin = TRUE): mostra o ícone da engrenagem
async function verificarSessao() {
    const resposta = await fetch(API_URL + "sessao.php", {
        credentials: "include"
    });

    const dados = await resposta.json();
    if (!dados.logado) {
        window.location.href = "/grao_prosa/frontend/pages/entrar.html";
        return;
    }

    if (dados.admin) {
        document.documentElement.classList.add("usuario-admin");
    }
}

verificarSessao();
