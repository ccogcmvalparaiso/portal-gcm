/* ==========================================================================
   CAMADA DE INTEGRACAO INTRANET -> PORTAL PUBLICO (CMS + RBAC)
   GCM VALPARAISO DE GOIAS — v2.0

   Finalidade:
   1. Definir a matriz de controle de acesso por setor (RBAC), garantindo que
      cada servidor acesse exclusivamente a pasta do seu setor (ex: Corregedor
      acessa somente Corregedoria; Ouvidor acessa somente Ouvidoria), alem do
      Administrador com acesso gerencial.
   2. Centralizar o repositorio de publicacoes (atos normativos, licitacoes,
      contratos, relatorios, plano estrategico, avisos e ouvidoria) para que
      toda postagem ou alteracao feita futuramente na Intranet seja refletida
      automaticamente no Portal Publico.
   ========================================================================== */

(function (global) {
  'use strict';

  const CMS_STORAGE_KEY = 'gcm_valparaiso_portal_cms_v2';

  const PERFIS_ACESSO_INTRANET = {
    administrador: {
      codigo: 'administrador',
      titulo: 'Administrador do Sistema',
      pastaExclusiva: 'todas',
      permissoes: ['gerenciar_usuarios', 'publicar_todos_setores', 'auditoria_logs', 'backup_sistema'],
      descricao: 'Controle geral de usuarios, permissoes e integracao dos modulos.'
    },
    comando: {
      codigo: 'comando',
      titulo: 'Comando Geral',
      pastaExclusiva: 'comando',
      permissoes: ['publicar_atos', 'editar_plano_estrategico', 'publicar_relatorios', 'publicar_avisos', 'visualizar_gerencial'],
      descricao: 'Gestao estrategica, atos normativos, avisos institucionais e relatorios de gestao.'
    },
    subcomando: {
      codigo: 'subcomando',
      titulo: 'Subcomando',
      pastaExclusiva: 'subcomando',
      permissoes: ['publicar_relatorios', 'publicar_avisos', 'acompanhar_operacoes'],
      descricao: 'Acompanhamento operacional, relatorios de atividades e coordenacao setorial.'
    },
    corregedor: {
      codigo: 'corregedor',
      titulo: 'Corregedoria GCM',
      pastaExclusiva: 'corregedoria',
      permissoes: ['gerenciar_corregedoria', 'publicar_portarias_correcionais'],
      descricao: 'Acesso restrito a pasta Corregedoria (sindicancias, PADs e atos correcionais).'
    },
    ouvidor: {
      codigo: 'ouvidor',
      titulo: 'Ouvidoria GCM',
      pastaExclusiva: 'ouvidoria',
      permissoes: ['gerenciar_ouvidoria', 'responder_protocolos', 'publicar_estatisticas_ouvidoria'],
      descricao: 'Acesso restrito a pasta Ouvidoria (triagem, respostas oficiais e controle de prazos).'
    },
    rh: {
      codigo: 'rh',
      titulo: 'Recursos Humanos (RH)',
      pastaExclusiva: 'rh',
      permissoes: ['gerenciar_efetivo', 'gerenciar_ferias_licencas', 'registrar_capacitacoes'],
      descricao: 'Acesso restrito a pasta RH (cadastro funcional, ferias, licencas e capacitacoes).'
    },
    administrativo: {
      codigo: 'administrativo',
      titulo: 'Setor Administrativo e Licitacoes',
      pastaExclusiva: 'administrativo',
      permissoes: ['publicar_licitacoes', 'publicar_pca', 'publicar_contratos', 'atualizar_ordem_cronologica'],
      descricao: 'Acesso restrito a pasta Administrativo (licitacoes, PCA, contratos e pagamentos).'
    },
    inspetoria: {
      codigo: 'inspetoria',
      titulo: 'Inspetoria Operacional',
      pastaExclusiva: 'inspetoria',
      permissoes: ['gerenciar_escalas', 'supervisionar_viaturas', 'emitir_relatorios_turno'],
      descricao: 'Acesso restrito a pasta Inspetoria (supervisao de turnos, escalas e viaturas).'
    },
    guarda: {
      codigo: 'guarda',
      titulo: 'Guarda Civil Municipal',
      pastaExclusiva: 'servidor',
      permissoes: ['acessar_escala_ponto', 'acessar_cco_viaturas', 'consultar_contracheque_ferias'],
      descricao: 'Acesso individual aos sistemas operacionais (Escala/Ponto e CCO Viaturas).'
    }
  };

  const CMS_DEFAULTS = {
    versaoSchema: '2.0',
    ultimaSincronizacao: '06/12/2026',
    avisos_oficiais: [
      {
        id: 'AV-2026-01',
        titulo: 'Implantacao do Portal Oficial e Canal de Ouvidoria Digital',
        resumo: 'O Portal da Guarda Civil Municipal de Valparaiso de Goias encontra-se em operacao publica para consultas de transparencia e registro de manifestacoes com numero de protocolo.',
        setorResponsavel: 'Comando Geral',
        perfilAutorizado: 'comando',
        dataPublicacao: '06/12/2026',
        status: 'Publicado'
      },
      {
        id: 'AV-2026-02',
        titulo: 'Integracao Modular com a Intranet Corporativa',
        resumo: 'Os modulos internos (Ouvidoria, Corregedoria, RH, Administrativo, Inspetoria, Comando e Subcomando) serao vinculados progressivamente com controle de acesso por setor.',
        setorResponsavel: 'Administrador do Sistema',
        perfilAutorizado: 'administrador',
        dataPublicacao: '06/12/2026',
        status: 'Publicado'
      }
    ],
    atos_normativos: [
      {
        id: 'AN-001',
        norma: 'Lei Federal n. 13.022/2014',
        ementa: 'Dispoe sobre o Estatuto Geral das Guardas Municipais em todo o territorio nacional.',
        esfera: 'Federal',
        situacao: 'Vigente',
        setorResponsavel: 'Comando Geral'
      },
      {
        id: 'AN-002',
        norma: 'Lei Municipal n. 1.649/2022',
        ementa: 'Dispoe sobre a estrutura administrativa e vinculacao institucional no Municipio de Valparaiso de Goias.',
        esfera: 'Municipal',
        situacao: 'Vigente',
        setorResponsavel: 'Comando Geral'
      },
      {
        id: 'AN-003',
        norma: 'Lei Federal n. 12.527/2011 (LAI)',
        ementa: 'Regula o acesso a informacoes publicas previsto na Constituicao Federal.',
        esfera: 'Federal',
        situacao: 'Vigente',
        setorResponsavel: 'Ouvidoria GCM'
      },
      {
        id: 'AN-004',
        norma: 'Resolucoes e Portarias Internas GCM',
        ementa: 'Publicacoes administrativas e atos correcionais inseridos diretamente pelos setores responsaveis via Intranet.',
        esfera: 'Municipal',
        situacao: 'Em Integracao',
        setorResponsavel: 'Comando / Corregedoria'
      }
    ],
    licitacoes: [
      {
        categoria: 'Licitacoes Fracassadas e Desertas',
        descricao: 'Divulgacao transparente de certames sem interessados (desertos) ou com propostas desclassificadas (fracassados), com justificativa administrativa e nova data de publicacao.',
        status: 'Sem registros no exercicio atual',
        badge: 'badge-cinza',
        setorResponsavel: 'Setor Administrativo e Licitacoes'
      },
      {
        categoria: 'Plano de Contratacoes Anual (PCA)',
        descricao: 'Planejamento anual de aquisicoes de fardamentos, equipamentos de protecao individual, viaturas, tecnologia operacional e manutencao predial da corporacao.',
        status: 'Aguardando vinculacao PNCP / Prefeitura',
        badge: 'badge-amarelo',
        setorResponsavel: 'Setor Administrativo e Licitacoes'
      },
      {
        categoria: 'Sancoes Administrativas',
        descricao: 'Registro publico de penalidades aplicadas a fornecedores por descumprimento contratual, conforme art. 156 da Lei Federal n. 14.133/2021.',
        status: 'Sem sancoes vigentes',
        badge: 'badge-verde',
        setorResponsavel: 'Setor Administrativo e Licitacoes'
      }
    ],
    contratos: [
      {
        categoria: 'Fornecimento de Bens',
        descricao: 'Aquisicao de equipamentos, fardamentos, insumos e materiais operacionais.',
        integracao: 'Portal da Transparencia Municipal',
        status: 'Pronto para Vinculacao'
      },
      {
        categoria: 'Prestacao de Servicos',
        descricao: 'Manutencao de frota, conectividade, sistemas operacionais e servicos continuos.',
        integracao: 'Portal da Transparencia Municipal',
        status: 'Pronto para Vinculacao'
      },
      {
        categoria: 'Locacoes e Obras',
        descricao: 'Adequacao de base operacional e infraestrutura fisica da corporacao.',
        integracao: 'Portal da Transparencia Municipal',
        status: 'Pronto para Vinculacao'
      }
    ],
    relatorios_gestao: [
      {
        titulo: 'Relatorio Trimestral de Atividades Operacionais',
        periodo: 'Exercicio 2026',
        resumo: 'Consolidado de patrulhamento preventivo, rondas escolares, protecao patrimonial e apoio a eventos institucionais.',
        status: 'Em Preparacao (Intranet)'
      },
      {
        titulo: 'Relatorio Estatistico da Ouvidoria GCM',
        periodo: 'Exercicio 2026',
        resumo: 'Indicadores de manifestacoes recebidas, tempo medio de resposta e indice de resolutividade (Lei n. 13.460/2017).',
        status: 'Atualizacao Automatica via Pasta Ouvidoria'
      }
    ],
    ouvidoria_manifestacoes: [],
    erros_portal: []
  };

  function clonar(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function carregarCMS() {
    try {
      const bruto = localStorage.getItem(CMS_STORAGE_KEY);
      if (!bruto) {
        const inicial = clonar(CMS_DEFAULTS);
        localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(inicial));
        return inicial;
      }
      const parsed = JSON.parse(bruto);
      return Object.assign(clonar(CMS_DEFAULTS), parsed);
    } catch (_) {
      return clonar(CMS_DEFAULTS);
    }
  }

  function salvarCMS(dados) {
    dados.ultimaSincronizacao = new Date().toLocaleString('pt-BR');
    try {
      localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(dados));
    } catch (_) {}
    if (global.portalAPI && typeof global.portalAPI.salvarDados === 'function') {
      global.portalAPI.salvarDados(dados).catch(() => {});
    }
    return dados;
  }

  global.GCMIntranetBridge = {
    STORAGE_KEY: CMS_STORAGE_KEY,
    PERFIS: PERFIS_ACESSO_INTRANET,
    carregarCMS: carregarCMS,
    salvarCMS: salvarCMS,
    verificarPermissaoSetor: function (perfilCodigo, pastaDestino) {
      const perfil = PERFIS_ACESSO_INTRANET[perfilCodigo];
      if (!perfil) return false;
      if (perfil.pastaExclusiva === 'todas') return true;
      return perfil.pastaExclusiva === pastaDestino;
    }
  };
})(window);
