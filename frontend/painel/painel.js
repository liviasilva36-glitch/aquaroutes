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

function atualizarGrafico(lista) {
  const area = document.getElementById("area-grafico");
  if (!area) return;

  const realizadas = lista.filter((item) => item.status === "realizada").length;
  const pendentes = lista.filter((item) => item.status === "pendente").length;
  const total = Math.max(realizadas + pendentes, 1);

  const percRealizadas = Math.round((realizadas / total) * 100);
  const percPendentes = Math.round((pendentes / total) * 100);

  area.style.display = "block";
  area.style.textAlign = "left";
  area.innerHTML = `
    <div style="display:flex; flex-direction:column; gap:14px; width:100%;">
      <div>
        <div style="display:flex; justify-content:space-between; margin-bottom:4px; font-weight:600; color:var(--cor-texto);">
          <span>Realizadas</span>
          <span>${realizadas} (${percRealizadas}%)</span>
        </div>
        <div style="height:18px; background:#e2e8f0; border-radius:999px; overflow:hidden;">
          <div style="width:${percRealizadas}%; height:100%; background:var(--cor-sucesso);"></div>
        </div>
      </div>

      <div>
        <div style="display:flex; justify-content:space-between; margin-bottom:4px; font-weight:600; color:var(--cor-texto);">
          <span>Pendentes</span>
          <span>${pendentes} (${percPendentes}%)</span>
        </div>
        <div style="height:18px; background:#e2e8f0; border-radius:999px; overflow:hidden;">
          <div style="width:${percPendentes}%; height:100%; background:var(--cor-alerta);"></div>
        </div>
      </div>
    </div>
  `;
}

document.addEventListener("DOMContentLoaded", inicializarPainel);