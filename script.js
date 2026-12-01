/* =====================================================
   Salão de Beleza do Trabalhador - JavaScript simples
   Funções:
   1. Menu do celular (abrir/fechar)
   2. Sombra no menu ao rolar
   3. Link do menu ativo conforme a seção
   4. Aparecer ao rolar
   5. "Aberto agora / Fechado" pelo horário de Brasília
   6. Destacar o dia de hoje na lista de horários
   7. Somar os serviços marcados na tabela de preços
   8. Copiar o número do telefone
   9. Ano automático no rodapé
   ===================================================== */

// ---------- Horários (edite aqui quando o dono confirmar) ----------
// Dia da semana: 0 = domingo ... 6 = sábado. null = fechado.
const HORARIOS = {
    0: null,
    1: { abre: 8, fecha: 19 },
    2: { abre: 8, fecha: 19 },
    3: { abre: 8, fecha: 19 },
    4: { abre: 8, fecha: 19 },
    5: { abre: 8, fecha: 19 },
    6: { abre: 8, fecha: 18 }
};

const NOMES_DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

// ---------- 1. Menu do celular ----------
const menuBotao = document.getElementById("menuBotao");
const menuLista = document.getElementById("menuLista");

function fecharMenu() {
    menuLista.classList.remove("aberto");
    menuBotao.setAttribute("aria-expanded", "false");
    menuBotao.setAttribute("aria-label", "Abrir menu");
}

menuBotao.addEventListener("click", function () {
    const abrindo = !menuLista.classList.contains("aberto");
    menuLista.classList.toggle("aberto", abrindo);
    menuBotao.setAttribute("aria-expanded", String(abrindo));
    menuBotao.setAttribute("aria-label", abrindo ? "Fechar menu" : "Abrir menu");
});

menuLista.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", fecharMenu);
});

// ---------- 2. Sombra no menu ao rolar ----------
const topo = document.getElementById("topo");

window.addEventListener("scroll", function () {
    topo.classList.toggle("rolou", window.scrollY > 10);
});

// ---------- 3. Link ativo conforme a seção ----------
const secoes = document.querySelectorAll("main section[id]");
const linksMenu = document.querySelectorAll(".menu-lista a");

if ("IntersectionObserver" in window) {
    const observadorMenu = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (entrada) {
            if (entrada.isIntersecting) {
                linksMenu.forEach(function (link) {
                    link.classList.toggle("ativo", link.getAttribute("href") === "#" + entrada.target.id);
                });
            }
        });
    }, { rootMargin: "-45% 0px -50% 0px" });

    secoes.forEach(function (secao) { observadorMenu.observe(secao); });

    // ---------- 4. Aparecer ao rolar ----------
    const alvos = document.querySelectorAll(".cartao, .tabela, .polaroide, .historia-texto, .bloco, .celular, .video-texto");
    const observadorRevelar = new IntersectionObserver(function (entradas, obs) {
        entradas.forEach(function (entrada) {
            if (entrada.isIntersecting) {
                entrada.target.classList.add("visivel");
                obs.unobserve(entrada.target);
            }
        });
    }, { threshold: 0.15 });

    alvos.forEach(function (el, i) {
        el.classList.add("sera-revelado");
        el.style.transitionDelay = (i % 4) * 80 + "ms";
        observadorRevelar.observe(el);
    });
}

// ---------- Hora e dia atuais em Brasília ----------
function agoraEmBrasilia() {
    const partes = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/Sao_Paulo",
        weekday: "short",
        hour: "numeric",
        minute: "numeric",
        hour12: false
    }).formatToParts(new Date());

    const mapa = {};
    partes.forEach(function (p) { mapa[p.type] = p.value; });

    const dias = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return {
        dia: dias[mapa.weekday],
        hora: parseInt(mapa.hour, 10) % 24,
        minuto: parseInt(mapa.minute, 10)
    };
}

function formatarHora(h) {
    return String(h).padStart(2, "0") + "h";
}

// ---------- 5. Aberto agora / Fechado ----------
const statusSalao = document.getElementById("statusSalao");
const statusTexto = document.getElementById("statusTexto");

function atualizarStatus() {
    const agora = agoraEmBrasilia();
    const hoje = HORARIOS[agora.dia];
    const decimal = agora.hora + agora.minuto / 60;

    statusSalao.classList.remove("aberto", "fechado");

    if (hoje && decimal >= hoje.abre && decimal < hoje.fecha) {
        statusSalao.classList.add("aberto");
        statusTexto.textContent = "Aberto agora, vá chegando! Fechamos às " + formatarHora(hoje.fecha);
        return;
    }

    statusSalao.classList.add("fechado");

    // procura o próximo dia de funcionamento
    let texto = "Fechado agora";
    if (hoje && decimal < hoje.abre) {
        texto += ". Abrimos hoje às " + formatarHora(hoje.abre);
    } else {
        for (let i = 1; i <= 7; i++) {
            const prox = (agora.dia + i) % 7;
            if (HORARIOS[prox]) {
                const quando = i === 1 ? "amanhã" : NOMES_DIAS[prox];
                texto += ". Abrimos " + quando + " às " + formatarHora(HORARIOS[prox].abre);
                break;
            }
        }
    }
    statusTexto.textContent = texto;
}

atualizarStatus();
setInterval(atualizarStatus, 60000);

// ---------- 6. Destacar o dia de hoje ----------
document.querySelectorAll("#listaHorarios li").forEach(function (linha) {
    const dias = linha.dataset.dias.split(",").map(Number);
    if (dias.indexOf(agoraEmBrasilia().dia) !== -1) {
        linha.classList.add("hoje");
    }
});

// ---------- 7. Somar serviços marcados ----------
const formPrecos = document.getElementById("tabelaPrecos");
const totalValor = document.getElementById("totalValor");
const totalAviso = document.getElementById("totalAviso");

function calcularTotal() {
    let total = 0;
    let temSemPreco = false;

    formPrecos.querySelectorAll("input[name='servico']:checked").forEach(function (campo) {
        const preco = parseFloat(campo.dataset.preco);
        if (isNaN(preco)) {
            temSemPreco = true;
        } else {
            total += preco;
        }
    });

    totalValor.textContent = total.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    totalAviso.hidden = !temSemPreco;
}

formPrecos.addEventListener("change", calcularTotal);
// A tabela é só uma calculadora: impede o envio/recarregamento da página
formPrecos.addEventListener("submit", function (evento) {
    evento.preventDefault();
});
calcularTotal();

// ---------- 8. Copiar telefone ----------
const botaoCopiar = document.getElementById("botaoCopiar");
const NUMERO_PURO = "61998789868";

botaoCopiar.addEventListener("click", function () {
    function avisar(msg) {
        botaoCopiar.textContent = msg;
        setTimeout(function () { botaoCopiar.textContent = "Copiar número"; }, 2000);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(NUMERO_PURO)
            .then(function () { avisar("Copiado!"); })
            .catch(function () { avisar("Erro ao copiar"); });
    } else {
        avisar("Copie o número");
    }
});

// ---------- 8b. Vídeo do salão ----------
// O botão grande inicia o vídeo; ele some enquanto toca e volta ao pausar.
// O vídeo pausa sozinho quando a pessoa rola a página para longe dele.
const videoSalao = document.getElementById("videoSalao");
const videoPlay = document.getElementById("videoPlay");

videoPlay.addEventListener("click", function () {
    videoSalao.play();
});

videoSalao.addEventListener("play", function () { videoPlay.classList.add("escondido"); });
videoSalao.addEventListener("pause", function () { videoPlay.classList.remove("escondido"); });
videoSalao.addEventListener("ended", function () { videoPlay.classList.remove("escondido"); });

if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entradas) {
        entradas.forEach(function (entrada) {
            if (!entrada.isIntersecting && !videoSalao.paused) {
                videoSalao.pause();
            }
        });
    }, { threshold: 0.2 }).observe(videoSalao);
}

// ---------- 9. Ano no rodapé ----------
document.getElementById("ano").textContent = new Date().getFullYear();
