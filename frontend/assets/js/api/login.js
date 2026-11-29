const formularioLogin = document.querySelector("#form-entrar");
const mensagemLogin = document.querySelector("#mensagem-login");

formularioLogin.addEventListener("submit", async function (evento) {
  evento.preventDefault();

  const dados = new FormData(formularioLogin);

  const resposta = await fetch(API_URL + "login.php", {
    method: "POST",
    body: dados,
    credentials: "include"
  });

  const resultado = await resposta.json();

  if (resultado.ok) {
    window.location.href = "../index.html";
  }

   else {
    mensagemLogin.textContent = resultado.mensagem;
  }
});