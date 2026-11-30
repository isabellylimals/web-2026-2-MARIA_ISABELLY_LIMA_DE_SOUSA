export type TemaEvento =
  | 'Casamentos'
  | 'Aniversários'
  | 'Corporativo'
  | 'Formaturas'
  | 'Ensaios';

export interface PastaPortfolio {
  id: string;
  titulo: string;
  descricao: string;
  fotos: string[];
}

export interface PortfolioGerado {
  imagem: string;
  trabalhos: string[];
  pastasPortfolio: PastaPortfolio[];
}

interface ConfigTema {
  queriesFuturas: {
    pasta1: string;
    pasta2: string;
  };
  titulosPastas: {
    pasta1: string;
    pasta2: string;
  };
  fotosBase: string[];
}

const CONFIG_POR_TEMA: Record<TemaEvento, ConfigTema> = {
  Casamentos: {
    queriesFuturas: {
      pasta1: 'wedding ceremony couple',
      pasta2: 'wedding reception celebration',
    },
    titulosPastas: {
      pasta1: 'Cerimônia e Alianças',
      pasta2: 'Festa e Recepção',
    },
    fotosBase: [
      'https://images.unsplash.com/photo-1519741497674-611481863552?w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1520854221256-17451cc331bf?w=1000&auto=format&fit=crop',
    ],
  },
  Aniversários: {
    queriesFuturas: {
      pasta1: 'birthday cake celebration',
      pasta2: 'party balloons friends',
    },
    titulosPastas: {
      pasta1: 'Mesa e Parabéns',
      pasta2: 'Confraternização e Amigos',
    },
    fotosBase: [
      'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1464349153735-7db50ed83c84?w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1513151233558-d860c5398176?w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1504196606672-aef5c9cefc92?w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1558636508-e0db3814bd1d?w=1000&auto=format&fit=crop',
    ],
  },
  Corporativo: {
    queriesFuturas: {
      pasta1: 'business conference speaker',
      pasta2: 'corporate team meeting office',
    },
    titulosPastas: {
      pasta1: 'Palestras e Eventos',
      pasta2: 'Equipes e Institucional',
    },
    fotosBase: [
      'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1552664730-d307ca884978?w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=1000&auto=format&fit=crop',
    ],
  },
  Formaturas: {
    queriesFuturas: {
      pasta1: 'graduation cap diploma',
      pasta2: 'graduates celebration ceremony',
    },
    titulosPastas: {
      pasta1: 'Colação e Becas',
      pasta2: 'Celebração da Turma',
    },
    fotosBase: [
      'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1627556704290-2b1f5853ff78?w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1523580846011-d3a5bc25702b?w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1564981797816-1043664bf78d?w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=1000&auto=format&fit=crop',
    ],
  },
  Ensaios: {
    queriesFuturas: {
      pasta1: 'outdoor portrait natural light',
      pasta2: 'editorial portrait session',
    },
    titulosPastas: {
      pasta1: 'Luz Natural ao Ar Livre',
      pasta2: 'Retratos Editoriais',
    },
    fotosBase: [
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=1000&auto=format&fit=crop',
    ],
  },
};

function rotacionarArray<T>(lista: T[], deslocamento: number): T[] {
  if (lista.length === 0) return [];
  const offset = ((deslocamento % lista.length) + lista.length) % lista.length;
  return [...lista.slice(offset), ...lista.slice(0, offset)];
}

export function gerarPortfolioParaFotografo(params: {
  tema: TemaEvento;
  cidade: string;
  indiceFotografo?: number;
  fotosCustomizadas?: string[];
}): PortfolioGerado {
  const config = CONFIG_POR_TEMA[params.tema];
  const base =
    params.fotosCustomizadas && params.fotosCustomizadas.length >= 4
      ? params.fotosCustomizadas
      : config.fotosBase;

  const fotosOrdenadas = rotacionarArray(base, params.indiceFotografo ?? 0);
  const metade = Math.max(2, Math.ceil(fotosOrdenadas.length / 2));

  const fotosPasta1 = fotosOrdenadas.slice(0, metade);
  const fotosPasta2 = fotosOrdenadas.slice(metade);
  const segundaPastaFotos = fotosPasta2.length > 0 ? fotosPasta2 : fotosPasta1.slice(0, 2);

  const slug = params.tema
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-');

  const pastasPortfolio: PastaPortfolio[] = [
    {
      id: `${slug}-pasta-1-${(params.indiceFotografo ?? 0) + 1}`,
      titulo: config.titulosPastas.pasta1,
      descricao: `Seleção de ${params.tema.toLowerCase()} em ${params.cidade}.`,
      fotos: fotosPasta1,
    },
    {
      id: `${slug}-pasta-2-${(params.indiceFotografo ?? 0) + 1}`,
      titulo: config.titulosPastas.pasta2,
      descricao: `Momentos marcantes e direção de cena em ${params.cidade}.`,
      fotos: segundaPastaFotos,
    },
  ];

  const trabalhos = Array.from(new Set([...fotosPasta1, ...segundaPastaFotos])).slice(0, 4);

  return {
    imagem: fotosOrdenadas[0] || '',
    trabalhos,
    pastasPortfolio,
  };
}