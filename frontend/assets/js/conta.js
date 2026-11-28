  const btnSenha = document.getElementById("toggle-senha");
        const inputSenha = document.getElementById("login-senha");

        btnSenha.addEventListener("click", () => {
            const escondida = inputSenha.type === "password";
            inputSenha.type = escondida ? "text" : "password";
            btnSenha.innerHTML = escondida
                ? '<i class="bi bi-eye-slash"></i>'
                : '<i class="bi bi-eye"></i>';
        });

        document.getElementById("form-entrar").addEventListener("submit", (e) => {
            e.preventDefault();
        });

        document.getElementById("form-cadastro").addEventListener("submit", (e) => {
            e.preventDefault();
        });

window.addEventListener("load", () => {
    const alvo = document.getElementById("secao-formularios");

    if (alvo) {
        alvo.scrollIntoView({
            behavior: "smooth", // Use "smooth" se preferir que deslize suavemente ao entrar
            block: "start"
        });
    }
});


