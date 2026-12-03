const CHAVE_COLETAS_DEMO = "aquaroutes_coletas_demo";

const ETAPAS_OFICIAIS = [
  "Todas",
  "Captacao",
  "ETA",
  "Reservatorios",
  "Rede de Distribuicao"
];

const ROTULOS_ETAPAS = {
  Captacao: "Captação",
  ETA: "ETA",
  Reservatorios: "Reservatórios",
  "Rede de Distribuicao": "Rede de Distribuição"
};

const COLETAS_INICIAIS_DEMO = [
  {
    id: "COL-DEMO-01",
    etapa_rede: "Captacao",
    subtipo_ponto: "Rio",
    codigo_ponto: "PT-CAP-001",
    municipio_localidade: "Natal",
    saa: "SAA Central",
    setor_pressao: "Captação Norte",
    endereco_referencia: "Estação de Captação Principal",
    data_coleta: "2026-12-03",
    hora_coleta: "07:30",
    tipo_amostra: "Agua Bruta",
    motivo_coleta: "Rotina",
    condicoes_climaticas: "Sol",
    cloro_residual_livre_mg_l: "0.00",
    turbidez_ut: "8.4",
    ph: "7.1",
    temperatura_agua_c: "26.5",
    fluor_mg_l: null,
    observacoes_campo: "Amostra de água bruta coletada no ponto de captação.",
    frascos: ["Fisico-Quimico", "Microbiologico (tiossulfato)"],
    temperatura_caixa_termica_c: "4.0",
    coletor_responsavel: "Técnico de Campo Demo"
  },
  {
    id: "COL-DEMO-02",
    etapa_rede: "ETA",
    subtipo_ponto: "Saida do Tratamento",
    codigo_ponto: "PT-ETA-002",
    municipio_localidade: "Natal",
    saa: "SAA Central",
    setor_pressao: "Saída ETA",
    endereco_referencia: "Saída dos tanques de tratamento",
    data_coleta: "2026-12-03",
    hora_coleta: "08:45",
    tipo_amostra: "Agua Tratada",
    motivo_coleta: "Rotina",
    condicoes_climaticas: "Sol",
    cloro_residual_livre_mg_l: "1.45",
    turbidez_ut: "0.42",
    ph: "7.4",
    temperatura_agua_c: "25.8",
    fluor_mg_l: "0.78",
    observacoes_campo: "Parâmetros dentro da rotina operacional.",
    frascos: ["Fisico-Quimico", "Microbiologico (tiossulfato)"],
    temperatura_caixa_termica_c: "3.8",
    coletor_responsavel: "Técnico de Campo Demo"
  },
  {
    id: "COL-DEMO-03",
    etapa_rede: "Reservatorios",
    subtipo_ponto: "Reservatorio de Bairro",
    codigo_ponto: "PT-RES-005",
    municipio_localidade: "Natal",
    saa: "SAA Central",
    setor_pressao: "Zona Leste",
    endereco_referencia: "Reservatório apoiado do bairro",
    data_coleta: "2026-12-03",
    hora_coleta: "10:10",
    tipo_amostra: "Agua Tratada",
    motivo_coleta: "Rotina",
    condicoes_climaticas: "Nublado",
    cloro_residual_livre_mg_l: "1.10",
    turbidez_ut: "0.55",
    ph: "7.3",
    temperatura_agua_c: "26.2",
    fluor_mg_l: "0.75",
    observacoes_campo: "Nível estável no reservatório.",
    frascos: ["Microbiologico (tiossulfato)"],
    temperatura_caixa_termica_c: "4.1",
    coletor_responsavel: "Técnico de Campo Demo"
  },
  {
    id: "COL-DEMO-04",
    etapa_rede: "Rede de Distribuicao",
    subtipo_ponto: "Torneira de Coleta Propria",
    codigo_ponto: "PT-RD-014",
    municipio_localidade: "Natal",
    saa: "SAA Central",
    setor_pressao: "Zona Sul",
    endereco_referencia: "Torneira de coleta própria antes do reservatório",
    data_coleta: "2026-12-03",
    hora_coleta: "11:20",
    tipo_amostra: "Agua Tratada",
    motivo_coleta: "Reclamacao",
    condicoes_climaticas: "Chuva",
    cloro_residual_livre_mg_l: "0.85",
    turbidez_ut: "0.68",
    ph: "7.2",
    temperatura_agua_c: "25.4",
    fluor_mg_l: "0.72",
    observacoes_campo: "Coleta feita na torneira própria da rede antes do cavalete/reservatório.",
    frascos: ["Fisico-Quimico", "Microbiologico (tiossulfato)", "Metais / Outros"],
    temperatura_caixa_termica_c: "4.0",
    coletor_responsavel: "Técnico de Campo Demo"
  }
];

let estadoPainel = {
  etapaAtiva: "Todas",
  tipoAmostra: "",
  busca: ""
};

function salvarColetasDemo(coletas) {
  localStorage.setItem(CHAVE_COLETAS_DEMO, JSON.stringify(coletas));
}

function lerColetasDemo() {
  try {
    const bruto = localStorage.getItem(CHAVE_COLETAS_DEMO);
    if (bruto === null) {
      const iniciais = COLETAS_INICIAIS_DEMO.map((item) => ({
        ...item,
        frascos: Array.isArray(item.frascos) ? [...item.frascos] : []
      }));
      salvarColetasDemo(iniciais);
      return iniciais;
    }
    const lista = JSON.parse(bruto);
    return Array.isArray(lista) ? lista : [];
  } catch (erro) {
    console.error("Erro ao ler coletas do localStorage:", erro);
    return [];
  }
}

function reporColetasDemo() {
  const iniciais = COLETAS_INICIAIS_DEMO.map((item) => ({
    ...item,
    frascos: Array.isArray(item.frascos) ? [...item.frascos] : []
  }));
  salvarColetasDemo(iniciais);
  renderizarPainel();
}

function formatarEtapa(etapa) {
  return ROTULOS_ETAPAS[etapa] || etapa || "Não informada";
}

function formatarValor(valor, sufixo = "") {
  if (valor === null || valor === undefined || valor === "") {
    return "—";
  }
  return sufixo ? `${valor} ${sufixo}` : String(valor);
}

function escaparHtml(texto) {
  const elemento = document.createElement("div");
  elemento.textContent = String(texto ?? "");
  return elemento.innerHTML;
}

function filtrarColetas(coletas) {
  return coletas.filter((item) => {
    const bateEtapa =
      estadoPainel.etapaAtiva === "Todas" ||
      item.etapa_rede === estadoPainel.etapaAtiva;

    const bateTipo =
      !estadoPainel.tipoAmostra ||
      item.tipo_amostra === estadoPainel.tipoAmostra;

    const termo = estadoPainel.busca.trim().toLowerCase();
    const textoBusca = [
      item.id,
      item.codigo_ponto,
      item.municipio_localidade,
      item.saa,
      item.subtipo_ponto,
      item.coletor_responsavel
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    const bateBusca = !termo || textoBusca.includes(termo);

    return bateEtapa && bateTipo && bateBusca;
  });
}

function atualizarKpis(todasColetas, filtradas) {
  const elTotal = document.getElementById("kpi-total-coletas");
  const elFiltradas = document.getElementById("kpi-filtradas");
  const elEtapasAtivas = document.getElementById("kpi-etapas-ativas");

  if (elTotal) {
    elTotal.textContent = String(todasColetas.length);
  }
  if (elFiltradas) {
    elFiltradas.textContent = String(filtradas.length);
  }
  if (elEtapasAtivas) {
    const distintas = new Set(
      todasColetas.map((c) => c.etapa_rede).filter(Boolean)
    );
    elEtapasAtivas.textContent = String(distintas.size);
  }
}

function renderizarBotoesEtapa(coletas) {
  const container = document.getElementById("painel-botoes-etapa");
  if (!container) return;

  container.innerHTML = "";

  ETAPAS_OFICIAIS.forEach((etapa) => {
    const quantidade =
      etapa === "Todas"
        ? coletas.length
        : coletas.filter((item) => item.etapa_rede === etapa).length;

    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "filtro-etapa-btn";
    const ativa = estadoPainel.etapaAtiva === etapa;
    botao.classList.toggle("ativo", ativa);
    botao.setAttribute("aria-pressed", String(ativa));
    botao.textContent = `${formatarEtapa(etapa)} (${quantidade})`;

    botao.addEventListener("click", () => {
      estadoPainel.etapaAtiva = etapa;
      renderizarPainel();
    });

    container.appendChild(botao);
  });
}

function renderizarTabela(filtradas) {
  const tbody = document.getElementById("painel-tabela-corpo");
  const vazio = document.getElementById("painel-estado-vazio");
  if (!tbody) return;

  tbody.innerHTML = "";

  if (!filtradas.length) {
    if (vazio) vazio.hidden = false;
    return;
  }

  if (vazio) vazio.hidden = true;

  filtradas.forEach((item) => {
    const tr = document.createElement("tr");
    const frascosTexto =
      Array.isArray(item.frascos) && item.frascos.length
        ? item.frascos.join(", ")
        : "—";

    tr.innerHTML = `
      <td><strong>${escaparHtml(item.codigo_ponto)}</strong></td>
      <td><span class="badge-etapa">${escaparHtml(formatarEtapa(item.etapa_rede))}</span></td>
      <td>${escaparHtml(formatarValor(item.subtipo_ponto))}</td>
      <td>${escaparHtml(formatarValor(item.tipo_amostra))}</td>
      <td>${escaparHtml(formatarValor(item.municipio_localidade))}</td>
      <td>${escaparHtml(formatarValor(item.data_coleta))} ${escaparHtml(item.hora_coleta || "")}</td>
      <td>${escaparHtml(formatarValor(item.cloro_residual_livre_mg_l, "mg/L"))}</td>
      <td>${escaparHtml(formatarValor(item.turbidez_ut, "uT"))}</td>
      <td>${escaparHtml(formatarValor(item.ph))}</td>
      <td>${escaparHtml(formatarValor(item.temperatura_agua_c, "°C"))}</td>
      <td>${escaparHtml(formatarValor(item.fluor_mg_l, "mg/L"))}</td>
      <td>${escaparHtml(frascosTexto)}</td>
      <td>${escaparHtml(formatarValor(item.coletor_responsavel))}</td>
    `;

    tbody.appendChild(tr);
  });
}

function renderizarPainel() {
  const todas = lerColetasDemo();
  const filtradas = filtrarColetas(todas);

  renderizarBotoesEtapa(todas);
  atualizarKpis(todas, filtradas);
  renderizarTabela(filtradas);
}

document.addEventListener("DOMContentLoaded", () => {
  const sessao = window.AquaAuthDemo ? window.AquaAuthDemo.obterSessaoDemo() : null;
  if (!sessao) {
    window.location.href = "../base/login.html";
    return;
  }

  const saudacao = document.getElementById("painel-saudacao");
  if (saudacao) {
    saudacao.textContent = `Painel do Gestor — ${sessao.nome}`;
  }

  document.getElementById("btn-sair-painel")?.addEventListener("click", () => {
    window.AquaAuthDemo.sairDemo("../base/login.html");
  });

  document.getElementById("filtro-tipo-amostra")?.addEventListener("change", (e) => {
    estadoPainel.tipoAmostra = e.target.value;
    renderizarPainel();
  });

  document.getElementById("filtro-busca")?.addEventListener("input", (e) => {
    estadoPainel.busca = e.target.value;
    renderizarPainel();
  });

  document.getElementById("btn-limpar-filtros")?.addEventListener("click", () => {
    estadoPainel = {
      etapaAtiva: "Todas",
      tipoAmostra: "",
      busca: ""
    };
    const selTipo = document.getElementById("filtro-tipo-amostra");
    const inpBusca = document.getElementById("filtro-busca");
    if (selTipo) selTipo.value = "";
    if (inpBusca) inpBusca.value = "";
    renderizarPainel();
  });

  document.getElementById("btn-resetar-demo")?.addEventListener("click", () => {
    reporColetasDemo();
  });

  window.addEventListener("storage", (e) => {
    if (e.key === CHAVE_COLETAS_DEMO) {
      renderizarPainel();
    }
  });

  renderizarPainel();
});