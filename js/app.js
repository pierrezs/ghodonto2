(function () {
  "use strict";

  var phoneNumber = "5521971969956";
  var defaultWaLine = "Olá! Vim pelo site e gostaria de agendar uma avaliação.";

  /** Monta a URL do wa.me com texto UTF-8 seguro para o WhatsApp */
  function buildWhatsAppUrl(phoneDigits, rawMessage) {
    var text = String(rawMessage == null ? "" : rawMessage);
    return "https://wa.me/" + phoneDigits + "?text=" + encodeURIComponent(text);
  }

  function openWhatsApp(message) {
    var url = buildWhatsAppUrl(phoneNumber, message);
    window.open(url, "_blank", "noopener,noreferrer");
  }

  /* Theme */
  var storageKey = "gh-odonto-theme";
  var root = document.documentElement;

  function getStoredTheme() {
    try {
      return localStorage.getItem(storageKey);
    } catch (e) {
      return null;
    }
  }

  function setTheme(theme) {
    root.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(storageKey, theme);
    } catch (e) {}
  }

  function initTheme() {
    var stored = getStoredTheme();
    var theme = stored === "light" || stored === "dark" ? stored : "light";
    setTheme(theme);
  }

  function toggleTheme() {
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    setTheme(next);
  }

  /* Mobile nav */
  function initNav() {
    var toggle = document.getElementById("menu-toggle");
    var nav = document.getElementById("nav-principal");
    if (!toggle || !nav) return;

    function closeMenu() {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Abrir menu");
      if (window.matchMedia("(max-width: 900px)").matches) {
        setBodyScrollLock(false);
      }
    }

    function openMenu() {
      nav.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Fechar menu");
      if (window.matchMedia("(max-width: 900px)").matches) {
        setBodyScrollLock(true);
      }
    }

    toggle.addEventListener("click", function () {
      if (nav.classList.contains("is-open")) closeMenu();
      else openMenu();
    });

    nav.querySelectorAll(".nav__link").forEach(function (link) {
      link.addEventListener("click", function () {
        if (window.matchMedia("(max-width: 900px)").matches) closeMenu();
      });
    });

    window.addEventListener("resize", function () {
      if (!window.matchMedia("(max-width: 900px)").matches) closeMenu();
    });
  }

  /* WhatsApp modal */
  var modal = document.getElementById("whatsapp-modal");
  var modalComplement = document.getElementById("modal-complement");
  var modalSend = document.getElementById("modal-send-wa");
  var modalPresetComplement = "";
  var lastModalFocus = null;

  function setBodyScrollLock(lock) {
    document.body.style.overflow = lock ? "hidden" : "";
  }

  function getModalFocusables() {
    if (!modal) return [];
    var sel =
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    return Array.prototype.slice.call(modal.querySelectorAll(sel)).filter(function (el) {
      return el.offsetWidth > 0 || el.offsetHeight > 0 || el.getClientRects().length > 0;
    });
  }

  function onModalKeydown(e) {
    if (!modal || modal.hasAttribute("hidden")) return;
    if (e.key === "Escape") {
      e.preventDefault();
      closeWhatsAppModal();
      return;
    }
    if (e.key !== "Tab") return;
    var items = getModalFocusables();
    if (items.length < 2) return;
    var first = items[0];
    var last = items[items.length - 1];
    if (e.shiftKey) {
      if (document.activeElement === first) {
        e.preventDefault();
        last.focus();
      }
    } else if (document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function openWhatsAppModal(options) {
    options = options || {};
    if (!modal || !modalComplement) return;
    lastModalFocus = document.activeElement;
    modalPresetComplement = options.presetComplement || "";
    modalComplement.value = modalPresetComplement;
    modal.removeAttribute("hidden");
    setBodyScrollLock(true);
    document.addEventListener("keydown", onModalKeydown);
    window.requestAnimationFrame(function () {
      modalComplement.focus();
    });
  }

  function closeWhatsAppModal() {
    if (!modal) return;
    document.removeEventListener("keydown", onModalKeydown);
    modal.setAttribute("hidden", "");
    modalPresetComplement = "";
    if (modalComplement) modalComplement.value = "";
    setBodyScrollLock(false);
    if (lastModalFocus && typeof lastModalFocus.focus === "function") {
      try {
        lastModalFocus.focus();
      } catch (err) {}
    }
    lastModalFocus = null;
  }

  function buildModalMessage() {
    var extra = (modalComplement && modalComplement.value.trim()) || "";
    if (!extra) return defaultWaLine;
    return defaultWaLine + "\n\n" + extra;
  }

  function initWhatsAppModal() {
    if (!modal) return;

    modal.querySelectorAll("[data-close-modal]").forEach(function (el) {
      el.addEventListener("click", closeWhatsAppModal);
    });

    if (modalSend) {
      modalSend.addEventListener("click", function () {
        openWhatsApp(buildModalMessage());
        closeWhatsAppModal();
      });
    }

    document.querySelectorAll("[data-open-whatsapp]").forEach(function (el) {
      el.addEventListener("click", function (e) {
        if (el.tagName === "A" && el.getAttribute("href") === "#") e.preventDefault();
        openWhatsAppModal({});
      });
    });
  }

  /* Treatments */
  var treatments = [
    {
      title: "Buco-Maxilo",
      desc: "Tratamento especializado para alterações, cirurgias e cuidados relacionados à face, mandíbula, maxila e estruturas bucais.",
      icon: "bm",
    },
    {
      title: "Implantes",
      desc: "Solução moderna para substituir dentes perdidos, devolver segurança ao sorrir e melhorar a mastigação.",
      icon: "imp",
    },
    {
      title: "Próteses",
      desc: "Reabilitação oral com próteses planejadas para recuperar função, estética e conforto no dia a dia.",
      icon: "prost",
    },
    {
      title: "Ortodontia",
      desc: "Correção do posicionamento dos dentes e melhora da mordida, proporcionando mais harmonia ao sorriso.",
      icon: "ort",
    },
    {
      title: "Canal",
      desc: "Tratamento endodôntico para preservar dentes comprometidos, aliviar desconfortos e recuperar a saúde bucal.",
      icon: "canal",
    },
    {
      title: "Clínico Geral",
      desc: "Cuidados essenciais para prevenção, diagnóstico e manutenção da saúde do seu sorriso.",
      icon: "cli",
    },
    {
      title: "Harmonização Facial",
      desc: "Procedimentos estéticos para valorizar a harmonia facial com naturalidade, equilíbrio e segurança.",
      icon: "harm",
    },
  ];

  function iconSvg(id) {
    var common =
      '<svg class="card__icon-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
    var paths = {
      bm:
        common +
        "<path d=\"M12 2c-2 2-3 5-3 8v3c0 2 1 4 3 5 2-1 3-3 3-5v-3c0-3-1-6-3-8z\"/><path d=\"M9 14h6\"/></svg>",
      imp:
        common +
        "<path d=\"M12 22a7 7 0 0 0 7-7c0-2-1-3-1-5h-2c0 3-1 4-4 4s-4-1-4-4H8c0 2-1 3-1 5a7 7 0 0 0 7 7z\"/><path d=\"M8 8h8\"/></svg>",
      prost:
        common +
        "<path d=\"M4 10c0-3 2-5 5-5h6c2 0 4 2 4 5v6H4v-6z\"/><path d=\"M8 14h8\"/></svg>",
      ort:
        common +
        "<path d=\"M6 8h12\"/><path d=\"M8 8v10\"/><path d=\"M12 8v10\"/><path d=\"M16 8v10\"/><path d=\"M6 18h12\"/></svg>",
      canal:
        common +
        "<circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M12 2v4M12 18v4\"/></svg>",
      cli:
        common +
        "<path d=\"M9 12h6\"/><path d=\"M12 9v6\"/><circle cx=\"12\" cy=\"12\" r=\"8\"/></svg>",
      harm:
        common +
        "<path d=\"M12 3c-4 0-7 3-7 7 0 5 4 9 7 11 3-2 7-6 7-11 0-4-3-7-7-7z\"/><path d=\"M9 10h6\"/></svg>",
    };
    return paths[id] || paths.cli;
  }

  function renderTreatments() {
    var grid = document.getElementById("treatments-grid");
    if (!grid) return;

    grid.innerHTML = treatments
      .map(function (t) {
        return (
          '<article class="card">' +
          iconSvg(t.icon) +
          "<h3 class=\"card__title\">" +
          escapeHtml(t.title) +
          "</h3>" +
          "<p class=\"card__text\">" +
          escapeHtml(t.desc) +
          "</p>" +
          "<button type=\"button\" class=\"btn btn--outline btn--sm\" data-treatment-interest=\"" +
          escapeAttr(t.title) +
          "\">Tenho interesse</button>" +
          "</article>"
        );
      })
      .join("");

    grid.querySelectorAll("[data-treatment-interest]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var name = btn.getAttribute("data-treatment-interest") || "";
        openWhatsAppModal({
          presetComplement: "Gostaria de saber mais sobre " + name + ".",
        });
      });
    });
  }

  function escapeHtml(s) {
    var d = document.createElement("div");
    d.textContent = s;
    return d.innerHTML;
  }

  function escapeAttr(s) {
    return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  }

  /* Contact form */
  function initForm() {
    var form = document.getElementById("form-whatsapp");
    var err = document.getElementById("form-error");
    if (!form) return;

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (err) {
        err.hidden = true;
        err.textContent = "";
      }

      var fd = new FormData(form);
      var nome = (fd.get("nome") || "").toString().trim();
      var telefone = (fd.get("telefone") || "").toString().trim();
      var tratamento = (fd.get("tratamento") || "").toString().trim();
      var mensagem = (fd.get("mensagem") || "").toString().trim();

      var inputNome = form.querySelector('input[name="nome"]');
      var selectTrat = form.querySelector('select[name="tratamento"]');

      if (!nome) {
        if (err) {
          err.textContent = "Por favor, informe seu nome.";
          err.hidden = false;
        }
        if (inputNome) inputNome.focus();
        return;
      }

      if (!tratamento) {
        if (err) {
          err.textContent = "Selecione um tratamento de interesse.";
          err.hidden = false;
        }
        if (selectTrat) selectTrat.focus();
        return;
      }

      var text =
        defaultWaLine +
        "\n\n" +
        "Nome: " +
        nome +
        "\n" +
        "Telefone: " +
        telefone +
        "\n" +
        "Tratamento de interesse: " +
        tratamento +
        "\n" +
        "Mensagem: " +
        mensagem;

      openWhatsApp(text);
    });
  }

  /* Scroll reveal */
  function initReveal() {
    var nodes = document.querySelectorAll("[data-reveal]");
    if (!nodes.length || !("IntersectionObserver" in window)) {
      nodes.forEach(function (n) {
        n.classList.add("is-visible");
      });
      return;
    }

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add("is-visible");
            io.unobserve(en.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    nodes.forEach(function (n) {
      io.observe(n);
    });
  }

  /* Theme toggle button */
  function initThemeToggle() {
    var btn = document.getElementById("theme-toggle");
    if (btn) btn.addEventListener("click", toggleTheme);
  }

  initTheme();
  initThemeToggle();
  initNav();
  renderTreatments();
  initWhatsAppModal();
  initForm();
  initReveal();
})();
