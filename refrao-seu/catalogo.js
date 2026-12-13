export const preco = 3990;

const solo = ['Voz solo', 'Voz feminina', 'Voz masculina'];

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
    amostra: './audio/pagode.mp3?v=c0818427',
    onda: 'dcea7cbd7d79aab7c969bb5ab86d9ad889bfb9b68ca99c67ba98b899bbbd998aa4421111',
    faixa: 'Me Ensina de Novo',
    dedicacao: 'Pra Bia',
    som: 'Cavaco, percussão e um refrão pra dançar.',
    climas: ['Apaixonado', 'Saudade', 'Festa'],
    vozes: [...solo, 'Dueto com respostas'],
    arranjos: ['Cavaquinho e pandeiro', 'Violão, cavaco e percussão', 'Roda de pagode', 'Pagode acústico']
  }
};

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
  'Órgão, palmas e coral': 'Clima de culto.',
  'Piano e banda': 'Cresce como uma ministração.',
  'Suave do início ao fim': 'Delicada o tempo todo.',
  'Começa suave e cresce': 'Ganha força até o ponto alto.',
  'Entra com força no refrão': 'O refrão já chega explodindo.'
};
