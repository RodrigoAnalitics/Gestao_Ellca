// js/auth-guard.js
window.ELLCA_ACCESS = (function () {
  const PERFIS_POR_NOME = {
    "Administrador": {
      navbar: ["*"],
      cards: ["*"]
    },
    "Rodrigo Lopes": {
      navbar: ["*"],
      cards: ["*"]
    },
    "Arioston Paixão": {
      navbar: ["*"],
      cards: ["*"]
    },
    "Jhonattan Alencar": {
      navbar: ["*"],
      cards: ["*"]
    },
    "Adriana Costa": {
      navbar: ["home.html", "dashboard.html", "planilha.html"],
      cards: ["ALMOXARIFADO"]
    },
    "Adriano Leite": {
      navbar: ["home.html", "dashboard.html", "planilha.html", "supervisor.html"],
      cards: ["PROGRAMAÇÃO DE CAMPO", "PRODUÇÃO DE CAMPO", "ESTRUTURA OPERACIONAL", "PRODUTIVIDADE", "ESTRUTURA", "PROGRAMAÇÃO"]
    },
    "Elenilson Lima": {
      navbar: ["home.html", "dashboard.html", "planilha.html", "supervisor.html"],
      cards: ["PROGRAMAÇÃO DE CAMPO", "PRODUÇÃO DE CAMPO", "ESTRUTURA OPERACIONAL", "PRODUTIVIDADE", "ESTRUTURA", "PROGRAMAÇÃO"]
    },
    "Jadison Santos": {
      navbar: ["home.html", "dashboard.html", "planilha.html", "supervisor.html"],
      cards: ["PROGRAMAÇÃO DE CAMPO", "PRODUÇÃO DE CAMPO", "ESTRUTURA OPERACIONAL", "BACKOFFICE", "PRODUTIVIDADE", "ESTRUTURA", "PROGRAMAÇÃO"]
    },
    "Janilson Vieira": {
      navbar: ["home.html", "dashboard.html", "planilha.html", "supervisor.html"],
      cards: ["PROGRAMAÇÃO DE CAMPO", "PRODUÇÃO DE CAMPO", "ESTRUTURA OPERACIONAL", "PRODUTIVIDADE", "ESTRUTURA", "PROGRAMAÇÃO"]
    },
    "José Amiel": {
      navbar: ["home.html", "dashboard.html", "planilha.html", "supervisor.html"],
      cards: ["PROGRAMAÇÃO DE CAMPO", "PRODUÇÃO DE CAMPO", "ESTRUTURA OPERACIONAL", "PRODUTIVIDADE", "ESTRUTURA", "PROGRAMAÇÃO"]
    },
    "Júlio Moura": {
      navbar: ["home.html", "dashboard.html", "planilha.html", "supervisor.html"],
      cards: ["PROGRAMAÇÃO DE CAMPO", "PRODUÇÃO DE CAMPO", "ESTRUTURA OPERACIONAL", "PRODUTIVIDADE", "ESTRUTURA", "PROGRAMAÇÃO"]
    },
    "Fabio Lima": {
      navbar: ["home.html", "dashboard.html", "planilha.html", "supervisor.html"],
      cards: ["PROGRAMAÇÃO DE CAMPO", "PROJETO", "PROGRAMAÇÃO"]
    },
    "Suellem Lopes": {
      navbar: ["home.html", "dashboard.html", "planilha.html", "supervisor.html"],
      cards: ["PROGRAMAÇÃO DE CAMPO", "PROJETO", "PROGRAMAÇÃO"]
    },
    "Ana Carolina": {
      navbar: ["home.html", "dashboard.html", "planilha.html"],
      cards: ["BACKOFFICE"]
    },
    "Danel Pantoja": {
      navbar: ["home.html", "dashboard.html", "planilha.html"],
      cards: ["BACKOFFICE"]
    },
    "Gladson Afonso": {
      navbar: ["home.html", "dashboard.html", "planilha.html"],
      cards: ["BACKOFFICE"]
    },
    "Eduarda Ribeiro": {
      navbar: ["home.html", "dashboard.html", "planilha.html", "organograma.html"],
      cards: ["RH", "DP"]
    },
    "Andreza Gomes": {
      navbar: ["home.html", "dashboard.html", "planilha.html", "organograma.html"],
      cards: ["RH", "DP"]
    },
    "Vanessa Oliveira": {
      navbar: ["home.html", "dashboard.html", "planilha.html", "organograma.html"],
      cards: ["RH", "DP"]
    },
    "Wellington Pantoja": {
      navbar: ["home.html", "dashboard.html", "planilha.html", "organograma.html"],
      cards: ["RH", "DP"]
    },
    "Alex Sandro": {
      navbar: ["home.html", "dashboard.html", "planilha.html"],
      cards: ["FROTA"]
    },
    "Jacqueline Pimentel": {
      navbar: ["home.html", "dashboard.html", "planilha.html"],
      cards: ["INFRAESTRUTURA"]
    },
    "Fernanda Dantas": {
      navbar: ["home.html", "dashboard.html", "planilha.html"],
      cards: ["INFRAESTRUTURA"]
    }
  };

  function normalizar(txt) {
    return String(txt || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim()
      .toUpperCase();
  }

  function getUsuarioAtual() {
    return sessionStorage.getItem("ellca_user_name") || "";
  }

  function registrarPerfilSessao(nomeUsuario, perfil) {
    if (!nomeUsuario || !perfil) return;
    const limpo = {
      navbar: Array.isArray(perfil.navbar) ? perfil.navbar : ["*"],
      cards: Array.isArray(perfil.cards) ? perfil.cards : ["*"]
    };
    PERFIS_POR_NOME[nomeUsuario] = limpo;
    try {
      sessionStorage.setItem("ellca_navbar_permitido", JSON.stringify(limpo.navbar));
      sessionStorage.setItem("ellca_cards_permitidos", JSON.stringify(limpo.cards));
    } catch (_) {}
  }

  function lerSessaoSalva() {
    let navbar = null;
    let cards = null;
    try {
      const rawNav = sessionStorage.getItem("ellca_navbar_permitido");
      const rawCards = sessionStorage.getItem("ellca_cards_permitidos");
      if (rawNav) navbar = JSON.parse(rawNav);
      if (rawCards) cards = JSON.parse(rawCards);
    } catch (_) {}

    if (Array.isArray(navbar) || Array.isArray(cards)) {
      return {
        navbar: Array.isArray(navbar) ? navbar : ["home.html"],
        cards: Array.isArray(cards) ? cards : []
      };
    }
    return null;
  }

  function getPerfil(nomeUsuario) {
    const nome = nomeUsuario || getUsuarioAtual();
    if (!nomeUsuario && nome) {
      const daSessao = lerSessaoSalva();
      if (daSessao) return daSessao;
    }

    if (nome && PERFIS_POR_NOME[nome]) {
      return PERFIS_POR_NOME[nome];
    }

    try {
      const setores = JSON.parse(sessionStorage.getItem("ellca_user_setores") || "[]");
      if (setores.includes("todos")) {
        return { navbar: ["*"], cards: ["*"] };
      }
      return {
        navbar: ["home.html", "dashboard.html", "planilha.html"],
        cards: setores.map(normalizar)
      };
    } catch (_) {
      return { navbar: ["home.html"], cards: [] };
    }
  }

  // CONTROLE 1: NAVBAR / ROTAS
  function podeAcessarPagina(href, nomeUsuario) {
    const pagina = String(href || "").split("/").pop().split("?")[0].toLowerCase();
    if (!pagina || pagina === "#" || pagina === "home.html") return true;

    const perfil = getPerfil(nomeUsuario);
    const listaNav = (perfil.navbar || []).map(p => String(p).toLowerCase());
    return listaNav.includes("*") || listaNav.includes(pagina);
  }

  // CONTROLE 2: NOME DO CARD
  function podeAcessarCard(nomeCard, nomeUsuario) {
    const perfil = getPerfil(nomeUsuario);
    const listaCards = (perfil.cards || []).map(normalizar);
    if (listaCards.includes("*")) return true;
    return listaCards.includes(normalizar(nomeCard));
  }

  function aplicarNavbar() {
    document.querySelectorAll(".top-nav-link").forEach(link => {
      const href = link.getAttribute("href") || "";
      if (!href || href === "#") return;

      const liberado = podeAcessarPagina(href);
      link.classList.toggle("nav-sem-acesso", !liberado);
      link.setAttribute("aria-disabled", String(!liberado));

      if (!liberado) {
        link.setAttribute("tabindex", "-1");
        link.setAttribute("title", "Acesso não autorizado para o seu perfil");
      }
    });
  }

  function protegerPaginaAtual() {
    const autenticado = sessionStorage.getItem("ellca_auth") === "true";
    const atual = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();

    if (!autenticado && atual !== "login.html" && atual !== "index.html") {
      window.location.replace("login.html");
      return;
    }

    if (autenticado && !podeAcessarPagina(atual)) {
      window.location.replace("home.html");
    }
  }

  protegerPaginaAtual();
  document.addEventListener("DOMContentLoaded", aplicarNavbar);

  return {
    PERFIS_POR_NOME,
    getPerfil,
    registrarPerfilSessao,
    podeAcessarPagina,
    podeAcessarCard,
    aplicarNavbar
  };
})();
