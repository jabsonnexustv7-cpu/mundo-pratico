import { catalogo, dinamicas, exemploDe, ocasioes, relacoes, descricoes, preco } from './catalogo.js?v=3bda17db9c';
import { medir } from './medicao.js?v=3bda17db9c';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const dialog = $('[data-quiz]');
const corpo = $('[data-corpo]');
const quiz = $('#quiz');
const passos = $$('[data-q]', quiz);
const erro = $('[data-erro]');
const barra = $('[data-barra]');
const contagem = $('[data-contagem]');
const botaoVoltar = $('[data-voltar]');
const botaoAvancar = $('[data-avancar]');
const dinheiro = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const reduzMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
const OUTRA = '__outra';
const indiceDe = nome => passos.findIndex(p => p.dataset.q === nome);
const revisao = indiceDe('revisao');
const filme = $('[data-filme]');
const tocarFilme = $('[data-tocar-filme]');
const somFilme = $('[data-som-filme]');
const falhaFilme = $('[data-falha-filme]');
const duracaoFilme = $('[data-duracao-filme]');
const posicaoExemplo = $('[data-posicao-exemplo]');
let antesDoFilme = null;
let revisaoAssistida = null;
let atual = 0;
// A loja pede o contato antes do vídeo. Sem compra, a etapa não aparece.
let pedeContato = null;
let inicioMedido = false;
// Na vitrine, a criação acontece no site de vendas.
const loja = document.documentElement.dataset.loja;
let antesDeEditar = null;
let toqueRecente = false;
// Última etapa, depois do exemplo. O servidor com pagamentos troca por "Ir para o pagamento".
let conclusao = { texto: 'Voltar aos exemplos', acao: irParaExemplos };

/* ---------- Opções ---------- */

function cartao(name, value, titulo, desc, extra = '') {
  const label = document.createElement('label');
  label.className = `cartao ${extra}`.trim();
  const input = Object.assign(document.createElement('input'), { type: 'radio', name, value });
  const t = Object.assign(document.createElement('span'), { className: 'cartao-titulo', textContent: titulo });
  label.append(input, t);
  if (desc) label.append(Object.assign(document.createElement('span'), { className: 'cartao-desc', textContent: desc }));
  return label;
}

function chip(name, value, titulo) {
  const label = document.createElement('label');
  label.append(Object.assign(document.createElement('input'), { type: 'radio', name, value }), titulo);
  return label;
}

function preencherChips(form, name, values, porMim = true) {
  const alvo = $(`[data-opcoes="${name}"]`, form);
  const itens = values.map(value => chip(name, value, value));
  if (porMim) itens.unshift(chip(name, '', 'Escolha por mim'));
  alvo.replaceChildren(...itens);
  if (porMim) itens[0].firstChild.checked = true;
}

function prepararEstilo() {
  const perfil = catalogo[valor('genero')];
  $('[data-vozes]').hidden = !perfil;
  $('[data-som-do-estilo]').hidden = !perfil;
  if (!perfil) return;
  $('[data-som-do-estilo]').textContent = `${perfil.nome}: ${perfil.som}`;
  if (perfil.outro) $('.outro-estilo').open = true;
  const anteriores = { clima: valor('clima'), vozes: valor('vozes'), arranjo: valor('arranjo'), dinamica: valor('dinamica') };
  preencherChips(quiz, 'clima', perfil.climas);
  preencherChips(quiz, 'vozes', perfil.vozes);
  preencherChips(quiz, 'arranjo', perfil.arranjos);
  preencherChips(quiz, 'dinamica', dinamicas);
  for (const [name, value] of Object.entries(anteriores)) marcar(name, value);
}

/* ---------- Valores ---------- */

function valor(name, form = quiz) {
  const campo = form.elements[name];
  return (campo?.value ?? '').trim();
}

function marcar(name, value, form = quiz) {
  const campo = form.elements[name];
  if (!campo) return;
  if (campo instanceof RadioNodeList || campo.type === 'radio') {
    const radios = campo instanceof RadioNodeList ? [...campo] : [campo];
    const alvo = radios.find(radio => radio.value === value);
    if (alvo) alvo.checked = true;
  } else {
    campo.value = value;
  }
}

function ocasiao() {
  return valor('ocasiao') === OUTRA ? valor('ocasiao_outra') : valor('ocasiao');
}

function relacao() {
  return valor('relacao') === OUTRA ? valor('relacao_outra') : valor('relacao');
}

function briefing() {
  return {
    nome: valor('nome'),
    relacao: relacao(),
    ocasiao: ocasiao(),
    qualidades: valor('qualidades'),
    lembranca: valor('lembranca'),
    mensagem: valor('mensagem'),
    frase: valor('frase'),
    pronuncia: valor('pronuncia'),
    genero: valor('genero'),
    clima: valor('clima'),
    vozes: valor('vozes'),
    arranjo: valor('arranjo'),
    dinamica: valor('dinamica'),
    artistas: valor('artistas'),
    faixaReferencia: valor('faixaReferencia'),
    referencias: valor('referencias')
  };
}

/* ---------- Navegação ---------- */

function focarTitulo(tela) {
  const titulo = $('h2', tela);
  titulo.tabIndex = -1;
  titulo.focus({ preventScroll: true });
  corpo.scrollTop = 0;
}

function textoAvancar() {
  const nome = passos[atual].dataset.q;
  if (nome === 'revisao') return exemploLiberado() ? 'Ouvir exemplo' : pedeContato ? 'Continuar' : 'Assistir ao vídeo';
  if (nome === 'filme') return 'Ouvir exemplos';
  if (nome === 'exemplo') return conclusao.texto;
  if (antesDeEditar) return 'Salvar e revisar';
  if (nome === 'som') return 'Revisar respostas';
  if (nome === 'qualidades' && !valor('qualidades')) return 'Pular';
  if (nome === 'mensagem' && !valor('mensagem') && !valor('frase')) return 'Pular';
  return 'Continuar';
}

function atualizarAvancar() {
  const noFilme = atual === indiceDe('filme');
  botaoAvancar.hidden = noFilme && (antesDoFilme === null || !filme.ended);
  $('[data-espera-filme]').hidden = !noFilme || antesDoFilme !== null;
  $('[data-acoes]').hidden = noFilme && antesDoFilme !== null && !filme.ended;
  botaoAvancar.firstChild.textContent = textoAvancar() + ' ';
}

function irPara(indice, focar = true) {
  if (indice === indiceDe('exemplo') && !exemploLiberado()) return;
  pararAmostra();
  filme.pause();
  atual = indice;
  passos.forEach((passo, i) => { passo.hidden = i !== indice; });
  const nome = passos[indice].dataset.q;
  const pct = Math.min(100, Math.round(100 * (indice + 1) / revisao));
  const etapas = { revisao: 'Revisão final', contato: 'Seu contato', filme: 'Por que presentear com música?', exemplo: 'Seu estilo' };
  contagem.textContent = etapas[nome] || `Pergunta ${indice + 1} de ${revisao} · ${pct}%`;
  barra.parentElement.hidden = indice > revisao;
  barra.style.width = pct + '%';
  botaoVoltar.hidden = (indice === 0 && !antesDeEditar) || antesDoFilme !== null;
  botaoVoltar.textContent = antesDeEditar ? 'Cancelar' : 'Voltar';
  if (nome === 'revisao') montarRevisao();
  if (nome === 'nome') {
    const vinculo = relacao();
    const de = vinculo.startsWith('minha ') ? 'sua ' : 'seu ';
    $('h2', passos[indice]).textContent = relacoes.includes(vinculo)
      ? 'Como você chama ' + de + vinculo.split(' ').slice(1).join(' ') + '?'
      : 'Como você chama essa pessoa?';
  }
  if (nome === 'contato') {
    $('[data-contato-ajuda]').textContent = $('meta[name="previa-musica"]')
      ? `Começamos a gravar a prévia de ${valor('nome')} agora. Depois da compra, a música inteira chega por e-mail.`
      : `A música de ${valor('nome')} chega por e-mail, depois da compra e da sua aprovação da letra.`;
    atualizarDestino();
  }
  if (nome === 'exemplo') mostrarExemplo();
  atualizarAvancar();
  limparErro();
  const pessoa = valor('nome');
  for (const titulo of $$('h2[data-com-nome]', passos[indice])) {
    titulo.dataset.padrao ??= titulo.textContent;
    titulo.textContent = pessoa ? titulo.dataset.comNome.replace('{nome}', () => pessoa) : titulo.dataset.padrao;
  }
  atualizarCtas();
  if (focar) focarTitulo(passos[indice]);
}

function abrir() {
  if (loja) {
    const vinculo = relacoes.includes(valor('relacao')) ? '=' + encodeURIComponent(valor('relacao')) : '';
    return location.assign(loja + '#triagem' + vinculo);
  }
  if (!dialog.open) dialog.showModal();
  if (!inicioMedido) medir('InicioQuiz');
  inicioMedido = true;
  irPara(atual);
}

function fechar() {
  pararAmostra();
  filme.pause();
  if (dialog.open) dialog.close();
}

function irParaExemplos() {
  fechar();
  $('#ouca').scrollIntoView({ block: 'start' });
}

/* ---------- Validação ---------- */

function exigir(condicao, mensagem, campo) {
  if (condicao) return true;
  mostrarErro(mensagem);
  if (campo) {
    campo.setAttribute('aria-invalid', 'true');
    campo.focus();
  }
  return false;
}

function validarPasso() {
  const f = quiz.elements;
  switch (passos[atual].dataset.q) {
    case 'ocasiao':
      if (!exigir(f.ocasiao.value, 'Escolha a ocasião da música.')) return false;
      return exigir(ocasiao(), 'Conte qual é a ocasião.', f.ocasiao_outra);
    case 'pessoa':
      return exigir(relacao(), 'Conte quem essa pessoa é pra você.', valor('relacao') === OUTRA ? f.relacao_outra : null);
    case 'nome':
      return exigir(valor('nome'), 'Diga o nome ou apelido da pessoa.', f.nome);
    case 'lembranca':
      if (inicioIncompleto(valor('lembranca'))) {
        return exigir(false, 'Complete a frase com uma lembrança sua.', f.lembranca);
      }
      return exigir(valor('lembranca').length >= 20, 'Conte a lembrança com um pouco mais de detalhe (pelo menos 20 caracteres).', f.lembranca);
    case 'genero':
      return exigir(f.genero.value, 'Escolha o estilo musical.');
    case 'som': {
      const artistas = valor('artistas').split(',').map(nome => nome.trim()).filter(Boolean);
      return exigir(artistas.length <= 3, 'Informe até três artistas.', f.artistas);
    }
    case 'contato':
      return exigir(valor('email') && f.email.validity.valid, 'Confira o seu e-mail.', f.email)
        && exigir(/^[1-9]{2}9\d{8}$/.test(digitosDoTelefone(f.whatsapp.value)), 'Confira o WhatsApp com DDD, por exemplo (11) 91234-5678.', f.whatsapp);
    default:
      return true;
  }
}

function avancar() {
  const nome = passos[atual].dataset.q;
  if (nome === 'revisao') return exemploLiberado() ? irPara(indiceDe('exemplo')) : pedeContato ? irPara(indiceDe('contato')) : assistir(false);
  if (nome === 'contato') return validarPasso() && enviarContato();
  if (nome === 'filme') {
    if (antesDoFilme !== null && filme.ended) irParaExemplos();
    return;
  }
  if (nome === 'exemplo') return exemploLiberado() && conclusao.acao();
  if (!validarPasso()) return;
  if (antesDeEditar) {
    antesDeEditar = null;
    return irPara(revisao);
  }
  irPara(atual + 1);
}

function voltar() {
  if (atual === indiceDe('exemplo')) return irPara(revisao);
  if (antesDeEditar) {
    marcar('genero', antesDeEditar.genero);
    prepararEstilo();
    for (const [campo, original] of Object.entries(antesDeEditar)) marcar(campo, original);
    $('[data-outro-vinculo]').hidden = valor('relacao') !== OUTRA;
    $('[data-outra]').hidden = valor('ocasiao') !== OUTRA;
    atualizarMedidor();
    antesDeEditar = null;
    return irPara(revisao);
  }
  if (atual === indiceDe('filme') && !pedeContato) return irPara(revisao);
  if (atual > 0) irPara(atual - 1);
}

/* ---------- Contato ---------- */

// Aceita o número colado com +55 e guarda só DDD e celular.
function digitosDoTelefone(texto) {
  const digitos = texto.replace(/\D/g, '');
  return (digitos.length > 11 && digitos.startsWith('55') ? digitos.slice(2) : digitos).slice(0, 11);
}

function formatarTelefone(texto) {
  const d = digitosDoTelefone(texto);
  if (d.length < 3) return d;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}${d.length > 7 ? '-' + d.slice(7) : ''}`;
}

async function enviarContato() {
  botaoAvancar.disabled = true;
  limparErro();
  try {
    await pedeContato();
    if (dialog.open && atual === indiceDe('contato')) assistir(false);
  } catch (error) {
    mostrarErro(error instanceof TypeError || !error.message ? 'Não foi possível salvar. Confira a conexão e tente de novo.' : error.message);
  } finally {
    botaoAvancar.disabled = false;
  }
}

function atualizarDestino() {
  const { email } = quiz.elements;
  const destino = $('[data-contato-destino]');
  destino.hidden = !email.value.trim() || !email.validity.valid;
  $('strong', destino).textContent = email.value.trim();
}

/* ---------- Filme e exemplo do catálogo ---------- */

function exemploLiberado() {
  return revisaoAssistida !== null && revisaoAssistida === JSON.stringify(briefing());
}

function assistir(avulso) {
  antesDoFilme = avulso ? Math.min(atual, revisao) : null;
  if (!dialog.open) dialog.showModal();
  $('[data-para]').textContent = avulso ? 'pra sempre' : 'pra ' + valor('nome');
  irPara(indiceDe('filme'));
  $('.transcricao').open = false;
  falhaFilme.hidden = true;
  filme.load(); // Zera também os intervalos assistidos no vídeo avulso.
  $('[data-espera-exemplo]').hidden = avulso;
  if (!avulso) {
    // Na simulação, prepara a amostra já existente em paralelo, sem gerar nem tocar áudio.
    $('[data-espera-exemplo] span').textContent = 'Exemplo · ' + catalogo[exemploDe(valor('genero'))].nome;
    amostra.preload = 'auto';
    selecionarFaixa(exemploDe(valor('genero')));
  }
  atualizarFilme();
  if (!avulso) reproduzirFilme();
}

async function reproduzirFilme() {
  if (!falhaFilme.hidden || filme.error) {
    falhaFilme.hidden = true;
    filme.load();
  }
  try {
    await filme.play();
  } catch (erro) {
    // Se a reprodução automática for bloqueada, o botão de play continua disponível.
    if (!['NotAllowedError', 'AbortError'].includes(erro.name)) falhaFilme.hidden = false;
    atualizarFilme();
  }
}

function atualizarFilme() {
  if (atual !== indiceDe('filme')) return;
  const t = filme.currentTime;
  const tempo = n => Math.floor(n / 60) + ':' + String(Math.floor(n % 60)).padStart(2, '0');
  if (Number.isFinite(filme.duration) && filme.duration > 0) duracaoFilme.max = filme.duration;
  duracaoFilme.value = t;
  $('[data-cena]').textContent = filme.ended ? 'Fim do vídeo' : t < 12.5 ? 'O primeiro acorde' : t < 26 ? 'Um detalhe de vocês' : t < 42 ? 'A lembrança que fica' : 'Hora de ouvir';
  $('[data-relogio]').textContent = tempo(t) + ' / ' + tempo(Math.round(duracaoFilme.max));
  tocarFilme.setAttribute('aria-pressed', String(!filme.paused));
  tocarFilme.setAttribute('aria-label', filme.paused ? 'Reproduzir vídeo' : 'Pausar vídeo');
  somFilme.setAttribute('aria-pressed', String(filme.muted));
  somFilme.setAttribute('aria-label', filme.muted ? 'Ativar som do vídeo' : 'Silenciar vídeo');
  atualizarAvancar();
}

// O relógio de parede e um salto até o último quadro não comprovam a reprodução.
function assistidoDesdeInicio() {
  const trechos = filme.played;
  let ate = 0;
  for (let i = 0; i < trechos.length && trechos.start(i) <= ate + 0.15; i++) ate = trechos.end(i);
  return ate;
}

tocarFilme.addEventListener('click', () => filme.paused ? reproduzirFilme() : filme.pause());
somFilme.addEventListener('click', () => { filme.muted = !filme.muted; });
$('[data-repetir-filme]').addEventListener('click', reproduzirFilme);
for (const evento of ['timeupdate', 'loadedmetadata', 'play', 'pause', 'volumechange']) filme.addEventListener(evento, atualizarFilme);
filme.addEventListener('error', () => { falhaFilme.hidden = false; });
filme.addEventListener('seeking', () => {
  if (antesDoFilme !== null || atual !== indiceDe('filme')) return;
  const visto = assistidoDesdeInicio();
  if (filme.currentTime > visto + 0.15) filme.currentTime = visto;
});
filme.addEventListener('ended', () => {
  if (!dialog.open || atual !== indiceDe('filme') || !filme.ended) return;
  atualizarFilme();
  if (antesDoFilme !== null) return;
  const visto = assistidoDesdeInicio();
  if (!Number.isFinite(filme.duration) || visto < filme.duration - 0.15) {
    filme.currentTime = visto;
    return;
  }
  revisaoAssistida = JSON.stringify(briefing());
  irPara(indiceDe('exemplo'));
});
$('[data-assistir]').addEventListener('click', event => {
  event.preventDefault();
  assistir(true);
  reproduzirFilme();
});

function mostrarExemplo() {
  const genero = exemploDe(valor('genero'));
  const escolha = catalogo[genero];
  // Sem gravação no estilo da pessoa, o título diz em que estilo está o exemplo.
  $('[data-titulo-exemplo]').textContent = genero === valor('genero') ? escolha.nome : 'Exemplo em ' + escolha.nome;
  $('[data-exemplo]').textContent = escolha.faixa;
  $('[data-autor]').textContent = escolha.dedicacao;
  $('[data-capa-exemplo]').className = 'capa ' + genero;
  $('[data-ouvir-exemplo]').dataset.amostra = genero;
  $('[data-falha-exemplo]').hidden = true;
  if (selecionada !== genero || amostra.error) selecionarFaixa(genero);
  else amostra.currentTime = 0;
}

/* ---------- Revisão ---------- */

function montarRevisao() {
  const b = briefing();
  const perfil = catalogo[b.genero];
  const linhas = [
    ['Para', b.relacao, 'pessoa'],
    ['Nome', b.nome + (b.pronuncia ? ' (' + b.pronuncia + ')' : ''), 'nome'],
    ['Ocasião', b.ocasiao, 'ocasiao'],
    ['Estilo e voz', [perfil.nome, b.vozes || 'Voz a escolher'].join(' · '), 'genero'],
    ['Qualidades', b.qualidades || 'Sem detalhes', 'qualidades'],
    ['Lembrança', b.lembranca, 'lembranca'],
    ['Mensagem', b.mensagem || 'Sem recado', 'mensagem'],
    ...(b.frase ? [['Frase exata', b.frase, 'mensagem']] : []),
    ['Referências', [b.artistas, b.faixaReferencia, b.referencias].filter(Boolean).join(' · ') || 'Nenhuma', 'som'],
    ['Arranjo', [b.clima, b.arranjo, b.dinamica].filter(Boolean).join(' · ') || 'Escolha por mim', 'som']
  ];
  $('[data-revisao]').replaceChildren(...linhas.map(([rotulo, texto, passo]) => {
    const linha = document.createElement('div');
    const editar = Object.assign(document.createElement('button'), { type: 'button', className: 'editar', textContent: 'Editar' });
    editar.setAttribute('aria-label', `Editar ${rotulo.toLowerCase()}`);
    editar.addEventListener('click', () => {
      antesDeEditar = Object.fromEntries(new FormData(quiz));
      if (rotulo === 'Arranjo') $('.extras').open = true;
      irPara(indiceDe(passo));
    });
    linha.append(
      Object.assign(document.createElement('dt'), { textContent: rotulo }),
      Object.assign(document.createElement('dd'), { textContent: texto }),
      editar
    );
    return linha;
  }));
}

/* ---------- Lembrança ---------- */

function inicioIncompleto(texto) {
  const inicios = $$('[data-gatilho]').map(b => b.dataset.gatilho.trim());
  return texto.split('\n').some(linha => inicios.includes(linha.trim()));
}

function atualizarMedidor() {
  const texto = valor('lembranca');
  const medidor = $('[data-medidor]');
  const temDetalhe = /["“”'‘’:]|\d|sempre|toda|domingo|casa|rua|igreja|cozinha|varanda/i.test(texto);
  let nivel = 0;
  let mensagem = 'Escreva pelo menos 20 caracteres.';
  if (texto.length >= 20) { nivel = 1; mensagem = 'Bom começo. Que tal um lugar ou uma frase de vocês?'; }
  if (texto.length >= 80 || (texto.length >= 50 && temDetalhe)) { nivel = 2; mensagem = 'Está ficando bonito. Mais um detalhe concreto deixa o refrão único.'; }
  if (texto.length >= 160 && temDetalhe) { nivel = 3; mensagem = 'Releia a cena e confira os detalhes.'; }
  if (inicioIncompleto(texto)) { nivel = 0; mensagem = 'Complete a frase com uma lembrança sua.'; }
  medidor.dataset.nivel = nivel;
  $('[data-medidor-nivel]').style.width = `${[4, 35, 70, 100][nivel]}%`;
  const elementoTexto = $('[data-medidor-texto]');
  if (elementoTexto.textContent !== mensagem) elementoTexto.textContent = mensagem;
  $('[data-contador]').textContent = `${texto.length}/650`;
}

function inserirGatilho(inicio) {
  const campo = quiz.elements.lembranca;
  const atualTexto = campo.value.split('\n').filter(linha => !inicioIncompleto(linha)).join('\n').trimEnd();
  if (atualTexto.length + inicio.length + 1 > campo.maxLength) return campo.focus();
  campo.value = atualTexto ? `${atualTexto}\n${inicio}` : inicio;
  campo.focus();
  campo.setSelectionRange(campo.value.length, campo.value.length);
  atualizarMedidor();
}

/* ---------- Amostras e escolha do estilo ---------- */

const generos = Object.keys(catalogo).filter(genero => catalogo[genero].amostra);
const amostra = new Audio();
amostra.preload = 'none';
let selecionada = generos[0];
const posicao = $('[data-posicao]');
const playPrincipal = $('[data-play]');

function botaoDeAudio(genero, classe) {
  const botao = Object.assign(document.createElement('button'), { type: 'button', className: classe });
  botao.dataset.amostra = genero;
  return botao;
}

function montarAlbuns() {
  for (const genero of generos) {
    const perfil = catalogo[genero];
    const album = botaoDeAudio(genero, 'album');
    album.innerHTML = `<span class="capa ${genero}"><span class="play"></span></span>
      <span class="titulo-faixa">${perfil.faixa}</span><span class="legenda-faixa">${perfil.dedicacao} · ${perfil.nome.split(' ')[0]}</span>`;
    $('[data-albuns]').append(album);
  }
}

function montarEstilos() {
  const outro = $('.outro-estilo');
  for (const [genero, perfil] of Object.entries(catalogo)) {
    if (perfil.outro) {
      $('.chips', outro).append(chip('genero', genero, perfil.nome));
      continue;
    }
    const opcao = document.createElement('div');
    opcao.className = 'genero';
    opcao.append(cartao('genero', genero, perfil.nome));
    if (perfil.amostra) {
      const ouvir = botaoDeAudio(genero, 'capa ' + genero);
      ouvir.innerHTML = '<span class="play"></span>';
      opcao.append(ouvir);
    } else {
      opcao.insertAdjacentHTML('beforeend', `<span class="icone-estilo" aria-hidden="true"><svg><use href="#som-${genero}"/></svg></span>`);
    }
    outro.before(opcao);
  }
}

function atualizarBotoesAmostra() {
  for (const botao of $$('[data-amostra]')) {
    const genero = botao.dataset.amostra;
    const tocando = genero === selecionada && !amostra.paused;
    const perfil = catalogo[genero];
    botao.setAttribute('aria-pressed', String(tocando));
    botao.setAttribute('aria-label', `${tocando ? 'Pausar' : 'Ouvir'} ${perfil.faixa}, ${perfil.dedicacao}, ${perfil.nome}`);
  }
}

const minutos = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

function progressoAmostra() {
  const total = catalogo[selecionada].segundos ?? 30;
  const t = Math.min(total, amostra.currentTime || 0);
  posicaoExemplo.max = posicao.max = total;
  posicaoExemplo.value = posicao.value = t;
  $('[data-tempo-exemplo]').textContent = $('[data-tempo]').textContent = minutos(t);
  $('[data-total-exemplo]').textContent = $('[data-total]').textContent = minutos(total);
  for (const onda of [picos, picosExemplo]) {
    const barras = onda.children;
    for (let i = 0; i < barras.length; i++) barras[i].classList.toggle('passou', i < t * barras.length / total);
  }
}

const picos = $('[data-picos]');
const picosExemplo = $('[data-picos-exemplo]');

function selecionarFaixa(genero) {
  selecionada = genero;
  const perfil = catalogo[genero];
  amostra.src = perfil.amostra;
  playPrincipal.dataset.amostra = genero;
  $('[data-capa]').className = 'disco capa ' + genero;
  $('[data-faixa]').textContent = perfil.faixa;
  $('[data-meta]').textContent = perfil.dedicacao + ' · ' + perfil.nome.split(' ')[0];
  // Intensidades de 72 trechos de cada gravação, em escala hexadecimal.
  picos.replaceChildren(...Array.from(perfil.onda, valor => {
    const barra = document.createElement('i');
    barra.style.height = Math.max(10, parseInt(valor, 16) * 100 / 15) + '%';
    return barra;
  }));
  picosExemplo.replaceChildren(...Array.from(picos.children, b => b.cloneNode()));
  progressoAmostra();
  atualizarBotoesAmostra();
}

function alternarAmostra(genero) {
  if (dialog.open && atual === indiceDe('filme')) return;
  $('[data-falha-audio]').hidden = $('[data-falha-quiz]').hidden = $('[data-falha-exemplo]').hidden = true;
  if (selecionada === genero && !amostra.paused) return amostra.pause();
  if (selecionada !== genero || amostra.error) selecionarFaixa(genero);
  amostra.play().catch(error => {
    if (error.name !== 'AbortError') $(dialog.open ? (atual === indiceDe('exemplo') ? '[data-falha-exemplo]' : '[data-falha-quiz]') : '[data-falha-audio]').hidden = false;
  });
}

function pararAmostra() {
  amostra.pause();
}

montarAlbuns();
montarEstilos();
selecionarFaixa(selecionada);
for (const evento of ['play', 'pause', 'ended']) amostra.addEventListener(evento, atualizarBotoesAmostra);
amostra.addEventListener('timeupdate', progressoAmostra);
for (const controle of [posicao, posicaoExemplo]) controle.addEventListener('input', () => {
  if (!amostra.readyState) amostra.preload = 'metadata';
  amostra.currentTime = Number(controle.value);
  progressoAmostra();
});
for (const botao of $$('[data-trocar]')) {
  botao.addEventListener('click', () => {
    const indice = generos.indexOf(selecionada) + Number(botao.dataset.trocar);
    alternarAmostra(generos[(indice + generos.length) % generos.length]);
  });
}

function mostrarErro(mensagem) {
  erro.textContent = mensagem;
  erro.hidden = false;
  erro.scrollIntoView({ block: 'nearest' });
}

function limparErro() {
  erro.hidden = true;
  for (const campo of $$('[aria-invalid]', dialog)) campo.removeAttribute('aria-invalid');
}

/* ---------- Eventos ---------- */

for (const botao of $$('[data-abrir]')) botao.addEventListener('click', abrir);
$('[data-fechar]').addEventListener('click', fechar);
dialog.addEventListener('close', () => {
  pararAmostra();
  filme.pause();
  if (atual > revisao) atual = antesDoFilme ?? revisao;
  antesDoFilme = null;
  atualizarCtas();
});
botaoAvancar.addEventListener('click', avancar);
botaoVoltar.addEventListener('click', voltar);

// O ensaio fica só na memória da página, sem armazenamento no domínio compartilhado.
quiz.addEventListener('submit', event => event.preventDefault());
quiz.addEventListener('reset', () => {
  queueMicrotask(() => {
    revisaoAssistida = null;
    antesDeEditar = null;
    $('[data-outra]').hidden = true;
    $('[data-revisao]').replaceChildren();
    for (const titulo of $$('[data-com-nome]')) {
      if (titulo.dataset.padrao) titulo.textContent = titulo.dataset.padrao;
    }
    $('[data-outro-vinculo]').hidden = true;
    $('[data-pronuncia]').open = false;
    $('[data-vozes]').hidden = $('[data-som-do-estilo]').hidden = true;
    $('.outro-estilo').open = false;
    for (const tipo of ['vozes', 'clima', 'arranjo', 'dinamica']) $('[data-opcoes="' + tipo + '"]').replaceChildren();
    $('.extras').open = false;
    atualizarMedidor();
    irPara(0);
  });
});
quiz.addEventListener('keydown', event => {
  if (event.key === 'Enter' && event.target.tagName === 'INPUT' && event.target.type !== 'radio') {
    event.preventDefault();
    avancar();
  }
});
quiz.addEventListener('pointerdown', event => { toqueRecente = Boolean(event.target.closest('[data-auto] label')); });
quiz.addEventListener('change', event => {
  const { name, value } = event.target;
  if (name === 'relacao') {
    $('[data-outro-vinculo]').hidden = value !== OUTRA;
    if (value === OUTRA) quiz.elements.relacao_outra.focus();
  }
  if (name === 'ocasiao') {
    const outra = value === OUTRA;
    $('[data-outra]').hidden = !outra;
    if (outra) quiz.elements.ocasiao_outra.focus();
  }
  if (name === 'genero') {
    prepararEstilo();
    $('[data-vozes]').scrollIntoView({ block: 'nearest' });
  }
  limparErro();
  const auto = event.target.closest('[data-auto]') && toqueRecente && value !== OUTRA;
  toqueRecente = false;
  if (auto && !antesDeEditar) setTimeout(() => {
    if (dialog.open && !quiz.hidden && passos[atual].contains(event.target) && event.target.checked) avancar();
  }, reduzMovimento ? 0 : 220);
});
quiz.addEventListener('input', event => {
  if (event.target.name === 'lembranca') atualizarMedidor();
  if (event.target.name === 'email') atualizarDestino();
  // Apagar no meio do número não deve empurrar o cursor para o fim.
  if (event.target.name === 'whatsapp' && event.target.selectionStart === event.target.value.length) event.target.value = formatarTelefone(event.target.value);
  if (event.target.getAttribute('aria-invalid')) event.target.removeAttribute('aria-invalid');
  atualizarAvancar();
});

function tituloVinculo(vinculo) {
  const texto = vinculo === 'meu amor' ? vinculo : vinculo.split(' ').slice(1).join(' ');
  return texto[0].toUpperCase() + texto.slice(1);
}
$('[data-relacoes]').replaceChildren(...relacoes.map(r => chip('relacao', r, tituloVinculo(r))), chip('relacao', OUTRA, 'Outra pessoa'));
$('[data-opcoes="ocasiao"]').replaceChildren(...ocasioes.map(o => chip('ocasiao', o, o)), chip('ocasiao', OUTRA, 'Outra ocasião'));
for (const botao of $$('[data-gatilho]')) botao.addEventListener('click', () => inserirGatilho(botao.dataset.gatilho));
for (const botao of $$('[data-amostra]')) {
  botao.addEventListener('click', event => {
    event.preventDefault();
    alternarAmostra(botao.dataset.amostra);
  });
}
/* ---------- Página inicial ---------- */

function atualizarCtas() {
  const pessoa = valor('nome');
  const continua = atual > 0 || pessoa;
  const texto = continua ? 'Continuar minha música' : 'Personalizar minha música';
  for (const botao of $$('[data-cta-nome], [data-cta-final], [data-cta-barra]')) botao.textContent = texto;
  $('[data-cta-topo]').textContent = continua ? 'Continuar' : document.documentElement.dataset.cobranca === 'real' ? 'Criar música' : 'Simular pedido';
}

function vibrar() {
  if (matchMedia('(pointer: coarse)').matches) navigator.vibrate?.(8);
}

for (const botao of $$('[data-relacao]')) {
  botao.addEventListener('click', () => {
    const vinculo = botao.dataset.relacao;
    if (vinculo) marcar('relacao', vinculo);
    else for (const radio of quiz.elements.relacao) radio.checked = false;
    $('[data-outro-vinculo]').hidden = true;
    for (const opcao of $$('[data-relacoes] label')) {
      opcao.style.order = botao.hasAttribute('data-filhos') && ['minha filha','meu filho'].includes(opcao.firstChild.value) ? '-1' : '';
    }
    atual = vinculo ? indiceDe('nome') : 0;
    antesDeEditar = null;
    vibrar();
    abrir();
  });
}
quiz.addEventListener('change', event => { if (event.target.type === 'radio') vibrar(); });

const menu = $('.menu');
function alternarMenu(aberto) {
  menu.setAttribute('aria-expanded', String(aberto));
  $('#navegacao').classList.toggle('aberto', aberto);
}
menu.addEventListener('click', () => alternarMenu(menu.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', event => { if (!menu.contains(event.target)) alternarMenu(false); });
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    alternarMenu(false);
    menu.focus();
  }
});

// A barra fixa aparece quando nenhum CTA grande (hero ou final) está na tela.
const barraFixa = $('[data-barra-fixa]');
const ctasVisiveis = new Set();
const observarCtas = new IntersectionObserver(entradas => {
  for (const entrada of entradas) {
    if (entrada.isIntersecting) ctasVisiveis.add(entrada.target);
    else ctasVisiveis.delete(entrada.target);
  }
  const mostrarBarra = ctasVisiveis.size === 0;
  barraFixa.classList.toggle('visivel', mostrarBarra);
  barraFixa.inert = !mostrarBarra;
  barraFixa.setAttribute('aria-hidden', String(!mostrarBarra));
});
for (const alvo of $$('[data-observar-cta]')) observarCtas.observe(alvo);

/* ---------- Início ---------- */

for (const price of $$('[data-price]')) price.textContent = dinheiro.format(preco / 100);
function abrirPorLink() {
  // O parâmetro sobrevive ao formulário de acesso da Railway, que perde o fragmento.
  if (location.hash === '#video' || (!location.hash && new URLSearchParams(location.search).get('ver') === 'video')) {
    if (antesDoFilme === null) assistir(true);
  } else if (/^#triagem(=|$)/.test(location.hash)) {
    const vinculo = URL.parse('?v=' + location.hash.slice(9), location.href).searchParams.get('v');
    if (relacoes.includes(vinculo) && !valor('relacao')) {
      marcar('relacao', vinculo);
      atual = Math.max(atual, indiceDe('nome'));
    }
    atual = antesDoFilme ?? Math.min(atual, revisao);
    antesDoFilme = null;
    abrir();
  }
}
window.addEventListener('hashchange', abrirPorLink);
medir('PageView');
if (loja) {
  const politica = document.createElement('p');
  politica.append(Object.assign(document.createElement('a'), { textContent: 'Política de privacidade', href: loja + 'privacidade' }));
  $('footer .limite').append(politica);
}
abrirPorLink();
atualizarMedidor();
atualizarCtas();

export function definirConclusao(texto, acao) {
  conclusao = { texto, acao };
  atualizarAvancar();
}
export function pedirContato(salvar) {
  pedeContato = salvar;
  atualizarAvancar();
}
export const contato = () => ({ email: valor('email'), whatsapp: formatarTelefone(valor('whatsapp')) });
export { briefing, mostrarErro, limparErro };
