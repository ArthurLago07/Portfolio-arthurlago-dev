const botaoMenu = document.querySelector(".botao-menu");
const menu = document.querySelector(".menu");
const guias = document.querySelectorAll(".menu button");

function alternarMenu(abrir) {
    menu.classList.toggle("aberto", abrir);
    botaoMenu.setAttribute("aria-expanded", abrir);
    botaoMenu.textContent = abrir ? "Fechar" : "Menu";
}

function marcarGuia(guiaClicada) {
    guias.forEach((guia) => guia.removeAttribute("aria-current"));
    guiaClicada.setAttribute("aria-current", "page");
}

botaoMenu.addEventListener("click", () => { 
    const estaAberto = menu.classList.contains("aberto");
    alternarMenu(!estaAberto);
});

guias.forEach((guia) => {
    guia.addEventListener("click", () => {
        marcarGuia(guia);
        alternarMenu(false);
    });
});

document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape") alternarMenu(false);
});

