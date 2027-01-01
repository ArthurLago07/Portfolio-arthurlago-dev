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

const rede = document.querySelector(".rede");
const pincel = rede.getContext("2d");
const cores = getComputedStyle(document.documentElement);
const corAtomo = cores.getPropertyValue("--ciano");
const corLinha = cores.getPropertyValue("--azul-eletrico");
const alcance = 130;
const alcanceMouse = 180;
const mouse = { x: -999, y: -999};

let atomos = [];
let tempoAnterior = 0;

function criarAtomos() {
    const quantidade = Math.min(90, Math.round((rede.width * rede.height) / 13000));

    atomos = Array.from({ length: quantidade}, () => ({
        x: Math.random() * rede.width,
        y: Math.random() * rede.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        raio: 1 + Math.random() * 1.5
    }));
}

function ajustarRede() {
    const mudouLargura = rede.width !== rede.clientWidth;
    rede.width = rede.clientWidth;
    rede.height = rede.clientHeight;

    if (mudouLargura) criarAtomos();
    desenharRede();
}

function moverAtomos(passo) {
    for (const atomo of atomos) {
        atomo.x += atomo.vx * passo;
        atomo.y += atomo.vy * passo;

        const dx = atomo.x - mouse.x;
        const dy = atomo.y - mouse.y;
        const distancia = Math.hypot(dx, dy);

        if (distancia > 0 && distancia < alcanceMouse / 2) {
            atomo.x += (dx / distancia) * passo;
            atomo.y += (dy / distancia) * passo;
        }

        if (atomo.x < 0) atomo.vx = Math.abs(atomo.vx);
        if (atomo.x > rede.width) atomo.vx = -Math.abs(atomo.vx);
        if (atomo.y < 0) atomo.vy = Math.abs(atomo.vy);
        if (atomo.y > rede.height) atomo.vy = -Math.abs(atomo.vy);
    }
}

function ligar(a, b, limite, cor) {
    const distancia = Math.hypot(a.x - b.x, a.y - b.y);
    if (distancia > limite) return;

    pincel.globalAlpha = (1 - distancia / limite) * 0.5;
    pincel.strokeStyle = cor;
    pincel.beginPath();
    pincel.moveTo(a.x, a.y);
    pincel.lineTo(b.x, b.y);
    pincel.stroke();
}

function desenharRede() {
    pincel.clearRect(0, 0, rede.width, rede.height);

    atomos.forEach((atomo, indice) => {
        for (let i = indice + 1; i < atomos.length; i++) {
            ligar(atomo, atomos[i], alcance, corLinha);
        }
        ligar(atomo, mouse, alcanceMouse, corAtomo);

        pincel.globalAlpha = 0.7;
        pincel.fillStyle = corAtomo;
        pincel.beginPath();
        pincel.arc(atomo.x, atomo.y, atomo.raio, 0, Math.PI * 2);
        pincel.fill();
    });
}

function animarRede(tempo) {
    const passo = Math.min((tempo - tempoAnterior) / 16, 3);
    tempoAnterior = tempo;

    moverAtomos(passo);
    desenharRede();
    requestAnimationFrame(animarRede);
}

ajustarRede();
window.addEventListener("resize", ajustarRede);

if (!semMovimento) {
    window.addEventListener("pointermove", (evento) => {
        if (evento.pointerType !== "mouse") return;
        mouse.x = evento.clientX;
        mouse.y = evento.clientY;
    });

    document.documentElement.addEventListener("pointerleave", () => {
        mouse.x = -999;
        mouse.y = -999;
    });

    requestAnimationFrame(animarRede);
}

const agendaAberta = true;
const estado = document.querySelector(".estado");

estado.classList.toggle("aberta", agendaAberta);
estado.querySelector("strong").textContent = agendaAberta ? "Agenda aberta" : "Agenda fechada";

const palavras = [
    "Freela",
    "Estágio",
    "Júnior",
    "@arthurlago.dev",
    "Front-end",
    "HTML",
    "CSS",
    "JavaScript",
    "Git",
    "GitHub",
    "Back-end em estudo"
];

const trilho = document.querySelector(".trilho");

function montarLetreiro() {
    const lista = document.createElement("ul");

    for (const palavra of palavras) {
        const item = document.createElement("li");
        item.textContent = palavra;
        lista.append(item);
    }

    trilho.append(lista);

    for (let i = 0; i < 3; i++) {
        const copia = lista.cloneNode(true);
        copia.setAttribute("aria-hidden", "true");
        trilho.append(copia);
    }
}

montarLetreiro();


const certificados = [
    {
        pronto: true,
        nome: "Lógica de Programação",
        lugar: "SENAI",
        ano: 2025,
        horas: 14,
        arquivo: "logica-senai"
    },
    {
        pronto: true,
        nome: "Introdução à Programação Orientada a Objetos (POO)",
        lugar: "Fundação Bradesco",
        ano: 2025,
        horas: 5,
        arquivo: "poo-bradesco"
    },
    {
        pronto: true,
        nome: "Rotinas Administrativas",
        lugar: "Instituto Federal de Brasília (IFB)",
        ano: 2025,
        horas: 30,
        arquivo: "rotinas-ifb"
    },
    {
        pronto: false,
        nome: "Nome do curso",
        lugar: "Nome da escola",
        ano: 2027,
        horas: 0,
        arquivo: "nome-do-arquivo"
    }
].filter((certificado) => certificado.pronto);

const listaCertificados = document.querySelector(".certificados");

function criar(tag, classe, texto) {
    const elemento = document.createElement(tag);
    elemento.className = classe;
    elemento.textContent = texto;
    return elemento;
}

function montarCertificados() {
    for (const certificado of certificados) {
        const caminho = `img/certificados/${certificado.arquivo}`;
        const cartao = criar("li", "certificado", "");
        const previa = criar("div", "previa", "");
        const imagem = document.createElement("img");
        const link = criar("a", "botao", "Ver certificado");

        imagem.src = `${caminho}.jpg`;
        imagem.alt = "";
        link.href = `${caminho}.pdf`;
        link.target = "_blank";
        link.setAttribute("aria-label", `Ver certificado de ${certificado.nome}, abre em nova aba`);

        previa.append(imagem, link);
        cartao.append(
            previa,
            criar("p", "ano", `${certificado.ano} · ${certificado.horas} horas`),
            criar("h3", "", certificado.nome),
            criar("p", "lugar", certificado.lugar)
        );
        listaCertificados.append(cartao);
    }
}

montarCertificados();

const habilidades = [
    { nome: "HTML", nivel: 70, uso: "Páginas organizadas e acessíveis" },
    { nome: "CSS", nivel: 70, uso: "Layouts responsivos e animações" },
    { nome: "JavaScript", nivel: 70, uso: "Menus, filtros e efeitos interativos" },
    { nome: "Git e GitHub", nivel: 70, uso: "Branches, commits e pull requests" }
];

const listaHabilidades = document.querySelector(".habilidades");
const contadores = document.querySelectorAll("[data-total]");

function montarHabilidades() {
    for (const habilidade of habilidades) {
        const item = criar("li", "habilidade", "");
        const barra = criar("div", "barra", "");

        barra.style.setProperty("--nivel", `${habilidade.nivel}%`);
        item.append(
            criar("h3", "", habilidade.nome),
            criar("p", "ano", `${habilidade.nivel}%`),
            barra,
            criar("p", "", habilidade.uso)
        );
        listaHabilidades.append(item);
    }
}

function contar(elemento) {
    const inicio = performance.now();

    function passo() {
        const total = Number(elemento.dataset.total);
        const progresso = Math.min((performance.now() - inicio) / 1200, 1);
        elemento.textContent = Math.round(total * progresso);
        if (progresso < 1) requestAnimationFrame(passo);
    }

    passo();
}

function animarContadores() {
    if (semMovimento || location.hash !== "#front-end") return;
    contadores.forEach(contar);
}

montarHabilidades();
animarContadores();
window.addEventListener("hashchange", animarContadores);

const projetos = [
    {
        pronto: true,
        nome: "Carga Certa",
        area: "Front-end",
        ano: 2026,
        texto: "Landing page de um personal trainer fictício de Brasília. Apresenta o acompanhamento, um método de 45 dias e as dúvidas frequentes, com botões pensados para levar ao WhatsApp.",
        tecnologias: ["HTML", "CSS", "JavaScript", "GitHub Pages"],
        imagem: "carga-certa.jpg",
        site: "https://arthurlago07.github.io/Personal-landing-page/",
        codigo: "https://github.com/ArthurLago07/Personal-landing-page"
    },
    {
        pronto: true,
        nome: "Navalha 61",
        area: "Front-end",
        ano: 2026,
        texto: "Site de uma barbearia fictícia da Asa Norte, em Brasília. O cliente escolhe serviço, barbeiro e horário em uma comanda de 4 passos, e o pedido sai pronto para enviar no WhatsApp.",
        tecnologias: ["HTML", "CSS", "JavaScript", "GitHub Pages"],
        imagem: "navalha-61.jpg",
        site: "https://arthurlago07.github.io/Navalha-61/",
        codigo: "https://github.com/ArthurLago07/Navalha-61"
    },
    {
        pronto: true,
        nome: "Clínica Íris",
        area: "Front-end",
        ano: 2027,
        texto: "Site de uma clínica de estética fictícia da Asa Sul, em Brasília. A pessoa escolhe o que incomoda, vê os tratamentos possíveis e marca a avaliação com a mensagem pronta para o WhatsApp.",
        tecnologias: ["HTML", "CSS", "JavaScript", "GitHub Pages"],
        imagem: "clinica-iris.jpg",
        site: "https://arthurlago07.github.io/Clinica-iris/",
        codigo: "https://github.com/ArthurLago07/Clinica-iris"
    },
    {
        pronto: false,
        nome: "Projeto 4",
        area: "Front-end",
        ano: 2027,
        texto: "O que é o site, para quem é e o que ele tem.",
        tecnologias: ["HTML", "CSS", "JavaScript"],
        imagem: "projeto-4.jpg",
        site: "https://",
        codigo: "https://github.com/ArthurLago07/"
    },
    {
        pronto: false,
        nome: "Projeto 5",
        area: "Front-end",
        ano: 2027,
        texto: "O que é o site, para quem é e o que ele tem.",
        tecnologias: ["HTML", "CSS", "JavaScript"],
        imagem: "projeto-5.jpg",
        site: "https://",
        codigo: "https://github.com/ArthurLago07/"
    },
    {
        pronto: false,
        nome: "Projeto 6",
        area: "Front-end",
        ano: 2027,
        texto: "O que é o site, para quem é e o que ele tem.",
        tecnologias: ["HTML", "CSS", "JavaScript"],
        imagem: "projeto-6.jpg",
        site: "https://",
        codigo: "https://github.com/ArthurLago07/"
    }
].filter((projeto) => projeto.pronto);

const totalProjetos = document.querySelector(".total-projetos");

totalProjetos.dataset.total = projetos.length;
totalProjetos.textContent = projetos.length;
document.querySelector(".nome-total").textContent = projetos.length === 1 ? "projeto feito" : "projetos feitos";

const areas = ["Todos", "Front-end", "Back-end"];
const listaProjetos = document.querySelector(".projetos");
const filtros = document.querySelector(".filtros");
const semProjetos = document.querySelector(".sem-projetos");

function criarLink(texto, endereco, projeto) {
    const link = criar("a", "botao", texto);
    link.href = endereco;
    link.target = "_blank";
    link.setAttribute("aria-label", `${texto} de ${projeto}, abre em nova aba`);
    return link;
}

function criarProjeto(projeto) {
    const cartao = criar("li", "certificado projeto", "");
    const previa = criar("div", "previa", "");
    const imagem = document.createElement("img");
    const tecnologias = criar("ul", "tecnologias", "");
    const acoes = criar("div", "acoes", "");

    imagem.src = `img/projetos/${projeto.imagem}`;
    imagem.alt = `Tela inicial do projeto ${projeto.nome}`;
    previa.append(imagem);

    for (const tecnologia of projeto.tecnologias) {
        tecnologias.append(criar("li", "", tecnologia));
    }

    if (projeto.site) acoes.append(criarLink("Ver site", projeto.site, projeto.nome));
    acoes.append(criarLink("Ver código", projeto.codigo, projeto.nome));

    cartao.append(
        previa,
        criar("p", "ano", `${projeto.ano} · ${projeto.area}`),
        criar("h3", "", projeto.nome),
        criar("p", "", projeto.texto),
        tecnologias,
        acoes
    );
    return cartao;
}

function filtrarProjetos(area) {
    const escolhidos = projetos.filter((projeto) => area === "Todos" || projeto.area === area);

    listaProjetos.replaceChildren(...escolhidos.map(criarProjeto));
    semProjetos.textContent = escolhidos.length === 0 ? `Ainda não tenho projetos de ${area}. Estou estudando para chegar lá.` : "";

    for (const filtro of filtros.children) {
        filtro.setAttribute("aria-pressed", filtro.textContent === area);
    }
}

for (const area of areas) {
    const filtro = criar("button", "filtro", area);
    filtro.type = "button";
    filtro.addEventListener("click", () => filtrarProjetos(area));
    filtros.append(filtro);
}

filtrarProjetos("Todos");

const email = "arthurlaagoo@gmail.com";
const botaoCopiar = document.querySelector(".copiar");
const avisoCopia = document.querySelector(".aviso-copia");

async function copiarEmail() {
    try {
        await navigator.clipboard.writeText(email);
        avisoCopia.textContent = "E-mail copiado!";
    } catch {
        avisoCopia.textContent = `Não consegui copiar. O e-mail é ${email}`;
    }

    await esperar(3000);
    avisoCopia.textContent = "";
}

botaoCopiar.addEventListener("click", copiarEmail);

const meuPdf = "curriculo.pdf";

const cvProjetos = document.querySelector(".cv-projetos");
const cvCursos = document.querySelector(".cv-cursos");
const cvHabilidades = document.querySelector(".cv-habilidades");
const acoesCurriculo = document.querySelector(".acoes-curriculo");

function criarItem(nome, periodo, detalhe) {
    const item = document.createElement("li");
    const titulo = criar("p", "cv-titulo", "");

    titulo.append(criar("strong", "", nome), criar("span", "", periodo));
    item.append(titulo, criar("p", "", detalhe));
    return item;
}

function montarCurriculo() {
    for (const projeto of projetos) {
        const endereco = projeto.site ?? projeto.codigo;
        const item = criarItem(projeto.nome, projeto.ano, projeto.texto);
        const link = criar("a", "", endereco.replace("https://", ""));

        link.href = endereco;
        item.append(criar("p", "", `Tecnologias: ${projeto.tecnologias.join(", ")}`), link);
        cvProjetos.append(item);
    }

    for (const certificado of certificados) {
        cvCursos.append(criarItem(certificado.nome, certificado.ano, `${certificado.lugar}, ${certificado.horas} horas`));
    }

    cvHabilidades.textContent = habilidades.map((habilidade) => habilidade.nome).join(", ");
}

function mostrarMeuPdf() {
    if (meuPdf === "") return;
    const link = criar("a", "botao", "Baixar currículo em PDF");

    link.href = `arquivos/${meuPdf}`;
    link.download = "";
    acoesCurriculo.append(link);
}

montarCurriculo();
mostrarMeuPdf();
document.querySelector(".imprimir").addEventListener("click", () => window.print());