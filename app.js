/* ==========================================================================
   PORTAL OFICIAL — GCM VALPARAÍSO DE GOIÁS
   Lógica de Navegação, Mega-Menu, Busca, Ouvidoria (Protocolos), PWA e Login
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY_OUV = 'gcm_valparaiso_portal_ouvidoria_v1';
  const STORAGE_KEY_ERROS = 'gcm_valparaiso_portal_erros_v1';

  let tipoOuvidoriaAtual = 'Solicitação';
  let deferredInstallPrompt = null;

  // Índice de busca do portal
  const SEARCH_INDEX = [
    { titulo: 'Página Inicial — Apresentação GCM', cat: 'Início', view: 'inicio', keys: 'inicio home apresentacao guarda valparaiso 153' },
    { titulo: 'Ouvidoria — Solicitação', cat: 'Ouvidoria', view: 'ouvidoria', ouv: 'Solicitação', keys: 'ouvidoria solicitacao pedir atendimento protocolo' },
    { titulo: 'Ouvidoria — Elogios', cat: 'Ouvidoria', view: 'ouvidoria', ouv: 'Elogio', keys: 'ouvidoria elogios elogiar guarda atendimento' },
    { titulo: 'Ouvidoria — Sugestões', cat: 'Ouvidoria', view: 'ouvidoria', ouv: 'Sugestão', keys: 'ouvidoria sugestoes sugestao melhoria ideia' },
    { titulo: 'Ouvidoria — Reclamações', cat: 'Ouvidoria', view: 'ouvidoria', ouv: 'Reclamação', keys: 'ouvidoria reclamacoes reclamar problema' },
    { titulo: 'Ouvidoria — Denúncias', cat: 'Ouvidoria', view: 'ouvidoria', ouv: 'Denúncia', keys: 'ouvidoria denuncias denunciar anonimo sigilo irregularidade' },
    { titulo: 'Atos Normativos — Resoluções', cat: 'Atos Normativos', view: 'atos', keys: 'atos normativos resolucoes leis 13022 estatuto' },
    { titulo: 'Licitações Fracassadas e Desertas', cat: 'Licitações', view: 'licitacoes', keys: 'licitacoes fracassadas desertas compras' },
    { titulo: 'Plano de Contratações Anual (PCA)', cat: 'Licitações', view: 'licitacoes', keys: 'pca plano contratacoes anual compras' },
    { titulo: 'Sanções Administrativas', cat: 'Licitações', view: 'licitacoes', keys: 'sancoes administrativas penalidades fornecedores' },
    { titulo: 'Ordem Cronológica de Pagamentos', cat: 'Contratos', view: 'contratos', keys: 'contratos ordem cronologica pagamentos financeiro' },
    { titulo: 'Política de Privacidade (LGPD)', cat: 'LGPD e Governo Digital', view: 'lgpd', keys: 'lgpd privacidade dados pessoais politica' },
    { titulo: 'Serviços e Dados Abertos (API)', cat: 'LGPD e Governo Digital', view: 'lgpd', keys: 'governo digital servicos api dados abertos json' },
    { titulo: 'Relatório de Gestão ou Atividades', cat: 'Planejamento e Contas', view: 'planejamento', keys: 'relatorio gestao atividades prestacao contas' },
    { titulo: 'Julgamento de Contas pelo Legislativo', cat: 'Planejamento e Contas', view: 'planejamento', keys: 'julgamento contas legislativo camara tcm' },
    { titulo: 'Plano Estratégico', cat: 'Planejamento e Contas', view: 'planejamento', keys: 'plano estrategico planejamento metas cco' },
    { titulo: 'Referências Normativas', cat: 'Outras Informações', view: 'outras', keys: 'referencias normativas constituicao susp lai' },
    { titulo: 'Glossário e Termos Técnicos', cat: 'Outras Informações', view: 'outras', keys: 'glossario termos tecnicos dicionario siglas' },
    { titulo: 'Acesso do Servidor — Login da Intranet', cat: 'Intranet', action: 'intranet', keys: 'intranet login servidor guarda matricula senha rh inspetoria comando' }
  ];

  // Utilitário Toast
  function showToast(msg) {
    const el = document.getElementById('toastBox');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 3400);
  }

  // Persistência (LocalStorage + ponte Electron se disponível)
  function getRegistros(key) {
    try {
      return JSON.parse(localStorage.getItem(key) || '[]');
    } catch (_) {
      return [];
    }
  }

  function saveRegistros(key, lista) {
    try {
      localStorage.setItem(key, JSON.stringify(lista));
    } catch (_) {}
    if (window.portalAPI && typeof window.portalAPI.salvarDados === 'function') {
      window.portalAPI.salvarDados({
        ouvidoria: getRegistros(STORAGE_KEY_OUV),
        erros: getRegistros(STORAGE_KEY_ERROS)
      }).catch(() => {});
    }
  }

  // Navegação entre views
  function navigateTo(viewId, ouvType) {
    document.querySelectorAll('.view-section').forEach(sec => sec.classList.remove('active'));
    const target = document.getElementById('view-' + viewId);
    if (target) {
      target.classList.add('active');
    } else {
      document.getElementById('view-inicio').classList.add('active');
    }

    document.querySelectorAll('.sidebar-item[data-view]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-view') === viewId);
    });

    if (viewId === 'ouvidoria' && ouvType && ouvType !== 'inicio') {
      selecionarTipoOuvidoria(ouvType);
    }

    closeMegaMenu();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Mega-Menu
  const megaOverlay = document.getElementById('megaMenuOverlay');
  function toggleMegaMenu() {
    megaOverlay.classList.toggle('open');
  }
  function closeMegaMenu() {
    megaOverlay.classList.remove('open');
  }

  document.getElementById('btnToggleMegaMenu').addEventListener('click', toggleMegaMenu);
  document.getElementById('btnCloseMegaMenu').addEventListener('click', closeMegaMenu);
  document.getElementById('btnHeroMegaMenu').addEventListener('click', toggleMegaMenu);
  megaOverlay.addEventListener('click', (e) => {
    if (e.target === megaOverlay) closeMegaMenu();
  });

  // Cliques em itens com data-view ou data-nav
  document.querySelectorAll('[data-view]').forEach(el => {
    el.addEventListener('click', () => navigateTo(el.getAttribute('data-view')));
  });

  document.querySelectorAll('[data-nav]').forEach(el => {
    el.addEventListener('click', () => {
      const v = el.getAttribute('data-nav');
      const ouv = el.getAttribute('data-ouv');
      navigateTo(v, ouv);
    });
  });

  document.getElementById('brandHomeBtn').addEventListener('click', () => navigateTo('inicio'));

  // Busca no portal
  const searchInput = document.getElementById('portalSearchInput');
  const searchDropdown = document.getElementById('searchResultsDropdown');

  function normalizar(str) {
    return (str || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  searchInput.addEventListener('input', () => {
    const q = normalizar(searchInput.value.trim());
    if (!q) {
      searchDropdown.classList.remove('open');
      searchDropdown.innerHTML = '';
      return;
    }

    const hits = SEARCH_INDEX.filter(item =>
      normalizar(item.titulo).includes(q) ||
      normalizar(item.cat).includes(q) ||
      normalizar(item.keys).includes(q)
    );

    if (!hits.length) {
      searchDropdown.innerHTML = '<div class="search-result-item"><strong>Nenhum resultado encontrado</strong><span>Tente buscar por ouvidoria, contratos, LGPD ou intranet.</span></div>';
    } else {
      searchDropdown.innerHTML = hits.map((h, i) => `
        <div class="search-result-item" data-hit="${i}">
          <strong>${h.titulo}</strong>
          <span>${h.cat}</span>
        </div>
      `).join('');

      searchDropdown.querySelectorAll('[data-hit]').forEach((el, idx) => {
        el.addEventListener('click', () => {
          const item = hits[idx];
          searchDropdown.classList.remove('open');
          searchInput.value = '';
          if (item.action === 'intranet') {
            openIntranet();
          } else {
            navigateTo(item.view, item.ouv);
          }
        });
      });
    }
    searchDropdown.classList.add('open');
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-box')) {
      searchDropdown.classList.remove('open');
    }
  });

  // ==========================================================================
  // OUVIDORIA
  // ==========================================================================
  function selecionarTipoOuvidoria(tipo) {
    tipoOuvidoriaAtual = tipo;
    document.querySelectorAll('.ouv-type-card').forEach(c => {
      c.classList.toggle('selected', c.getAttribute('data-type') === tipo);
    });
    document.getElementById('ouvFormTitle').textContent = 'Registrar Manifestação — ' + tipo;
  }

  document.querySelectorAll('.ouv-type-card').forEach(card => {
    card.addEventListener('click', () => selecionarTipoOuvidoria(card.getAttribute('data-type')));
  });

  const chkAnonimo = document.getElementById('ouvAnonimo');
  chkAnonimo.addEventListener('change', () => {
    const anon = chkAnonimo.checked;
    document.getElementById('grpOuvNome').style.display = anon ? 'none' : 'flex';
    document.getElementById('grpOuvContato').style.display = anon ? 'none' : 'flex';
  });

  function gerarProtocolo() {
    const ano = new Date().getFullYear();
    const rand = String(Math.floor(100000 + Math.random() * 900000));
    return `GCM-VAL-${ano}-${rand}`;
  }

  function renderListaProtocolos() {
    const box = document.getElementById('listaProtocolosLocais');
    const lista = getRegistros(STORAGE_KEY_OUV);
    if (!lista.length) {
      box.innerHTML = 'Nenhuma manifestação registrada neste dispositivo ainda.';
      return;
    }
    box.innerHTML = lista.slice(0, 5).map(r => `
      <div style="padding:9px 0; border-bottom:1px solid #eef2f6;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <strong style="color:#0f2634;">${r.protocolo}</strong>
          <span class="badge-status badge-verde">${r.status}</span>
        </div>
        <div style="font-size:12px; color:#526071; margin-top:2px;">${r.tipo} &bull; ${r.assunto}</div>
        <div style="font-size:11px; color:#94a3b8;">${r.dataHora}</div>
      </div>
    `).join('');
  }

  document.getElementById('formOuvidoria').addEventListener('submit', (e) => {
    e.preventDefault();
    const anon = chkAnonimo.checked;
    const nome = anon ? 'Anônimo / Sigiloso' : (document.getElementById('ouvNome').value.trim() || 'Não informado');
    const contato = anon ? 'Sigiloso' : (document.getElementById('ouvContato').value.trim() || 'Não informado');
    const assunto = document.getElementById('ouvAssunto').value;
    const bairro = document.getElementById('ouvBairro').value.trim() || 'Valparaíso de Goiás';
    const descricao = document.getElementById('ouvDescricao').value.trim();

    if (!assunto || !descricao) {
      showToast('Preencha o assunto e a descrição da manifestação.');
      return;
    }

    const protocolo = gerarProtocolo();
    const agora = new Date().toLocaleString('pt-BR');
    const registro = {
      protocolo,
      tipo: tipoOuvidoriaAtual,
      anonimo: anon,
      nome,
      contato,
      assunto,
      bairro,
      descricao,
      dataHora: agora,
      status: 'Recebido'
    };

    const lista = getRegistros(STORAGE_KEY_OUV);
    lista.unshift(registro);
    saveRegistros(STORAGE_KEY_OUV, lista);

    document.getElementById('protocoloGerado').textContent = protocolo;
    document.getElementById('protocoloBox').classList.add('show');
    document.getElementById('formOuvidoria').reset();
    document.getElementById('grpOuvNome').style.display = 'flex';
    document.getElementById('grpOuvContato').style.display = 'flex';
    renderListaProtocolos();
    showToast('Protocolo gerado: ' + protocolo);
  });

  document.getElementById('btnConsultarProtocolo').addEventListener('click', () => {
    const num = document.getElementById('consultaProtocoloInput').value.trim().toUpperCase();
    const out = document.getElementById('consultaProtocoloResultado');
    if (!num) {
      out.innerHTML = '<span style="color:#dc2626;">Digite o número do protocolo para consultar.</span>';
      return;
    }
    const lista = getRegistros(STORAGE_KEY_OUV);
    const achado = lista.find(r => r.protocolo.toUpperCase() === num);
    if (!achado) {
      out.innerHTML = '<div style="padding:10px; background:#fef2f2; border:1px solid #fecaca; border-radius:6px; color:#991b1b;">Protocolo não encontrado nos registros locais deste dispositivo.</div>';
      return;
    }
    out.innerHTML = `
      <div style="padding:12px; background:#f0fdf4; border:1px solid #86efac; border-radius:8px;">
        <strong>${achado.protocolo}</strong> &mdash; <span class="badge-status badge-verde">${achado.status}</span><br/>
        <small><strong>Tipo:</strong> ${achado.tipo} | <strong>Assunto:</strong> ${achado.assunto}</small><br/>
        <small><strong>Registrado em:</strong> ${achado.dataHora}</small>
      </div>
    `;
  });

  // ==========================================================================
  // MODAL: RECLAMAR UM ERRO
  // ==========================================================================
  const modalErro = document.getElementById('modalErro');
  function openModalErro() { modalErro.classList.add('open'); }
  function closeModalErro() { modalErro.classList.remove('open'); }

  document.getElementById('btnReclamarErro').addEventListener('click', openModalErro);
  document.getElementById('btnCloseModalErro').addEventListener('click', closeModalErro);
  document.getElementById('btnCancelarErro').addEventListener('click', closeModalErro);
  modalErro.addEventListener('click', (e) => { if (e.target === modalErro) closeModalErro(); });

  document.getElementById('formErroPortal').addEventListener('submit', (e) => {
    e.preventDefault();
    const pagina = document.getElementById('erroPagina').value.trim();
    const detalhes = document.getElementById('erroDetalhes').value.trim();
    const erros = getRegistros(STORAGE_KEY_ERROS);
    erros.unshift({ pagina, detalhes, dataHora: new Date().toLocaleString('pt-BR') });
    saveRegistros(STORAGE_KEY_ERROS, erros);
    document.getElementById('formErroPortal').reset();
    closeModalErro();
    showToast('Relato de erro registrado. Obrigado pela colaboração!');
  });

  // ==========================================================================
  // TELA DE LOGIN DA INTRANET (TEMA BRANCO — SOMENTE TELA DE LOGIN)
  // ==========================================================================
  const intranetScreen = document.getElementById('intranetScreen');
  const intranetFeedback = document.getElementById('intranetFeedback');

  function openIntranet() {
    closeMegaMenu();
    intranetFeedback.classList.remove('show');
    intranetScreen.classList.add('open');
    intranetScreen.setAttribute('aria-hidden', 'false');
    setTimeout(() => document.getElementById('loginUsuario').focus(), 100);
  }

  function closeIntranet() {
    intranetScreen.classList.remove('open');
    intranetScreen.setAttribute('aria-hidden', 'true');
  }

  document.getElementById('btnOpenIntranet').addEventListener('click', openIntranet);
  document.getElementById('btnSideIntranet').addEventListener('click', openIntranet);
  document.getElementById('btnHeroIntranet').addEventListener('click', openIntranet);
  document.getElementById('btnMegaIntranet').addEventListener('click', openIntranet);
  document.getElementById('btnFooterIntranet').addEventListener('click', openIntranet);
  document.getElementById('btnCloseIntranet').addEventListener('click', closeIntranet);

  document.getElementById('formLoginIntranet').addEventListener('submit', (e) => {
    e.preventDefault();
    intranetFeedback.classList.add('show');
    showToast('Módulos internos da Intranet serão conectados na próxima etapa.');
  });

  // ==========================================================================
  // PWA: REGISTRO DO SERVICE WORKER E BOTÃO "INSTALAR APP"
  // ==========================================================================
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  const btnInstall = document.getElementById('btnInstallApp');
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    btnInstall.style.display = 'inline-flex';
  });

  btnInstall.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    btnInstall.style.display = 'none';
  });

  // Carrega dados salvos do Electron (se rodando no PC .exe)
  if (window.portalAPI && typeof window.portalAPI.carregarDados === 'function') {
    window.portalAPI.carregarDados().then((d) => {
      if (d && Array.isArray(d.ouvidoria) && !getRegistros(STORAGE_KEY_OUV).length) {
        localStorage.setItem(STORAGE_KEY_OUV, JSON.stringify(d.ouvidoria));
        renderListaProtocolos();
      }
    }).catch(() => {});
  }

  renderListaProtocolos();
})();
