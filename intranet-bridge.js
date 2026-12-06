/* ==========================================================================
   CAMADA DE INTEGRAÇÃO INTRANET -> PORTAL PÚBLICO (CMS + CONTROLE INTERNO)
   GUARDA CIVIL MUNICIPAL DE VALPARAÍSO DE GOIÁS — v3.0

   Regras de Arquitetura:
   1. Na tela de login da Intranet, o servidor informa apenas Matrícula e Senha.
   2. Os níveis de acesso (Ouvidoria, Corregedoria, Notícias, RH, Administrativo,
      Inspetoria, Comando, Subcomando e Administrador) serão vinculados
      internamente pelo Administrador no cadastro de cada guarda.
   3. Todas as publicações (notícias com foto, atos normativos, licitações,
      contratos, relatórios e avisos) são lidas desta camada pelo Portal Público.
   4. O carrossel da página inicial exibe automaticamente as 5 últimas notícias;
      ao publicar uma nova notícia na Intranet, a mais antiga sai do destaque
      inicial e permanece arquivada na aba Notícias.
   ========================================================================== */

(function (global) {
  'use strict';

  const CMS_STORAGE_KEY = 'gcm_valparaiso_portal_cms_v3';

  const PERFIS_INTERNOS_ADMIN = {
    administrador: {
      codigo: 'administrador',
      titulo: 'Administrador do Sistema',
      pastaExclusiva: 'todas',
      descricao: 'Cadastro de guardas, atribuição de níveis de acesso e gestão geral.'
    },
    comando: {
      codigo: 'comando',
      titulo: 'Comando Geral',
      pastaExclusiva: 'comando',
      descricao: 'Gestão estratégica, atos normativos, avisos institucionais e relatórios.'
    },
    subcomando: {
      codigo: 'subcomando',
      titulo: 'Subcomando',
      pastaExclusiva: 'subcomando',
      descricao: 'Acompanhamento operacional, relatórios de atividades e coordenação setorial.'
    },
    noticias: {
      codigo: 'noticias',
      titulo: 'Comunicação e Notícias (ASCOM)',
      pastaExclusiva: 'noticias',
      descricao: 'Publicação, edição e gerenciamento de notícias com foto no Portal Público.'
    },
    corregedor: {
      codigo: 'corregedor',
      titulo: 'Corregedoria GCM',
      pastaExclusiva: 'corregedoria',
      descricao: 'Acesso restrito à pasta Corregedoria (sindicâncias, processos e atos correcionais).'
    },
    ouvidor: {
      codigo: 'ouvidor',
      titulo: 'Ouvidoria GCM',
      pastaExclusiva: 'ouvidoria',
      descricao: 'Acesso restrito à pasta Ouvidoria (análise de protocolos, anexos e respostas).'
    },
    rh: {
      codigo: 'rh',
      titulo: 'Recursos Humanos (RH)',
      pastaExclusiva: 'rh',
      descricao: 'Acesso restrito à pasta RH (cadastro funcional, férias, licenças e capacitações).'
    },
    administrativo: {
      codigo: 'administrativo',
      titulo: 'Setor Administrativo e Licitações',
      pastaExclusiva: 'administrativo',
      descricao: 'Acesso restrito à pasta Administrativo (licitações, PCA, contratos e pagamentos).'
    },
    inspetoria: {
      codigo: 'inspetoria',
      titulo: 'Inspetoria Operacional',
      pastaExclusiva: 'inspetoria',
      descricao: 'Acesso restrito à pasta Inspetoria (supervisão de turnos, escalas e viaturas).'
    },
    guarda: {
      codigo: 'guarda',
      titulo: 'Guarda Civil Municipal',
      pastaExclusiva: 'servidor',
      descricao: 'Acesso individual aos sistemas operacionais (Escala/Ponto e CCO Viaturas).'
    }
  };

  const CMS_DEFAULTS = {
    versaoSchema: '3.0',
    ultimaSincronizacao: '06/12/2026',
    noticias: [
      {
        id: 'NOT-2026-05',
        categoria: 'TRANSPARÊNCIA',
        titulo: 'Guarda Civil Municipal de Valparaíso de Goiás lança Portal Oficial de Transparência e Ouvidoria',
        subtitulo: 'Novo ambiente digital reúne informações institucionais, notícias, acompanhamento de processos e canal direto de atendimento ao cidadão.',
        imagem: './noticia-1.jpg',
        dataPublicacao: '06/12/2026',
        autor: 'Assessoria de Comunicação — GCM Valparaíso',
        conteudo: [
          'A Guarda Civil Municipal de Valparaíso de Goiás disponibiliza à população o seu novo Portal Oficial de Apresentação, Transparência Pública e Ouvidoria Cidadã. A iniciativa tem como objetivo ampliar o acesso às informações institucionais, fortalecer o controle social e alinhar a comunicação da corporação aos padrões da Prefeitura Municipal.',
          'Por meio da plataforma, o cidadão pode consultar atos normativos, licitações, contratos, o Plano Estratégico 2026–2030 e registrar manifestações na Ouvidoria — incluindo solicitações, elogios, sugestões, reclamações e denúncias — com a possibilidade de anexar documentos em PDF, imagens e vídeos e emitir comprovante de protocolo em PDF.',
          'O portal também foi estruturado de forma modular para integração futura com a Intranet dos servidores, onde cada setor responsável terá acesso restrito para publicação e atualização de conteúdos conforme o nível de permissão atribuído internamente pelo Administrador.'
        ]
      },
      {
        id: 'NOT-2026-04',
        categoria: 'OPERAÇÕES',
        titulo: 'Patrulhamento preventivo reforça a segurança nas unidades escolares e praças públicas do município',
        subtitulo: 'Rondas setoriais ampliam a presença comunitária nos horários de entrada e saída de estudantes e em espaços de convivência.',
        imagem: './noticia-2.jpg',
        dataPublicacao: '04/12/2026',
        autor: 'Inspetoria Operacional — GCM Valparaíso',
        conteudo: [
          'Em conformidade com as diretrizes do Estatuto Geral das Guardas Municipais (Lei Federal nº 13.022/2014), a Guarda Civil Municipal de Valparaíso de Goiás intensificou o planejamento de patrulhamento preventivo voltado à proteção do patrimônio público, das unidades escolares e das áreas de convivência comunitária.',
          'A atuação prioriza a prevenção primária, o diálogo contínuo com gestores escolares e lideranças comunitárias e o emprego organizado de viaturas por setores, assegurando maior cobertura nos horários de pico e resposta ágil às demandas registradas pelo telefone de emergência 153.'
        ]
      },
      {
        id: 'NOT-2026-03',
        categoria: 'TECNOLOGIA',
        titulo: 'Modernização tecnológica integra Centro de Controle Operacional e gestão digital de escalas',
        subtitulo: 'Sistemas desenvolvidos para a corporação elevam a rastreabilidade, a transparência operacional e a eficiência do serviço público.',
        imagem: './noticia-3.jpg',
        dataPublicacao: '02/12/2026',
        autor: 'Comando Geral — GCM Valparaíso',
        conteudo: [
          'Como parte do Eixo de Modernização Tecnológica do Plano Estratégico 2026–2030, a corporação avança na implantação de ferramentas digitais próprias para o Centro de Controle Operacional (CCO Viaturas) e para o controle de escalas, folha de ponto e cartão programa.',
          'A padronização tecnológica permite o acompanhamento em tempo real do emprego operacional, gera relatórios auditáveis para prestação de contas e prepara a infraestrutura para a unificação segura dos módulos internos da Intranet.'
        ]
      },
      {
        id: 'NOT-2026-02',
        categoria: 'CAPACITAÇÃO',
        titulo: 'Efetivo participa de qualificação técnica em Instrumentos de Menor Potencial Ofensivo e atuação preventiva',
        subtitulo: 'Formação continuada fortalece o preparo técnico, a legalidade e o uso progressivo da força nas ações cotidianas.',
        imagem: './noticia-4.jpg',
        dataPublicacao: '29/11/2026',
        autor: 'Recursos Humanos e Ensino — GCM Valparaíso',
        conteudo: [
          'A qualificação técnica permanente constitui um dos pilares da Guarda Civil Municipal de Valparaíso de Goiás. Os treinamentos contemplam o emprego responsável de Instrumentos de Menor Potencial Ofensivo (IMPO), Dispositivos Elétricos de Controle (DEC), atendimento ao cidadão e atualização legislativa.',
          'O programa de capacitação continuada visa garantir que todos os servidores atuem sob rigoroso respeito aos direitos humanos, à preservação da vida e às normas técnicas aplicáveis à segurança municipal.'
        ]
      },
      {
        id: 'NOT-2026-01',
        categoria: 'OUVIDORIA',
        titulo: 'Ouvidoria da GCM disponibiliza envio de anexos e emissão de comprovante oficial de protocolo em PDF',
        subtitulo: 'Cidadãos podem enviar documentos, fotos e vídeos junto às manifestações, com garantia de sigilo quando solicitado.',
        imagem: './noticia-5.jpg',
        dataPublicacao: '25/11/2026',
        autor: 'Ouvidoria — GCM Valparaíso',
        conteudo: [
          'O canal de Ouvidoria da Guarda Civil Municipal passa a oferecer o envio integrado de anexos — como documentos em PDF, fotografias e vídeos — para subsidiar a análise de solicitações, reclamações e denúncias.',
          'Ao concluir o registro, o sistema gera automaticamente um número de protocolo exclusivo e disponibiliza o comprovante oficial em formato PDF para guarda do cidadão, assegurando transparência e acompanhamento conforme a Lei Federal nº 13.460/2017.'
        ]
      }
    ],
    atos_normativos: [
      {
        id: 'AN-001',
        norma: 'Lei Federal nº 13.022/2014',
        ementa: 'Dispõe sobre o Estatuto Geral das Guardas Municipais em todo o território nacional.',
        esfera: 'Federal',
        situacao: 'Vigente',
        setorResponsavel: 'Comando Geral'
      },
      {
        id: 'AN-002',
        norma: 'Lei Municipal nº 1.649/2022',
        ementa: 'Dispõe sobre a estrutura administrativa e vinculação institucional no Município de Valparaíso de Goiás.',
        esfera: 'Municipal',
        situacao: 'Vigente',
        setorResponsavel: 'Comando Geral'
      },
      {
        id: 'AN-003',
        norma: 'Lei Federal nº 12.527/2011 (LAI)',
        ementa: 'Regula o acesso a informações públicas previsto na Constituição Federal.',
        esfera: 'Federal',
        situacao: 'Vigente',
        setorResponsavel: 'Ouvidoria GCM'
      },
      {
        id: 'AN-004',
        norma: 'Resoluções e Portarias Internas GCM',
        ementa: 'Publicações administrativas e atos correcionais inseridos diretamente pelos setores responsáveis por meio da Intranet.',
        esfera: 'Municipal',
        situacao: 'Em Integração',
        setorResponsavel: 'Comando / Corregedoria'
      }
    ],
    licitacoes: [
      {
        categoria: 'Licitações Fracassadas e Desertas',
        descricao: 'Divulgação transparente de certames sem interessados (desertos) ou com propostas desclassificadas (fracassados), acompanhada de justificativa administrativa e nova data de publicação.',
        status: 'Sem registros no exercício atual',
        badge: 'badge-cinza',
        setorResponsavel: 'Setor Administrativo e Licitações'
      },
      {
        categoria: 'Plano de Contratações Anual (PCA)',
        descricao: 'Planejamento anual de aquisições de fardamentos, equipamentos de proteção individual, viaturas, tecnologia operacional e manutenção predial da corporação.',
        status: 'Aguardando vinculação PNCP / Prefeitura',
        badge: 'badge-amarelo',
        setorResponsavel: 'Setor Administrativo e Licitações'
      },
      {
        categoria: 'Sanções Administrativas',
        descricao: 'Registro público de penalidades aplicadas a fornecedores por descumprimento contratual, conforme o art. 156 da Lei Federal nº 14.133/2021.',
        status: 'Sem sanções vigentes',
        badge: 'badge-verde',
        setorResponsavel: 'Setor Administrativo e Licitações'
      }
    ],
    contratos: [
      {
        categoria: 'Fornecimento de Bens',
        descricao: 'Aquisição de equipamentos, fardamentos, insumos e materiais operacionais.',
        integracao: 'Portal da Transparência Municipal',
        status: 'Pronto para Vinculação'
      },
      {
        categoria: 'Prestação de Serviços',
        descricao: 'Manutenção de frota, conectividade, sistemas operacionais e serviços contínuos.',
        integracao: 'Portal da Transparência Municipal',
        status: 'Pronto para Vinculação'
      },
      {
        categoria: 'Locações e Obras',
        descricao: 'Adequação de base operacional e infraestrutura física da corporação.',
        integracao: 'Portal da Transparência Municipal',
        status: 'Pronto para Vinculação'
      }
    ],
    relatorios_gestao: [
      {
        titulo: 'Relatório Trimestral de Atividades Operacionais',
        periodo: 'Exercício 2026',
        resumo: 'Consolidado de patrulhamento preventivo, rondas escolares, proteção patrimonial e apoio a eventos institucionais.',
        status: 'Em Preparação (Intranet)'
      },
      {
        titulo: 'Relatório Estatístico da Ouvidoria GCM',
        periodo: 'Exercício 2026',
        resumo: 'Indicadores de manifestações recebidas, tempo médio de resposta e índice de resolutividade (Lei nº 13.460/2017).',
        status: 'Atualização Automática via Intranet'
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

  // Helper pronto para o futuro módulo de Notícias da Intranet:
  // insere no topo da lista; o carrossel da Home mostra sempre as 5 mais recentes
  // e a aba Notícias mantém o histórico completo.
  function publicarNoticia(novaNoticia) {
    const dados = carregarCMS();
    const item = Object.assign({
      id: 'NOT-' + Date.now(),
      categoria: 'INSTITUCIONAL',
      dataPublicacao: new Date().toLocaleDateString('pt-BR'),
      autor: 'Assessoria de Comunicação — GCM Valparaíso',
      imagem: './noticia-1.jpg',
      conteudo: []
    }, novaNoticia);
    dados.noticias.unshift(item);
    return salvarCMS(dados);
  }


  function definirSetorDestinoOuvidoria(assunto) {
    const a = String(assunto || '').toLowerCase();
    if (a.includes('corregedoria') || a.includes('conduta')) return 'Corregedoria GCM';
    if (a.includes('patrulhamento') || a.includes('ronda') || a.includes('trânsito') || a.includes('transito')) return 'Inspetoria Operacional';
    if (a.includes('patrimônio') || a.includes('patrimonio') || a.includes('escola')) return 'Subcomando / Operações';
    if (a.includes('processo') || a.includes('transparência') || a.includes('transparencia')) return 'Setor Administrativo e Transparência';
    return 'Ouvidoria / Comando Geral';
  }

  function criarTramitacaoInicial(reg) {
    const setorDestino = definirSetorDestinoOuvidoria(reg.assunto);
    const qtdAnexos = (reg.anexos || []).length;
    const textoAnexos = qtdAnexos > 0 ? (' com ' + qtdAnexos + ' arquivo(s) anexado(s)') : '';
    return [
      {
        etapa: 1,
        titulo: 'Protocolo Registrado',
        setor: 'Portal Público — Ouvidoria Digital',
        status: 'concluida',
        dataHora: reg.dataHora,
        descricao: 'Manifestação do tipo ' + reg.tipo + ' registrada oficialmente' + textoAnexos + ' sob o protocolo ' + reg.protocolo + '.'
      },
      {
        etapa: 2,
        titulo: 'Triagem e Análise Preliminar',
        setor: 'Ouvidoria GCM',
        status: 'em_andamento',
        dataHora: reg.dataHora,
        descricao: 'Manifestação recebida na fila da Ouvidoria para conferência documental, classificação de prioridade e validação de sigilo.'
      },
      {
        etapa: 3,
        titulo: 'Encaminhamento ao Setor Competente',
        setor: setorDestino,
        status: 'pendente',
        dataHora: 'Aguardando movimentação',
        descricao: 'Será encaminhada eletronicamente via Intranet ao setor responsável (' + setorDestino + ') para conhecimento e providências.'
      },
      {
        etapa: 4,
        titulo: 'Em Averiguação e Diligência',
        setor: setorDestino,
        status: 'pendente',
        dataHora: 'Aguardando movimentação',
        descricao: 'Apuração técnica dos fatos relatados, análise dos anexos enviados e elaboração de parecer ou relatório setorial.'
      },
      {
        etapa: 5,
        titulo: 'Resposta Oficial e Conclusão',
        setor: 'Ouvidoria GCM',
        status: 'pendente',
        dataHora: 'Prazo legal: até 30 dias (Lei nº 13.460/2017)',
        descricao: 'Consolidação da resposta oficial e disponibilização da conclusão ao manifestante.'
      }
    ];
  }

  global.GCMIntranetBridge = {
    STORAGE_KEY: CMS_STORAGE_KEY,
    PERFIS_INTERNOS_ADMIN: PERFIS_INTERNOS_ADMIN,
    MAX_DESTAQUES_HOME: 5,
    carregarCMS: carregarCMS,
    salvarCMS: salvarCMS,
    publicarNoticia: publicarNoticia,
    definirSetorDestinoOuvidoria: definirSetorDestinoOuvidoria,
    criarTramitacaoInicial: criarTramitacaoInicial
  };
})(window);
