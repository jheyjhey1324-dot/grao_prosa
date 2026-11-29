const formulario = document.querySelector("#form-cadastro");
const mensagemCadastro = document.querySelector("#mensagem-cadastro");

formulario.addEventListener("submit", async function (evento) {
  evento.preventDefault();

  const dados = new FormData(formulario);

  const resposta = await fetch(API_URL + "cadastro.php", {
    method: "POST",
    body: dados,
    credentials: "include"
  });

  const resultado = await resposta.json();
  mensagemCadastro.textContent = resultado.mensagem;

  if (resultado.ok) {
    mensagemCadastro.style.color = "green";
    setTimeout(function () {
      window.location.href = "entrar.html";
    }, 4000);
  } else {
    mensagemCadastro.style.color = "";
  }
});