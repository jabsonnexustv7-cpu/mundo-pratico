// Eventos do pixel "Mundo Prático | Refrão Seu", enviados por imagem, sem carregar o script da Meta.
// O endereço vai sem parâmetros: neles ficam o link privado do pedido e o código do vale.
// Nome, história, e-mail e WhatsApp nunca saem daqui.
const PIXEL = '2337254040396951';
const DOMINIO = 'mundopraticodigital.com.br';
const ativa = [DOMINIO, 'www.' + DOMINIO, 'musica.' + DOMINIO].includes(location.hostname);

const ler = nome => document.cookie.split('; ').find(item => item.startsWith(nome + '='))?.slice(nome.length + 1) || '';
const gravar = (nome, valor) => {
  document.cookie = `${nome}=${valor}; domain=.${DOMINIO}; path=/; max-age=7776000; samesite=lax; secure`;
  return valor;
};

// Os mesmos cookies que o script da Meta usaria. Ligam a visita ao anúncio, da vitrine ao site de vendas.
function visitante() {
  const clique = new URLSearchParams(location.search).get('fbclid');
  let fbc = ler('_fbc');
  if (clique && /^[\w-]{1,500}$/.test(clique) && !fbc.endsWith('.' + clique)) fbc = gravar('_fbc', `fb.2.${Date.now()}.${clique}`);
  const fbp = ler('_fbp') || gravar('_fbp', `fb.2.${Date.now()}.${crypto.getRandomValues(new Uint32Array(1))[0]}`);
  return { fbp, fbc };
}

export function medir(evento, { valor, id = crypto.randomUUID() } = {}) {
  if (!ativa) return;
  try {
    const { fbp, fbc } = visitante();
    const dados = new URLSearchParams({ id: PIXEL, ev: evento, dl: location.origin + location.pathname, if: 'false', ts: Date.now(), eid: id, fbp });
    if (fbc) dados.set('fbc', fbc);
    if (valor) {
      dados.set('cd[value]', (valor / 100).toFixed(2));
      dados.set('cd[currency]', 'BRL');
    }
    const imagem = new Image();
    imagem.referrerPolicy = 'origin';
    imagem.src = 'https://www.facebook.com/tr/?' + dados;
  } catch { /* A medição nunca atrapalha o pedido. */ }
}
