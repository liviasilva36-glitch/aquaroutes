// Autenticação demonstrativa (dados fictícios) - AquaRoutes (Pessoa 1)
const CHAVE_SESSAO_DEMO = "aquaroutes_sessao_demo";

async function carregarUsuariosDemo() {
  const resposta = await fetch("../../dados-demo/usuarios.json", { cache: "no-store" });
  if (!resposta.ok) {
    throw new Error("Não foi possível carregar os dados demonstrativos de usuários.");
  }
  const dados = await resposta.json();
  return Array.isArray(dados) ? dados : dados.usuarios || [];
}

async function entrarComCredenciaisDemo(email, senha) {
  const emailLimpo = String(email || "").trim().toLowerCase();
  const usuarios = await carregarUsuariosDemo();

  const usuarioEncontrado = usuarios.find(
    (u) =>
      String(u.email || "").trim().toLowerCase() === emailLimpo &&
      String(u.senha || "") === String(senha || "")
  );

  if (!usuarioEncontrado) {
    throw new Error("E-mail ou senha inválidos para o ambiente demonstrativo.");
  }

  const sessao = {
    id: usuarioEncontrado.id,
    nome: usuarioEncontrado.nome,
    nomeCompleto: usuarioEncontrado.nomeCompleto || usuarioEncontrado.nome,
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
  const perfilNormalizado = String(sessao.perfil || "").toLowerCase();
  if (perfilNormalizado.includes("gestor")) {
    window.location.href = "../painel/painel.html";
  } else {
    window.location.href = "home.html";
  }
}

function configurarTelaLogin() {
  const form = document.getElementById("form-login");
  if (!form) return;

  const inputEmail = document.getElementById("email-usuario");
  const inputSenha = document.getElementById("senha-usuario");
  const elErro = document.getElementById("mensagem-erro-login");

  function mostrarErro(mensagem) {
    if (!elErro) return;
    elErro.textContent = mensagem;
    elErro.hidden = false;
  }

  function limparErro() {
    if (!elErro) return;
    elErro.textContent = "";
    elErro.hidden = true;
  }

  document.querySelectorAll("[data-atalho-email]").forEach((botao) => {
    botao.addEventListener("click", () => {
      if (inputEmail) {
        inputEmail.value = botao.getAttribute("data-atalho-email") || "";
      }
      if (inputSenha) {
        inputSenha.value = botao.getAttribute("data-atalho-senha") || "";
      }
      limparErro();
    });
  });

  form.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    limparErro();

    const email = inputEmail ? inputEmail.value : "";
    const senha = inputSenha ? inputSenha.value : "";

    if (!email.trim() || !senha) {
      mostrarErro("Preencha e-mail e senha para entrar no ambiente demo.");
      return;
    }

    try {
      const sessao = await entrarComCredenciaisDemo(email, senha);
      redirecionarPorPerfil(sessao);
    } catch (erro) {
      mostrarErro(
        erro.message ||
          "Não foi possível autenticar. Verifique dados-demo/usuarios.json e o Live Server."
      );
    }
  });
}

window.AquaAuthDemo = {
  carregarUsuariosDemo,
  entrarComCredenciaisDemo,
  obterSessaoDemo,
  sairDemo,
  redirecionarPorPerfil
};

document.addEventListener("DOMContentLoaded", configurarTelaLogin);