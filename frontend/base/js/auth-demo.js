// Autenticação demonstrativa (dados fictícios) - AquaRoutes (Pessoa 1)
const CHAVE_SESSAO_DEMO = "aquaroutes_sessao_demo";

async function carregarUsuariosDemo() {
  const resposta = await fetch("../../dados-demo/usuarios.json");
  if (!resposta.ok) {
    throw new Error("Não foi possível carregar os dados demonstrativos de usuários.");
  }
  const dados = await resposta.json();
  return dados.usuarios || [];
}

async function entrarComCredenciaisDemo(email, senha) {
  const emailLimpo = email.trim().toLowerCase();
  const usuarios = await carregarUsuariosDemo();

  const usuarioEncontrado = usuarios.find(
    (u) => u.email.toLowerCase() === emailLimpo && u.senha === senha
  );

  if (!usuarioEncontrado) {
    throw new Error("E-mail ou senha inválidos para o ambiente demonstrativo.");
  }

  const sessao = {
    id: usuarioEncontrado.id,
    nome: usuarioEncontrado.nome,
    nomeCompleto: usuarioEncontrado.nomeCompleto,
    email: usuarioEncontrado.email,
    perfil: usuarioEncontrado.perfil,
    modoDemonstrativo: true,
    entrouEm: new Date().toISOString()
  };

  sessionStorage.setItem(CHAVE_SESSAO_DEMO, JSON.stringify(sessao));
  return sessao;
}

function obterSessaoDemo() {
  const bruto = sessionStorage.getItem(CHAVE_SESSAO_DEMO);
  if (!bruto) return null;
  try {
    return JSON.parse(bruto);
  } catch {
    return null;
  }
}

function sairDemo(destinoLogin = "login.html") {
  sessionStorage.removeItem(CHAVE_SESSAO_DEMO);
  window.location.href = destinoLogin;
}

function redirecionarPorPerfil(sessao) {
  if (!sessao) return;
  if (sessao.perfil === "gestora") {
    window.location.href = "../painel/painel.html";
  } else {
    window.location.href = "home.html";
  }
}

window.AquaAuthDemo = {
  carregarUsuariosDemo,
  entrarComCredenciaisDemo,
  obterSessaoDemo,
  sairDemo,
  redirecionarPorPerfil
};