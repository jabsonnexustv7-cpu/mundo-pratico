export const preco = 3990;

const solo = ['Voz solo', 'Voz feminina', 'Voz masculina'];

function estilo(nome, exemplo, som, climas, arranjos, outro = false) {
  // "outro" aparece na lista que abre em "Outro".
  return { nome, exemplo, som, climas, vozes: solo, arranjos, outro };
}

export const catalogo = {
  sertanejo: {
    nome: 'Sertanejo universitário',
    amostra: './audio/sertanejo.mp3?v=6cbda278',
    segundos: 187.6,
    onda: '78888777687689a65879998999aaa9aab88779bbaaaab997a9babaabbb88aac9ccccdeeb',
    faixa: 'Metade pra Você',
    dedicacao: 'Pra Malu',
    som: 'Dupla masculina, violão de aço e banda de show.',
    climas: ['Romântico', 'Sofrência', 'Refrão de show'],
    vozes: [...solo, 'Dupla em harmonia', 'Dupla masculina'],
    arranjos: ['Violão e sanfona', 'Violão e banda de show', 'Violão acústico']
  },
  mpb: {
    nome: 'MPB acústica',
    amostra: './audio/mpb.mp3',
    onda: 'cdddfccd9b88458baaadca9849beea8cbea876baccadfedc848bbbad659a9aaa52111111',
    faixa: 'Café pra Dois',
    dedicacao: 'Pra minha mãe',
    som: 'Voz de pertinho e violão de nylon.',
    climas: ['Aconchegante', 'Nostálgico', 'Solar'],
    vozes: solo,
    arranjos: ['Violão de nylon', 'Violão e percussão', 'Piano e cordas']
  },
  gospel: {
    nome: 'Gospel',
    amostra: './audio/gospel.mp3',
    onda: '3accdbcbcb97cba8bb99835cfc9b79974b9b7caa954ccccbcbbba39ec99d7a9743111111',
    faixa: 'Deus Me Ouviu',
    dedicacao: 'Pra minha filha',
    som: 'Piano, fé e um refrão que cresce.',
    climas: ['Oração íntima', 'Testemunho', 'Celebração'],
    vozes: [...solo, 'Voz principal com coral'],
    arranjos: ['Piano suave', 'Órgão, palmas e coral', 'Piano e banda']
  },
  pagode: {
    nome: 'Pagode romântico',
    amostra: './audio/pagode.mp3?v=c0818427',
    onda: 'dcea7cbd7d79aab7c969bb5ab86d9ad889bfb9b68ca99c67ba98b899bbbd998aa4421111',
    faixa: 'Me Ensina de Novo',
    dedicacao: 'Pra Bia',
    som: 'Cavaco, percussão e um refrão pra dançar.',
    climas: ['Apaixonado', 'Saudade', 'Festa'],
    vozes: [...solo, 'Dueto com respostas'],
    arranjos: ['Cavaquinho e pandeiro', 'Violão, cavaco e percussão', 'Roda de pagode', 'Pagode acústico']
  },
  // Sem gravação própria ainda: "exemplo" é a faixa do catálogo que toca no lugar, sempre com o nome do estilo dela.
  forro: estilo('Forró', 'sertanejo', 'Sanfona, zabumba e triângulo.', ['Festa', 'Romântico', 'Saudade'], ['Trio pé de serra', 'Forró com banda', 'Xote acústico']),
  acustico: estilo('Acústico', 'mpb', 'Voz e violão, bem de perto.', ['Aconchegante', 'Romântico', 'Nostálgico'], ['Violão acústico', 'Violão e piano', 'Violão e cordas']),
  pop: estilo('Pop brasileiro', 'mpb', 'Melodia leve e refrão que gruda.', ['Solar', 'Romântico', 'Nostálgico'], ['Pop com banda', 'Pop eletrônico', 'Piano pop']),
  rock: estilo('Rock brasileiro', 'sertanejo', 'Guitarra, bateria e refrão pra cantar alto.', ['Refrão de show', 'Romântico', 'Nostálgico'], ['Guitarra e banda', 'Balada rock', 'Rock acústico']),
  funk: estilo('Funk', 'pagode', 'Batida carioca, com letra pra toda a família.', ['Festa', 'Apaixonado', 'Solar'], ['Batida de baile', 'Funk melody', 'Funk com violão']),
  samba: estilo('Samba', 'pagode', 'Cavaco, surdo e tamborim.', ['Festa', 'Saudade', 'Solar'], ['Roda de samba', 'Samba com violão e cuíca', 'Samba-canção']),
  reggae: estilo('Reggae', 'mpb', 'Guitarra no contratempo e baixo redondo.', ['Solar', 'Romântico', 'Aconchegante'], ['Reggae com banda', 'Reggae com metais', 'Reggae acústico']),
  bossa: estilo('Bossa nova', 'mpb', 'Violão suave e voz quase sussurrada.', ['Romântico', 'Solar', 'Saudade'], ['Violão de bossa', 'Trio com piano', 'Bossa com flauta']),
  arrocha: estilo('Arrocha', 'sertanejo', 'Teclado, sax e romance pra dançar junto.', ['Apaixonado', 'Saudade', 'Romântico'], ['Teclado e sax', 'Arrocha com violão', 'Arrocha com banda']),
  jovemguarda: estilo('Jovem Guarda', 'mpb', 'O romantismo dos anos 60.', ['Romântico', 'Nostálgico', 'Solar'], ['Guitarra e órgão', 'Balada com cordas', 'Iê-iê-iê com banda']),
  natal: estilo('Canção de Natal', 'gospel', 'Sinos, coral e clima de família reunida.', ['Aconchegante', 'Nostálgico', 'Festa'], ['Piano, sinos e coral', 'Orquestra de Natal', 'Violão e sinos']),
  raiz: estilo('Sertanejo raiz', 'sertanejo', 'Viola caipira e causo cantado.', ['Nostálgico', 'Saudade', 'Romântico'], ['Viola caipira', 'Viola e sanfona'], true),
  piseiro: estilo('Piseiro', 'sertanejo', 'Teclado animado pra dançar.', ['Festa', 'Apaixonado', 'Saudade'], ['Teclado de piseiro', 'Piseiro com sanfona'], true),
  axe: estilo('Axé', 'pagode', 'Percussão da Bahia e muita alegria.', ['Festa', 'Solar', 'Apaixonado'], ['Percussão e metais', 'Axé com guitarra baiana'], true),
  brega: estilo('Brega romântico', 'sertanejo', 'Declaração rasgada, com teclado e guitarra.', ['Apaixonado', 'Saudade', 'Romântico'], ['Teclado e guitarra', 'Brega com metais'], true),
  rap: estilo('Rap', 'pagode', 'História rimada com refrão cantado.', ['Nostálgico', 'Solar', 'Romântico'], ['Batida e piano', 'Batida com violão'], true),
  eletronica: estilo('Eletrônica', 'mpb', 'Sintetizadores e pulso de pista.', ['Festa', 'Solar', 'Nostálgico'], ['House melódico', 'Eletrônica suave'], true),
  country: estilo('Country', 'sertanejo', 'Violão, banjo e estrada, em português.', ['Romântico', 'Nostálgico', 'Festa'], ['Violão e banjo', 'Country com banda'], true),
  blues: estilo('Blues', 'mpb', 'Guitarra chorada e voz marcante.', ['Saudade', 'Romântico', 'Nostálgico'], ['Guitarra de blues', 'Blues com piano'], true),
  jazz: estilo('Jazz', 'mpb', 'Piano, contrabaixo e clima de noite.', ['Romântico', 'Aconchegante', 'Solar'], ['Trio de jazz', 'Jazz com sax'], true),
  soul: estilo('Soul e R&B', 'mpb', 'Groove macio e voz cheia de emoção.', ['Apaixonado', 'Romântico', 'Solar'], ['Banda de soul', 'R&B suave'], true),
  bolero: estilo('Bolero', 'mpb', 'Romance à moda antiga, pra dançar a dois.', ['Romântico', 'Saudade', 'Nostálgico'], ['Violões e bongô', 'Bolero com cordas'], true),
  valsa: estilo('Valsa', 'mpb', 'Três tempos, para bodas e 15 anos.', ['Romântico', 'Nostálgico', 'Aconchegante'], ['Valsa com piano', 'Valsa com orquestra'], true),
  infantil: estilo('Infantil', 'mpb', 'Alegre e fácil de cantar com as crianças.', ['Solar', 'Aconchegante', 'Festa'], ['Ukulele e palmas', 'Banda colorida'], true)
};

// O exemplo que toca para um estilo: o dele ou, enquanto não houver, o de outro estilo do catálogo.
export const exemploDe = genero => catalogo[genero].amostra ? genero : catalogo[genero].exemplo;

export const dinamicas = ['Suave do início ao fim', 'Começa suave e cresce', 'Entra com força no refrão'];
export const tiposAjuste = ['Letra ou pronúncia', 'Voz', 'Ritmo ou instrumentos', 'Emoção ou ponto alto', 'Outro'];

// Sugestões exibidas no quiz. O servidor aceita texto livre nesses campos.
export const ocasioes = ['Aniversário', 'Declaração de amor', 'Bodas', 'Casamento', 'Pedido de casamento', 'Agradecimento', 'Dia das Mães', 'Dia dos Pais', 'Amizade', 'Saudade', 'Em memória', 'Gratidão a Deus', 'Formatura', 'Natal', 'Só pra surpreender'];
export const relacoes = ['minha mãe', 'meu pai', 'minha filha', 'meu filho', 'meu amor', 'minha esposa', 'meu marido', 'minha namorada', 'meu namorado', 'minha noiva', 'meu noivo', 'minha irmã', 'meu irmão', 'minha avó', 'meu avô', 'minha neta', 'meu neto', 'minha amiga', 'meu amigo', 'minha sobrinha', 'meu sobrinho'];

export const descricoes = {
  'Romântico': 'Declaração direta, de olho no olho.',
  'Sofrência': 'Saudade e coração apertado.',
  'Refrão de show': 'Feito pra cantar junto.',
  'Oração íntima': 'Baixinho, como quem conversa com Deus.',
  'Testemunho': 'Conta a vitória e agradece.',
  'Celebração': 'Palmas, alegria e louvor.',
  'Voz solo': 'Uma voz contando a história.',
  'Aconchegante': 'Como uma conversa em casa.',
  'Nostálgico': 'Lembranças que dão saudade.',
  'Solar': 'Leve e alegre.',
  'Apaixonado': 'Romance no balanço do samba.',
  'Saudade': 'A falta que alguém faz.',
  'Festa': 'Pra reunir todo mundo na roda.',
  'Dupla em harmonia': 'Duas vozes, a marca do sertanejo.',
  'Voz principal com coral': 'Um coro que responde e eleva.',
  'Violão e sanfona': 'Raiz, com cara de festa.',
  'Violão e banda de show': 'Bateria, baixo e guitarra.',
  'Violão acústico': 'Íntimo, quase ao pé do ouvido.',
  'Piano suave': 'Acordes calmos de adoração.',
  'Órgão, palmas e coral': 'Um coro que canta junto.',
  'Piano e banda': 'Cresce até o refrão.',
  'Suave do início ao fim': 'Delicada o tempo todo.',
  'Começa suave e cresce': 'Ganha força até o ponto alto.',
  'Entra com força no refrão': 'O refrão já chega explodindo.'
};
