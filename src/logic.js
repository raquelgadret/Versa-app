<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":390,"height":844}}'>
class Component extends DCLogic {
  constructor(props) {
    super(props);
    const hojeIdx = (new Date().getDay() + 6) % 7;
    const it = (text) => ({ text: text, done: false });
    const ag = (pairs) => pairs.map((x) => ({ hora: x[0], text: x[1] }));
    const sugs = this.sugDias({ objetivos: ['Emagrecer'], local: 'Academia', apoio: [], profissao: '' });
    const aguaSeed = [8, 6, 7, 5, 8, 4, 6];
    const days = sugs.map((d, i) => {
      const o = Object.assign({ dieta: {}, dietaSalva: false, agua: i < hojeIdx ? aguaSeed[i] : i === hojeIdx ? 3 : 0 }, d);
      if (i < hojeIdx) {
        const mark = (arr, f) => arr.map((x, j) => Object.assign({}, x, { done: f(j) }));
        o.tasks = mark(o.tasks, (j) => (i * 3 + j) % 4 !== 0);
        o.prios = mark(o.prios, (j) => j < (i % 2 === 0 ? 3 : 2));
        o.rits = mark(o.rits, (j) => (i + j) % 3 !== 0);
      }
      return o;
    });
    const exDone = {};
    for (let i = 0; i < hojeIdx && i < 5; i++) for (let j = 0; j < 7; j++) if (i % 2 === 0 || j < 4) exDone[i + '-' + j] = true;
    this.state = {
      ciclo: { inicio: null, duracao: 28, menstr: 5, hist: [] }, cicloSetup: { data: '', duracao: 28, menstr: 5 }, cicloEditando: false, cicloMes: 0, agDatas: {}, agSel: null, agMes: 0, lembretes: true, lembAviso: '', lembs: [], tomadas: {}, lembForm: null, evol: [], evolForm: null, evolMedida: 'cintura', fotos: [], fotoAberta: null, treinoLocal: null, treinoNormalEm: '', privConfirma: false, privMsg: '',
      tab: 'inicio', sub: null, mood: null, closed: false, gratidao: '', ciAgenda: null,
      d: hojeIdx, days: days, edit: {}, semSel: hojeIdx,
      av: { nome: 'Raquel', idade: '', profissao: '', objetivos: ['Emagrecer'], local: 'Academia', nivel: 'Iniciante', apoio: [], conte: '' }, avFeita: false,
      alimModo: 'sugestao', kcal: 1,
      treinoModo: 'montado', exDone: exDone, exAberto: null, meuTreino: ['', '', '', '', '', '', ''], treinoSalvoMsg: false,
      topic: 'Geral', draft: '', typing: false,
      msgs: [{ from: 'v', text: 'Oi, Raquel! Como posso cuidar de você hoje?' }]
    };
    this.scrollEl = null;
  }
  // Sugestões do dia feitas a partir da avaliação de cada usuária (nada de agenda pronta)
  sugDias(av) {
    av = av || {};
    const it = (text) => ({ text: text, done: false });
    const obj = av.objetivos || [], apoio = av.apoio || [], casa = av.local === 'Em casa';
    const OBJ = { 'Emagrecer': ['Proteína e salada no almoço e no jantar', 'Trocar o doce por uma fruta'],
      'Ganhar massa magra': ['Proteína em todas as refeições', 'Dormir bem para o músculo crescer'],
      'Ter mais disposição': ['Dormir de 7 a 8 horas', 'Tomar sol por 10 minutos'],
      'Organizar minha rotina': ['Planejar o dia de amanhã (5 min)', 'Resolver primeiro a tarefa mais importante'],
      'Cuidar da mente': ['10 minutos só para mim, sem celular', 'Escrever como estou me sentindo'] };
    const AP = { 'Filhos': 'Tempo de qualidade com os filhos', 'Relacionamento': 'Um momento a dois, sem celular',
      'Pais e família': 'Mandar mensagem ou ligar para a família', 'Estilo e autoestima': 'Me arrumar para mim mesma',
      'Ansiedade': '5 minutos de respiração consciente', 'Sono': 'Telas desligadas 30 min antes de dormir',
      'Trabalho': 'Pausas curtas a cada 2 horas de trabalho', 'Alimentação emocional': 'Antes de comer: é fome ou é emoção?' };
    const RIT_AP = { 'Ansiedade': 'Respiração 4-7-8 antes de dormir', 'Sono': 'Chá calmante e luz baixa à noite',
      'Estilo e autoestima': 'Skincare com carinho', 'Cuidar da mente': 'Escrever 3 coisas boas do dia' };
    const objItens = [].concat(...obj.map((o) => OBJ[o] || []));
    const apItens = apoio.map((a) => AP[a]).filter(Boolean);
    const ritExtra = apoio.concat(obj).map((a) => RIT_AP[a]).filter(Boolean);
    const treino = casa ? 'Treino em casa + 30 min de cardio' : 'Treino na academia + 30 min de cardio';
    const uniq = (a) => a.filter((x, i) => x && a.indexOf(x) === i);
    return [0, 1, 2, 3, 4, 5, 6].map((i) => {
      const fds = i >= 5;
      const o1 = objItens.length ? objItens[i % objItens.length] : 'Comer com calma nas refeições';
      const o2 = objItens.length > 1 ? objItens[(i + 1) % objItens.length] : 'Ler 10 páginas';
      const ap = apItens.length ? apItens[i % apItens.length] : (fds ? 'Fazer algo só por mim' : 'Dormir antes das 23h');
      const prios = fds ? uniq(['Descansar de verdade', ap, i === 6 ? 'Planejar a semana com calma' : 'Fazer algo só por mim'])
        : uniq([treino, o1, ap]);
      const tasks = uniq(['Beber 2 litros de água', fds ? 'Caminhada leve ou alongamento' : treino, o2, fds ? (i === 6 ? 'Preparar as marmitas da semana' : 'Mercado da semana') : (av.profissao ? 'Alongar no intervalo do trabalho' : 'Ler 10 páginas')]);
      const rits = uniq(fds ? ['Banho demorado e máscara facial', ritExtra[0] || 'Um filme sem culpa', 'Dormir sem despertador']
        : ['Respiração consciente ao acordar', 'Pausa de 15 min sem celular', ritExtra[i % (ritExtra.length || 1)] || 'Skincare noturno', 'Chá antes de dormir']);
      return { agenda: [], prios: prios.slice(0, 3).map(it), tasks: tasks.slice(0, 4).map(it), rits: rits.slice(0, 4).map(it) };
    });
  }
  // Troca as sugestões pelas da usuária, mantendo o que ela mesma escreveu
  personalizar(av) {
    const st = this.state;
    const DEMO = new Set(['Treino + 30 min de cardio', 'Preparar marmitas da semana', 'Comer com calma nas refeições', 'Dormir antes das 23h', 'Beber 2 litros de água', 'Treino na academia + cardio', 'Comprar frutas da semana', 'Responder e-mails importantes', 'Ler 10 páginas', 'Respiração consciente ao acordar', 'Pausa de 15 min sem celular', 'Taça de vinho e música boa', 'Skincare noturno', 'Chá antes de dormir', 'Descansar de verdade', 'Tempo com quem eu amo', 'Fazer algo só por mim', 'Mercado da semana', 'Banho demorado e máscara facial', 'Hidratação no cabelo', 'Um filme sem culpa', 'Planejar a semana com calma', 'Preparar as marmitas', 'Separar roupas da semana', 'Preparar marmitas', 'Caminhada leve ao ar livre', 'Escrever 3 intenções para a semana', 'Dormir até 22h30']);
    const DEMO_AG = new Set(['07:00 Café da manhã com calma', '12:30 Almoço com proteína', '15:00 Consulta médica', '18:00 Academia', '10:30 Reunião de equipe', '21:30 Ritual noturno', '09:00 Caminhada ao ar livre', '11:00 Mercado da semana', '16:00 Salão ou manicure', '20:00 Jantar com quem eu amo', '09:30 Café da manhã sem pressa', '12:00 Almoço em família', '17:00 Planejar a semana', '21:30 Dormir cedo']);
    const velhas = new Set();
    const OBJS = ['Emagrecer', 'Ganhar massa magra', 'Ter mais disposição', 'Organizar minha rotina', 'Cuidar da mente'];
    const APS = ['Filhos', 'Relacionamento', 'Pais e família', 'Estilo e autoestima', 'Ansiedade', 'Sono', 'Trabalho', 'Alimentação emocional'];
    [[], ...OBJS.map((o) => [o])].forEach((ob) => ['Academia', 'Em casa'].forEach((lc) => ['', 'x'].forEach((pf) => [[], APS].forEach((ap) =>
      this.sugDias({ objetivos: ob, local: lc, apoio: ap, profissao: pf }).forEach((d) => ['prios', 'tasks', 'rits'].forEach((k) => d[k].forEach((x) => velhas.add(x.text))))))));
    APS.forEach((a) => this.sugDias({ objetivos: OBJS, apoio: [a] }).forEach((d) => ['prios', 'tasks', 'rits'].forEach((k) => d[k].forEach((x) => velhas.add(x.text)))));
    const novas = this.sugDias(av);
    const days = (st.days || []).map((d, i) => {
      const n = novas[i], o = Object.assign({}, d, { agenda: (d.agenda || []).filter((x) => !DEMO_AG.has(x.hora + ' ' + x.text)) });
      ['prios', 'tasks', 'rits'].forEach((k) => {
        const antes = d[k] || [];
        const feitas = new Set(antes.filter((x) => x.done).map((x) => x.text));
        const delas = antes.filter((x) => (x.text || '').trim() && !DEMO.has(x.text) && !velhas.has(x.text));
        const sug = n[k].filter((x) => !delas.some((y) => y.text === x.text)).map((x) => Object.assign({}, x, { done: feitas.has(x.text) }));
        o[k] = sug.concat(delas);
      });
      return o;
    });
    const agDatas = {};
    Object.keys(st.agDatas || {}).forEach((k) => { agDatas[k] = (st.agDatas[k] || []).filter((x) => !DEMO_AG.has(x.hora + ' ' + x.text)); });
    this.setState({ days, agDatas, semDemo: true });
  }
  componentDidUpdate(prevProps, prevState) {
    const el = this.scrollEl; if (!el) return;
    const s = this.state;
    if (prevState.tab !== s.tab || prevState.sub !== s.sub) {
      el.scrollTop = s.tab === 'chat' && !s.sub ? el.scrollHeight : 0;
    } else if (s.tab === 'chat' && (prevState.msgs.length !== s.msgs.length || prevState.typing !== s.typing)) {
      el.scrollTop = el.scrollHeight;
    }
  }
  resposta(texto, topic) {
    const t = texto.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const tem = (re) => re.test(t);
    const nota = '\n\n(Por enquanto eu respondo com sugestões prontas. Em breve vou conversar de verdade com você.)';
    const fimAlim = ' Lembrando: é uma sugestão de alimentação saudável, não uma dieta.';
    const R = [
      [/(colica)/, null, 'Cólica é chata demais, sinto muito. Bolsa de água morna na barriga, chá quente (camomila ou gengibre), alongamento leve e descanso ajudam. Se a dor for muito forte ou não passar com o que você costuma usar, procure sua ginecologista.'],
      [/(tpm|irritada|inchada|inchaco|vontade de doce)/, null, 'Na TPM tudo fica mais intenso, e está tudo bem. Diminua o sal e o café, beba bastante água, prefira chocolate amargo, banana e castanhas, e durma bem. Seja gentil com você. Na área Meu ciclo eu te mostro em que fase você está.'],
      [/(menstrua|ciclo|ovula|periodo fertil|fertil|atrasad)/, null, 'Você pode acompanhar sua menstruação, o período fértil e a ovulação na área Meu ciclo, lá no Início. Eu adapto as dicas de treino, alimentação e autocuidado para cada fase. Lembrando: as datas são estimativas e não servem para evitar gravidez.'],
      // LOOK: trabalho primeiro, depois encontro, depois geral
      [/(roupa|look|vestir|usar|produc|maquia|cabelo)/, /(reuniao|trabalho|entrevista|escritorio|emprego|apresentac|cliente|chefe|profission|empresa)/,
        'Para uma reunião de trabalho e causar boa impressão: uma calça de alfaiataria ou saia midi em tom neutro (preto, bege, marinho ou vinho), camisa ou blusa de tecido leve e, se quiser mais autoridade, um blazer por cima. Sapato fechado e confortável (scarpin baixo, mocassim ou sapatilha), poucos acessórios e maquiagem leve. Cabelo arrumado e simples. O segredo é você se sentir confiante: escolha a peça em que você se acha mais elegante e monte o resto em volta dela.'],
      [/(roupa|look|vestir|usar|produc|maquia|cabelo)/, /(encontro|date|crush|jantar romant|sair com ele|sair com ela)/,
        'Para um primeiro encontro, aposte em algo em que você se sinta você mesma: um vestido midi ou uma calça de alfaiataria com uma blusa leve, um sapato confortável e um acessório que tenha a sua cara. Me conta onde vai ser que eu te ajudo a fechar o look!'],
      [/(festa|casamento|formatura|aniversario|balada|evento)/, /(roupa|look|vestir|usar)/,
        'Para festa, pense primeiro no horário e no local: de dia, tecidos leves e cores claras ou estampas delicadas; à noite, tons mais fechados, um brilho discreto ou um vestido elegante. Escolha um ponto de destaque (o sapato, o brinco ou a cor) e deixe o resto mais simples.'],
      [/(roupa|look|vestir|estilo|o que usar)/, null,
        'Me conta para qual ocasião é (trabalho, encontro, festa, dia a dia, academia) e como você quer se sentir, que eu te ajudo a montar o look.'],
      // ALIMENTAÇÃO específica
      [/(ovo|ovos)/, /(nao (estou )?cons[ei]g|nao gosto|nao como|enjo|nao desce|dificuldade|nao quero|alternativa|substitu|trocar|sem ovo|enjoei)/,
        'Tudo bem não comer ovo! No café da manhã, você pode trocar por outras fontes de proteína: iogurte natural com fruta e aveia, pão integral com queijo branco ou ricota, tapioca com frango desfiado ou queijo, vitamina de leite com banana e aveia, ou uma fatia de peito de peru com queijo. Se o problema for enjoo de manhã, comece por algo leve, como fruta com iogurte.' + fimAlim],
      [/(cafe da manha|cafe-da-manha|desjejum|de manha)/, null,
        'Ideias de café da manhã simples: pão integral com queijo branco e uma fruta; iogurte natural com aveia e banana; tapioca com queijo ou frango; ou ovos mexidos com uma fatia de pão. Inclua sempre uma proteína para ficar saciada até o almoço.' + fimAlim],
      [/(lanche|da tarde|beliscar|entre as refeic)/, null,
        'Lanches práticos: uma fruta com um punhado de castanhas, iogurte natural, sanduíche de pão integral com queijo branco, ou palitos de cenoura com pasta de grão-de-bico.' + fimAlim],
      [/(pre[- ]?treino|antes do treino|antes da academia)/, null,
        'Antes do treino, de 30 a 60 minutos antes: banana com aveia, pão integral com uma fonte de proteína, ou iogurte com fruta. Algo leve que dê energia sem pesar.' + fimAlim],
      [/(jantar|janta|a noite comer)/, null,
        'Para o jantar, algo leve: omelete ou frango grelhado com salada e legumes, sopa de legumes com frango desfiado, ou uma salada morna com proteína.' + fimAlim],
      [/(almoco|almocar|marmita)/, null,
        'Um prato equilibrado para o almoço: metade do prato com salada e legumes, um quarto com proteína (frango, carne magra, peixe ou ovo) e um quarto com arroz, batata ou mandioca. Feijão entra junto!' + fimAlim],
      [/(fome|ansiedade de comer|compulsao|doce|chocolate|beliscando)/, null,
        'Vontade de comer fora de hora acontece com todo mundo. Primeiro, beba um copo de água e espere 10 minutos. Se a fome continuar, escolha algo com proteína (iogurte, queijo, castanhas). E se for ansiedade, me conta o que está pesando, que a gente conversa.' + fimAlim],
      [/(comer|comida|aliment|receita|refeic|dieta|kcal|caloria)/, null,
        'Me conta um pouco mais: é para qual refeição e o que você tem em casa ou gosta de comer? Assim eu te dou uma sugestão que faça sentido para você.' + fimAlim],
      // TREINO
      [/(15 minutos|pouco tempo|sem tempo).*(trein|exerc)|(trein|exerc).*(15 minutos|pouco tempo|sem tempo)/, null,
        'Com pouco tempo, faça um circuito de 15 minutos: 40 segundos de agachamento, 40 de flexão (pode ser com o joelho no chão), 40 de afundo, 40 de prancha, com 20 de descanso. Repita 3 vezes. Feito é melhor que perfeito!'],
      [/(dor|lesao|machuc)/, /(trein|exerc|academia|joelho|costas|ombro)/,
        'Se está com dor, não force. Faça só o que não dói, prefira alongamento ou caminhada leve e, se a dor continuar, procure um médico ou fisioterapeuta antes de voltar a treinar pesado.'],
      [/(trein|exerc|academia|cardio|musculac|agachamento)/, null,
        'Seu treino de hoje está na aba Treino, com cada exercício, séries e como fazer. E no final, 30 minutos de cardio. Se quiser trocar algum exercício, é só editar lá do seu jeito.'],
      [/(emagrec|perder peso|balanca|engord)/, null,
        'Emagrecer com saúde é constância, não perfeição: comida de verdade na maior parte do tempo, treino algumas vezes por semana, água e sono. Comemore cada pequena vitória, porque a balança é só um dos sinais.'],
      // VIDA
      [/(filh|crianca|bebe|maternidade|escola)/, null,
        'Ser mãe e dar conta de tudo é muita coisa, e você não precisa fazer sozinha. Me conta a idade deles e o que está pegando: rotina de sono, birra, escola ou falta de tempo para você? A gente pensa junta em algo prático.'],
      [/(namor|marido|relacion|crush|ciume|briga|casamento|esposo|companheiro)/, null,
        'Relacionamento mexe com a gente, né? Me conta com calma o que aconteceu. Uma dica que sempre ajuda: antes de responder no calor do momento, respire e fale sobre como você se sentiu, não sobre o que a outra pessoa fez de errado. Estou do seu lado.'],
      [/(dormir|sono|insonia)/, null,
        'Para dormir melhor: desligue as telas 30 minutos antes, deixe o quarto escuro e fresco, tome um chá calmante e tente deitar sempre no mesmo horário. Se a cabeça não para, escreva no papel o que está te preocupando.'],
      [/(cansad|triste|ansios|estress|dificil|sozinha|chor|desanim|mal hoje)/, null,
        'Sinto muito que esteja assim. Respira comigo: inspire em 4 tempos, segure 4, solte em 6. Estou aqui, pode me contar o que está pesando hoje.'],
      [/(agenda|rotina|organiz|tarefa|correria|sem tempo)/, null,
        'Vamos simplificar: escolha 3 prioridades para hoje e deixe o resto para depois. Suas metas do dia estão na aba Minha rotina, e você pode editar do seu jeito.'],
      [/(motiva|desistir|forca|animo)/, null,
        'Você não precisa ser perfeita, só precisa continuar. Olha quanto caminho você já fez até aqui! Hoje, escolha uma coisa pequena para cuidar de você, e isso já é vitória.']
    ];
    for (const r of R) if (tem(r[0]) && (!r[1] || tem(r[1]))) return r[2] + nota;
    const porTopico = { 'Relacionamento': 'namor', 'Look e estilo': 'roupa', 'Filhos': 'filh', 'Alimentação': 'comer', 'Treino': 'trein', 'Bem-estar': 'mal hoje', 'Organização': 'agenda' };
    if (porTopico[topic]) for (const r of R) if (!r[1] && r[0].test(porTopico[topic])) return r[2] + nota;
    return 'Que bom ter você aqui. Pode falar comigo sobre qualquer coisa: rotina, alimentação, treino, relacionamento, look, filhos ou só desabafar. Me conta um pouco mais para eu te ajudar melhor.' + nota;
  }
  enviarTexto(txt) {
    const texto = (txt || '').trim(); if (!texto || this.state.typing) return;
    const topic = this.state.topic;
    this.setState({ msgs: this.state.msgs.concat([{ from: 'u', text: texto }]), draft: '', typing: true });
    setTimeout(() => {
      this.setState({ typing: false, msgs: this.state.msgs.concat([{ from: 'v', text: this.resposta(texto, topic) }]) });
    }, 1100);
  }
  /* ---------- Lembretes do dia a dia (pílula, água, remédio, vitamina) ---------- */
  lembVals(s, set) {
    const pad = (n) => String(n).padStart(2, '0');
    const now = new Date();
    const hk = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
    const hhmm = pad(now.getHours()) + ':' + pad(now.getMinutes());
    const TIPOS = {
      pilula: { label: 'Pílula', nome: 'Pílula anticoncepcional', horas: ['08:00'], marca: true, icone: '💊' },
      agua: { label: 'Água', nome: 'Beber água', horas: ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00'], marca: false, icone: '💧' },
      remedio: { label: 'Remédio', nome: '', horas: ['08:00'], marca: true, icone: '💊' },
      vitamina: { label: 'Vitamina', nome: 'Vitamina', horas: ['09:00'], marca: true, icone: '🌿' },
      outro: { label: 'Outro', nome: '', horas: ['09:00'], marca: false, icone: '🔔' }
    };
    const lembs = s.lembs || [];
    const tomHoje = (s.tomadas || {})[hk] || {};
    const f = s.lembForm;
    const setF = (o) => set({ lembForm: Object.assign({}, this.state.lembForm, o) });
    const novo = (tipo) => { const t = TIPOS[tipo]; set({ lembForm: { id: null, tipo, nome: t.nome, horas: t.horas.slice(), erro: '' } }); };
    const salvar = () => {
      const ff = this.state.lembForm; if (!ff) return;
      const nome = (ff.nome || '').trim(), horas = (ff.horas || []).filter((h) => /^\d\d:\d\d$/.test(h)).sort();
      if (!nome) return setF({ erro: 'Dê um nome para o lembrete. Ex.: Remédio da tireoide' });
      if (!horas.length) return setF({ erro: 'Escolha pelo menos um horário.' });
      const item = { id: ff.id || ('l' + Date.now()), tipo: ff.tipo, nome, horas: horas.filter((h, i) => horas.indexOf(h) === i), ativo: true };
      const lista = (this.state.lembs || []).filter((x) => x.id !== item.id).concat([item]);
      const patch = { lembs: lista, lembForm: null };
      if (!this.state.lembretes) patch.lembretes = true;
      set(patch);
      if (window.versaPedirAvisos) window.versaPedirAvisos();
    };
    const marcar = (id) => {
      const tom = Object.assign({}, this.state.tomadas || {});
      const dia = Object.assign({}, tom[hk] || {}); if (dia[id]) delete dia[id]; else dia[id] = true;
      tom[hk] = dia;
      Object.keys(tom).forEach((k) => { if (k < hk && (new Date(hk) - new Date(k)) > 40 * 864e5) delete tom[k]; });
      set({ tomadas: tom });
    };
    const lista = lembs.map((x) => {
      const t = TIPOS[x.tipo] || TIPOS.outro;
      const prox = x.horas.filter((h) => h >= hhmm)[0];
      const feito = !!tomHoje[x.id];
      return {
        id: x.id, icone: t.icone, nome: x.nome,
        horasTxt: x.horas.length > 3 ? x.horas.length + ' vezes por dia, das ' + x.horas[0] + ' às ' + x.horas[x.horas.length - 1] : x.horas.join(' · '),
        ativo: x.ativo !== false, pausado: x.ativo === false,
        marca: t.marca, feito, naoFeito: !feito, marcaTxt: feito ? 'Tomei hoje ✓' : 'Marcar que tomei',
        marcaBg: feito ? '#6B2737' : '#FFFCFA', marcaFg: feito ? '#FFF7F4' : '#6B2737',
        statusTxt: x.ativo === false ? 'Pausado' : (prox ? 'Próximo: ' + prox : 'Amanhã às ' + x.horas[0]),
        marcar: () => marcar(x.id),
        editar: () => set({ lembForm: { id: x.id, tipo: x.tipo, nome: x.nome, horas: x.horas.slice(), erro: '' } }),
        pausar: () => set({ lembs: (this.state.lembs || []).map((y) => y.id === x.id ? Object.assign({}, y, { ativo: y.ativo === false }) : y) }),
        pausarTxt: x.ativo === false ? 'Ligar' : 'Pausar',
        apagar: () => set({ lembs: (this.state.lembs || []).filter((y) => y.id !== x.id), lembForm: null })
      };
    });
    const pil = lembs.find((x) => x.tipo === 'pilula' && x.ativo !== false);
    return {
      isLembretes: s.sub === 'lembretes',
      abrirLembretes: () => set({ tab: 'inicio', sub: 'lembretes', lembForm: null }),
      lembTipos: Object.keys(TIPOS).map((k) => ({ label: TIPOS[k].icone + ' ' + TIPOS[k].label, pick: () => novo(k) })),
      lembLista: lista, lembTem: lista.length > 0, lembVazio: lista.length === 0,
      lembFormOn: !!f, lembFormOff: !f,
      lembFormTitulo: f ? (f.id ? 'Editar lembrete' : 'Novo lembrete: ' + (TIPOS[f.tipo] || TIPOS.outro).label.toLowerCase()) : '',
      lembFormNome: f ? f.nome : '', lembFormErro: f ? (f.erro || '') : '', lembFormTemErro: !!(f && f.erro),
      onLembNome: (e) => setF({ nome: e.target.value, erro: '' }),
      lembFormHoras: f ? f.horas.map((h, i) => ({ id: 'lh' + i, valor: h, label: 'Horário ' + (i + 1),
        onChange: (e) => { const hs = this.state.lembForm.horas.slice(); hs[i] = e.target.value; setF({ horas: hs, erro: '' }); },
        remover: () => setF({ horas: this.state.lembForm.horas.filter((_, j) => j !== i) }), podeRemover: f.horas.length > 1 })) : [],
      lembAddHora: () => { const hs = this.state.lembForm.horas.slice(); hs.push(hs.length ? hs[hs.length - 1] : '08:00'); setF({ horas: hs }); },
      lembSalvar: salvar, lembCancelar: () => set({ lembForm: null }),
      lembPilulaHoje: pil ? { feito: !!tomHoje[pil.id], hora: pil.horas[0], id: pil.id } : null,
      lembMarcarId: marcar
    };
  }
  /* ---------- Minha evolução ---------- */
  evolVals(s, set) {
    const pad = (n) => String(n).padStart(2, '0');
    const now = new Date();
    const hk = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
    const fmt = (k) => { const p = k.split('-'); return p[2] + '/' + p[1] + '/' + p[0].slice(2); };
    const CAMPOS = [['peso', 'Peso', 'kg', 'opcional'], ['cintura', 'Cintura', 'cm', ''], ['quadril', 'Quadril', 'cm', ''], ['braco', 'Braço', 'cm', ''], ['coxa', 'Coxa', 'cm', '']];
    const reg = (s.evol || []).slice().sort((a, b) => a.data.localeCompare(b.data));
    const num = (v) => { const n = parseFloat(String(v || '').replace(',', '.')); return isFinite(n) && n > 0 ? n : null; };
    const br = (n) => (Math.round(n * 10) / 10).toString().replace('.', ',');
    const f = s.evolForm;
    const setF = (o) => set({ evolForm: Object.assign({}, this.state.evolForm, o) });
    const novo = () => { const ult = reg[reg.length - 1] || {}; set({ evolForm: { data: hk, peso: '', cintura: '', quadril: '', braco: '', coxa: '', ph: ult } }); };
    const salvar = () => {
      const ff = this.state.evolForm; if (!ff) return;
      const r = { data: ff.data || hk }; let algum = false;
      CAMPOS.forEach((c) => { const n = num(ff[c[0]]); if (n) { r[c[0]] = n; algum = true; } });
      if (!algum) return set({ evolForm: null });
      const lista = (this.state.evol || []).filter((x) => x.data !== r.data).concat([r]);
      set({ evol: lista, evolForm: null, evolMedida: this.state.evolMedida || 'cintura' });
    };
    // diferença desde o início, com carinho
    const resumo = [];
    CAMPOS.forEach((c) => {
      const vals = reg.filter((x) => num(x[c[0]]));
      if (vals.length < 1) return;
      const ini = vals[0][c[0]], ult = vals[vals.length - 1][c[0]], d = ult - ini;
      resumo.push({ nome: c[1], valor: br(ult) + ' ' + c[2],
        dif: vals.length < 2 ? 'Primeiro registro' : (Math.abs(d) < 0.05 ? 'Igual ao início' : (d < 0 ? '−' : '+') + br(Math.abs(d)) + ' ' + c[2] + ' desde ' + fmt(vals[0].data)) });
    });
    // gráfico simples
    const med = s.evolMedida || 'cintura';
    const pts = reg.filter((x) => num(x[med])).map((x) => ({ d: x.data, v: x[med] }));
    const W = 300, H = 110;
    let linha = '', pontos = [];
    if (pts.length) {
      const vs = pts.map((p) => p.v), mn = Math.min(...vs), mx = Math.max(...vs), amp = (mx - mn) || 1;
      pontos = pts.map((p, i) => ({ x: pts.length === 1 ? W / 2 : 12 + i * (W - 24) / (pts.length - 1), y: 14 + (H - 28) * (1 - (p.v - mn) / amp), r: 4 }));
      linha = pontos.map((q, i) => (i ? 'L' : 'M') + q.x.toFixed(1) + ' ' + q.y.toFixed(1)).join(' ');
    }
    const fotos = (s.fotos || []).slice().sort((a, b) => a.data.localeCompare(b.data));
    const fa = s.fotoAberta ? fotos.find((x) => x.id === s.fotoAberta) : null;
    return {
      isEvolucao: s.sub === 'evolucao',
      abrirEvolucao: () => set({ tab: 'inicio', sub: 'evolucao', evolForm: null, fotoAberta: null }),
      evolNovo: novo, evolFormOn: !!f, evolFormOff: !f,
      evolCampos: f ? CAMPOS.map((c) => ({ id: 'ev-' + c[0], nome: c[1] + ' (' + c[2] + ')' + (c[3] ? ' · ' + c[3] : ''), valor: f[c[0]] || '',
        ph: f.ph && f.ph[c[0]] ? 'Último: ' + br(f.ph[c[0]]) : '', onChange: (e) => setF({ [c[0]]: e.target.value }) })) : [],
      evolData: f ? f.data : hk, onEvolData: (e) => setF({ data: e.target.value }), evolHoje: hk,
      evolSalvar: salvar, evolCancelar: () => set({ evolForm: null }),
      evolResumo: resumo, evolTemResumo: resumo.length > 0, evolSemResumo: resumo.length === 0,
      evolMedidas: CAMPOS.map((c) => ({ label: c[1], on: med === c[0], pick: () => set({ evolMedida: c[0] }),
        bg: med === c[0] ? '#6B2737' : '#FFFCFA', fg: med === c[0] ? '#FFF7F4' : '#4A2A31' })),
      evolLinha: linha, evolPontos: pontos.map((q) => 'M' + q.x.toFixed(1) + ' ' + q.y.toFixed(1) + ' h0').join(' '), evolTemGrafico: pts.length > 1, evolGraficoVazio: pts.length < 2,
      evolGraficoTxt: pts.length ? 'Faça mais um registro para ver sua linha.' : 'Ainda sem registros dessa medida.',
      evolHist: reg.slice().reverse().map((x) => ({ data: fmt(x.data),
        txt: CAMPOS.filter((c) => num(x[c[0]])).map((c) => c[1] + ' ' + br(x[c[0]]) + ' ' + c[2]).join(' · '),
        apagar: () => set({ evol: (this.state.evol || []).filter((y) => y.data !== x.data) }) })),
      evolTemHist: reg.length > 0,
      fotosLista: fotos.map((x) => ({ id: x.id, url: x.url, data: fmt(x.data), abrir: () => set({ fotoAberta: x.id }) })),
      fotosTem: fotos.length > 0, fotosComparar: fotos.length > 1,
      fotoAntes: fotos[0] ? { url: fotos[0].url, data: fmt(fotos[0].data) } : { url: '', data: '' },
      fotoAgora: fotos.length ? { url: fotos[fotos.length - 1].url, data: fmt(fotos[fotos.length - 1].data) } : { url: '', data: '' },
      fotoAbertaOn: !!fa, fotoAbertaUrl: fa ? fa.url : '', fotoAbertaData: fa ? fmt(fa.data) : '',
      fecharFoto: () => set({ fotoAberta: null }),
      apagarFoto: () => { const id = this.state.fotoAberta; if (window.versaFotos) window.versaFotos.apagar(id); set({ fotoAberta: null }); },
      onFoto: (e) => { const fl = e.target.files && e.target.files[0]; if (fl && window.versaFotos) window.versaFotos.adicionar(fl); e.target.value = ''; }
    };
  }
  /* ---------- Privacidade ---------- */
  privVals(s, set) {
    return {
      isPrivacidade: s.sub === 'privacidade',
      abrirPrivacidade: () => set({ tab: 'perfil', sub: 'privacidade', privConfirma: false, privMsg: '' }),
      privConfirmaOn: !!s.privConfirma, privConfirmaOff: !s.privConfirma,
      privPedir: () => set({ privConfirma: true }), privDesistir: () => set({ privConfirma: false }),
      privExcluir: () => { set({ privMsg: 'Apagando seus dados...' }); if (window.versaExcluirConta) window.versaExcluirConta().then((m) => { if (m) set({ privMsg: m }); }); },
      privMsg: s.privMsg || '', privTemMsg: !!s.privMsg,
      privTemConta: !!window.versaContaEmail
    };
  }
  homeVals(s, set, x) {
    const c = this.cicloVals(s, set), a = this.agendaVals(s, set), lb = this.lembVals(s, set), ev = this.evolVals(s, set), pv = this.privVals(s, set);
    const pad = (n) => String(n).padStart(2, '0');
    const now = new Date();
    const hhmm = pad(now.getHours()) + ':' + pad(now.getMinutes());
    const hojeKey = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
    const wd = (now.getDay() + 6) % 7;
    const datas = s.agDatas || {};
    const itens = (Object.prototype.hasOwnProperty.call(datas, hojeKey) ? datas[hojeKey] : ((s.days[wd] || {}).agenda || []))
      .filter((i) => (i.text || '').trim()).slice().sort((p, q) => (p.hora || '99').localeCompare(q.hora || '99'));
    const prox = itens.filter((i) => (i.hora || '') >= hhmm)[0];
    const I = {
      agenda: 'M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z',
      metas: 'M5 12l4 4 10-10',
      alim: 'M5 19c0-8 6-14 14-14 0 8-6 14-14 14zM5 19l7-7',
      treino: 'M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12',
      ciclo: 'M12 3c3 4 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 3-7 6-11z',
      auto: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
      lua: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z',
      eu: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20c1-4 4-6 8-6s7 2 8 6',
      sino: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0',
      evol: 'M4 19h16M6 15l4-4 3 3 5-6'
    };
    const irRotina = () => set({ tab: 'rotina', sub: null, agSel: null, agMes: 0, d: wd });
    const pct = x.tTot ? Math.round(100 * x.tFeitas / x.tTot) : 0;
    const resumoDia = [
      { rotulo: 'Próximo compromisso', texto: prox ? prox.hora + ' · ' + prox.text : (itens.length ? 'Agenda de hoje concluída' : 'Nada marcado. Toque para planejar'), icon: I.agenda, open: irRotina, temBarra: false, pct: '0%' },
      { rotulo: 'Metas do dia', texto: x.tFeitas + ' de ' + x.tTot + ' feitas', icon: I.metas, open: irRotina, temBarra: true, pct: pct + '%' },
      { rotulo: 'Treino de hoje', texto: x.treinoHoje ? 'Treino de ' + x.treinoHoje[0].toLowerCase() + ' + cardio' : 'Descanso ativo', icon: I.treino, open: () => set({ sub: 'treino', d: wd }), temBarra: false, pct: '0%' },
      { rotulo: 'Meu ciclo', texto: c.cicloTem ? c.cicloDiaTxt + ' · ' + c.cicloFaseNome : 'Registrar minha menstruação', icon: I.ciclo, open: c.abrirCiclo, temBarra: false, pct: '0%' }
    ];
    const pl = lb.lembPilulaHoje;
    if (pl) resumoDia.splice(1, 0, { rotulo: 'Pílula de hoje', texto: pl.feito ? 'Tomada ✓' : 'Tomar às ' + pl.hora + ' · toque quando tomar', icon: I.sino, open: () => lb.lembMarcarId(pl.id), temBarra: false, pct: '0%' });
    if (!s.avFeita) resumoDia.push({ rotulo: 'Vamos nos conhecer?', texto: 'Fazer minha avaliação (2 min)', icon: I.eu, open: () => set({ tab: 'perfil', sub: 'avaliacao' }), temBarra: false, pct: '0%' });
    const atalhos = [
      ['Agenda', I.agenda, irRotina], ['Alimentação', I.alim, () => set({ sub: 'alimentacao', d: wd })], ['Treino', I.treino, () => set({ sub: 'treino', d: wd })],
      ['Meu ciclo', I.ciclo, c.abrirCiclo], ['Lembretes', I.sino, lb.abrirLembretes], ['Minha evolução', I.evol, ev.abrirEvolucao],
      ['Autocuidado', I.auto, () => set({ sub: 'autocuidado', d: wd })], ['Encerrar o dia', I.lua, () => set({ sub: 'encerrar' })]
    ].map((v) => ({ title: v[0], icon: v[1], open: v[2] }));
    const SEM = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];
    const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
    return Object.assign({}, c, a, lb, ev, pv, {
      agCalHome: a.agCal.map((cc) => cc.vazio ? cc : Object.assign({}, cc, { pick: () => { cc.pick(); set({ tab: 'rotina', sub: null }); } })),
      resumoDia, atalhos, dataHoje: SEM[wd] + ', ' + now.getDate() + ' de ' + MES[now.getMonth()],
      isEncerrar: s.sub === 'encerrar',
      temConta: !!window.versaContaEmail, contaEmail: window.versaContaEmail || '', sairConta: () => { if (window.versaSair) window.versaSair(); }
    });
  }
  agendaVals(s, set) {
    const VINHO = '#6B2737', MUTED = '#75585D';
    const pad = (n) => String(n).padStart(2, '0');
    const toKey = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    const fromKey = (k) => { const p = String(k).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2], 12); };
    const hoje = new Date(); hoje.setHours(12, 0, 0, 0);
    const hojeKey = toKey(hoje);
    const sel = s.agSel || hojeKey;
    const wd = (d) => (d.getDay() + 6) % 7;
    const SEM = ['segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado', 'domingo'];
    const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
    const nomeData = (k) => { const d = fromKey(k); const t = SEM[wd(d)] + ', ' + d.getDate() + ' de ' + MESES[d.getMonth()]; return t.charAt(0).toUpperCase() + t.slice(1); };
    const datas = s.agDatas || {};
    const proprio = (k) => Object.prototype.hasOwnProperty.call(datas, k);
    const itensDe = (k) => proprio(k) ? datas[k] : ((s.days[wd(fromKey(k))] || {}).agenda || []);
    const ordena = (a) => a.filter((x) => (x.text || '').trim() || (x.hora || '').trim()).slice().sort((x, y) => (x.hora || '99').localeCompare(y.hora || '99'));
    const setDia = (k, fn) => {
      const cur = this.state.agDatas || {};
      const base = Object.prototype.hasOwnProperty.call(cur, k) ? cur[k] : ((this.state.days[wd(fromKey(k))] || {}).agenda || []).map((x) => ({ hora: x.hora, text: x.text }));
      set({ agDatas: Object.assign({}, cur, { [k]: fn(base) }) });
    };
    const lembreteOk = typeof Notification !== 'undefined';
    const lembOn = !!s.lembretes && lembreteOk && Notification.permission === 'granted';

    const mk = (id, k) => {
      const editing = !!s.edit[id];
      const arr = itensDe(k);
      const sug = !proprio(k) && arr.length > 0;
      const ehHoje = k === hojeKey;
      const proprios = proprio(k) ? arr.filter((x) => (x.hora || '').trim() && (x.text || '').trim()) : [];
      return {
        editing, viewing: !editing, vazio: arr.length === 0, temItens: arr.length > 0,
        titulo: ehHoje ? 'Hoje · ' + nomeData(k).split(',')[1].trim() : nomeData(k),
        btn: editing ? 'Pronto' : 'Editar', btnBg: editing ? VINHO : '#FFFCFA', btnFg: editing ? '#FFF7F4' : VINHO,
        nota: editing ? 'Escolha o horário e escreva do seu jeito. Pode apagar ou adicionar à vontade.'
          : sug ? 'Sugestões da VERSA para este dia. Toque em Editar e deixe com a sua cara.'
          : arr.length ? 'Sua agenda. Eu te aviso 15 minutos antes de cada compromisso.' : '',
        vazioTxt: ehHoje ? 'Seu dia está livre. Que tal reservar um tempo só para você?' : 'Nada marcado para este dia ainda.',
        toggleEdit: () => {
          if (editing && Object.prototype.hasOwnProperty.call(this.state.agDatas || {}, k)) setDia(k, (a) => ordena(a));
          set({ edit: Object.assign({}, this.state.edit, { [id]: !editing }) });
        },
        novo: () => { setDia(k, (a) => a.concat([{ hora: '', text: '' }])); set({ edit: Object.assign({}, this.state.edit, { [id]: true }) }); },
        add: () => setDia(k, (a) => a.concat([{ hora: '', text: '' }])),
        items: arr.map((x, i) => ({ text: x.text, hora: x.hora || '--:--', horaV: x.hora || '',
          aria: 'Compromisso ' + (i + 1), ariaHora: 'Horário do compromisso ' + (i + 1), removeLabel: 'Remover ' + (x.text || 'compromisso'),
          onChange: (e) => { const v = e.target.value; setDia(k, (a) => a.map((y, j) => j === i ? Object.assign({}, y, { text: v }) : y)); },
          onHora: (e) => { const v = e.target.value; setDia(k, (a) => a.map((y, j) => j === i ? Object.assign({}, y, { hora: v }) : y)); },
          remove: () => setDia(k, (a) => a.filter((y, j) => j !== i)) })),
        temExport: proprios.length > 0,
        exportar: () => { if (window.versaExportarAgenda) window.versaExportarAgenda(k, proprios); }
      };
    };

    // calendário do mês da rotina
    const base = new Date(hoje.getFullYear(), hoje.getMonth() + (s.agMes || 0), 1, 12);
    const nDias = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
    const cel = [];
    for (let i = 0; i < wd(base); i++) cel.push({ vazio: true, n: '', bg: 'transparent', fg: 'transparent', border: 'transparent', dot: 'transparent', aria: '', pick: () => {} });
    for (let i = 1; i <= nDias; i++) {
      const d = new Date(base.getFullYear(), base.getMonth(), i, 12); const k = toKey(d);
      const on = k === sel, eh = k === hojeKey;
      const tem = proprio(k) && datas[k].some((x) => (x.text || '').trim());
      cel.push({ vazio: false, n: String(i), bg: on ? VINHO : 'transparent', fg: on ? '#FFF7F4' : '#2E1B20', border: eh && !on ? VINHO : 'transparent',
        dot: tem ? (on ? '#FFF7F4' : '#C98F99') : 'transparent',
        aria: nomeData(k) + (eh ? ', hoje' : '') + (tem ? ', com compromissos' : ''),
        pick: () => set({ agSel: k, d: wd(d), edit: Object.assign({}, this.state.edit, { agRot: false }) }) });
    }
    const MesCap = (m) => m.charAt(0).toUpperCase() + m.slice(1);
    return {
      agHome: mk('agHome', hojeKey), agRot: mk('agRot', sel),
      diaTitulo: nomeData(sel) + (sel === hojeKey ? ' · hoje' : ''),
      agCal: cel, agMesTitulo: MesCap(MESES[base.getMonth()]) + ' ' + base.getFullYear(),
      agMesAnt: () => set({ agMes: (this.state.agMes || 0) - 1 }), agMesProx: () => set({ agMes: (this.state.agMes || 0) + 1 }),
      agIrHoje: () => set({ agSel: hojeKey, agMes: 0, d: wd(hoje) }), agForaDeHoje: sel !== hojeKey || (s.agMes || 0) !== 0,
      lembOn, lembOff: !lembOn,
      lembTxt: lembOn ? 'Lembretes ligados: aviso 15 min antes' : 'Ativar lembrete 15 min antes',
      lembBg: lembOn ? '#F7E8E4' : VINHO, lembFg: lembOn ? VINHO : '#FFF7F4',
      lembAviso: s.lembAviso || '',
      lembToggle: () => {
        if (lembOn) { set({ lembretes: false, lembAviso: 'Lembretes desligados.' }); return; }
        if (!lembreteOk) { set({ lembAviso: 'Para receber avisos, instale a VERSA na tela inicial do celular e abra por lá.' }); return; }
        Notification.requestPermission().then((p) => {
          if (p === 'granted') {
            set({ lembretes: true, lembAviso: 'Pronto! Vou te avisar 15 minutos antes de cada compromisso.' }); if (window.versaTestarLembrete) window.versaTestarLembrete();
            if (window.versaAtivarPush) window.versaAtivarPush().then((ok) => { if (ok) set({ lembAviso: 'Pronto! Vou te avisar 15 minutos antes de cada compromisso, mesmo com o app fechado.' }); });
          }
          else set({ lembretes: false, lembAviso: 'O celular bloqueou os avisos. Libere em Ajustes, Notificações, VERSA.' });
        });
      }
    };
  }
  cicloVals(s, set) {
    const c = s.ciclo || {};
    const VINHO = '#6B2737';
    const pad = (n) => String(n).padStart(2, '0');
    const toKey = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    const fromKey = (k) => { const p = String(k).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2], 12); };
    const hoje = new Date(); hoje.setHours(12, 0, 0, 0);
    const dd = (d) => pad(d.getDate()) + '/' + pad(d.getMonth() + 1);
    const addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
    const diff = (a, b) => Math.round((a - b) / 864e5);
    const L = c.duracao || 28, P = c.menstr || 5, ov = L - 14;
    const tem = !!c.inicio;
    const FASES = {
      menstrual: { nome: 'Menstruação', resumo: 'Seu corpo está pedindo mais calma. Vá no seu ritmo.',
        treino: 'Treino leve: caminhada, alongamento, yoga ou musculação com menos carga. Com cólica forte, descanse sem culpa.',
        alim: 'Feijão, carne magra e folhas escuras repõem o ferro. Chá quente, bastante água e menos sal ajudam na cólica e no inchaço.',
        cuidado: 'Bolsa de água morna na barriga, banho quente e uma horinha a mais de sono.',
        emocional: 'Está tudo bem ir mais devagar. Descansar também é evoluir.' },
      folicular: { nome: 'Fase folicular', resumo: 'A energia está voltando! Ótima fase para se desafiar.',
        treino: 'Boa fase para treinos mais intensos e para aumentar a carga aos poucos.',
        alim: 'Proteína em todas as refeições, frutas, verduras e grãos integrais para acompanhar a disposição.',
        cuidado: 'A pele costuma ficar mais bonita. Aproveite para cuidar do cabelo e testar algo novo.',
        emocional: 'Fase boa para começar projetos e organizar a semana.' },
      ovulatoria: { nome: 'Período fértil', resumo: 'Você no auge da energia, da disposição e da autoestima.',
        treino: 'Pico de força: aproveite para treinos fortes, mas capriche no aquecimento.',
        alim: 'Fibras, frutas e muita água. Castanhas e peixes ajudam no equilíbrio.',
        cuidado: 'Que tal usar aquele look que você ama? A autoestima costuma estar lá em cima.',
        emocional: 'Fase mais sociável: ótima para encontros, conversas importantes e reuniões.' },
      lutea: { nome: 'Fase lútea', resumo: 'Hora de desacelerar aos poucos e se acolher.',
        treino: 'Mantenha o treino com carga moderada e pausas maiores. Perto da menstruação, prefira o leve.',
        alim: 'Vontade de doce? Chocolate amargo, banana com aveia e castanhas ajudam. Menos sal reduz o inchaço.',
        cuidado: 'Durma bem, beba água e diminua o café se estiver mais ansiosa.',
        emocional: 'A TPM pode deixar tudo mais intenso. Seja gentil com você e converse comigo se precisar.' }
    };
    const faseDoDia = (day) => day <= P ? 'menstrual' : day < ov - 4 ? 'folicular' : day <= ov + 1 ? 'ovulatoria' : 'lutea';
    let st = null, dayRaw = 0, atraso = 0, day = 0, cs = null;
    if (tem) {
      st = fromKey(c.inicio);
      dayRaw = diff(hoje, st) + 1;
      if (dayRaw > L) { atraso = dayRaw - L; }
      day = atraso ? L : dayRaw;
      cs = st;
    }
    const fase = tem ? (atraso ? 'lutea' : faseDoDia(day)) : null;
    const F = fase ? FASES[fase] : null;
    const proxMenstr = tem ? addD(st, L) : null;
    let fIni = tem ? addD(cs, ov - 6) : null, fFim = tem ? addD(cs, ov) : null, ovD = tem ? addD(cs, ov - 1) : null;
    if (tem && diff(hoje, fFim) > 0) { fIni = addD(fIni, L); fFim = addD(fFim, L); ovD = addD(ovD, L); }
    const emDias = (d) => { const n = diff(d, hoje); return n === 0 ? 'hoje' : n === 1 ? 'amanhã' : 'em ' + n + ' dias'; };

    // calendário do mês
    const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    const base = new Date(hoje.getFullYear(), hoje.getMonth() + (s.cicloMes || 0), 1, 12);
    const nDias = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
    const vazio = (base.getDay() + 6) % 7;
    const hist = (c.hist || []).map(fromKey).sort((a, b) => a - b);
    const tipoDia = (d) => {
      if (!tem) return null;
      const n = diff(d, st);
      if (n < 0) {
        let ult = null; for (const h of hist) if (diff(d, h) >= 0) ult = h;
        return ult && diff(d, ult) < P ? 'menstr' : null;
      }
      if (atraso && n >= L) return null;
      const dc = (n % L) + 1;
      if (dc <= P) return n < L && diff(d, hoje) <= 0 ? 'menstr' : 'prev';
      if (dc === ov) return 'ovul';
      if (dc >= ov - 5 && dc <= ov + 1) return 'fertil';
      return null;
    };
    const cel = [];
    for (let i = 0; i < vazio; i++) cel.push({ n: '', bg: 'transparent', fg: 'transparent', border: 'transparent', peso: '400', aria: '' });
    for (let i = 1; i <= nDias; i++) {
      const d = new Date(base.getFullYear(), base.getMonth(), i, 12);
      const t = tipoDia(d), ehHoje = diff(d, hoje) === 0;
      const st2 = { menstr: [VINHO, '#FFF7F4', 'menstruação'], prev: ['#C98F99', '#FFF7F4', 'menstruação prevista'], ovul: ['#E8B4BC', '#4A1F2A', 'ovulação prevista'], fertil: ['#F7E1DC', '#4A1F2A', 'período fértil'] }[t] || ['transparent', '#2E1B20', ''];
      cel.push({ n: String(i), bg: st2[0], fg: st2[1], border: ehHoje ? '#2E1B20' : 'transparent', peso: ehHoje ? '700' : '500',
        aria: i + ' de ' + MESES[base.getMonth()].toLowerCase() + (st2[2] ? ', ' + st2[2] : '') + (ehHoje ? ', hoje' : '') });
    }

    const setup = s.cicloSetup || { data: '', duracao: 28, menstr: 5 };
    const setSetup = (o) => set({ cicloSetup: Object.assign({}, this.state.cicloSetup || setup, o) });
    const mostraForm = !tem || !!s.cicloEditando;
    return {
      isCiclo: s.sub === 'ciclo', cicloTem: tem, cicloSemDados: !tem, cicloForm: mostraForm, cicloPainel: tem && !s.cicloEditando,
      cicloDiaTxt: atraso ? 'Menstruação atrasada há ' + atraso + (atraso === 1 ? ' dia' : ' dias') : 'Dia ' + day + ' do ciclo',
      cicloFaseNome: F ? (atraso ? 'Esperando a menstruação' : F.nome) : '', cicloResumo: F ? (atraso ? 'Atrasos acontecem por estresse, sono ou mudanças na rotina. Se passar de uma semana, vale um teste de gravidez ou conversar com sua ginecologista.' : F.resumo) : '',
      cicloProxTxt: tem ? (atraso ? 'Era esperada em ' + dd(proxMenstr) : 'Próxima menstruação: ' + dd(proxMenstr) + ' (' + emDias(proxMenstr) + ')') : '',
      cicloFertilTxt: tem ? 'Período fértil: ' + dd(fIni) + ' a ' + dd(fFim) : '',
      cicloOvTxt: tem ? 'Ovulação prevista: ' + dd(ovD) + ' (' + emDias(ovD) + ')' : '',
      cicloConfigTxt: tem ? 'Ciclo de ' + L + ' dias · menstruação de ' + P + ' dias' : '',
      cicloDicas: F ? [['Treino', F.treino], ['Alimentação', F.alim], ['Autocuidado', F.cuidado], ['Emoções', F.emocional]].map((x) => ({ titulo: x[0], texto: x[1] })) : [],
      cicloHomeKicker: tem ? ('SEU CICLO · ' + (atraso ? 'ATRASO DE ' + atraso + (atraso === 1 ? ' DIA' : ' DIAS') : 'DIA ' + day)) : 'SEU CICLO',
      cicloHomeTitulo: F ? (atraso ? 'Esperando a menstruação' : F.nome) : 'Acompanhe seu ciclo',
      cicloHomeTexto: F ? (atraso ? 'Sua menstruação está atrasada. Se ela já veio, registre no app.' : F.resumo) : 'Registre sua menstruação e eu adapto treino, alimentação e autocuidado a cada fase.',
      cicloHomeBtn: tem ? 'Ver meu ciclo' : 'Começar agora',
      cicloTreinoTxt: F && !atraso ? F.nome + ': ' + F.treino : '',
      cicloTreinoMostra: !!(F && !atraso),
      cicloFaseKey: atraso ? null : fase, cicloTPM: !!(tem && !atraso && fase === 'lutea' && day >= L - 3),
      cicloAlimOn: !!(F && !atraso), cicloAlimTitulo: F && !atraso ? (fase === 'lutea' && day >= L - 3 ? 'TPM' : F.nome).toUpperCase() : '',
      cicloAlimTxt: F && !atraso ? (fase === 'menstrual' ? 'Hoje vale caprichar no ferro: feijão, carne magra ou ovo no almoço, e uma laranja de sobremesa para ajudar a absorver. Chá quente e menos sal ajudam na cólica.'
        : (fase === 'lutea' && day >= L - 3) ? 'Vontade de doce é normal agora. Pode incluir 2 quadradinhos de chocolate 70% no lanche, sem culpa. Menos sal e mais água ajudam no inchaço.'
        : F.alim) : '',
      abrirCiclo: () => set({ tab: 'inicio', sub: 'ciclo' }),
      cicloMesTitulo: MESES[base.getMonth()] + ' ' + base.getFullYear(),
      cicloCelulas: cel,
      cicloMesAnt: () => set({ cicloMes: (this.state.cicloMes || 0) - 1 }),
      cicloMesProx: () => set({ cicloMes: (this.state.cicloMes || 0) + 1 }),
      cicloComecou: () => {
        const cur = this.state.ciclo || {}; const hk = toKey(hoje);
        if (cur.inicio === hk) return;
        const h = (cur.hist || []).concat(cur.inicio ? [cur.inicio] : []).slice(-12);
        const starts = h.concat([hk]).map(fromKey).sort((a, b) => a - b);
        const diffs = []; for (let i = 1; i < starts.length; i++) { const x = diff(starts[i], starts[i - 1]); if (x >= 20 && x <= 45) diffs.push(x); }
        const novaDur = diffs.length ? Math.round(diffs.slice(-6).reduce((a, b) => a + b, 0) / diffs.slice(-6).length) : (cur.duracao || 28);
        set({ ciclo: Object.assign({}, cur, { inicio: hk, hist: h, duracao: novaDur }), cicloMes: 0 });
      },
      cicloComecouTxt: tem && c.inicio === toKey(hoje) ? 'Registrado: sua menstruação começou hoje' : 'Minha menstruação começou hoje',
      cicloEditar: () => set({ cicloEditando: true, cicloSetup: { data: c.inicio || '', duracao: L, menstr: P } }),
      cicloCancelar: () => set({ cicloEditando: false }),
      cicloPodeCancelar: tem,
      cicloHojeKey: toKey(hoje),
      cicloSetupData: setup.data, onCicloData: (e) => setSetup({ data: e.target.value }),
      cicloSetupDur: String(setup.duracao), cicloSetupMen: String(setup.menstr),
      cicloDurMenos: () => setSetup({ duracao: Math.max(20, (this.state.cicloSetup || setup).duracao - 1) }),
      cicloDurMais: () => setSetup({ duracao: Math.min(45, (this.state.cicloSetup || setup).duracao + 1) }),
      cicloMenMenos: () => setSetup({ menstr: Math.max(2, (this.state.cicloSetup || setup).menstr - 1) }),
      cicloMenMais: () => setSetup({ menstr: Math.min(10, (this.state.cicloSetup || setup).menstr + 1) }),
      cicloSalvarOk: !!setup.data, cicloSalvarBg: setup.data ? VINHO : '#C9B3B7',
      cicloSalvar: () => {
        const su = this.state.cicloSetup || setup; if (!su.data) return;
        const cur = this.state.ciclo || {};
        set({ ciclo: { inicio: su.data, duracao: su.duracao, menstr: su.menstr, hist: (cur.hist || []).filter((h) => h < su.data) }, cicloEditando: false, cicloMes: 0 });
      }
    };
  }
  renderVals() {
    const s = this.state;
    const set = (o) => this.setState(o);
    const view = s.sub || s.tab;
    const h = new Date().getHours();
    const saudacao = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
    const ROSE = '#F2D9D4', VINHO = '#6B2737', MUTED = '#75585D';

    const moodsDef = [
      ['Radiante', '#F6C9CF', 'M8 13.5c1.5 3 6.5 3 8 0', 'Que energia linda! Aproveite para fazer o treino completo hoje.'],
      ['Bem', '#F4D9B8', 'M9 14.5c1.2 1.4 4.8 1.4 6 0', 'Que bom! Vamos manter esse ritmo com leveza.'],
      ['Neutra', '#EADFD6', 'M9 15h6', 'Tudo bem ter dias assim. Um passo pequeno já conta.'],
      ['Cansada', '#E3D3E0', 'M9 16c1.5-1 4.5-1 6 0', 'Hoje pode ser um treino leve de alongamento. Descansar também é evoluir.'],
      ['Sensível', '#D9DCE8', 'M8.5 16.5c2-2 5-2 7 0', 'Estou aqui com você. Quer conversar um pouco com a VERSA?']
    ];
    const moods = moodsDef.map((m, i) => ({
      label: m[0], tone: m[1], mouth: m[2], on: s.mood === i,
      bg: s.mood === i ? '#F7E8E4' : '#FFFCFA', border: s.mood === i ? VINHO : '#ECDDD5',
      pick: () => set({ mood: i })
    }));

    const openSub = (k) => () => set({ sub: k });
    const icons = {
      alim: 'M5 19c0-8 6-14 14-14 0 8-6 14-14 14zM5 19l7-7',
      treino: 'M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12',
      org: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',
      auto: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
      ciclo: 'M12 3c3 4 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 3-7 6-11z'
    };
    const areas = [
      { title: 'Alimentação', sub: 'Sua dieta ou sugestões', icon: icons.alim, open: openSub('alimentacao') },
      { title: 'Treino', sub: 'Academia + cardio', icon: icons.treino, open: openSub('treino') },
      { title: 'Organização', sub: '3 prioridades', icon: icons.org, open: () => set({ tab: 'rotina', sub: null }) },
      { title: 'Autocuidado', sub: 'Rituais de hoje', icon: icons.auto, open: openSub('autocuidado') },
      { title: 'Meu ciclo', sub: 'Menstruação e fases', icon: icons.ciclo, open: openSub('ciclo') }
    ];
    const areasRotina = [areas[0], areas[1], areas[3], areas[4]];
    const temasAmiga = [
      ['Relacionamento', 'Conversas, conflitos e conexão', 'M7 8h10M7 12h6M4 5h16v11H9l-5 4z', 'Relacionamento'],
      ['Look e estilo', 'Do dia a dia ao primeiro encontro', 'M12 7a2 2 0 1 1 2 2c-1 .5-2 1-2 2v1M3 19l9-6 9 6z', 'Look e estilo'],
      ['Filhos', 'Rotina, sono, escola e você', 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c.5-3.5 3-5 6-5s5.5 1.5 6 5M17 11a2.5 2.5 0 1 0 0-5M16 15c3 0 4.5 1.5 5 5', 'Filhos'],
      ['Desabafar', 'Sem julgamento, quando precisar', 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z', 'Bem-estar']
    ].map((x) => ({ title: x[0], sub: x[1], icon: x[2], open: () => set({ tab: 'chat', sub: null, topic: x[3] }) }));

    const semCurto = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
    const semLongo = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo'];
    const hojeIdx = (new Date().getDay() + 6) % 7;
    const diaNome = (i) => semLongo[i].charAt(0).toUpperCase() + semLongo[i].slice(1) + (i < 5 ? '-feira' : '');
    const diasSemana = semCurto.map((d, i) => ({ sem: d, hoje: i === hojeIdx ? 'hoje' : '', on: s.d === i, aria: diaNome(i) + (i === hojeIdx ? ', hoje' : ''),
      bg: s.d === i ? VINHO : '#FFFCFA', fg: s.d === i ? '#FFF7F4' : '#2E1B20',
      pick: () => set({ d: i, exAberto: null, treinoSalvoMsg: false }) }));
    const updDay = (di, key, fn) => {
      const nd = this.state.days.slice(); const o = Object.assign({}, nd[di]); o[key] = fn(o[key]); nd[di] = o; set({ days: nd });
    };
    const mkList = (id, di, key, o) => {
      const arr = s.days[di][key]; const editing = !!s.edit[id];
      const quando = di === hojeIdx ? 'hoje' : semLongo[di];
      return { editing, viewing: !editing, vazio: arr.length === 0,
        btn: editing ? 'Pronto' : 'Editar', btnBg: editing ? VINHO : '#FFFCFA', btnFg: editing ? '#FFF7F4' : VINHO,
        nota: editing ? 'Escreva do seu jeito, apague ou adicione o que quiser.' : 'Sugestões da VERSA para ' + quando + '. Toque em Editar e deixe do seu jeito.',
        addLabel: o.add,
        toggleEdit: () => set({ edit: Object.assign({}, this.state.edit, { [id]: !editing }) }),
        add: () => updDay(di, key, (a) => a.concat([o.blank()])),
        items: arr.map((x, i) => ({ text: x.text, hora: x.hora, done: !!x.done, n: String(i + 1),
          dot: x.done ? '#84394A' : 'transparent', fg: x.done ? MUTED : '#2E1B20', deco: x.done ? 'line-through' : 'none',
          aria: o.item + ' ' + (i + 1), ariaHora: 'Horário ' + (i + 1), removeLabel: 'Remover ' + (x.text || o.item.toLowerCase()),
          toggle: () => updDay(di, key, (a) => a.map((y, j) => j === i ? Object.assign({}, y, { done: !y.done }) : y)),
          onChange: (e) => { const v = e.target.value; updDay(di, key, (a) => a.map((y, j) => j === i ? Object.assign({}, y, { text: v }) : y)); },
          onHora: (e) => { const v = e.target.value; updDay(di, key, (a) => a.map((y, j) => j === i ? Object.assign({}, y, { hora: v }) : y)); },
          remove: () => updDay(di, key, (a) => a.filter((y, j) => j !== i)) }))
      };
    };
    const diL = view === 'inicio' ? hojeIdx : s.d;
    const agHome = mkList('agHome', hojeIdx, 'agenda', { add: 'Adicionar compromisso', item: 'Compromisso', blank: () => ({ hora: '', text: '' }) });
    const agRot = mkList('agRot', s.d, 'agenda', { add: 'Adicionar compromisso', item: 'Compromisso', blank: () => ({ hora: '', text: '' }) });
    const taskL = mkList('tasks', diL, 'tasks', { add: 'Adicionar meta', item: 'Meta', blank: () => ({ text: '', done: false }) });
    const prioL = mkList('prios', diL, 'prios', { add: 'Adicionar prioridade', item: 'Prioridade', blank: () => ({ text: '', done: false }) });
    const ritL = mkList('rits', s.d, 'rits', { add: 'Adicionar ritual', item: 'Ritual', blank: () => ({ text: '', done: false }) });

    const hojeD = s.days[hojeIdx];
    const tFeitas = hojeD.tasks.filter((x) => x.done).length, tTot = hojeD.tasks.length;
    const pFeitas = hojeD.prios.filter((x) => x.done).length, pTot = hojeD.prios.length;
    const ciTarefas = 'Você marcou ' + tFeitas + ' de ' + tTot + ' metas do dia. ' +
      (tTot && tFeitas === tTot ? 'Que orgulho!' : tFeitas > 0 ? 'Cada uma conta, de verdade.' : 'Tudo bem, amanhã é outro dia.');
    const ciAgendaOps = [['sim', 'Sim'], ['parte', 'Em parte'], ['nao', 'Ainda não']].map((x) => ({ label: x[1], on: s.ciAgenda === x[0],
      bg: s.ciAgenda === x[0] ? VINHO : '#FFFCFA', fg: s.ciAgenda === x[0] ? '#FFF7F4' : '#2E1B20', pick: () => set({ ciAgenda: x[0] }) }));
    const nota = ((tTot ? tFeitas / tTot : 0) + (pTot ? pFeitas / pTot : 0) + ({ sim: 1, parte: 0.5, nao: 0 }[s.ciAgenda] || 0)) / 3;
    const ciMensagem = nota >= 0.75 ? 'Que dia, ' + (((s.av.nome || '').trim().split(/\s+/)[0]) || 'você') + '! Você cuidou do que importava. Tenha orgulho de você e descanse bem.'
      : nota >= 0.35 ? 'Você fez o que deu, e isso já é muito. Amanhã a gente reorganiza junto, no seu ritmo. Descanse bem.'
      : 'Tem dias que são assim, e está tudo bem. Você não está atrasada, está vivendo. Amanhã é um novo começo, e eu estou aqui com você.';

    const topicsDef = ['Geral', 'Relacionamento', 'Look e estilo', 'Filhos', 'Alimentação', 'Treino', 'Organização', 'Bem-estar'];
    const topics = topicsDef.map((t) => ({ label: t, on: s.topic === t,
      bg: s.topic === t ? VINHO : '#FFFCFA', fg: s.topic === t ? '#FFF7F4' : '#4A2A31', pick: () => set({ topic: t }) }));
    const msgs = s.msgs.map((m) => m.from === 'u'
      ? { text: m.text, align: 'flex-end', bg: VINHO, fg: '#FFF7F4', border: VINHO, radius: '22px 22px 6px 22px' }
      : { text: m.text, align: 'flex-start', bg: '#FFFCFA', fg: '#2E1B20', border: '#ECDDD5', radius: '22px 22px 22px 6px' });
    const sugDef = {
      'Geral': ['Quero organizar minha rotina', 'Me dá uma motivação para hoje', 'Só quero desabafar'],
      'Alimentação': ['Quero uma ideia de almoço leve', 'O que comer antes do treino?'],
      'Treino': ['Qual meu treino de hoje?', 'Tenho só 15 minutos'],
      'Organização': ['Me ajuda com a agenda de hoje', 'Estou sem tempo para nada'],
      'Bem-estar': ['Estou ansiosa hoje', 'Me ajuda a dormir melhor'],
      'Relacionamento': ['Brigamos e não sei o que dizer', 'Como manter a conexão no dia a dia?'],
      'Look e estilo': ['Look para o primeiro encontro', 'O que usar numa entrevista?'],
      'Filhos': ['Meu filho não quer dormir', 'Como ter tempo para mim sendo mãe?']
    };
    const sugestoes = sugDef[s.topic].map((t) => ({ text: t, send: () => this.enviarTexto(t) }));

    const copos = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({
      bg: i < s.days[s.d].agua ? '#C98F99' : '#FFFCFA', label: 'Copo ' + (i + 1),
      tap: () => updDay(s.d, 'agua', (a) => a === i + 1 ? i : i + 1)
    }));
    const pill2 = (on) => ({ bg: on ? VINHO : 'transparent', fg: on ? '#FFF7F4' : '#4A2A31' });
    const alimModos = [['sugestao', 'Quero sugestões'], ['propria', 'Tenho minha dieta']].map((m) =>
      Object.assign({ label: m[1], on: s.alimModo === m[0], pick: () => set({ alimModo: m[0] }) }, pill2(s.alimModo === m[0])));
    const planos = [
      ['1.000', [
        ['Café da manhã', '250 kcal', '1 pão francês sem miolo com 1 ovo mexido e café com leite desnatado.'],
        ['Almoço', '350 kcal', '3 colheres de arroz, 2 de feijão, 1 filé de frango grelhado e salada à vontade.'],
        ['Lanche', '150 kcal', '1 iogurte natural com 1 banana pequena.'],
        ['Jantar', '250 kcal', 'Omelete de 2 ovos com tomate e espinafre, e salada verde.']]],
      ['1.200', [
        ['Café da manhã', '300 kcal', '2 fatias de pão integral com queijo branco, 1 fruta e café com leite.'],
        ['Almoço', '430 kcal', '4 colheres de arroz, 2 de feijão, 1 filé de frango ou carne magra, legumes e salada.'],
        ['Lanche', '200 kcal', '1 iogurte natural com 2 colheres de aveia e 1 fruta.'],
        ['Jantar', '270 kcal', 'Wrap integral com frango desfiado, alface e tomate.']]],
      ['1.500', [
        ['Café da manhã', '400 kcal', '2 fatias de pão integral, 2 ovos mexidos, 1 fruta e café com leite.'],
        ['Almoço', '500 kcal', '5 colheres de arroz, 1 concha de feijão, 1 filé de frango, legumes cozidos e salada.'],
        ['Lanche', '300 kcal', 'Iogurte natural com aveia, 1 banana e um punhado de castanhas.'],
        ['Jantar', '300 kcal', 'Batata cozida com carne moída magra refogada e salada.']]]
    ];
    const kcalOps = planos.map((p, i) => ({ v: p[0], on: s.kcal === i, pick: () => set({ kcal: i }),
      bg: s.kcal === i ? VINHO : '#FFFCFA', fg: s.kcal === i ? '#FFF7F4' : '#2E1B20', border: s.kcal === i ? VINHO : '#ECDDD5' }));
    const refeicoes = planos[s.kcal][1].map((r) => ({ nome: r[0], kcal: r[1], desc: r[2] }));
    const dietaDef = [['cafe', 'Café da manhã', 'Ex.: 2 ovos, 1 fatia de pão integral, café'], ['almoco', 'Almoço', 'Ex.: 100 g de arroz, 120 g de frango, salada'],
      ['lanche', 'Lanche', 'Ex.: 1 fruta e 1 iogurte'], ['jantar', 'Jantar', 'Ex.: omelete com legumes']];
    const dietaCampos = dietaDef.map((d) => {
      const v = s.days[s.d].dieta[d[0]] || '';
      return { id: 'dieta-' + d[0], nome: d[1], ph: d[2], valor: v, mostra: v || 'Ainda não preenchido', fg: v ? '#4A2A31' : MUTED,
        onChange: (e) => { const v2 = e.target.value; updDay(s.d, 'dieta', (o) => Object.assign({}, o, { [d[0]]: v2 })); } };
    });

    const treinoModos = [['montado', 'Montar meu treino'], ['proprio', 'Tenho meu treino']].map((m) =>
      Object.assign({ label: m[1], on: s.treinoModo === m[0], pick: () => set({ treinoModo: m[0], treinoSalvoMsg: false }) }, pill2(s.treinoModo === m[0])));
    const CARDIO = ['Cardio', '30 minutos · esteira, bicicleta ou escada', 'Ritmo moderado: você consegue falar, mas não cantar. Pode ser caminhada inclinada na esteira, bicicleta ou escada.'];
    const plano = [
      ['Superiores', [
        ['Supino reto com halteres', '3 séries de 12', 'Deitada no banco, desça os halteres até a linha do peito e empurre para cima sem travar os cotovelos.'],
        ['Puxada frontal', '3 séries de 12', 'Puxe a barra até a altura do queixo, levando os cotovelos para baixo e o peito para frente.'],
        ['Remada baixa', '3 séries de 12', 'Coluna reta, puxe o triângulo até o abdômen e aperte as escápulas no final.'],
        ['Desenvolvimento com halteres', '3 séries de 12', 'Sentada, empurre os halteres acima da cabeça e desça até a altura das orelhas.'],
        ['Tríceps na polia', '3 séries de 15', 'Cotovelos colados ao corpo, estenda os braços para baixo e volte devagar.'],
        ['Rosca direta', '3 séries de 12', 'Suba a barra dobrando os cotovelos, sem balançar o tronco.']]],
      ['Glúteos', [
        ['Elevação pélvica', '4 séries de 12', 'Costas apoiadas no banco, suba o quadril contraindo os glúteos e segure 1 segundo no alto.'],
        ['Agachamento sumô', '3 séries de 12', 'Pés afastados e virados para fora, desça com o tronco reto segurando um halter.'],
        ['Glúteo na polia (coice)', '3 séries de 15 cada perna', 'Leve a perna para trás e para cima sem arquear a lombar.'],
        ['Cadeira abdutora', '3 séries de 15', 'Abra as pernas contra a resistência e volte controlando o movimento.'],
        ['Afundo com halteres', '3 séries de 10 cada perna', 'Dê um passo à frente e desça até os dois joelhos formarem 90 graus.']]],
      ['Inferiores', [
        ['Agachamento livre', '4 séries de 12', 'Pés na largura dos ombros, desça como se fosse sentar, joelhos alinhados com os pés.'],
        ['Leg press', '4 séries de 12', 'Empurre a plataforma sem tirar o quadril do banco e sem travar os joelhos.'],
        ['Cadeira extensora', '3 séries de 15', 'Estenda as pernas até o alto e desça devagar.'],
        ['Mesa flexora', '3 séries de 12', 'Deitada, dobre os joelhos trazendo o apoio em direção aos glúteos.'],
        ['Stiff com halteres', '3 séries de 12', 'Pernas quase estendidas, desça os halteres rente às pernas com a coluna reta.'],
        ['Panturrilha em pé', '3 séries de 20', 'Suba na ponta dos pés, segure 1 segundo e desça devagar.']]],
      ['Costas, ombros e abdômen', [
        ['Remada curvada com halteres', '3 séries de 12', 'Tronco inclinado à frente, puxe os halteres em direção ao quadril.'],
        ['Puxada com triângulo', '3 séries de 12', 'Puxe o triângulo até o peito mantendo os ombros longe das orelhas.'],
        ['Elevação lateral', '3 séries de 12', 'Suba os halteres pelas laterais até a altura dos ombros.'],
        ['Abdominal no solo', '3 séries de 15', 'Tire as escápulas do chão contraindo o abdômen, sem puxar o pescoço.'],
        ['Prancha', '3 séries de 30 segundos', 'Apoio nos antebraços, corpo alinhado da cabeça aos pés, abdômen firme.']]],
      ['Glúteos e posterior', [
        ['Elevação pélvica', '4 séries de 12', 'Costas apoiadas no banco, suba o quadril contraindo os glúteos e segure 1 segundo no alto.'],
        ['Agachamento búlgaro', '3 séries de 10 cada perna', 'Pé de trás apoiado no banco, desça com o tronco levemente inclinado.'],
        ['Cadeira flexora', '3 séries de 12', 'Sentada, dobre os joelhos puxando o apoio para baixo.'],
        ['Stiff com barra', '3 séries de 12', 'Desça a barra rente às pernas com a coluna reta, sentindo a parte de trás da coxa.'],
        ['Cadeira abdutora', '3 séries de 15', 'Abra as pernas contra a resistência e volte controlando o movimento.']]],
      null, null
    ];
    const planoCasa = [
      ['Superiores', [
        ['Flexão com joelhos no chão', '3 séries de 10', 'Mãos um pouco mais abertas que os ombros, joelhos no chão. Desça o peito até perto do chão e empurre de volta, abdômen firme.'],
        ['Tríceps na cadeira', '3 séries de 12', 'Mãos na borda de uma cadeira firme, pernas à frente. Dobre os cotovelos para trás e suba.'],
        ['Remada com mochila', '3 séries de 12', 'Coloque livros numa mochila. Tronco inclinado, puxe a mochila até a barriga apertando as costas.'],
        ['Desenvolvimento com garrafas', '3 séries de 12', 'Uma garrafa de água em cada mão, empurre acima da cabeça e desça até a altura das orelhas.'],
        ['Prancha', '3 séries de 30 segundos', 'Antebraços no chão, corpo reto da cabeça aos pés. Se cansar, apoie os joelhos.']]],
      ['Glúteos', [
        ['Ponte de glúteo', '4 séries de 15', 'Deitada, pés no chão. Suba o quadril apertando o bumbum e segure 2 segundos no alto.'],
        ['Agachamento sumô com mochila', '3 séries de 15', 'Pés afastados e virados para fora, abrace a mochila e desça com o tronco reto.'],
        ['Coice em quatro apoios', '3 séries de 15 cada perna', 'De quatro, leve uma perna para trás e para cima sem arquear a lombar.'],
        ['Abdução deitada de lado', '3 séries de 15 cada perna', 'Deitada de lado, suba a perna de cima devagar, sem girar o quadril.'],
        ['Afundo alternado', '3 séries de 10 cada perna', 'Um passo à frente, desça até os joelhos formarem 90 graus e volte.']]],
      ['Inferiores', [
        ['Agachamento livre', '4 séries de 15', 'Pés na largura dos ombros, desça como quem vai sentar numa cadeira.'],
        ['Afundo para trás', '3 séries de 10 cada perna', 'Dê um passo para trás e desça devagar, tronco reto.'],
        ['Cadeira na parede', '3 séries de 30 segundos', 'Costas na parede, desça até as coxas ficarem quase paralelas ao chão e segure.'],
        ['Panturrilha no degrau', '3 séries de 20', 'Ponta dos pés num degrau, suba e desça devagar segurando no corrimão.'],
        ['Ponte com uma perna', '3 séries de 10 cada perna', 'Como a ponte de glúteo, mas com uma perna esticada no ar.']]],
      ['Costas, ombros e abdômen', [
        ['Remada com mochila', '3 séries de 12', 'Tronco inclinado, puxe a mochila até a barriga apertando as costas.'],
        ['Super-homem', '3 séries de 12', 'Deitada de barriga para baixo, levante braços e pernas juntos e segure 2 segundos.'],
        ['Elevação lateral com garrafas', '3 séries de 12', 'Suba as garrafas pelas laterais até a altura dos ombros.'],
        ['Abdominal no chão', '3 séries de 15', 'Tire as escápulas do chão contraindo o abdômen, sem puxar o pescoço.'],
        ['Prancha lateral', '3 séries de 20 segundos cada lado', 'Apoiada num antebraço, quadril alto. Se cansar, apoie o joelho de baixo.']]],
      ['Glúteos e posterior', [
        ['Ponte de glúteo com pausa', '4 séries de 12', 'Suba o quadril e segure 3 segundos no alto apertando o bumbum.'],
        ['Agachamento búlgaro na cadeira', '3 séries de 10 cada perna', 'Pé de trás apoiado na cadeira, desça com o tronco levemente inclinado.'],
        ['Stiff com mochila', '3 séries de 12', 'Pernas quase esticadas, desça a mochila rente às pernas com a coluna reta.'],
        ['Coice em quatro apoios', '3 séries de 15 cada perna', 'Leve a perna para trás e para cima sem arquear a lombar.'],
        ['Abdução deitada de lado', '3 séries de 15 cada perna', 'Suba a perna de cima devagar, sem girar o quadril.']]],
      null, null
    ];
    const CARDIO_CASA = ['Cardio', '30 minutos · caminhada, dança ou escada', 'Pode dividir: 15 minutos de manhã e 15 à noite. Vale caminhada na rua, dançar na sala, subir escadas ou polichinelos.'];
    const local = s.treinoLocal || (s.av && s.av.local === 'Em casa' ? 'Em casa' : 'Academia');
    const emCasa = local === 'Em casa';
    const cv = this.cicloVals(s, set);
    const hkT = (() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })();
    const faseLeve = s.d === hojeIdx && (cv.cicloFaseKey === 'menstrual' || cv.cicloTPM);
    const leve = faseLeve && s.treinoNormalEm !== hkT;
    const motivoLeve = cv.cicloFaseKey === 'menstrual' ? 'você está menstruada' : 'a menstruação está chegando';
    const aliviar = (e) => [e[0], e[1].replace(/^(\d) séries/, (m, n) => Math.max(2, +n - 1) + ' séries') + ' · carga mais leve', e[2]];
    const CARDIO_LEVE = ['Cardio leve', '30 minutos · caminhada tranquila', 'Hoje é caminhada leve ou bicicleta tranquila. Com cólica forte, troque por alongamento e descanse sem culpa.'];
    const dp = (emCasa ? planoCasa : plano)[s.d];
    const cardioDia = leve ? CARDIO_LEVE : (emCasa ? CARDIO_CASA : CARDIO);
    const exList = dp ? (leve ? dp[1].map(aliviar) : dp[1]).concat([cardioDia]) : [];
    const exercicios = exList.map((e, i) => {
      const key = s.d + '-' + i, done = !!s.exDone[key], aberto = s.exAberto === key;
      return { nome: e[0], series: e[1], dica: e[2], done, aberto, dot: done ? '#84394A' : 'transparent',
        card: e === cardioDia ? '#F7E8E4' : '#FFFCFA',
        videoLabel: (aberto ? 'Fechar' : 'Ver') + ' execução de ' + e[0], checkLabel: 'Marcar ' + e[0] + ' como feito',
        verVideo: () => set({ exAberto: aberto ? null : key }),
        toggle: () => { const nd = Object.assign({}, this.state.exDone); nd[key] = !done; set({ exDone: nd }); } };
    });
    const exFeitos = exercicios.filter((x) => x.done).length;

    const av = s.av;
    const primeiroNome = (av.nome || '').trim().split(/\s+/)[0] || 'você';
    const pctTxt = (x) => Math.round(x * 100) + '%';
    const diaStats = (i) => {
      const dd = s.days[i];
      const cnt = (arr) => [arr.filter((x) => x.done).length, arr.length];
      const pl = plano[i]; const exN = pl ? pl[1].length + 1 : 0;
      let exD = 0; for (let j = 0; j < exN; j++) if (s.exDone[i + '-' + j]) exD++;
      const cats = [['Metas do dia', cnt(dd.tasks)], ['Prioridades', cnt(dd.prios)], ['Autocuidado', cnt(dd.rits)]];
      if (pl) cats.push(['Treino + cardio', [exD, exN]]);
      cats.push(['Água', [Math.min(dd.agua, 8) / 8, 1]]);
      let a = 0, b = 0; cats.forEach((c) => { a += c[1][0]; b += c[1][1]; });
      return { pct: b ? a / b : 0, cats };
    };
    const semana = [0, 1, 2, 3, 4, 5, 6].map(diaStats);
    const ate = semana.slice(0, hojeIdx + 1);
    const semanaFrac = ate.reduce((x, y) => x + y.pct, 0) / ate.length;
    const PLOT = 112;
    const grafico = semana.map((st, i) => {
      const futuro = i > hojeIdx, on = s.semSel === i;
      return { sem: semCurto[i], on, rotulo: on && !futuro ? pctTxt(st.pct) : '',
        h: futuro ? '0px' : Math.max(4, Math.round(st.pct * PLOT)) + 'px',
        cor: on ? '#6B2737' : '#C98F99', fgDia: on ? '#2E1B20' : MUTED, peso: on ? '600' : '400',
        aria: diaNome(i) + (futuro ? ': ainda não chegou' : ': ' + pctTxt(st.pct) + ' das atividades'),
        pick: () => set({ semSel: i }) };
    });
    const selFuturo = s.semSel > hojeIdx;
    const selCats = semana[s.semSel].cats.map((c) => {
      const f = c[1][1] ? c[1][0] / c[1][1] : 0;
      const txt = selFuturo ? '–' : c[0] === 'Água' ? (s.days[s.semSel].agua * 0.25).toFixed(2).replace('.', ',') + ' L de 2 L' : c[1][0] + ' de ' + c[1][1];
      return { nome: c[0], txt, w: selFuturo ? '0%' : Math.round(f * 100) + '%' };
    });
    const metaOk = semanaFrac >= 0.7;
    const msgDomingo = metaOk
      ? primeiroNome + ', a sua meta da semana foi alcançada! Você fez ' + pctTxt(semanaFrac) + ' das suas atividades. Parabéns, tenha orgulho de você!'
      : primeiroNome + ', essa semana você fez ' + pctTxt(semanaFrac) + ' das suas atividades. Não foi a semana que você queria, e tudo bem. Vamos juntas fazer a próxima ser melhor?';
    const toggleIn = (arr, x) => arr.indexOf(x) >= 0 ? arr.filter((y) => y !== x) : arr.concat([x]);
    const setAv = (o) => set({ av: Object.assign({}, this.state.av, o) });
    const chipsDe = (opts, isOn, onPick) => opts.map((x) => { const on = isOn(x); return { label: x, on,
      bg: on ? VINHO : '#FFFCFA', fg: on ? '#FFF7F4' : '#2E1B20', border: on ? VINHO : '#E2CFC6', pick: () => onPick(x) }; });
    const apoioTopic = { 'Filhos': 'Filhos', 'Relacionamento': 'Relacionamento', 'Estilo e autoestima': 'Look e estilo' };
    const apoioDica = {
      'Filhos': 'Ser mãe é lindo e cansativo ao mesmo tempo. Hoje, que tal 10 minutos só seus depois que eles dormirem? Se quiser, me conta como estão as coisas com eles.',
      'Relacionamento': 'Relacionamentos pedem cuidado dos dois lados, inclusive com você. Quer conversar sobre o que está sentindo?',
      'Pais e família': 'Família mexe com a gente, né? Lembre: colocar limites com carinho também é amor. Estou aqui se quiser desabafar.',
      'Estilo e autoestima': 'Você merece se olhar no espelho com carinho. Que tal escolher hoje uma roupa que te faz se sentir linda?',
      'Ansiedade': 'Se a ansiedade apertar hoje, pare um minuto: inspire em 4 tempos, segure 4 e solte em 6. Eu te acompanho.',
      'Sono': 'Hoje tente desligar as telas 30 minutos antes de dormir. Seu corpo e sua mente agradecem.',
      'Trabalho': 'Dias corridos no trabalho pedem pausas. Reserve 5 minutos entre uma tarefa e outra só para respirar.',
      'Alimentação emocional': 'Comer por emoção não é falta de força de vontade. Antes de beliscar, pergunte com carinho: é fome ou é cansaço?'
    };
    const ap0 = av.apoio[0];

    const subs = {
      alimentacao: ['ALIMENTAÇÃO', 'Comer bem, sem neura', 'Siga a sua própria dieta ou use as sugestões de alimentação saudável da VERSA, com comida simples do dia a dia.'],
      treino: ['TREINOS', (s.treinoLocal || (s.av && s.av.local)) === 'Em casa' ? 'Seu treino em casa' : 'Seu treino na academia', 'Use o treino que você já tem ou deixe a VERSA montar a sua semana. Todo treino termina com 30 minutos de cardio.'],
      lembretes: ['LEMBRETES', 'Eu te lembro', 'Pílula, remédio, água e vitamina na hora certa. Você só precisa cuidar de você.'],
      evolucao: ['MINHA EVOLUÇÃO', 'Seu caminho até aqui', 'Medidas e fotos só suas. O peso é opcional: cada corpo tem o seu tempo.'],
      privacidade: ['PRIVACIDADE', 'Seus dados, suas regras', 'Tudo o que você conta para a VERSA é seu. Aqui você vê o que guardamos e pode apagar quando quiser.'],
      avaliacao: ['AVALIAÇÃO INICIAL', 'Quero te conhecer', 'Leva 2 minutos. Assim a VERSA cuida de você do jeito certo, no seu ritmo.'],
      ciclo: ['CICLO MENSTRUAL', 'Seu ciclo, seu ritmo', 'Acompanhe a menstruação, o período fértil e a ovulação, com dicas para cada fase.'],
      encerrar: ['ENCERRAMENTO DO DIA', 'Como foi o seu dia?', 'Sem cobrança, tá? É só um momento para olhar o seu dia com carinho.'],
      autocuidado: ['AUTOCUIDADO', 'Um tempo para você', 'Pequenos gestos diários que fazem toda a diferença no seu bem-estar.']
    };
    const sd = subs[s.sub] || ['', '', ''];

    const navDef = [
      ['inicio', 'Início', 'M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z'],
      ['rotina', 'Minha rotina', 'M8 3v3M16 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z'],
      ['chat', 'Me conta', 'M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4A8 8 0 1 1 20 12z'],
      ['perfil', 'Meu perfil', 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-4 4.5-6 8-6s7 2 8 6']
    ];
    const nav = navDef.map((n) => {
      const on = s.tab === n[0] && !s.sub;
      return { label: n[1], icon: n[2], current: on ? 'page' : 'false', fg: on ? VINHO : MUTED, pill: on ? ROSE : 'transparent',
        go: () => set({ tab: n[0], sub: null }) };
    });

    return {
      setScroll: (el) => { this.scrollEl = el; },
      isInicio: view === 'inicio', isRotina: view === 'rotina', isChat: view === 'chat', isPerfil: view === 'perfil',
      isSub: !!s.sub, isAlimentacao: s.sub === 'alimentacao', isTreino: s.sub === 'treino', isAutocuidado: s.sub === 'autocuidado',
      saudacao, moods, hasMood: s.mood !== null, moodMsg: s.mood !== null ? moodsDef[s.mood][3] : '',
      goChat: () => set({ tab: 'chat', sub: null }), temasAmiga,
      areas, areasRotina, diasSemana, agHome, agRot, taskL, prioL, ritL, ciTarefas, ciAgendaOps, ciMensagem,
      diaTitulo: diaNome(s.d) + (s.d === hojeIdx ? ' · hoje' : ''), temGratidao: !!s.gratidao.trim(),
      notClosed: !s.closed, closed: s.closed, gratidao: s.gratidao,
      onGratidao: (e) => set({ gratidao: e.target.value }),
      fecharDia: () => set({ closed: true }), reabrirDia: () => set({ closed: false }),
      topics, msgs, typing: s.typing, sugestoes, showSugest: !s.typing,
      draft: s.draft, placeholder: s.topic === 'Geral' ? 'Me conta o que está pensando...' : 'Me conta sobre ' + s.topic.toLowerCase() + '...',
      onDraft: (e) => set({ draft: e.target.value }),
      onKey: (e) => { if (e.key === 'Enter') { e.preventDefault(); this.enviarTexto(s.draft); } },
      enviar: () => this.enviarTexto(s.draft),
      primeiroNome, inicial: primeiroNome.charAt(0).toUpperCase(), nomeCompleto: av.nome || 'Seu nome',
      perfilSub: s.avFeita ? 'Avaliação feita · com a VERSA há 12 dias' : 'Com a VERSA há 12 dias',
      semanaPct: pctTxt(semanaFrac), metaBottom: Math.round(0.7 * PLOT) + 'px', grafico, selCats,
      selTitulo: diaNome(s.semSel) + (selFuturo ? ': ainda não chegou' : ': ' + pctTxt(semana[s.semSel].pct) + ' das atividades'),
      msgDomingo, msgDomingoNota: hojeIdx === 6 ? 'Enviada hoje pela VERSA.' : 'Prévia: a VERSA te manda essa mensagem no domingo.',
      isDomingo: hojeIdx === 6, verSemana: () => set({ tab: 'perfil', sub: null }),
      abrirAvaliacao: () => set({ tab: 'perfil', sub: 'avaliacao' }), avBtn: s.avFeita ? 'Refazer' : 'Fazer agora',
      avaliacao: [{ k: 'Nome', v: av.nome || '–' }, { k: 'Idade', v: av.idade ? av.idade + ' anos' : '–' }, { k: 'Profissão', v: av.profissao || '–' }, { k: 'Nível', v: av.nivel }, { k: 'Onde treina', v: av.local }],
      objetivosEscolhidos: av.objetivos.length ? av.objetivos : ['Escolha na avaliação'],
      temApoio: av.apoio.length > 0, apoioEscolhido: av.apoio,
      isAvaliacao: s.sub === 'avaliacao', avNome: av.nome, avIdade: av.idade, avConte: av.conte,
      onAvNome: (e) => setAv({ nome: e.target.value }), onAvIdade: (e) => setAv({ idade: e.target.value.replace(/\D/g, '').slice(0, 3) }),
      onAvConte: (e) => setAv({ conte: e.target.value }),
      avProf: av.profissao, onAvProf: (e) => setAv({ profissao: e.target.value }),
      temProfissao: !!(av.profissao || '').trim(), semProfissao: !(av.profissao || '').trim(),
      profKicker: 'PARA A SUA ROTINA DE ' + (av.profissao || '').trim().toUpperCase(),
      profDica: (() => { const pr = (av.profissao || '').toLowerCase();
        const D = [
          [/enferm|médic|medic|técnica|tecnica|saúde|saude|plant|fisio|dentista/, 'Em dias de plantão ou de muita correria, leve marmita e lanches práticos, beba água entre um atendimento e outro e não pule o descanso. Nesses dias, um treino mais curto já vale muito.'],
          [/profess|educa|pedagog/, 'Entre uma aula e outra, beba água e alongue pescoço e ombros. Preparar as aulas no domingo deixa a semana mais leve e abre espaço para o seu treino.'],
          [/advog|escrit|admin|analista|contad|home office|program|design|secret|bancár|bancar/, 'Muito tempo sentada? A cada hora, levante por 2 minutos, beba água e alongue as costas. Deixe o treino marcado na agenda como uma reunião com você.'],
          [/vend|comerc|loja|atend|cabele|manicure|esteticista|estética|estetica/, 'Você passa o dia de pé e atendendo gente. Hidrate-se bastante, use calçado confortável e, à noite, coloque as pernas para cima por 10 minutos.'],
          [/empreend|autônom|autonom|empresár|empresar|dona/, 'Separe blocos de horário: um para o negócio e um para você. A sua agenda também precisa ter você nela.'],
          [/do lar|dona de casa|mãe|mae/, 'Cuidar da casa e da família também é trabalho, e dos grandes. Divida as tarefas da semana e reserve um horário só seu, sem culpa.']
        ];
        for (const x of D) if (x[0].test(pr)) return x[1];
        return 'Me conta no chat como é o seu dia de trabalho e eu adapto seus horários de treino, suas refeições e suas pausas à sua rotina.'; })(),

      avObjetivos: chipsDe(['Emagrecer', 'Ganhar massa magra', 'Ter mais disposição', 'Organizar minha rotina', 'Cuidar da mente'], (x) => av.objetivos.indexOf(x) >= 0, (x) => setAv({ objetivos: toggleIn(this.state.av.objetivos, x) })),
      avLocais: chipsDe(['Academia', 'Em casa'], (x) => av.local === x, (x) => setAv({ local: x })),
      avNiveis: chipsDe(['Iniciante', 'Intermediária', 'Avançada'], (x) => av.nivel === x, (x) => setAv({ nivel: x })),
      avApoio: chipsDe(['Filhos', 'Relacionamento', 'Pais e família', 'Estilo e autoestima', 'Ansiedade', 'Sono', 'Trabalho', 'Alimentação emocional'], (x) => av.apoio.indexOf(x) >= 0, (x) => setAv({ apoio: toggleIn(this.state.av.apoio, x) })),
      salvarAvaliacao: () => { set({ avFeita: true, sub: null, tab: 'perfil' }); this.personalizar(this.state.av); },
      pensandoKicker: ap0 ? 'PENSANDO EM VOCÊ' : 'VAMOS NOS CONHECER?',
      pensandoTexto: ap0 ? apoioDica[ap0] : 'Faça sua avaliação inicial em 2 minutos. Assim eu entendo seus objetivos e onde você mais precisa de apoio.',
      pensandoBtn: ap0 ? 'Conversar sobre isso' : 'Fazer minha avaliação',
      pensandoAcao: ap0 ? () => set({ tab: 'chat', sub: null, topic: apoioTopic[ap0] || 'Bem-estar' }) : () => set({ tab: 'perfil', sub: 'avaliacao' }),
      menuPerfil: [['Minha avaliação', () => set({ tab: 'perfil', sub: 'avaliacao' })], ['Minha evolução', () => set({ tab: 'inicio', sub: 'evolucao', evolForm: null, fotoAberta: null })],
        ['Lembretes', () => set({ tab: 'inicio', sub: 'lembretes', lembForm: null })], ['Privacidade e meus dados', () => set({ tab: 'perfil', sub: 'privacidade', privConfirma: false, privMsg: '' })]].map((m) => ({ label: m[0], open: m[1] })),
      voltar: () => set({ sub: null }), subKicker: sd[0], subTitle: sd[1], subIntro: sd[2],
      copos, aguaTxt: (s.days[s.d].agua * 250 / 1000).toFixed(2).replace('.', ',') + ' L de 2 L',
      alimModos, alimSugestao: s.alimModo === 'sugestao', alimPropria: s.alimModo === 'propria', kcalOps, refeicoes,
      dietaCampos, dietaEditando: !s.days[s.d].dietaSalva, dietaSalva: s.days[s.d].dietaSalva,
      salvarDieta: () => updDay(s.d, 'dietaSalva', () => true), editarDieta: () => updDay(s.d, 'dietaSalva', () => false),
      treinoModos, diaLongo: semLongo[s.d], treinoMontado: s.treinoModo === 'montado', treinoProprio: s.treinoModo === 'proprio',
      treinoKicker: (s.d === hojeIdx ? 'HOJE · ' : '') + semLongo[s.d].toUpperCase(),
      treinoTitulo: dp ? (leve ? 'Treino leve de ' : 'Treino de ') + dp[0].toLowerCase() : 'Dia de descanso',
      treinoTags: dp ? (leve ? ['Versão leve', 'Respeitando seu ciclo', '+ 30 min de cardio leve'] : emCasa ? ['Em casa', 'Circuito de ~20 min', '+ 30 min de cardio'] : ['Academia', 'Musculação ~50 min', '+ 30 min de cardio']) : ['Descanso ativo'],
      treinoLocais: ['Academia', 'Em casa'].map((l) => Object.assign({ label: l === 'Em casa' ? 'Treinar em casa' : 'Na academia', on: local === l, pick: () => set({ treinoLocal: l, exAberto: null }) }, pill2(local === l))),
      treinoCasaDica: emCasa && !!dp, treinoCasaTxt: 'Faça em circuito: um exercício atrás do outro, descanse 1 minuto e repita tudo 3 vezes. Leva uns 20 minutos. Só precisa de uma mochila com livros e garrafas de água.',
      treinoLeveOn: faseLeve && !!dp, treinoLeveAtivo: leve,
      treinoLeveTxt: leve ? 'Hoje deixei seu treino mais leve porque ' + motivoLeve + ': uma série a menos, carga menor e cardio tranquilo. Escute seu corpo.' : 'Você escolheu o treino normal hoje. Se sentir dor ou cansaço, pode voltar para a versão leve.',
      treinoLeveBtn: leve ? 'Estou bem, quero o treino normal' : 'Voltar para a versão leve',
      treinoLeveTroca: () => set({ treinoNormalEm: leve ? hkT : '' }),
      treinoCicloDica: cv.cicloTreinoMostra && !faseLeve,
      diaDescanso: !dp, diaTreino: !!dp, exercicios, exResumo: exFeitos + ' de ' + exList.length + ' feitos',
      meuTreinoLabel: 'Treino de ' + semLongo[s.d], meuTreinoTexto: s.meuTreino[s.d],
      onMeuTreino: (e) => { const nt = this.state.meuTreino.slice(); nt[this.state.d] = e.target.value; set({ meuTreino: nt, treinoSalvoMsg: false }); },
      salvarTreino: () => set({ treinoSalvoMsg: true }), salvarTreinoBtn: 'Salvar treino de ' + semLongo[s.d],
      treinoSalvoMsg: s.treinoSalvoMsg,
      nav,
      ...this.homeVals(s, set, { tFeitas, tTot, treinoHoje: plano[hojeIdx], hojeIdx })
    };
  }
}
</script>
</body>
</html>
