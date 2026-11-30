import {
  gerarPortfolioParaFotografo,
  type PastaPortfolio,
  type TemaEvento,
} from './distribuirPortfolio';

const TEMAS_VALIDOS: TemaEvento[] = [
  'Casamentos',
  'Aniversários',
  'Corporativo',
  'Formaturas',
  'Ensaios',
];

const URL_PADRAO_BLOQUEADA = 'photo-1537633552985-df8429e8048b';

function ehUrlPadraoRepetida(url?: string): boolean {
  if (!url) return true;
  return url.includes(URL_PADRAO_BLOQUEADA);
}

function normalizarTema(categoria?: string): TemaEvento {
  if (!categoria) return 'Ensaios';
  const limpa = categoria.trim().toLowerCase();

  if (limpa.includes('casament')) return 'Casamentos';
  if (limpa.includes('anivers') || limpa.includes('festa')) return 'Aniversários';
  if (limpa.includes('corporat') || limpa.includes('empres')) return 'Corporativo';
  if (limpa.includes('formatur')) return 'Formaturas';
  if (limpa.includes('ensaio') || limpa.includes('retrat')) return 'Ensaios';

  const matchExato = TEMAS_VALIDOS.find((t) => t.toLowerCase() === limpa);
  return matchExato || 'Ensaios';
}

export function enriquecerFotografo<
  T extends {
    email?: string;
    nome?: string;
    cidade?: string;
    categoria?: string;
    imagem?: string;
    trabalhos?: string[];
    pastasPortfolio?: PastaPortfolio[];
  }
>(fotografo: T, indice = 0): T & {
  imagem: string;
  trabalhos: string[];
  pastasPortfolio: PastaPortfolio[];
} {
  const tema = normalizarTema(fotografo.categoria);
  const cidade = fotografo.cidade?.trim() || 'Brasil';
  const gerado = gerarPortfolioParaFotografo({
    tema,
    cidade,
    indiceFotografo: indice,
  });

  const pastasValidas = Array.isArray(fotografo.pastasPortfolio)
    ? fotografo.pastasPortfolio
        .map((p) => ({
          ...p,
          fotos: Array.isArray(p?.fotos)
            ? p.fotos.filter((foto) => foto && !ehUrlPadraoRepetida(foto))
            : [],
        }))
        .filter((p) => p.titulo && p.fotos.length > 0)
    : [];

  const trabalhosValidos = Array.isArray(fotografo.trabalhos)
    ? fotografo.trabalhos.filter(
        (url): url is string => Boolean(url && url.trim() && !ehUrlPadraoRepetida(url))
      )
    : [];

  const pastasPortfolio =
    pastasValidas.length > 0 ? pastasValidas : gerado.pastasPortfolio;
  const trabalhos =
    trabalhosValidos.length > 0 ? trabalhosValidos : gerado.trabalhos;

  const imagemPropriaValida =
    fotografo.imagem && fotografo.imagem.trim() && !ehUrlPadraoRepetida(fotografo.imagem)
      ? fotografo.imagem.trim()
      : '';

  const imagem =
    imagemPropriaValida ||
    trabalhos[0] ||
    pastasPortfolio[0]?.fotos[0] ||
    gerado.imagem;

  return {
    ...fotografo,
    categoria: fotografo.categoria || tema,
    imagem,
    trabalhos,
    pastasPortfolio,
  };
}