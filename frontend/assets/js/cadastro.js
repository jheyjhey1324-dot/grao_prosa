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

  if (resultado.ok) {
    mensagemCadastro.textContent = resultado.mensagem;
  } else {
    mensagemCadastro.textContent = resultado.mensagem;
  }


});