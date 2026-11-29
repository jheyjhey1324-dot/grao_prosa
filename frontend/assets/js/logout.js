const botaoSair = document.querySelector("#btn-sair");
const areaLogada = document.querySelector("#area-logada");

async function mostrarBotaoSair() {
    const resposta = await fetch(API_URL + "sessao.php", {
        credentials: "include"
    });
    const dados = await resposta.json();

    if (dados.logado) {
        areaLogada.hidden = false;
    }

}
    botaoSair.addEventListener("click", async function () {
    await fetch(API_URL + "logout.php", {
        method: "POST",
        credentials: "include"
    });

    window.location.reload();
});

mostrarBotaoSair();

