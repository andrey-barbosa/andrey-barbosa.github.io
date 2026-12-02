(() => {
  "use strict";

  const $ = (sel, raiz = document) => raiz.querySelector(sel);

  const ICONE = `<svg viewBox="-4 -4 68 68" aria-hidden="true"><g fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"><path d="M0 0V60H59"/><circle cx="10" cy="49" r="4"/><circle cx="16" cy="36" r="4"/><circle cx="26" cy="45" r="4"/><circle cx="24" cy="23" r="4"/><circle cx="35" cy="33" r="4"/><circle cx="37" cy="13" r="4"/><circle cx="45" cy="41" r="4"/><circle cx="48" cy="23" r="4"/><circle cx="53" cy="8" r="4"/></g></svg>`;
  const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

  // Cria um elemento sem usar innerHTML (o texto dos arquivos de dados nunca vira HTML)
  function el(tag, attrs = {}, ...filhos) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else n.setAttribute(k, v);
    }
    for (const f of filhos.flat()) if (f != null) n.append(f.nodeType ? f : document.createTextNode(f));
    return n;
  }

  const hrefSeguro = (u) => (/^\s*(javascript|data|vbscript):/i.test(String(u || "")) ? "#" : String(u || "#"));
  const hashtag = (t) => "#" + String(t).replace(/\s+/g, "");
  const ehExterno = (u) => /^https?:/i.test(u);

  function fmtData(iso) {
    const [a, m, d] = String(iso).split("-").map(Number);
    return a && m && d ? `${d} ${MESES[m - 1]} ${a}` : "";
  }

  async function carregarJSON(nome) {
    const r = await fetch(`data/${nome}.json`, { cache: "no-cache" });
    if (!r.ok) throw new Error(`Não foi possível ler data/${nome}.json`);
    return r.json();
  }

  function mostrarErro(msg) {
    const alvo = $("main") || document.body;
    alvo.prepend(
      el("div", { class: "wrap" }, el("div", { class: "erro", text: msg + " Se você abriu o arquivo direto do computador, publique no GitHub Pages ou use um servidor local (veja o README)." }))
    );
  }

  // Cabeçalho e rodapé (iguais em todas as páginas)
  function montarCasca(perfil) {
    const topo = $("#topo");
    topo.innerHTML = `<div class="wrap"><a class="brand" href="index.html#apresentacao">${ICONE}<span id="marca-nome"></span></a><nav><a href="index.html#apresentacao">Apresentação</a><a href="index.html#solucoes">Soluções</a><a href="index.html#artigos">Artigos</a></nav></div>`;
    $("#marca-nome").textContent = String(perfil.nome || "").toUpperCase();

    const rodape = $("#rodape");
    rodape.innerHTML = `<div class="wrap"><div id="rodape-texto"></div><ul id="rodape-links"></ul></div>`;
    $("#rodape-texto").textContent = `© ${new Date().getFullYear()} ${perfil.nome || ""} · ${perfil.assinatura || ""}`;
    $("#rodape-links").append(
      ...(perfil.links || []).map((l) => el("li", {}, el("a", { href: hrefSeguro(l.url), text: l.rotulo })))
    );
  }

  // Filtro por hashtag: botões gerados a partir das hashtags que existem nos itens
  function montarSecao({ lista, filtro, itens, desenhar, tagInicial }) {
    let ativa = null;
    const contagem = new Map();
    itens.forEach((i) => (i.tags || []).forEach((t) => contagem.set(t, (contagem.get(t) || 0) + 1)));
    const tags = [...contagem.keys()].sort((a, b) => a.localeCompare(b, "pt-BR"));
    if (tags.includes(tagInicial)) ativa = tagInicial;

    function desenharFiltro() {
      filtro.replaceChildren();
      if (!tags.length) return;
      const botao = (rotulo, valor) =>
        el("button", { type: "button", class: "hash", "aria-pressed": String(ativa === valor), text: rotulo });
      const todas = botao("Todas", null);
      todas.addEventListener("click", () => definir(null));
      filtro.append(todas);
      tags.forEach((t) => {
        const b = botao(`${hashtag(t)} (${contagem.get(t)})`, t);
        b.addEventListener("click", () => definir(ativa === t ? null : t));
        filtro.append(b);
      });
    }

    function desenharLista() {
      lista.replaceChildren();
      const visiveis = itens.filter((i) => !ativa || (i.tags || []).includes(ativa));
      if (!visiveis.length) lista.append(el("p", { class: "vazio", text: "Nada com essa hashtag ainda." }));
      visiveis.forEach((i) => lista.append(desenhar(i, definir)));
    }

    function definir(t) {
      ativa = t;
      desenharFiltro();
      desenharLista();
    }

    definir(ativa);
  }

  const chipsDeTags = (tags, aoClicar) =>
    el("div", { class: "tags" }, (tags || []).map((t) => {
      const b = el("button", { type: "button", class: "tag", text: hashtag(t) });
      b.addEventListener("click", () => aoClicar(t));
      return b;
    }));

  const selo = (item) => (item.exemplo ? el("span", { class: "ex", text: "exemplo" }) : null);

  function cartaoSolucao(s, aoClicarTag) {
    const link = s.link
      ? el("a", { class: "ver", href: hrefSeguro(s.link), target: ehExterno(s.link) ? "_blank" : null, rel: ehExterno(s.link) ? "noopener" : null, text: "Ver solução →" })
      : el("span", { class: "breve", text: "Em breve" });
    return el("div", { class: "card" },
      el("div", {}, el("span", { class: "tipo", text: s.tipo || "Solução" }), selo(s)),
      el("h3", { text: s.titulo }),
      el("p", { text: s.descricao }),
      chipsDeTags(s.tags, aoClicarTag),
      link
    );
  }

  function itemArtigo(a, aoClicarTag) {
    const meta = [a.minutos ? `${a.minutos} min de leitura` : ""].filter(Boolean).join(" · ");
    return el("li", { class: "artigo" },
      el("time", { datetime: a.data, text: fmtData(a.data) }),
      el("div", {},
        el("h3", {}, el("a", { href: `artigo.html?id=${encodeURIComponent(a.id)}`, text: a.titulo }), selo(a)),
        el("p", { text: a.resumo }),
        meta ? el("div", { class: "meta", text: meta }) : null,
        chipsDeTags(a.tags, aoClicarTag)
      )
    );
  }

  const maisRecentesPrimeiro = (lista) => [...lista].sort((x, y) => String(y.data).localeCompare(String(x.data)));

  // ---------- Página inicial ----------
  async function paginaInicial(perfil) {
    document.title = `${perfil.nome} · ${perfil.assinatura}`;
    $("#perfil-kicker").textContent = perfil.assinatura || "";
    $("#perfil-titulo").textContent = perfil.titulo || "";
    $("#perfil-texto").replaceChildren(...(perfil.paragrafos || []).map((t) => el("p", { text: t })));
    const foto = $("#perfil-foto");
    if (perfil.foto) {
      foto.classList.add("com-foto");
      foto.replaceChildren(el("img", { src: hrefSeguro(perfil.foto), alt: perfil.nome || "Foto" }));
    } else {
      foto.textContent = "Espaço para foto";
    }
    $("#perfil-fatos").replaceChildren(
      ...(perfil.fatos || []).map((f) => el("div", { class: "fato" }, el("b", { text: f.titulo }), el("span", { text: f.texto })))
    );

    const tagInicial = new URLSearchParams(location.search).get("tag");
    const [solucoes, artigos] = await Promise.all([carregarJSON("solucoes"), carregarJSON("artigos")]);
    montarSecao({ lista: $("#lista-solucoes"), filtro: $("#filtro-solucoes"), itens: solucoes, desenhar: cartaoSolucao, tagInicial });
    montarSecao({ lista: $("#lista-artigos"), filtro: $("#filtro-artigos"), itens: maisRecentesPrimeiro(artigos), desenhar: itemArtigo, tagInicial });
  }

  // ---------- Página de um artigo ----------
  async function paginaArtigo(perfil) {
    const id = new URLSearchParams(location.search).get("id") || "";
    const caixa = $("#artigo");
    if (!/^[a-z0-9-]+$/i.test(id)) {
      caixa.replaceChildren(el("p", { class: "vazio", text: "Artigo não encontrado." }));
      return;
    }
    const [lista, resp] = await Promise.all([carregarJSON("artigos"), fetch(`artigos/${id}.md`, { cache: "no-cache" })]);
    const meta = lista.find((a) => a.id === id);
    if (!meta || !resp.ok) {
      caixa.replaceChildren(el("p", { class: "vazio", text: "Artigo não encontrado." }));
      return;
    }
    const markdown = await resp.text();
    document.title = `${meta.titulo} · ${perfil.nome}`;

    const corpo = el("div", { class: "prosa" });
    if (window.marked && window.DOMPurify) {
      corpo.innerHTML = window.DOMPurify.sanitize(window.marked.parse(markdown));
    } else {
      corpo.append(el("pre", { text: markdown }));
    }
    const info = [fmtData(meta.data), meta.minutos ? `${meta.minutos} min de leitura` : ""].filter(Boolean).join(" · ");
    caixa.replaceChildren(
      el("a", { class: "voltar", href: "index.html#artigos", text: "← Todos os artigos" }),
      el("h1", { text: meta.titulo }),
      el("div", { class: "meta", text: info }),
      el("div", { class: "tags" }, (meta.tags || []).map((t) =>
        el("a", { class: "tag", href: `index.html?tag=${encodeURIComponent(t)}#artigos`, text: hashtag(t) })
      )),
      corpo
    );
  }

  async function iniciar() {
    let perfil = { nome: "", assinatura: "" };
    try {
      perfil = await carregarJSON("perfil");
      montarCasca(perfil);
      if ($("#perfil-titulo")) await paginaInicial(perfil);
      if ($("#artigo")) await paginaArtigo(perfil);
    } catch (e) {
      montarCasca(perfil);
      mostrarErro(e.message + ".");
    }
  }

  iniciar();
})();
