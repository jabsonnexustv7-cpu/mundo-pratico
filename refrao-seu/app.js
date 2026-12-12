import { catalogo, dinamicas, ocasioes, relacoes, descricoes, preco } from './catalogo.js?v=b252a0246d';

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
let atual = 0;
let voltarParaRevisao = false;
let toqueRecente = false;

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

function preencherCartoes(name, values, { porMim = true, outra = false } = {}) {
  const alvo = $(`[data-opcoes="${name}"]`, quiz);
  const itens = values.map(value => cartao(name, value, value, descricoes[value]));
  if (outra) itens.push(cartao(name, OUTRA, 'Outra ocasião', 'Escreva a sua.', 'por-mim'));
  if (porMim) itens.push(cartao(name, '', 'Escolha por mim', 'A curadoria decide pelo que combina com a história.', 'por-mim'));
  alvo.replaceChildren(...itens);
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
  if (!perfil) return;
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

function briefing() {
  return {
    nome: valor('nome'),
    relacao: valor('relacao'),
    ocasiao: ocasiao(),
    lembranca: valor('lembranca'),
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
  if (nome === 'revisao') return 'Ouvir exemplos';
  if (voltarParaRevisao && nome !== 'genero') return 'Salvar e revisar';
  return 'Continuar';
}

function atualizarAvancar() {
  botaoAvancar.firstChild.textContent = `${textoAvancar()} `;
}

function irPara(indice, focar = true) {
  pararAmostra();
  atual = indice;
  passos.forEach((passo, i) => { passo.hidden = i !== indice; });
  const nome = passos[indice].dataset.q;
  const perguntas = passos.length - 1;
  contagem.textContent = nome === 'revisao' ? 'Revisão final' : `Pergunta ${indice + 1} de ${perguntas}`;
  barra.style.width = `${((indice + 1) / passos.length) * 100}%`;
  botaoVoltar.hidden = indice === 0 && !voltarParaRevisao;
  if (nome === 'revisao') montarRevisao();
  atualizarAvancar();
  limparErro();
  const pessoa = valor('nome');
  for (const titulo of $$('h2[data-com-nome]', passos[indice])) {
    titulo.dataset.padrao ??= titulo.textContent;
    titulo.textContent = pessoa ? titulo.dataset.comNome.replace('{nome}', pessoa) : titulo.dataset.padrao;
  }
  atualizarCtas();
  if (focar) focarTitulo(passos[indice]);
}

function abrir() {
  pararAmostra();
  if (!dialog.open) dialog.showModal();
  irPara(atual);
}

function fechar() {
  pararAmostra();
  if (dialog.open) dialog.close();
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
      return exigir(valor('nome'), 'Diga o nome ou apelido da pessoa.', f.nome)
        && exigir(valor('relacao'), 'Conte quem essa pessoa é pra você.', f.relacao);
    case 'lembranca':
      return exigir(valor('lembranca').length >= 20, 'Conte a lembrança com um pouco mais de detalhe (pelo menos 20 caracteres).', f.lembranca);
    case 'genero':
      return exigir(f.genero.value, 'Escolha o estilo musical.');
    case 'som': {
      const artistas = valor('artistas').split(',').map(nome => nome.trim()).filter(Boolean);
      return exigir(artistas.length <= 3, 'Informe até três artistas.', f.artistas);
    }
    default:
      return true;
  }
}

function avancar() {
  const nome = passos[atual].dataset.q;
  if (nome === 'revisao') {
    fechar();
    $('#ouca').scrollIntoView({ block: 'start' });
    return;
  }
  if (!validarPasso()) return;
  if (nome === 'genero') prepararEstilo();
  if (voltarParaRevisao && nome !== 'genero') {
    voltarParaRevisao = false;
    return irPara(passos.length - 1);
  }
  irPara(atual + 1);
}

function voltar() {
  if (voltarParaRevisao) {
    voltarParaRevisao = false;
    return irPara(passos.length - 1);
  }
  if (atual > 0) irPara(atual - 1);
}

/* ---------- Revisão ---------- */

function montarRevisao() {
  const b = briefing();
  const perfil = catalogo[b.genero];
  const linhas = [
    ['Ocasião', b.ocasiao, 'ocasiao'],
    ['Para', `${b.nome} · ${b.relacao}${b.pronuncia ? ` (pronuncia-se ${b.pronuncia})` : ''}`, 'pessoa'],
    ['Lembrança', b.lembranca, 'lembranca'],
    ['Detalhe', b.frase || 'A curadoria escolhe a partir da lembrança', 'lembranca'],
    ['Estilo', perfil?.nome, 'genero'],
    ['Clima', b.clima || 'Escolha por mim', 'som'],
    ['Som', [b.vozes, b.arranjo, b.dinamica].filter(Boolean).join(' · ') || 'Escolha por mim', 'som'],
    ['Referências', [b.artistas, b.faixaReferencia, b.referencias].filter(Boolean).join(' · ') || 'Nenhuma', 'som']
  ];
  $('[data-revisao]').replaceChildren(...linhas.map(([rotulo, texto, passo]) => {
    const linha = document.createElement('div');
    const editar = Object.assign(document.createElement('button'), { type: 'button', className: 'editar', textContent: 'Editar' });
    editar.setAttribute('aria-label', `Editar ${rotulo.toLowerCase()}`);
    editar.addEventListener('click', () => {
      voltarParaRevisao = true;
      if (rotulo === 'Som') $('.extras').open = true;
      irPara(passos.findIndex(p => p.dataset.q === passo));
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

function atualizarMedidor() {
  const texto = valor('lembranca');
  const medidor = $('[data-medidor]');
  const temDetalhe = /["“”'‘’:]|\d|sempre|toda|domingo|casa|rua|igreja|cozinha|varanda/i.test(texto);
  let nivel = 0;
  let mensagem = 'Comece a contar…';
  if (texto.length >= 20) { nivel = 1; mensagem = 'Bom começo. Que tal um lugar ou uma frase de vocês?'; }
  if (texto.length >= 80 || (texto.length >= 50 && temDetalhe)) { nivel = 2; mensagem = 'Está ficando bonito. Mais um detalhe concreto deixa o refrão único.'; }
  if (texto.length >= 160 && temDetalhe) { nivel = 3; mensagem = 'Perfeito, isso vira refrão.'; }
  medidor.dataset.nivel = nivel;
  $('[data-medidor-nivel]').style.width = `${[4, 35, 70, 100][nivel]}%`;
  const elementoTexto = $('[data-medidor-texto]');
  if (elementoTexto.textContent !== mensagem) elementoTexto.textContent = mensagem;
  $('[data-contador]').textContent = `${texto.length}/650`;
}

function inserirGatilho(inicio) {
  const campo = quiz.elements.lembranca;
  const atualTexto = campo.value.trimEnd();
  campo.value = atualTexto ? `${atualTexto}\n${inicio}` : inicio;
  campo.focus();
  campo.setSelectionRange(campo.value.length, campo.value.length);
  atualizarMedidor();
}

/* ---------- Amostras e escolha do estilo ---------- */

const generos = Object.keys(catalogo);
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

    const opcao = document.createElement('div');
    opcao.className = 'genero';
    const radio = cartao('genero', genero, perfil.nome, perfil.som);
    const ouvir = botaoDeAudio(genero, 'capa ' + genero);
    ouvir.innerHTML = '<span class="play"></span>';
    opcao.append(radio, ouvir);
    $('.generos').append(opcao);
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

function progressoAmostra() {
  const t = Math.min(30, amostra.currentTime || 0);
  posicao.value = t;
  $('[data-tempo]').textContent = '0:' + String(Math.floor(t)).padStart(2, '0');
  const barras = $('[data-picos]').children;
  for (let i = 0; i < barras.length; i++) barras[i].classList.toggle('passou', i < t * barras.length / 30);
}

function selecionarFaixa(genero) {
  selecionada = genero;
  const perfil = catalogo[genero];
  amostra.src = perfil.amostra;
  playPrincipal.dataset.amostra = genero;
  $('[data-capa]').className = 'disco capa ' + genero;
  $('[data-faixa]').textContent = perfil.faixa;
  $('[data-meta]').textContent = perfil.dedicacao + ' · ' + perfil.nome.split(' ')[0];
  // Intensidades de 72 trechos de cada gravação, em escala hexadecimal.
  $('[data-picos]').replaceChildren(...Array.from(perfil.onda, valor => {
    const barra = document.createElement('i');
    barra.style.height = Math.max(10, parseInt(valor, 16) * 100 / 15) + '%';
    return barra;
  }));
  progressoAmostra();
  atualizarBotoesAmostra();
}

function alternarAmostra(genero) {
  $('[data-falha-audio]').hidden = $('[data-falha-quiz]').hidden = true;
  if (selecionada === genero && !amostra.paused) return amostra.pause();
  if (selecionada !== genero || amostra.error) selecionarFaixa(genero);
  amostra.play().catch(error => {
    if (error.name !== 'AbortError') $(dialog.open ? '[data-falha-quiz]' : '[data-falha-audio]').hidden = false;
  });
}

function pararAmostra() {
  amostra.pause();
}

montarAlbuns();
selecionarFaixa(selecionada);
for (const evento of ['play', 'pause', 'ended']) amostra.addEventListener(evento, atualizarBotoesAmostra);
amostra.addEventListener('timeupdate', progressoAmostra);
posicao.addEventListener('input', () => {
  if (!amostra.readyState) amostra.preload = 'metadata';
  amostra.currentTime = Number(posicao.value);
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
  for (const chip of $$('[data-relacoes] button')) chip.hidden = false;
  atualizarCtas();
});
botaoAvancar.addEventListener('click', avancar);
botaoVoltar.addEventListener('click', voltar);

// O ensaio fica só na memória da página, sem armazenamento no domínio compartilhado.
quiz.addEventListener('submit', event => event.preventDefault());
quiz.addEventListener('reset', () => {
  queueMicrotask(() => {
    voltarParaRevisao = false;
    $('[data-outra]').hidden = true;
    for (const chip of $$('[data-relacoes] button')) chip.hidden = false;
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
  if (name === 'ocasiao') {
    const outra = value === OUTRA;
    $('[data-outra]').hidden = !outra;
    if (outra) quiz.elements.ocasiao_outra.focus();
  }
  if (name === 'genero') prepararEstilo();
  limparErro();
  const auto = event.target.closest('[data-auto]') && toqueRecente && value !== OUTRA;
  toqueRecente = false;
  if (auto && !voltarParaRevisao) setTimeout(() => {
    if (dialog.open && !quiz.hidden && passos[atual].contains(event.target) && event.target.checked) avancar();
  }, reduzMovimento ? 0 : 220);
});
quiz.addEventListener('input', event => {
  if (event.target.name === 'lembranca') atualizarMedidor();
  if (event.target.getAttribute('aria-invalid')) event.target.removeAttribute('aria-invalid');
  atualizarAvancar();
});

$('[data-relacoes]').replaceChildren(...relacoes.map(relacao => {
  const botao = Object.assign(document.createElement('button'), { type: 'button', textContent: relacao });
  botao.addEventListener('click', () => {
    quiz.elements.relacao.value = relacao;
    quiz.elements.relacao.removeAttribute('aria-invalid');
  });
  return botao;
}));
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
  $('[data-cta-topo]').textContent = continua ? 'Continuar' : 'Simular pedido';
}

function vibrar() {
  if (matchMedia('(pointer: coarse)').matches) navigator.vibrate?.(8);
}

for (const botao of $$('[data-relacao]')) {
  botao.addEventListener('click', () => {
    const filhos = botao.hasAttribute('data-filhos');
    for (const chip of $$('[data-relacoes] button')) chip.hidden = filhos && !['minha filha', 'meu filho'].includes(chip.textContent);
    quiz.elements.relacao.value = botao.dataset.relacao;
    atual = 0;
    voltarParaRevisao = false;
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
preencherCartoes('ocasiao', ocasioes, { porMim: false, outra: true });
atualizarMedidor();
atualizarCtas();
