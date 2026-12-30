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

const semMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;
const boneco = document.querySelector(".boneco");
const selos = document.querySelectorAll(".selo");
const balao = document.querySelector(".balao");

const falas = [
    "Oi, eu sou o Arthur Lago!",
    "Hoje meu foco é front-end.",
    "Back-end? Em construção, estou estudando atualmente.",
    "Também faço sites como freela.",
    "Busco estágio ou vaga júnior."
];

function posicionarSelos(tempo) {
    selos.forEach((selo, indice) => {
        const espaco = (indice * 2 * Math.PI) / selos.length;
        const angulo = tempo / 4000 - Math.PI / 6 + espaco;
        const frente = Math.sin(angulo);

        selo.style.setProperty("--x", Math.cos(angulo) * 36);
        selo.style.setProperty("--y", frente * 7);
        selo.style.setProperty("--escala", 1 + frente * 0.15);
        selo.style.zIndex = frente > -0.55 ? 4 : 1;
    });
}

function orbitar(tempo) {
    posicionarSelos(tempo);
    requestAnimationFrame(orbitar);
}

function inclinarBoneco(evento) {
    if (evento.pointerType !== "mouse") return;
    const x = evento.clientX / innerWidth - 0.5;
    const y = evento.clientY / innerHeight - 0.5;
    boneco.style.setProperty("--inclina-y", `${x * 16}deg`);
    boneco.style.setProperty("--inclina-x", `${y * -10}deg`);
}

function esperar(ms) {
    return new Promise((resolver) => setTimeout(resolver, ms));
}

async function falar(){
    while(true) {
        for (const fala of falas){
            for (let i = 1; i <= fala.length; i++){
                balao.textContent = fala.slice(0, i);
                await esperar(50);
            }
            await esperar(2200);
        }
    }
}

if (semMovimento){
    posicionarSelos(0);
    balao.textContent = falas[0];
} else {
    requestAnimationFrame(orbitar);
    window.addEventListener("pointermove", inclinarBoneco);
    falar();
}