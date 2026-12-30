const botaoMenu = document.querySelector(".botao-menu");
const menu = document.querySelector(".menu");
const guias = document.querySelectorAll(".menu button");
const paginas = document.querySelectorAll(".pagina");
const botoesFechar = document.querySelectorAll(".fechar");
const fundo = document.querySelectorAll(".topo, .principal, .rodape");

let ultimaGuia = null;

function alternarMenu(abrir) {
    menu.classList.toggle("aberto", abrir);
    botaoMenu.setAttribute("aria-expanded", abrir);
    botaoMenu.textContent = abrir ? "Fechar" : "Menu";
}

function marcarGuia(nome){
    guias.forEach((guia) => {
        if (guia.dataset.pagina === nome) {
            guia.setAttribute("aria-current", "page");
        } else {
            guia.removeAttribute("aria-current");
        }
    }); 
}

function devolverFoco(){
    if (!ultimaGuia) return;
    const menuCelular = botaoMenu.offsetParent !== null;
    const alvo = menuCelular ? botaoMenu : ultimaGuia;
    alvo.focus();
}

function atualizarPagina() {
    const nome = location.hash.slice(1);
    const pagina = document.getElementById(`pagina-${nome}`);
    const temPagina = pagina !== null;

    paginas.forEach((item) => item.classList.toggle("aberta", item === pagina));
    fundo.forEach((parte) => (parte.inert = temPagina));
    document.body.classList.toggle("com-pagina", temPagina);
    marcarGuia(temPagina ? nome : "inicio");

    if (temPagina){
        pagina.scrollTop = 0;
        pagina.querySelector(".fechar").focus();
    } else {
        devolverFoco();
    }
} 

function voltarAoInicio(){
    location.hash = "inicio";
}

botaoMenu.addEventListener("click", () => {
    const estaAberto = menu.classList.contains("aberto");
    alternarMenu(!estaAberto);
});

guias.forEach((guia) => {
    guia.addEventListener("click", () => {
        ultimaGuia = guia;
        alternarMenu(false);
        location.hash = guia.dataset.pagina;
    });
});

botoesFechar.forEach((botao) => {
    botao.addEventListener("click", voltarAoInicio);
});

document.addEventListener("keydown", (evento) => {
    if (evento.key !== "Escape") return;

    if (document.body.classList.contains("com-pagina")){
        voltarAoInicio();
    } else {
        alternarMenu(false);
    }
});    


window.addEventListener("hashchange", atualizarPagina);
atualizarPagina();