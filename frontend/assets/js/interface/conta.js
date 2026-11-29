// mostrar/ocultar a senha no formulário de login
const btnSenha = document.getElementById("toggle-senha");
const inputSenha = document.getElementById("login-senha");

btnSenha.addEventListener("click", () => {
    const escondida = inputSenha.type === "password";
    inputSenha.type = escondida ? "text" : "password";
    btnSenha.innerHTML = escondida
        ? '<i class="bi bi-eye-slash"></i>'
        : '<i class="bi bi-eye"></i>';
});

// o envio do formulário fica no api/login.js

window.addEventListener("load", () => {
    const alvo = document.getElementById("secao-formularios");

    if (alvo) {
        alvo.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }
});
