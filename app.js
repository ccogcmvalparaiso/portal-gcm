/* ==========================================================================
   PORTAL OFICIAL — GCM VALPARAISO DE GOIAS (v2.0)
   Logica de Navegacao, Barra Lateral Retratil, Mega-Menu, Busca, Ouvidoria,
   Renderizacao Dinamica Integrada a Intranet (CMS) e PWA
   ========================================================================== */

(function () {
  'use strict';

  const Bridge = window.GCMIntranetBridge;
  let cmsData = Bridge.carregarCMS();
  let tipoOuvidoriaAtual = 'Solicitação';
  let deferredInstallPrompt = null;

  const SEARCH_INDEX = [
    { titulo: 'Página Inicial — Apresentação GCM', cat: 'Início', view: 'inicio', keys: 'inicio home apresentacao guarda valparaiso 153' },
    { titulo: 'Ouvidoria — Solicitação', cat: 'Ouvidoria', view: 'ouvidoria', ouv: 'Solicitação', keys: 'ouvidoria solicitacao pedir atendimento protocolo' },
    { titulo: 'Ouvidoria — Elogios', cat: 'Ouvidoria', view: 'ouvidoria', ouv: 'Elogio', keys: 'ouvidoria elogios elogiar guarda atendimento' },
    { titulo: 'Ouvidoria — Sugestões', cat: 'Ouvidoria', view: 'ouvidoria', ouv: 'Sugestão', keys: 'ouvidoria sugestoes sugestao melhoria' },
    { titulo: 'Ouvidoria — Reclamações', cat: 'Ouvidoria', view: 'ouvidoria', ouv: 'Reclamação', keys: 'ouvidoria reclamacoes reclamar problema' },
    { titulo: 'Ouvidoria — Denúncias', cat: 'Ouvidoria', view: 'ouvidoria', ouv: 'Denúncia', keys: 'ouvidoria denuncias denunciar anonimo sigilo corregedoria' },
    { titulo: 'Atos Normativos — Resoluções', cat: 'Atos Normativos', view: 'atos', keys: 'atos normativos resolucoes leis 13022 estatuto portarias' },
    { titulo: 'Licitações Fracassadas e Desertas', cat: 'Licitações', view: 'licitacoes', keys: 'licitacoes fracassadas desertas compras' },
    { titulo: 'Plano de Contratações Anual (PCA)', cat: 'Licitações', view: 'licitacoes', keys: 'pca plano contratacoes anual compras' },
    { titulo: 'Sanções Administrativas', cat: 'Licitações', view: 'licitacoes', keys: 'sancoes administrativas penalidades fornecedores' },
    { titulo: 'Ordem Cronológica de Pagamentos', cat: 'Contratos', view: 'contratos', keys: 'contratos ordem cronologica pagamentos financeiro' },
    { titulo: 'Política de Privacidade (LGPD)', cat: 'LGPD e Governo Digital', view: 'lgpd', keys: 'lgpd privacidade dados pessoais politica' },
    { titulo: 'Serviços e Dados Abertos (API)', cat: 'LGPD e Governo Digital', view: 'lgpd', keys: 'governo digital servicos api dados abertos json' },
    { titulo: 'Plano Estratégico (2026–2030)', cat: 'Planejamento e Contas', view: 'planejamento', subtab: 'estrategico', keys: 'plano estrategico planejamento metas indicadores eixos cco 2026 2030' },
    { titulo: 'Relatório de Gestão ou Atividades', cat: 'Planejamento e Contas', view: 'planejamento', subtab: 'relatorio', keys: 'relatorio gestao atividades prestacao contas' },
    { titulo: 'Julgamento de Contas pelo Legislativo', cat: 'Planejamento e Contas', view: 'planejamento', subtab: 'julgamento', keys: 'julgamento contas legislativo camara tcm' },
    { titulo: 'Referências Normativas', cat: 'Outras Informações', view: 'outras', keys: 'referencias normativas constituicao susp lai' },
    { titulo: 'Glossário e Termos Técnicos', cat: 'Outras Informações', view: 'outras', keys: 'glossario termos tecnicos dicionario siglas corregedoria' },
    { titulo: 'Acesso do Servidor — Login da Intranet', cat: 'Intranet', action: 'intranet', keys: 'intranet login servidor guarda matricula senha rh corregedor ouvidor inspetoria comando' }
  ];

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg) {
    const el = document.getElementById('toastBox');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 3500);
  }

  // ==========================================================================
  // RENDERIZACAO DINAMICA DOS DADOS PUBLICADOS VIA INTRANET (CMS)
  // ==========================================================================
  function renderConteudoCMS() {
    // 1. Avisos Oficiais (Inicio)
    const boxAvisos = document.getElementById('listaAvisosOficiais');
    if (boxAvisos) {
      boxAvisos.innerHTML = (cmsData.avisos_oficiais || []).map(av => `
        <div class="panel-box">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px; flex-wrap:wrap;">
            <span class="badge-status badge-verde">${escapeHtml(av.setorResponsavel)}</span>
            <small style="color:#64748b; font-size:12px;">Publicado em ${escapeHtml(av.dataPublicacao)}</small>
          </div>
          <h3>${escapeHtml(av.titulo)}</h3>
          <p>${escapeHtml(av.resumo)}</p>
        </div>
      `).join('');
    }

    // 2. Atos Normativos
    const tbodyAtos = document.getElementById('tbodyAtosNormativos');
    if (tbodyAtos) {
      tbodyAtos.innerHTML = (cmsData.atos_normativos || []).map(a => {
        const cls = a.situacao === 'Vigente' ? 'badge-verde' : 'badge-amarelo';
        return `
          <tr>
            <td><strong>${escapeHtml(a.norma)}</strong></td>
            <td>${escapeHtml(a.ementa)}</td>
            <td>${escapeHtml(a.esfera)}</td>
            <td>${escapeHtml(a.setorResponsavel)}</td>
            <td><span class="badge-status ${cls}">${escapeHtml(a.situacao)}</span></td>
          </tr>
        `;
      }).join('');
    }

    // 3. Licitacoes
    const gridLic = document.getElementById('gridLicitacoes');
    if (gridLic) {
      gridLic.innerHTML = (cmsData.licitacoes || []).map(l => `
        <div class="panel-box">
          <h3>${escapeHtml(l.categoria)}</h3>
          <p>${escapeHtml(l.descricao)}</p>
          <p style="margin-top:10px;"><span class="badge-status ${escapeHtml(l.badge || 'badge-cinza')}">${escapeHtml(l.status)}</span></p>
        </div>
      `).join('');
    }

    // 4. Contratos
    const tbodyCont = document.getElementById('tbodyContratos');
    if (tbodyCont) {
      tbodyCont.innerHTML = (cmsData.contratos || []).map(c => `
        <tr>
          <td><strong>${escapeHtml(c.categoria)}</strong></td>
          <td>${escapeHtml(c.descricao)}</td>
          <td>${escapeHtml(c.integracao)}</td>
          <td><span class="badge-status badge-amarelo">${escapeHtml(c.status)}</span></td>
        </tr>
      `).join('');
    }

    // 5. Relatorios de Gestao
    const tbodyRel = document.getElementById('tbodyRelatoriosGestao');
    if (tbodyRel) {
      tbodyRel.innerHTML = (cmsData.relatorios_gestao || []).map(r => `
        <tr>
          <td><strong>${escapeHtml(r.titulo)}</strong></td>
          <td>${escapeHtml(r.periodo)}</td>
          <td>${escapeHtml(r.resumo)}</td>
          <td><span class="badge-status badge-amarelo">${escapeHtml(r.status)}</span></td>
        </tr>
      `).join('');
    }

    // 6. Protocolos da Ouvidoria
    renderListaProtocolos();
  }

  // ==========================================================================
  // BARRA LATERAL RETRATIL (ABRE E SOME AO CLICAR NO MENU, NOS ITENS OU FORA)
  // ==========================================================================
  const sidebarDrawer = document.getElementById('sidebarDrawer');
  const sidebarBackdrop = document.getElementById('sidebarBackdrop');

  function openSidebar() {
    closeMegaMenu();
    sidebarDrawer.classList.add('open');
    sidebarBackdrop.classList.add('open');
  }

  function closeSidebar() {
    sidebarDrawer.classList.remove('open');
    sidebarBackdrop.classList.remove('open');
  }

  function toggleSidebar() {
    if (sidebarDrawer.classList.contains('open')) {
      closeSidebar();
    } else {
      openSidebar();
    }
  }

  document.getElementById('btnToggleSidebar').addEventListener('click', toggleSidebar);
  document.getElementById('btnCloseSidebar').addEventListener('click', closeSidebar);
  sidebarBackdrop.addEventListener('click', closeSidebar);

  // ==========================================================================
  // MEGA-MENU OVERLAY
  // ==========================================================================
  const megaOverlay = document.getElementById('megaMenuOverlay');

  function toggleMegaMenu() {
    closeSidebar();
    megaOverlay.classList.toggle('open');
  }

  function closeMegaMenu() {
    megaOverlay.classList.remove('open');
  }

  document.getElementById('btnToggleMegaMenu').addEventListener('click', toggleMegaMenu);
  document.getElementById('btnCloseMegaMenu').addEventListener('click', closeMegaMenu);
  megaOverlay.addEventListener('click', (e) => {
    if (e.target === megaOverlay) closeMegaMenu();
  });

  // ==========================================================================
  // NAVEGACAO ENTRE SECOES E SUB-ABAS
  // ==========================================================================
  function ativarSubtabPlanejamento(subtabId) {
    if (!subtabId) return;
    document.querySelectorAll('#planejamentoSubtabs .subtab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-subtab-target') === subtabId);
    });
    document.querySelectorAll('#view-planejamento .subtab-panel').forEach(p => {
      p.classList.toggle('active', p.id === 'subtab-' + subtabId);
    });
  }

  document.querySelectorAll('#planejamentoSubtabs .subtab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      ativarSubtabPlanejamento(btn.getAttribute('data-subtab-target'));
    });
  });

  function navigateTo(viewId, ouvType, subtabId) {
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
    if (viewId === 'planejamento' && subtabId) {
      ativarSubtabPlanejamento(subtabId);
    }

    // Recolhe automaticamente a barra lateral e o mega-menu ao clicar em qualquer opcao
    closeSidebar();
    closeMegaMenu();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  document.querySelectorAll('[data-view]').forEach(el => {
    el.addEventListener('click', () => {
      navigateTo(el.getAttribute('data-view'), null, el.getAttribute('data-subtab'));
    });
  });

  document.querySelectorAll('[data-nav]').forEach(el => {
    el.addEventListener('click', () => {
      navigateTo(el.getAttribute('data-nav'), el.getAttribute('data-ouv'), el.getAttribute('data-subtab'));
    });
  });

  document.getElementById('brandHomeBtn').addEventListener('click', () => navigateTo('inicio'));

  // ==========================================================================
  // BUSCA NO PORTAL
  // ==========================================================================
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
      searchDropdown.innerHTML = '<div class="search-result-item"><strong>Nenhum resultado encontrado</strong><span>Tente buscar por plano estratégico, ouvidoria, contratos ou intranet.</span></div>';
    } else {
      searchDropdown.innerHTML = hits.map((h, i) => `
        <div class="search-result-item" data-hit="${i}">
          <strong>${escapeHtml(h.titulo)}</strong>
          <span>${escapeHtml(h.cat)}</span>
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
            navigateTo(item.view, item.ouv, item.subtab);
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
  // OUVIDORIA (VINCULADA A PASTA OUVIDORIA NO CMS)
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
    const lista = cmsData.ouvidoria_manifestacoes || [];
    if (!lista.length) {
      box.innerHTML = 'Nenhuma manifestação registrada neste dispositivo.';
      return;
    }
    box.innerHTML = lista.slice(0, 5).map(r => `
      <div style="padding:9px 0; border-bottom:1px solid #eef2f6;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <strong style="color:#0f2634;">${escapeHtml(r.protocolo)}</strong>
          <span class="badge-status badge-verde">${escapeHtml(r.status)}</span>
        </div>
        <div style="font-size:12px; color:#526071; margin-top:2px;">${escapeHtml(r.tipo)} &bull; ${escapeHtml(r.assunto)}</div>
        <div style="font-size:11px; color:#94a3b8;">Destino Intranet: Pasta ${escapeHtml(r.pastaDestino)} &bull; ${escapeHtml(r.dataHora)}</div>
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
      showToast('Preencha o assunto e o relato detalhado da manifestação.');
      return;
    }

    const protocolo = gerarProtocolo();
    const pastaDestino = assunto.includes('Corregedoria') ? 'Ouvidoria / Corregedoria' : 'Ouvidoria';
    const registro = {
      protocolo: protocolo,
      tipo: tipoOuvidoriaAtual,
      anonimo: anon,
      nome: nome,
      contato: contato,
      assunto: assunto,
      bairro: bairro,
      descricao: descricao,
      pastaDestino: pastaDestino,
      dataHora: new Date().toLocaleString('pt-BR'),
      status: 'Recebido'
    };

    cmsData.ouvidoria_manifestacoes.unshift(registro);
    Bridge.salvarCMS(cmsData);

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
      out.innerHTML = '<span style="color:#b91c1c;">Informe o número do protocolo para consultar.</span>';
      return;
    }
    const lista = cmsData.ouvidoria_manifestacoes || [];
    const achado = lista.find(r => r.protocolo.toUpperCase() === num);
    if (!achado) {
      out.innerHTML = '<div style="padding:10px; background:#fef2f2; border:1px solid #fecaca; border-radius:6px; color:#991b1b;">Protocolo não localizado nos registros deste dispositivo.</div>';
      return;
    }
    out.innerHTML = `
      <div style="padding:12px; background:#f0fdf4; border:1px solid #86efac; border-radius:8px;">
        <strong>${escapeHtml(achado.protocolo)}</strong> &mdash; <span class="badge-status badge-verde">${escapeHtml(achado.status)}</span><br/>
        <small><strong>Tipo:</strong> ${escapeHtml(achado.tipo)} | <strong>Assunto:</strong> ${escapeHtml(achado.assunto)}</small><br/>
        <small><strong>Encaminhamento Intranet:</strong> Pasta ${escapeHtml(achado.pastaDestino)} | ${escapeHtml(achado.dataHora)}</small>
      </div>
    `;
  });

  // ==========================================================================
  // MODAL: RECLAMAR UM ERRO NO PORTAL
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
    cmsData.erros_portal.unshift({
      pagina: pagina,
      detalhes: detalhes,
      dataHora: new Date().toLocaleString('pt-BR')
    });
    Bridge.salvarCMS(cmsData);
    document.getElementById('formErroPortal').reset();
    closeModalErro();
    showToast('Relato de erro registrado para análise técnica.');
  });

  // ==========================================================================
  // TELA DE LOGIN DA INTRANET (TEMA BRANCO + PERFIS POR SETOR)
  // ==========================================================================
  const intranetScreen = document.getElementById('intranetScreen');
  const intranetFeedback = document.getElementById('intranetFeedback');

  function openIntranet() {
    closeSidebar();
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
    const perfilCodigo = document.getElementById('loginSetor').value;
    const perfil = Bridge.PERFIS[perfilCodigo];
    const pastaNome = perfil ? (perfil.pastaExclusiva === 'todas' ? 'Acesso Geral (Todas as Pastas)' : 'Pasta ' + perfil.titulo) : 'Setor Selecionado';

    intranetFeedback.innerHTML = `
      <strong>Integração Modular em Preparação:</strong> O perfil <strong>${escapeHtml(perfil ? perfil.titulo : perfilCodigo)}</strong> está configurado com permissão restrita à <strong>${escapeHtml(pastaNome)}</strong>. Os painéis internos de edição e publicação serão conectados na próxima etapa.
    `;
    intranetFeedback.classList.add('show');
    showToast('Perfil identificado: ' + (perfil ? perfil.titulo : perfilCodigo));
  });

  // ==========================================================================
  // PWA E ELECTRON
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

  if (window.portalAPI && typeof window.portalAPI.carregarDados === 'function') {
    window.portalAPI.carregarDados().then((d) => {
      if (d && d.versaoSchema) {
        cmsData = Object.assign(cmsData, d);
        renderConteudoCMS();
      }
    }).catch(() => {});
  }

  renderConteudoCMS();
})();
