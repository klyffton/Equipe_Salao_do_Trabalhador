// 1. Sombra no menu ao rolar a página
const topo = document.getElementById("topo");

window.addEventListener("scroll", function () {
    if (window.scrollY > 10) {
        topo.classList.add("rolou");
    } else {
        topo.classList.remove("rolou");
    }
});

// 2. Verificar se o salão está aberto ou fechado no momento
const HORARIOS = {
    0: null, // Domingo: fechado
    1: { abre: 8, fecha: 19 },
    2: { abre: 8, fecha: 19 },
    3: { abre: 8, fecha: 19 },
    4: { abre: 8, fecha: 19 },
    5: { abre: 8, fecha: 19 },
    6: { abre: 8, fecha: 18 }
};

function atualizarStatus() {
    const agora = new Date();
    const diaSemana = agora.getDay();
    const horaAtual = agora.getHours();
    const horarioHoje = HORARIOS[diaSemana];

    const statusSalao = document.getElementById("statusSalao");
    const statusTexto = document.getElementById("statusTexto");

    if (horarioHoje && horaAtual >= horarioHoje.abre && horaAtual < horarioHoje.fecha) {
        statusSalao.classList.add("aberto");
        statusTexto.textContent = "Aberto agora, vá chegando! Fechamos às " + horarioHoje.fecha + "h";
    } else {
        statusSalao.classList.add("fechado");
        statusTexto.textContent = "Fechado agora. Confira nossos horários abaixo!";
    }
}

atualizarStatus();

// 3. Destacar o dia de hoje na lista de horários
const diaHoje = new Date().getDay();
const linhasHorarios = document.querySelectorAll("#listaHorarios li");

linhasHorarios.forEach(function (linha) {
    if (linha.dataset.dias.includes(diaHoje)) {
        linha.classList.add("hoje");
    }
});

// 4. Somar os serviços marcados na tabela de preços
const formPrecos = document.getElementById("tabelaPrecos");
const totalValor = document.getElementById("totalValor");
const totalAviso = document.getElementById("totalAviso");

function calcularTotal() {
    let total = 0;
    let temSemPreco = false;

    const marcados = formPrecos.querySelectorAll("input[name='servico']:checked");

    marcados.forEach(function (campo) {
        const preco = parseFloat(campo.dataset.preco);
        if (isNaN(preco)) {
            temSemPreco = true;
        } else {
            total += preco;
        }
    });

    totalValor.textContent = "R$ " + total.toFixed(2).replace(".", ",");
    totalAviso.hidden = !temSemPreco;
}

formPrecos.addEventListener("change", calcularTotal);

// 5. Botão de copiar o número do WhatsApp
const botaoCopiar = document.getElementById("botaoCopiar");

botaoCopiar.addEventListener("click", function () {
    navigator.clipboard.writeText("61998789868");
    botaoCopiar.textContent = "Copiado!";

    setTimeout(function () {
        botaoCopiar.textContent = "Copiar número";
    }, 2000);
});

// 6. Botão de play do vídeo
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
