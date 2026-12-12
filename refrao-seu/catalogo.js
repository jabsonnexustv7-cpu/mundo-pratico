export const preco = 3990;

const solo = ['Voz solo', 'Voz feminina', 'Voz masculina'];

export const catalogo = {
  sertanejo: {
    nome: 'Sertanejo universitário',
    amostra: './audio/sertanejo.mp3',
    onda: 'c89a8d89abde9ada8acbed978c8bbcfcc9dacaebbda9accdadbbb8b89ccaa86431111111',
    faixa: 'Só Mais Uma Volta',
    dedicacao: 'Pra Ana',
    som: 'Duas vozes em harmonia e violão de aço.',
    climas: ['Romântico', 'Sofrência', 'Refrão de show'],
    vozes: [...solo, 'Dupla em harmonia'],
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
    nome: 'Gospel neopentecostal',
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
    amostra: './audio/pagode.mp3',
    onda: '49caaba9b889ad8abb9b9a99bcaaba8897bdc9caba89c9bc99bcaaaaaccd9aff75431111',
    faixa: 'No Seu Passo',
    dedicacao: 'Pro meu amor',
    som: 'Cavaquinho, pandeiro e balanço.',
    climas: ['Apaixonado', 'Saudade', 'Festa'],
    vozes: solo,
    arranjos: ['Cavaquinho e pandeiro', 'Roda de pagode', 'Pagode acústico']
  }
};

export const dinamicas = ['Suave do início ao fim', 'Começa suave e cresce', 'Entra com força no refrão'];
export const tiposAjuste = ['Letra ou pronúncia', 'Voz', 'Ritmo ou instrumentos', 'Emoção ou ponto alto', 'Outro'];

// Sugestões exibidas no quiz. O servidor aceita texto livre nesses campos.
export const ocasioes = ['Aniversário', 'Casamento ou bodas', 'Declaração de amor', 'Dia das Mães ou dos Pais', 'Homenagem e saudade', 'Gratidão a Deus', 'Amizade'];
export const relacoes = ['minha mãe', 'meu pai', 'meu amor', 'minha esposa', 'meu marido', 'minha filha', 'meu filho', 'minha avó', 'meu avô', 'minha melhor amiga', 'meu melhor amigo'];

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
  'Órgão, palmas e coral': 'Clima de culto.',
  'Piano e banda': 'Cresce como uma ministração.',
  'Suave do início ao fim': 'Delicada o tempo todo.',
  'Começa suave e cresce': 'Ganha força até o ponto alto.',
  'Entra com força no refrão': 'O refrão já chega explodindo.'
};
