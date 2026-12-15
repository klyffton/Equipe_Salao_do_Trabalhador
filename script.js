// Sombra no menu ao rolar a página
const topo = document.getElementById("topo");

window.addEventListener("scroll", function () {
    if (window.scrollY > 10) {
        topo.classList.add("rolou");
    } else {
        topo.classList.remove("rolou");
    }
});

// Verificar se o salão está aberto ou fechado no momento
const HORARIOS = {
    0: null, // Domingo: fechado
    1: { abre: 8, fecha: 19 },
    2: { abre: 8, fecha: 19 },
    3: { abre: 8, fecha: 19 },
    4: { abre: 8, fecha: 19 },
    5: { abre: 8, fecha: 19 },
    6: { abre: 8, fecha: 18 }
};

// Dias em que o salão não abre (feriados, folgas). Formato: "AAAA-MM-DD".
// Exemplo: const DIAS_FECHADOS = ["2026-12-25", "2027-01-01"];
const DIAS_FECHADOS = [];

// Pega a data e hora de Brasília, mesmo que quem acessa esteja em outro fuso horário
function agoraEmBrasilia() {
    const partes = new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Sao_Paulo",
        year: "numeric", month: "2-digit", day: "2-digit",
        hour: "2-digit", hourCycle: "h23", weekday: "short"
    }).formatToParts(new Date());

    const p = {};
    partes.forEach(function (x) { p[x.type] = x.value; });

    const dias = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return {
        data: p.year + "-" + p.month + "-" + p.day,
        diaSemana: dias[p.weekday],
        hora: parseInt(p.hour, 10)
    };
}

function atualizarStatus() {
    const agora = agoraEmBrasilia();
    const horarioHoje = DIAS_FECHADOS.includes(agora.data) ? null : HORARIOS[agora.diaSemana];

    const statusSalao = document.getElementById("statusSalao");
    const statusTexto = document.getElementById("statusTexto");
    const statusExtra = document.getElementById("statusExtra");

    statusSalao.classList.remove("aberto", "fechado");

    if (horarioHoje && agora.hora >= horarioHoje.abre && agora.hora < horarioHoje.fecha) {
        statusSalao.classList.add("aberto");
        statusTexto.textContent = "Aberto agora, vá chegando!";
        statusExtra.textContent = "Fechamos às " + horarioHoje.fecha + "h";
    } else {
        statusSalao.classList.add("fechado");
        statusTexto.textContent = "Fechado agora";
        statusExtra.textContent = "Confira nossos horários abaixo";
    }
}

atualizarStatus();
setInterval(atualizarStatus, 60000);

// Destacar o dia de hoje na lista de horários
const diaHoje = agoraEmBrasilia().diaSemana;
const linhasHorarios = document.querySelectorAll("#listaHorarios li");

linhasHorarios.forEach(function (linha) {
    if (linha.dataset.dias.split(",").includes(String(diaHoje))) {
        linha.classList.add("hoje");
    }
});

// Somar os serviços marcados na tabela de preços
const formPrecos = document.getElementById("tabelaPrecos");
const totalValor = document.getElementById("totalValor");

function calcularTotal() {
    let total = 0;
    const marcados = formPrecos.querySelectorAll("input[name='servico']:checked");

    marcados.forEach(function (campo) {
        total += parseFloat(campo.dataset.preco);
    });

    totalValor.textContent = "R$ " + total.toFixed(2).replace(".", ",");
}

formPrecos.addEventListener("change", calcularTotal);

// Botão de copiar o número do WhatsApp
const botaoCopiar = document.getElementById("botaoCopiar");

function copiarTexto(texto) {
    if (navigator.clipboard && window.isSecureContext) {
        return navigator.clipboard.writeText(texto);
    }
    // Plano B para navegadores/páginas sem acesso à área de transferência
    return new Promise(function (resolve, reject) {
        const campo = document.createElement("textarea");
        campo.value = texto;
        campo.setAttribute("readonly", "");
        campo.style.position = "fixed";
        campo.style.opacity = "0";
        document.body.appendChild(campo);
        campo.select();
        try {
            document.execCommand("copy") ? resolve() : reject();
        } catch (e) {
            reject(e);
        }
        document.body.removeChild(campo);
    });
}

botaoCopiar.addEventListener("click", function () {
    copiarTexto("61998789868").then(function () {
        botaoCopiar.textContent = "Copiado!";
    }).catch(function () {
        botaoCopiar.textContent = "(61) 9 9878-9868";
    });

    setTimeout(function () {
        botaoCopiar.textContent = "Copiar número";
    }, 2500);
});

// Botão de play do vídeo
const videoSalao = document.getElementById("videoSalao");
const videoPlay = document.getElementById("videoPlay");

videoPlay.addEventListener("click", function () {
    videoSalao.play();
});

videoSalao.addEventListener("play", function () {
    videoPlay.classList.add("escondido");
});

videoSalao.addEventListener("pause", function () {
    videoPlay.classList.remove("escondido");
});

// Menu "hambúrguer" (celular e tablet)
const menuToggle = document.getElementById("menuToggle");
const menuLista = document.getElementById("menuLista");

function fecharMenu() {
    topo.classList.remove("menu-aberto");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir menu");
}

menuToggle.addEventListener("click", function () {
    const aberto = topo.classList.toggle("menu-aberto");
    menuToggle.setAttribute("aria-expanded", aberto);
    menuToggle.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
});

menuLista.addEventListener("click", function (e) {
    if (e.target.closest("a")) fecharMenu();
});

document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") fecharMenu();
});

window.matchMedia("(min-width: 901px)").addEventListener("change", fecharMenu);
