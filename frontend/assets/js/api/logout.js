// botão Sair: encerra a sessão no backend e recarrega a página
// (sem sessão, o sessao.js manda para a tela de login)
const botaoSair = document.querySelector("#btn-sair");

botaoSair.addEventListener("click", async function () {
    await fetch(API_URL + "logout.php", {
        method: "POST",
        credentials: "include"
    });

    window.location.reload();
});
