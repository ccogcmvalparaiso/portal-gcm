/* ==========================================================================
   PORTAL OFICIAL — GCM VALPARAÍSO DE GOIÁS (v3.0)
   Carrossel (5 Últimas Notícias), Aba Notícias, Ouvidoria (Anexos + PDF),
   Acessibilidade, Barra Lateral Retrátil e Login Limpo (Matrícula e Senha)
   ========================================================================== */

(function () {
  'use strict';

  const Bridge = window.GCMIntranetBridge;
  let cmsData = Bridge.carregarCMS();
  let tipoOuvidoriaAtual = 'Solicitação';
  let anexosPendentes = [];
  let ultimoProtocoloRegistrado = null;
  let slideAtual = 0;
  let timerCarrossel = null;
  let fontScale = 1;
  let deferredInstallPrompt = null;

  const SEARCH_INDEX = [
    { titulo: 'Página Inicial — Apresentação GCM', cat: 'Início', view: 'inicio', keys: 'inicio home apresentacao guarda valparaiso 153' },
    { titulo: 'Notícias da Guarda Civil Municipal', cat: 'Notícias', view: 'noticias', keys: 'noticias materias comunicados fotos operacoes' },
    { titulo: 'Ouvidoria — Solicitação', cat: 'Ouvidoria', view: 'ouvidoria', ouv: 'Solicitação', keys: 'ouvidoria solicitacao pedir atendimento protocolo pdf anexo' },
    { titulo: 'Ouvidoria — Elogios', cat: 'Ouvidoria', view: 'ouvidoria', ouv: 'Elogio', keys: 'ouvidoria elogios elogiar guarda atendimento' },
    { titulo: 'Ouvidoria — Sugestões', cat: 'Ouvidoria', view: 'ouvidoria', ouv: 'Sugestão', keys: 'ouvidoria sugestoes sugestao melhoria' },
    { titulo: 'Ouvidoria — Reclamações', cat: 'Ouvidoria', view: 'ouvidoria', ouv: 'Reclamação', keys: 'ouvidoria reclamacoes reclamar problema' },
    { titulo: 'Ouvidoria — Denúncias', cat: 'Ouvidoria', view: 'ouvidoria', ouv: 'Denúncia', keys: 'ouvidoria denuncias denunciar anonimo sigilo corregedoria pdf anexo' },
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
    { titulo: 'Acesso do Servidor — Intranet', cat: 'Intranet', action: 'intranet', keys: 'intranet login servidor guarda matricula senha' }
  ];

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatBytes(bytes) {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  }

  function showToast(msg) {
    const el = document.getElementById('toastBox');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 3600);
  }

  // ==========================================================================
  // ACESSIBILIDADE (ALTO CONTRASTE + TAMANHO DA FONTE)
  // ==========================================================================
  document.getElementById('btnContrast') && document.getElementById('btnContrast').addEventListener('click', () => {
    document.body.classList.toggle('high-contrast');
  });

  function aplicarEscalaFonte() {
    document.documentElement.style.setProperty('--font-scale', String(fontScale));
  }

  document.getElementById('btnFontInc') && document.getElementById('btnFontInc').addEventListener('click', () => {
    fontScale = Math.min(1.25, +(fontScale + 0.08).toFixed(2));
    aplicarEscalaFonte();
  });

  document.getElementById('btnFontDec') && document.getElementById('btnFontDec').addEventListener('click', () => {
    fontScale = Math.max(0.85, +(fontScale - 0.08).toFixed(2));
    aplicarEscalaFonte();
  });

  document.getElementById('btnFontReset') && document.getElementById('btnFontReset').addEventListener('click', () => {
    fontScale = 1;
    aplicarEscalaFonte();
  });

  // ==========================================================================
  // NOTÍCIAS: CARROSSEL (5 ÚLTIMAS NO INÍCIO) + ABA NOTÍCIAS + LEITOR COMPLETO
  // ==========================================================================
  function getNoticiasDestaque() {
    const todas = cmsData.noticias || [];
    // 4 mini-notícias em grade 2x2 logo abaixo do carrossel (padrão Prefeitura de Valparaíso)
    const miniGrid = document.getElementById('homeMiniNewsGrid');
    if (miniGrid) {
      miniGrid.innerHTML = todas.slice(1, 5).map(n => `
        <div class="mini-news-card" data-noticia-id="${escapeHtml(n.id)}">
          <img class="mini-news-thumb" src="${escapeHtml(n.imagem || './noticia-1.jpg')}" alt="${escapeHtml(n.titulo)}" />
          <div class="mini-news-info">
            <span class="mini-news-cat">${escapeHtml(n.categoria)} &bull; ${escapeHtml(n.dataPublicacao)}</span>
            <h3>${escapeHtml(n.titulo)}</h3>
          </div>
        </div>
      `).join('');
      miniGrid.querySelectorAll('.mini-news-card').forEach(el => {
        el.addEventListener('click', () => abrirNoticia(el.getAttribute('data-noticia-id')));
      });
    }

    return todas.slice(0, Bridge.MAX_DESTAQUES_HOME || 5);
  }

  function abrirNoticia(noticiaId) {
    const todas = cmsData.noticias || [];
    const n = todas.find(item => item.id === noticiaId);
    if (!n) return;

    const box = document.getElementById('articleDetalheBox');
    const paragrafos = Array.isArray(n.conteudo) ? n.conteudo : [String(n.conteudo || '')];
    box.innerHTML = `
      <img class="article-cover" src="${escapeHtml(n.imagem || './noticia-1.jpg')}" alt="${escapeHtml(n.titulo)}" />
      <div class="article-content">
        <div class="article-meta">
          <span class="badge-status badge-azul">${escapeHtml(n.categoria)}</span>
          <span><strong>Publicado em:</strong> ${escapeHtml(n.dataPublicacao)}</span>
          <span><strong>Responsável:</strong> ${escapeHtml(n.autor)}</span>
        </div>
        <h2>${escapeHtml(n.titulo)}</h2>
        <div class="article-subtitle">${escapeHtml(n.subtitulo)}</div>
        <div class="article-body">
          ${paragrafos.map(p => `<p>${escapeHtml(p)}</p>`).join('')}
        </div>
      </div>
    `;
    navigateTo('noticia-detalhe');
  }

  function renderCarrossel() {
    const destaques = getNoticiasDestaque();
    const track = document.getElementById('carouselTrack');
    const dots = document.getElementById('carouselDots');
    if (!track || !dots || !destaques.length) return;

    slideAtual = Math.min(slideAtual, destaques.length - 1);

    track.innerHTML = destaques.map((n, idx) => `
      <div class="carousel-slide ${idx === slideAtual ? 'active' : ''}" data-noticia-id="${escapeHtml(n.id)}">
        <img src="${escapeHtml(n.imagem || './noticia-1.jpg')}" alt="${escapeHtml(n.titulo)}" />
        <div class="carousel-overlay">
          <span class="carousel-tag">${escapeHtml(n.categoria)} &bull; ${escapeHtml(n.dataPublicacao)}</span>
          <h2>${escapeHtml(n.titulo)}</h2>
          <p>${escapeHtml(n.subtitulo)}</p>
        </div>
      </div>
    `).join('');

    dots.innerHTML = destaques.map((_, idx) => `
      <button class="carousel-dot ${idx === slideAtual ? 'active' : ''}" data-slide-idx="${idx}" aria-label="Ir para destaque ${idx + 1}"></button>
    `).join('');

    track.querySelectorAll('.carousel-slide').forEach(el => {
      el.addEventListener('click', () => abrirNoticia(el.getAttribute('data-noticia-id')));
    });

    dots.querySelectorAll('.carousel-dot').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        irParaSlide(Number(btn.getAttribute('data-slide-idx')));
      });
    });

    iniciarRotacaoCarrossel();
  }

  function irParaSlide(idx) {
    const destaques = getNoticiasDestaque();
    if (!destaques.length) return;
    slideAtual = (idx + destaques.length) % destaques.length;
    document.querySelectorAll('#carouselTrack .carousel-slide').forEach((s, i) => {
      s.classList.toggle('active', i === slideAtual);
    });
    document.querySelectorAll('#carouselDots .carousel-dot').forEach((d, i) => {
      d.classList.toggle('active', i === slideAtual);
    });
  }

  function iniciarRotacaoCarrossel() {
    clearInterval(timerCarrossel);
    timerCarrossel = setInterval(() => irParaSlide(slideAtual + 1), 6500);
  }

  document.getElementById('btnCarouselPrev').addEventListener('click', (e) => {
    e.stopPropagation();
    irParaSlide(slideAtual - 1);
    iniciarRotacaoCarrossel();
  });

  document.getElementById('btnCarouselNext').addEventListener('click', (e) => {
    e.stopPropagation();
    irParaSlide(slideAtual + 1);
    iniciarRotacaoCarrossel();
  });

  function criarCardNoticiaHtml(n) {
    return `
      <div class="news-card" data-noticia-id="${escapeHtml(n.id)}">
        <img class="news-card-img" src="${escapeHtml(n.imagem || './noticia-1.jpg')}" alt="${escapeHtml(n.titulo)}" />
        <div class="news-card-body">
          <div class="news-card-meta">
            <span class="badge-status badge-azul">${escapeHtml(n.categoria)}</span>
            <span>${escapeHtml(n.dataPublicacao)}</span>
          </div>
          <h3>${escapeHtml(n.titulo)}</h3>
          <p>${escapeHtml(n.subtitulo)}</p>
          <span class="card-link">Ler notícia completa &rarr;</span>
        </div>
      </div>
    `;
  }

  function renderGridsNoticias() {
    // 3 cards mais recentes no Início
    const homeGrid = document.getElementById('homeNewsGrid');
    const todas = cmsData.noticias || [];
    if (homeGrid) {
      homeGrid.innerHTML = todas.slice(0, 3).map(criarCardNoticiaHtml).join('');
      homeGrid.querySelectorAll('.news-card').forEach(el => {
        el.addEventListener('click', () => abrirNoticia(el.getAttribute('data-noticia-id')));
      });
    }

    // Todas as notícias registradas na aba Notícias (com filtro)
    const filtroTexto = normalizar((document.getElementById('filtroNoticiasInput') || {}).value || '');
    const filtroCat = (document.getElementById('filtroNoticiasCat') || {}).value || '';
    const filtradas = todas.filter(n => {
      const matchCat = !filtroCat || n.categoria === filtroCat;
      const matchTxt = !filtroTexto ||
        normalizar(n.titulo).includes(filtroTexto) ||
        normalizar(n.subtitulo).includes(filtroTexto) ||
        normalizar(n.categoria).includes(filtroTexto);
      return matchCat && matchTxt;
    });

    const todasGrid = document.getElementById('todasNoticiasGrid');
    if (todasGrid) {
      if (!filtradas.length) {
        todasGrid.innerHTML = '<div class="panel-box"><p>Nenhuma notícia localizada para o filtro informado.</p></div>';
      } else {
        todasGrid.innerHTML = filtradas.map(criarCardNoticiaHtml).join('');
        todasGrid.querySelectorAll('.news-card').forEach(el => {
          el.addEventListener('click', () => abrirNoticia(el.getAttribute('data-noticia-id')));
        });
      }
    }
  }

  document.getElementById('filtroNoticiasInput').addEventListener('input', renderGridsNoticias);
  document.getElementById('filtroNoticiasCat').addEventListener('change', renderGridsNoticias);

  // ==========================================================================
  // RENDERIZAÇÃO DINÂMICA DAS TABELAS (CMS)
  // ==========================================================================
  function renderConteudoCMS() {
    renderCarrossel();
    renderGridsNoticias();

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

    renderListaProtocolos();
  }

  // ==========================================================================
  // BARRA LATERAL RETRÁTIL E MEGA-MENU
  // ==========================================================================
  const sidebarDrawer = document.getElementById('sidebarDrawer');
  const sidebarBackdrop = document.getElementById('sidebarBackdrop');
  const megaOverlay = document.getElementById('megaMenuOverlay');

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
    if (sidebarDrawer.classList.contains('open')) closeSidebar();
    else openSidebar();
  }

  function toggleMegaMenu() {
    closeSidebar();
    megaOverlay.classList.toggle('open');
  }

  function closeMegaMenu() {
    megaOverlay.classList.remove('open');
  }

  document.getElementById('btnToggleSidebar').addEventListener('click', toggleSidebar);
  document.getElementById('btnCloseSidebar').addEventListener('click', closeSidebar);
  sidebarBackdrop.addEventListener('click', closeSidebar);
  document.getElementById('btnToggleMegaMenu').addEventListener('click', toggleMegaMenu);
  document.getElementById('btnCloseMegaMenu').addEventListener('click', closeMegaMenu);
  megaOverlay.addEventListener('click', (e) => { if (e.target === megaOverlay) closeMegaMenu(); });

  // ==========================================================================
  // NAVEGAÇÃO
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
    btn.addEventListener('click', () => ativarSubtabPlanejamento(btn.getAttribute('data-subtab-target')));
  });

  function navigateTo(viewId, ouvType, subtabId) {
    document.querySelectorAll('.view-section').forEach(sec => sec.classList.remove('active'));
    const target = document.getElementById('view-' + viewId);
    if (target) target.classList.add('active');
    else document.getElementById('view-inicio').classList.add('active');

    document.querySelectorAll('.sidebar-item[data-view]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-view') === viewId);
    });

    if (viewId === 'ouvidoria' && ouvType && ouvType !== 'inicio') {
      selecionarTipoOuvidoria(ouvType);
    }
    if (viewId === 'planejamento' && subtabId) {
      ativarSubtabPlanejamento(subtabId);
    }

    closeSidebar();
    closeMegaMenu();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  document.querySelectorAll('[data-view]').forEach(el => {
    el.addEventListener('click', () => navigateTo(el.getAttribute('data-view'), null, el.getAttribute('data-subtab')));
  });

  document.querySelectorAll('[data-nav]').forEach(el => {
    el.addEventListener('click', () => navigateTo(el.getAttribute('data-nav'), el.getAttribute('data-ouv'), el.getAttribute('data-subtab')));
  });

  document.getElementById('brandHomeBtn').addEventListener('click', () => navigateTo('inicio'));

  // ==========================================================================
  // BUSCA NO PORTAL (INCLUI NOTÍCIAS)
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

    const newsHits = (cmsData.noticias || [])
      .filter(n => normalizar(n.titulo).includes(q) || normalizar(n.subtitulo).includes(q))
      .map(n => ({ titulo: n.titulo, cat: 'Notícia — ' + n.dataPublicacao, noticiaId: n.id }));

    const staticHits = SEARCH_INDEX.filter(item =>
      normalizar(item.titulo).includes(q) ||
      normalizar(item.cat).includes(q) ||
      normalizar(item.keys).includes(q)
    );

    const hits = newsHits.concat(staticHits).slice(0, 10);

    if (!hits.length) {
      searchDropdown.innerHTML = '<div class="search-result-item"><strong>Nenhum resultado encontrado</strong><span>Tente buscar por notícias, ouvidoria, licitações ou plano estratégico.</span></div>';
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
          if (item.noticiaId) abrirNoticia(item.noticiaId);
          else if (item.action === 'intranet') openIntranet();
          else navigateTo(item.view, item.ouv, item.subtab);
        });
      });
    }
    searchDropdown.classList.add('open');
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-box')) searchDropdown.classList.remove('open');
  });

  // ==========================================================================
  // OUVIDORIA: ANEXOS (PDF, FOTOS, IMAGENS, VÍDEOS) + COMPROVANTE PDF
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

  // Upload de múltiplos arquivos
  const dropzone = document.getElementById('uploadDropzone');
  const fileInput = document.getElementById('ouvAnexosInput');

  dropzone.addEventListener('click', () => fileInput.click());

  function renderAnexosPendentes() {
    const list = document.getElementById('ouvAnexosList');
    if (!anexosPendentes.length) {
      list.innerHTML = '';
      return;
    }
    list.innerHTML = anexosPendentes.map((arq, i) => `
      <div class="attachment-item">
        <div>
          <strong>${escapeHtml(arq.nome)}</strong>
          <span style="color:#64748b; margin-left:6px;">(${escapeHtml(arq.tipoLabel)} &bull; ${escapeHtml(arq.tamanho)})</span>
        </div>
        <button type="button" class="attachment-remove" data-rm-anexo="${i}">Remover</button>
      </div>
    `).join('');

    list.querySelectorAll('[data-rm-anexo]').forEach(btn => {
      btn.addEventListener('click', () => {
        anexosPendentes.splice(Number(btn.getAttribute('data-rm-anexo')), 1);
        renderAnexosPendentes();
      });
    });
  }

  fileInput.addEventListener('change', () => {
    const files = Array.from(fileInput.files || []);
    files.forEach(f => {
      let tipoLabel = 'Documento';
      if (f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')) tipoLabel = 'PDF';
      else if (f.type.startsWith('image/')) tipoLabel = 'Imagem';
      else if (f.type.startsWith('video/')) tipoLabel = 'Vídeo';

      anexosPendentes.push({
        nome: f.name,
        mime: f.type || 'application/octet-stream',
        tipoLabel: tipoLabel,
        tamanho: formatBytes(f.size)
      });
    });
    fileInput.value = '';
    renderAnexosPendentes();
  });

  document.getElementById('btnLimparOuv').addEventListener('click', () => {
    anexosPendentes = [];
    renderAnexosPendentes();
  });

  function gerarProtocolo() {
    const ano = new Date().getFullYear();
    const rand = String(Math.floor(100000 + Math.random() * 900000));
    return `GCM-VAL-${ano}-${rand}`;
  }

  // Monta HTML oficial A4 para o Comprovante de Protocolo em PDF
  function montarHtmlComprovantePdf(reg) {
    const listaAnexosHtml = (reg.anexos && reg.anexos.length)
      ? `<ul style="margin:6px 0 0 18px; padding:0;">${reg.anexos.map(a => `<li>${escapeHtml(a.nome)} (${escapeHtml(a.tipoLabel)} — ${escapeHtml(a.tamanho)})</li>`).join('')}</ul>`
      : 'Nenhum arquivo anexado.';

    return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8" />
<title>Comprovante de Protocolo — ${escapeHtml(reg.protocolo)}</title>
<style>
  @page { size: A4 portrait; margin: 18mm 18mm 18mm 18mm; }
  body { font-family: Arial, Helvetica, sans-serif; color: #111111; font-size: 12pt; line-height: 1.5; margin: 0; padding: 0; }
  .header { display: flex; align-items: center; gap: 16px; border-bottom: 2px solid #12314a; padding-bottom: 12px; margin-bottom: 18px; }
  .header img { width: 64px; height: 64px; object-fit: contain; }
  .header h1 { font-size: 14pt; margin: 0; color: #12314a; text-transform: uppercase; }
  .header p { font-size: 10pt; margin: 2px 0 0; color: #334155; }
  .proto-banner { background: #f1f5f9; border: 1.5px solid #12314a; padding: 12px 16px; margin-bottom: 18px; }
  .proto-banner span { font-size: 9.5pt; text-transform: uppercase; color: #475569; display: block; }
  .proto-banner strong { font-size: 16pt; color: #12314a; letter-spacing: 0.6px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 10.5pt; }
  th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; vertical-align: top; }
  th { background: #f8fafc; width: 28%; color: #12314a; }
  .relato-box { border: 1px solid #cbd5e1; padding: 12px; margin-bottom: 16px; text-align: justify; font-size: 11pt; }
  .legal { font-size: 9.5pt; color: #334155; text-align: justify; border-top: 1px solid #cbd5e1; padding-top: 12px; margin-top: 18px; }
  .footer { margin-top: 24px; font-size: 9pt; color: #64748b; text-align: center; }
</style>
</head>
<body>
  <div class="header">
    <img src="__LOGO__" alt="Brasão GCM Valparaíso de Goiás" />
    <div>
      <h1>Prefeitura Municipal de Valparaíso de Goiás</h1>
      <p>Guarda Civil Municipal — Ouvidoria Cidadã<br/>Comprovante Oficial de Registro de Manifestação</p>
    </div>
  </div>

  <div class="proto-banner">
    <span>Número do Protocolo Oficial</span>
    <strong>${escapeHtml(reg.protocolo)}</strong>
  </div>

  <table>
    <tr><th>Tipo de Manifestação</th><td><strong>${escapeHtml(reg.tipo)}</strong></td></tr>
    <tr><th>Situação Atual</th><td>${escapeHtml(reg.status)}</td></tr>
    <tr><th>Data e Hora do Registro</th><td>${escapeHtml(reg.dataHora)}</td></tr>
    <tr><th>Manifestante</th><td>${escapeHtml(reg.nome)}</td></tr>
    <tr><th>Contato</th><td>${escapeHtml(reg.contato)}</td></tr>
    <tr><th>Assunto / Setor</th><td>${escapeHtml(reg.assunto)}</td></tr>
    <tr><th>Bairro / Localidade</th><td>${escapeHtml(reg.bairro)}</td></tr>
    <tr><th>Arquivos Anexados</th><td>${listaAnexosHtml}</td></tr>
  </table>

  <div style="font-weight:bold; color:#12314a; margin-bottom:6px; font-size:11pt;">Relato Registrado:</div>
  <div class="relato-box">${escapeHtml(reg.descricao).replace(/\n/g, '<br/>')}</div>

  <div class="legal">
    Certificamos que a manifestação acima descrita foi devidamente registrada no sistema de Ouvidoria da Guarda Civil Municipal de Valparaíso de Goiás sob o protocolo <strong>${escapeHtml(reg.protocolo)}</strong>. O tratamento e a resposta oficial obedecem aos prazos estabelecidos pela Lei Federal nº 13.460/2017 e pela Lei Federal nº 12.527/2011 (Lei de Acesso à Informação), assegurando-se o sigilo da identidade do manifestante quando requerido.
  </div>

  <div class="footer">
    Documento gerado eletronicamente pelo Portal Oficial da Guarda Civil Municipal de Valparaíso de Goiás — Emergência 153.
  </div>
</body>
</html>`;
  }

  async function baixarComprovantePdf(reg) {
    if (!reg) return;
    const htmlBase = montarHtmlComprovantePdf(reg);
    const nomePdf = `Protocolo-Ouvidoria-${reg.protocolo}.pdf`;

    // Se rodando no executável Electron (.exe), gera PDF nativo direto
    if (window.portalAPI && typeof window.portalAPI.salvarRelatorioPdf === 'function') {
      const res = await window.portalAPI.salvarRelatorioPdf(htmlBase, nomePdf, false);
      if (res && res.ok) {
        showToast('Comprovante em PDF salvo com sucesso.');
      } else if (!res || !res.cancelado) {
        showToast('Não foi possível salvar o PDF.');
      }
      return;
    }

    // No navegador (GitHub Pages / celular), abre documento A4 pronto para Salvar em PDF
    const logoUrl = new URL('./logo.png', window.location.href).href;
    const htmlWeb = htmlBase.replace(/__LOGO__/g, logoUrl);
    const win = window.open('', '_blank');
    if (!win) {
      showToast('Permita pop-ups no navegador para gerar o comprovante em PDF.');
      return;
    }
    win.document.open();
    win.document.write(htmlWeb + '<script>window.onload=function(){setTimeout(function(){window.print();},350);};<\/script>');
    win.document.close();
  }

  function renderListaProtocolos() {
    const box = document.getElementById('listaProtocolosLocais');
    const lista = cmsData.ouvidoria_manifestacoes || [];
    if (!lista.length) {
      box.innerHTML = 'Nenhuma manifestação registrada neste dispositivo.';
      return;
    }
    box.innerHTML = lista.slice(0, 5).map(r => `
      <div style="padding:10px 0; border-bottom:1px solid #eef2f6;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <strong style="color:#12314a;">${escapeHtml(r.protocolo)}</strong>
          <span class="badge-status badge-verde">${escapeHtml(r.status)}</span>
        </div>
        <div style="font-size:12px; color:#4b5a6b; margin-top:2px;">${escapeHtml(r.tipo)} &bull; ${escapeHtml(r.assunto)}</div>
        <div style="font-size:11px; color:#64748b; margin-top:2px;">Anexos: ${(r.anexos || []).length} &bull; ${escapeHtml(r.dataHora)}</div>
        <button type="button" class="btn btn-outline" data-pdf-proto="${escapeHtml(r.protocolo)}" style="height:28px; font-size:11.5px; margin-top:6px; padding:0 10px;">Baixar PDF</button>
      </div>
    `).join('');

    box.querySelectorAll('[data-pdf-proto]').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = btn.getAttribute('data-pdf-proto');
        const reg = (cmsData.ouvidoria_manifestacoes || []).find(x => x.protocolo === p);
        if (reg) baixarComprovantePdf(reg);
      });
    });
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
    const registro = {
      protocolo: protocolo,
      tipo: tipoOuvidoriaAtual,
      anonimo: anon,
      nome: nome,
      contato: contato,
      assunto: assunto,
      bairro: bairro,
      descricao: descricao,
      anexos: anexosPendentes.slice(),
      dataHora: new Date().toLocaleString('pt-BR'),
      status: 'Registrado'
    };

    cmsData.ouvidoria_manifestacoes.unshift(registro);
    Bridge.salvarCMS(cmsData);
    ultimoProtocoloRegistrado = registro;

    document.getElementById('protocoloGerado').textContent = protocolo;
    document.getElementById('protocoloBox').classList.add('show');
    document.getElementById('formOuvidoria').reset();
    document.getElementById('grpOuvNome').style.display = 'flex';
    document.getElementById('grpOuvContato').style.display = 'flex';
    anexosPendentes = [];
    renderAnexosPendentes();
    renderListaProtocolos();
    showToast('Protocolo registrado: ' + protocolo);
  });

  document.getElementById('btnBaixarPdfProtocolo').addEventListener('click', () => {
    if (ultimoProtocoloRegistrado) baixarComprovantePdf(ultimoProtocoloRegistrado);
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
        <small><strong>Anexos:</strong> ${(achado.anexos || []).length} | <strong>Registrado em:</strong> ${escapeHtml(achado.dataHora)}</small><br/>
        <button type="button" class="btn btn-verde" id="btnConsultaPdf" style="height:30px; font-size:12px; margin-top:8px;">Baixar Comprovante em PDF</button>
      </div>
    `;
    document.getElementById('btnConsultaPdf').addEventListener('click', () => baixarComprovantePdf(achado));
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
  // TELA DE LOGIN DA INTRANET (APENAS MATRÍCULA/LOGIN E SENHA)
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
  const btnQuickInt = document.getElementById('btnQuickIntranet'); if (btnQuickInt) btnQuickInt.addEventListener('click', openIntranet);
  document.getElementById('btnMegaIntranet').addEventListener('click', openIntranet);
  document.getElementById('btnFooterIntranet').addEventListener('click', openIntranet);
  document.getElementById('btnCloseIntranet').addEventListener('click', closeIntranet);

  document.getElementById('formLoginIntranet').addEventListener('submit', (e) => {
    e.preventDefault();
    intranetFeedback.classList.add('show');
    showToast('A autenticação interna dos servidores será vinculada na próxima etapa.');
  });

  // ==========================================================================
  // PWA RESTRITO À ÁREA DO SERVIDOR (NUNCA EXIBIDO NA ÁREA PÚBLICA)
  // ==========================================================================
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  const btnInstallServidor = document.getElementById('btnInstallAppServidor');
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (btnInstallServidor) btnInstallServidor.style.display = 'inline-flex';
  });

  if (btnInstallServidor) {
    btnInstallServidor.addEventListener('click', async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      btnInstallServidor.style.display = 'none';
    });
  }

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
