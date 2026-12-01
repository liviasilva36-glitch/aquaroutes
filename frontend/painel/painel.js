// Lógica demonstrativa do Painel do Gestor - AquaRoutes (Pessoa 1)
const COLETAS_DEMO = [
  {
    id: "col-01",
    ponto: "Estação Norte — Captação 01",
    responsavel: "Ana",
    status: "realizada",
    referencia: "Hoje, 08:15"
  },
  {
    id: "col-02",
    ponto: "Reservatório Central — Rota 02",
    responsavel: "Carlos",
    status: "realizada",
    referencia: "Hoje, 09:05"
  },
  {
    id: "col-03",
    ponto: "Ponto Leste — Hidrante 04",
    responsavel: "Ana",
    status: "pendente",
    referencia: "Previsto 11:00"
  },
  {
    id: "col-04",
    ponto: "Estação Sul — Válvula 07",
    responsavel: "Carlos",
    status: "pendente",
    referencia: "Previsto 13:30"
  },
  {
    id: "col-05",
    ponto: "Ponto Oeste — Rota 05",
    responsavel: "Ana",
    status: "pendente",
    referencia: "Previsto 15:00"
  },
  {
    id: "col-06",
    ponto: "Reservatório Litoral — Amostra 02",
    responsavel: "Carlos",
    status: "realizada",
    referencia: "Hoje, 07:40"
  }
];

function inicializarPainel() {
  const sessao = window.AquaAuthDemo ? window.AquaAuthDemo.obterSessaoDemo() : null;

  if (!sessao) {
    window.location.href = "../base/login.html";
    return;
  }

  const saudacaoEl = document.getElementById("painel-saudacao");
  const subtituloEl = document.getElementById("painel-subtitulo");

  if (saudacaoEl) {
    saudacaoEl.textContent = `Olá, ${sessao.nome} — Visão Geral da Operação`;
  }
  if (subtituloEl) {
    subtituloEl.textContent =
      `Perfil: ${sessao.perfil} • Dados demonstrativos (fictícios) para acompanhamento do painel.`;
  }

  document.getElementById("btn-voltar-home")?.addEventListener("click", () => {
    window.location.href = "../base/home.html";
  });

  document.getElementById("btn-sair-painel")?.addEventListener("click", () => {
    window.AquaAuthDemo.sairDemo("../base/login.html");
  });

  const filtroStatus = document.getElementById("filtro-status");
  const filtroResponsavel = document.getElementById("filtro-responsavel");
  const filtroBusca = document.getElementById("filtro-busca");

  prepararEstruturaGrafico();

  function aplicarFiltros() {
    const statusSelecionado = filtroStatus ? filtroStatus.value : "todos";
    const responsavelSelecionado = filtroResponsavel ? filtroResponsavel.value : "todos";
    const termoBusca = filtroBusca ? filtroBusca.value.trim().toLowerCase() : "";

    const filtrados = COLETAS_DEMO.filter((item) => {
      const bateStatus = statusSelecionado === "todos" || item.status === statusSelecionado;
      const bateResponsavel =
        responsavelSelecionado === "todos" || item.responsavel === responsavelSelecionado;
      const bateBusca =
        !termoBusca ||
        item.ponto.toLowerCase().includes(termoBusca) ||
        item.responsavel.toLowerCase().includes(termoBusca);

      return bateStatus && bateResponsavel && bateBusca;
    });

    atualizarKpis(filtrados);
    atualizarTabela(filtrados);
    atualizarGrafico(filtrados);
  }

  filtroStatus?.addEventListener("change", aplicarFiltros);
  filtroResponsavel?.addEventListener("change", aplicarFiltros);
  filtroBusca?.addEventListener("input", aplicarFiltros);

  aplicarFiltros();
}

function atualizarKpis(lista) {
  const realizadas = lista.filter((item) => item.status === "realizada").length;
  const pendentes = lista.filter((item) => item.status === "pendente").length;
  const pontosAtivos = new Set(lista.map((item) => item.ponto)).size;

  document.getElementById("kpi-realizadas").textContent = realizadas;
  document.getElementById("kpi-pendentes").textContent = pendentes;
  document.getElementById("kpi-pontos").textContent = pontosAtivos;
}

function atualizarTabela(lista) {
  const corpo = document.getElementById("corpo-tabela-coletas");
  if (!corpo) return;

  if (lista.length === 0) {
    corpo.innerHTML = `
      <tr>
        <td colspan="4">Nenhuma coleta encontrada para os filtros selecionados.</td>
      </tr>
    `;
    return;
  }

  corpo.innerHTML = lista
    .map((item) => {
      const ehRealizada = item.status === "realizada";
      const classeBadge = ehRealizada ? "badge-realizada" : "badge-pendente";
      const textoStatus = ehRealizada ? "Realizada" : "Pendente";

      return `
        <tr>
          <td>${item.ponto}</td>
          <td>${item.responsavel}</td>
          <td><span class="badge-status ${classeBadge}">${textoStatus}</span></td>
          <td>${item.referencia}</td>
        </tr>
      `;
    })
    .join("");
}

function prepararEstruturaGrafico() {
  const area = document.getElementById("area-grafico");
  if (!area) return;

  area.style.display = "block";
  area.style.textAlign = "left";
  area.innerHTML = `
    <div style="display:flex; flex-direction:column; gap:16px; width:100%;">
      <div>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px; font-weight:700; color:var(--cor-texto);">
          <span>Realizadas</span>
          <span id="grafico-texto-realizadas">0 (0%)</span>
        </div>
        <div style="height:22px; background:rgba(226, 232, 240, 0.85); border-radius:999px; overflow:hidden; box-shadow:inset 0 1px 3px rgba(15, 23, 42, 0.1);">
          <div
            id="barra-grafico-realizadas"
            style="
              width:0%;
              height:100%;
              border-radius:999px;
              background:linear-gradient(90deg, #10b981 0%, #06b6d4 100%);
              box-shadow:0 0 14px rgba(16, 185, 129, 0.35);
              transition:width 0.45s cubic-bezier(0.22, 1, 0.36, 1);
            "
          ></div>
        </div>
      </div>

      <div>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px; font-weight:700; color:var(--cor-texto);">
          <span>Pendentes</span>
          <span id="grafico-texto-pendentes">0 (0%)</span>
        </div>
        <div style="height:22px; background:rgba(226, 232, 240, 0.85); border-radius:999px; overflow:hidden; box-shadow:inset 0 1px 3px rgba(15, 23, 42, 0.1);">
          <div
            id="barra-grafico-pendentes"
            style="
              width:0%;
              height:100%;
              border-radius:999px;
              background:linear-gradient(90deg, #f59e0b 0%, #f97316 55%, #ec4899 100%);
              box-shadow:0 0 14px rgba(245, 158, 11, 0.35);
              transition:width 0.45s cubic-bezier(0.22, 1, 0.36, 1);
            "
          ></div>
        </div>
      </div>
    </div>
  `;
}

function atualizarGrafico(lista) {
  const barraRealizadas = document.getElementById("barra-grafico-realizadas");
  const barraPendentes = document.getElementById("barra-grafico-pendentes");
  const textoRealizadas = document.getElementById("grafico-texto-realizadas");
  const textoPendentes = document.getElementById("grafico-texto-pendentes");

  if (!barraRealizadas || !barraPendentes || !textoRealizadas || !textoPendentes) return;

  const realizadas = lista.filter((item) => item.status === "realizada").length;
  const pendentes = lista.filter((item) => item.status === "pendente").length;
  const totalItem = realizadas + pendentes;

  const percRealizadas = totalItem > 0 ? Math.round((realizadas / totalItem) * 100) : 0;
  const percPendentes = totalItem > 0 ? Math.round((pendentes / totalItem) * 100) : 0;

  textoRealizadas.textContent = `${realizadas} (${percRealizadas}%)`;
  textoPendentes.textContent = `${pendentes} (${percPendentes}%)`;

  requestAnimationFrame(() => {
    barraRealizadas.style.width = `${percRealizadas}%`;
    barraPendentes.style.width = `${percPendentes}%`;
  });
}

document.addEventListener("DOMContentLoaded", inicializarPainel);