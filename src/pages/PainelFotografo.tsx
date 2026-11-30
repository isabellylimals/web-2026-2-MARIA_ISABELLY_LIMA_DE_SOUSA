import { useState, useEffect, useMemo, type FormEvent, type ChangeEvent } from 'react';
import { fetchAuthSession } from 'aws-amplify/auth';

interface Orcamento {
  id: string | number;
  fotografoId?: number;
  fotografoNome: string;
  clienteNome: string;
  clienteEmail: string;
  tipoEvento: string;
  dataEvento: string;
  horario: string;
  local: string;
  status: string;
  dataSolicitacao: string;
  valorProposto?: string | null;
  observacoes?: string;
  respostaFotografo?: string;
}

interface FotoItem {
  id: string;
  preview: string;
  chaveOuUrl: string;
  novaBase64?: string;
}

interface PastaPortfolio {
  id: string;
  titulo: string;
  descricao: string;
  fotos: FotoItem[];
}

type Filtro = 'Todos' | 'Pendente' | 'Respondido' | 'Confirmado' | 'Recusado';
type Aba = 'solicitacoes' | 'perfil' | 'portfolio';

const FILTROS: Filtro[] = ['Todos', 'Pendente', 'Respondido', 'Confirmado', 'Recusado'];
const CATEGORIAS = ['Casamentos', 'Aniversários', 'Corporativo', 'Formaturas'];
const SUGESTOES_PASTAS = ['Casamento na praia', 'Casamento no campo', 'Pré-wedding', 'Festa e recepção'];
const TAMANHO_MAX_FOTO = 2 * 1024 * 1024; // 2 MB

const API_BASE_URL = 'https://z5v4xcdjhj.execute-api.us-east-1.amazonaws.com';

/* ---------- Ícones (SVG inline, sem emojis) ---------- */
const Icone = ({ d, className = 'w-4 h-4' }: { d: string; className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d={d} />
  </svg>
);

const ICONES = {
  calendario: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
  relogio: 'M12 6v6l4 2M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z',
  local: 'M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  camera: 'M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2v11zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  busca: 'M21 21l-4.3-4.3M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z',
  fechar: 'M18 6L6 18M6 6l12 12',
  check: 'M20 6L9 17l-5-5',
  mail: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM22 6l-10 7L2 6',
  caixa: 'M22 12h-6l-2 3h-4l-2-3H2M5.5 5.1L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.7 4H7.3a2 2 0 0 0-1.8 1.1z',
  editar: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z',
  lista: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  usuario: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  telefone: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z',
  link: 'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7',
  alerta: 'M12 9v4M12 17h.01M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
  pasta: 'M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z',
  plus: 'M12 5v14M5 12h14',
  lixeira: 'M3 6h18M8 6V4h8v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6',
};

/* ---------- Utilidades ---------- */
const iniciais = (nome: string) =>
  (nome || 'C')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

const formatarMoeda = (valor: string) => {
  const numeros = valor.replace(/\D/g, '');
  if (!numeros) return '';
  const numero = Number(numeros) / 100;
  return numero.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
};

const mascaraTelefone = (valor: string) => {
  const n = valor.replace(/\D/g, '').slice(0, 11);
  if (n.length <= 2) return n.length ? `(${n}` : '';
  if (n.length <= 6) return `(${n.slice(0, 2)}) ${n.slice(2)}`;
  if (n.length <= 10) return `(${n.slice(0, 2)}) ${n.slice(2, 6)}-${n.slice(6)}`;
  return `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}`;
};

const getBadgeStatus = (status: string) => {
  switch (status) {
    case 'Respondido':
      return 'bg-green-500/10 text-green-400 border-green-500/20';
    case 'Confirmado':
      return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
    case 'Recusado':
      return 'bg-red-500/10 text-red-400 border-red-500/20';
    default:
      return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
  }
};

const lerSessao = () => {
  try {
    const s = localStorage.getItem('usuarioLogado');
    return s ? JSON.parse(s) : {};
  } catch {
    return {};
  }
};

const normalizarPastas = (lista: unknown): PastaPortfolio[] => {
  if (!Array.isArray(lista)) return [];
  return lista
    .map((item, pIdx) => {
      if (!item || typeof item !== 'object') return null;
      const obj = item as {
        id?: string;
        titulo?: string;
        descricao?: string;
        fotos?: Array<string | { key?: string; url?: string }>;
      };

      const fotosNorm: FotoItem[] = Array.isArray(obj.fotos)
        ? obj.fotos
            .map((f, fIdx) => {
              if (typeof f === 'string' && f.trim()) {
                return {
                  id: `foto-${pIdx}-${fIdx}-${f.slice(-8)}`,
                  preview: f,
                  chaveOuUrl: f,
                };
              }
              if (f && typeof f === 'object') {
                const preview = f.url || f.key || '';
                const chaveOuUrl = f.key || f.url || '';
                if (preview) {
                  return {
                    id: `foto-${pIdx}-${fIdx}-${chaveOuUrl.slice(-8)}`,
                    preview,
                    chaveOuUrl,
                  };
                }
              }
              return null;
            })
            .filter((x): x is FotoItem => x !== null)
        : [];

      return {
        id: obj.id || `pasta-${pIdx}-${Date.now()}`,
        titulo: obj.titulo || `Álbum ${pIdx + 1}`,
        descricao: obj.descricao || '',
        fotos: fotosNorm,
      };
    })
    .filter((p): p is PastaPortfolio => p !== null);
};

const classeInput =
  'w-full bg-bg-main border border-border-custom rounded-lg px-3 py-2.5 text-sm text-text-main placeholder:text-text-secondary/60 focus:outline-none focus:border-wine-primary focus:ring-2 focus:ring-wine-primary/20 transition-colors disabled:opacity-60 disabled:cursor-not-allowed';

export default function PainelFotografo() {
  const usuarioInicial = lerSessao();

  const [abaAtiva, setAbaAtiva] = useState<Aba>('solicitacoes');

  /* ----- Solicitações ----- */
  const [orcamentos, setOrcamentos] = useState<Orcamento[]>([]);
  const [fotosClientes, setFotosClientes] = useState<Record<string, string>>({});
  const [filtro, setFiltro] = useState<Filtro>('Todos');
  const [busca, setBusca] = useState('');

  const [modalAberto, setModalAberto] = useState(false);
  const [orcamentoSelecionado, setOrcamentoSelecionado] = useState<Orcamento | null>(null);
  const [recusandoId, setRecusandoId] = useState<string | number | null>(null);

  const [valorProposto, setValorProposto] = useState('');
  const [respostaFotografo, setRespostaFotografo] = useState('');
  const [mensagemSucesso, setMensagemSucesso] = useState('');

  /* ----- Perfil ----- */
  const [modoEdicao, setModoEdicao] = useState(false);
  const [nome, setNome] = useState<string>(usuarioInicial.nome || 'Lucas Andrade');
  const [email, setEmail] = useState<string>(usuarioInicial.email || 'fotografo@lumina.com');
  const [telefone, setTelefone] = useState<string>(usuarioInicial.telefone || '');
  const [cidade, setCidade] = useState<string>(usuarioInicial.cidade || '');
  const [categoria, setCategoria] = useState<string>(usuarioInicial.categoria || 'Casamentos');
  const [preco, setPreco] = useState<string>(usuarioInicial.preco || '');
  const [instagram, setInstagram] = useState<string>(usuarioInicial.instagram || '');
  const [sobre, setSobre] = useState<string>(usuarioInicial.sobre || '');
  const [fotoPerfil, setFotoPerfil] = useState<string>(usuarioInicial.fotoPerfil || '');
  const [erroFoto, setErroFoto] = useState('');
  const [salvando, setSalvando] = useState(false);

  const [tempDados, setTempDados] = useState({
    nome: '',
    email: '',
    telefone: '',
    cidade: '',
    categoria: '',
    preco: '',
    instagram: '',
    sobre: '',
    fotoPerfil: '',
  });

  /* ----- Portfólio (Pastas) ----- */
  const [pastas, setPastas] = useState<PastaPortfolio[]>([]);
  const [pastaSelecionadaId, setPastaSelecionadaId] = useState<string>('');
  const [novoTituloPasta, setNovoTituloPasta] = useState('');
  const [novaDescricaoPasta, setNovaDescricaoPasta] = useState('');
  const [erroPortfolio, setErroPortfolio] = useState('');
  const [salvandoPortfolio, setSalvandoPortfolio] = useState(false);

  const pastaAtiva = useMemo(
    () => pastas.find((p) => p.id === pastaSelecionadaId) || pastas[0] || null,
    [pastas, pastaSelecionadaId]
  );

  const totalFotosPortfolio = useMemo(
    () => pastas.reduce((acc, p) => acc + p.fotos.length, 0),
    [pastas]
  );
useEffect(() => {
    const carregarOrcamentos = async () => {
      try {
        const sessao = await fetchAuthSession();
        const token = sessao.tokens?.idToken?.toString();
        if (!token) return;

        const resposta = await fetch(`${API_BASE_URL}/orcamentos`, {
          method: 'GET',
          headers: { Authorization: `Bearer ${token}` },
        });

        if (resposta.ok) {
          const dados = await resposta.json();
          setOrcamentos(Array.isArray(dados) ? dados : []);
        }
      } catch (erro) {
        console.error('Erro ao carregar solicitações:', erro);
      }
    };

    carregarOrcamentos();
  }, []);

  useEffect(() => {
    const carregarPerfilEPortfolio = async () => {
      try {
        const sessao = await fetchAuthSession();
        const token = sessao.tokens?.idToken?.toString();
        if (!token) return;

        const [respFoto, respGaleria] = await Promise.all([
          fetch(`${API_BASE_URL}/profile`, {
            method: 'GET',
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API_BASE_URL}/profile?tipo=galeria`, {
            method: 'GET',
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        if (respFoto.ok) {
          const blob = await respFoto.blob();
          setFotoPerfil(URL.createObjectURL(blob));
        }

        if (respGaleria.ok) {
          const dadosGaleria = await respGaleria.json();
          if (dadosGaleria.preco) setPreco(dadosGaleria.preco);
          if (Array.isArray(dadosGaleria.pastasPortfolio)) {
            const carregadas = normalizarPastas(dadosGaleria.pastasPortfolio);
            setPastas(carregadas);
            if (carregadas.length > 0) {
              setPastaSelecionadaId((prev) => prev || carregadas[0].id);
            }
          }
        }
      } catch (erro) {
        console.error('Erro ao carregar perfil e portfólio:', erro);
      }
    };

    carregarPerfilEPortfolio();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setModalAberto(false);
        setRecusandoId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const contagem = useMemo(() => {
    const base: Record<string, number> = { Todos: orcamentos.length };
    orcamentos.forEach((o) => {
      base[o.status] = (base[o.status] || 0) + 1;
    });
    return base;
  }, [orcamentos]);

  const listaFiltrada = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return orcamentos.filter((o) => {
      const passaFiltro = filtro === 'Todos' || o.status === filtro;
      const passaBusca =
        !termo ||
        (o.clienteNome || '').toLowerCase().includes(termo) ||
        (o.clienteEmail || '').toLowerCase().includes(termo) ||
        (o.tipoEvento || '').toLowerCase().includes(termo);
      return passaFiltro && passaBusca;
    });
  }, [orcamentos, filtro, busca]);

  const mostrarSucesso = (texto: string) => {
    setMensagemSucesso(texto);
    setTimeout(() => setMensagemSucesso(''), 3500);
  };

  /* ----- Ações: solicitações ----- */
  const handleAbrirModalResposta = (item: Orcamento) => {
    setOrcamentoSelecionado(item);
    setValorProposto(item.valorProposto || '');
    setRespostaFotografo(item.respostaFotografo || '');
    setModalAberto(true);
  };

  const handleEnviarProposta = async (e: FormEvent) => {
    e.preventDefault();
    if (!orcamentoSelecionado) return;

    try {
      const sessao = await fetchAuthSession();
      const token = sessao.tokens?.idToken?.toString();
      if (!token) return;

      const resposta = await fetch(`${API_BASE_URL}/orcamentos`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: orcamentoSelecionado.id,
          valorProposto,
          respostaFotografo,
          status: 'Respondido',
        }),
      });

      if (!resposta.ok) {
        throw new Error('Não foi possível enviar a proposta.');
      }

      setOrcamentos((anteriores) =>
        anteriores.map((item) =>
          item.id === orcamentoSelecionado.id
            ? { ...item, valorProposto, respostaFotografo, status: 'Respondido' }
            : item
        )
      );
      setModalAberto(false);
      mostrarSucesso('Proposta enviada ao cliente com sucesso.');
    } catch (erro) {
      console.error('Erro ao enviar proposta:', erro);
      mostrarSucesso('Erro ao enviar proposta. Tente novamente.');
    }
  };

  const handleConfirmarRecusa = async () => {
    if (recusandoId === null) return;

    try {
      const sessao = await fetchAuthSession();
      const token = sessao.tokens?.idToken?.toString();
      if (!token) return;

      const resposta = await fetch(`${API_BASE_URL}/orcamentos`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: recusandoId,
          status: 'Recusado',
        }),
      });

      if (!resposta.ok) {
        throw new Error('Não foi possível recusar a solicitação.');
      }

      setOrcamentos((anteriores) =>
        anteriores.map((item) =>
          item.id === recusandoId ? { ...item, status: 'Recusado' } : item
        )
      );
      setRecusandoId(null);
      mostrarSucesso('Solicitação recusada.');
    } catch (erro) {
      console.error('Erro ao recusar pedido:', erro);
      mostrarSucesso('Erro ao recusar pedido. Tente novamente.');
    }
  };

  /* ----- Ações: perfil ----- */
  const handleFotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > TAMANHO_MAX_FOTO) {
      setErroFoto('A imagem deve ter no máximo 2 MB.');
      return;
    }

    setErroFoto('');
    const reader = new FileReader();
    reader.onloadend = () => setFotoPerfil(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleEntrarModoEdicao = () => {
    setTempDados({ nome, email, telefone, cidade, categoria, preco, instagram, sobre, fotoPerfil });
    setErroFoto('');
    setModoEdicao(true);
  };

  const handleCancelarEdicao = () => {
    setNome(tempDados.nome);
    setEmail(tempDados.email);
    setTelefone(tempDados.telefone);
    setCidade(tempDados.cidade);
    setCategoria(tempDados.categoria);
    setPreco(tempDados.preco);
    setInstagram(tempDados.instagram);
    setSobre(tempDados.sobre);
    setFotoPerfil(tempDados.fotoPerfil);
    setErroFoto('');
    setModoEdicao(false);
  };

  const handleSalvarPerfil = async (e: FormEvent) => {
    e.preventDefault();
    setSalvando(true);

    try {
      const sessao = await fetchAuthSession();
      const token = sessao.tokens?.idToken?.toString();

      if (!token) {
        mostrarSucesso('Sessão expirada. Faça login novamente.');
        return;
      }

      const resposta = await fetch(`${API_BASE_URL}/profile`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nome,
          email,
          telefone,
          cidade,
          categoria,
          preco,
          instagram,
          sobre,
          fotoBase64:
            fotoPerfil && fotoPerfil.startsWith('data:') ? fotoPerfil : null,
        }),
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(dados.message || 'Não foi possível atualizar o perfil.');
      }

      const usuarioAtualizado = {
        ...lerSessao(),
        nome,
        email,
        telefone,
        cidade,
        categoria,
        preco,
        instagram,
        sobre,
        fotoPerfil,
      };

      localStorage.setItem('usuarioLogado', JSON.stringify(usuarioAtualizado));
      setModoEdicao(false);
      mostrarSucesso('Perfil atualizado com sucesso.');
    } catch (erro) {
      console.error('Erro ao atualizar o perfil do fotógrafo:', erro);
      mostrarSucesso(
        erro instanceof Error
          ? erro.message
          : 'Não foi possível atualizar o perfil.'
      );
    } finally {
      setSalvando(false);
    }
  };

  /* ----- Ações: pastas do portfólio ----- */
  const handleCriarPasta = (tituloCustom?: string) => {
    const tituloFinal = (tituloCustom ?? novoTituloPasta).trim();
    if (!tituloFinal) {
      setErroPortfolio('Digite um nome para a pasta (ex: Casamento na praia).');
      return;
    }

    setErroPortfolio('');
    const novaPasta: PastaPortfolio = {
      id: `pasta-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      titulo: tituloFinal,
      descricao: novaDescricaoPasta.trim(),
      fotos: [],
    };

    setPastas((atual) => [...atual, novaPasta]);
    setPastaSelecionadaId(novaPasta.id);
    if (!tituloCustom) {
      setNovoTituloPasta('');
      setNovaDescricaoPasta('');
    }
  };

  const handleAtualizarPasta = (campo: 'titulo' | 'descricao', valor: string) => {
    if (!pastaAtiva) return;
    setPastas((atual) =>
      atual.map((p) => (p.id === pastaAtiva.id ? { ...p, [campo]: valor } : p))
    );
  };

  const handleExcluirPasta = (idPasta: string) => {
    setPastas((atual) => {
      const restantes = atual.filter((p) => p.id !== idPasta);
      if (pastaSelecionadaId === idPasta) {
        setPastaSelecionadaId(restantes[0]?.id || '');
      }
      return restantes;
    });
  };

  const handleUploadFotosNaPasta = (e: ChangeEvent<HTMLInputElement>) => {
    const arquivos = Array.from(e.target.files || []);
    e.target.value = '';
    if (!pastaAtiva || arquivos.length === 0) return;

    const idAlvo = pastaAtiva.id;
    setErroPortfolio('');

    arquivos.forEach((arquivo, idx) => {
      if (!arquivo.type.startsWith('image/')) {
        setErroPortfolio(`"${arquivo.name}" não é um arquivo de imagem válido.`);
        return;
      }
      if (arquivo.size > TAMANHO_MAX_FOTO) {
        setErroPortfolio(`"${arquivo.name}" excede o limite de 2 MB.`);
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        const novaFoto: FotoItem = {
          id: `foto-nova-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
          preview: base64,
          chaveOuUrl: '',
          novaBase64: base64,
        };

        setPastas((atual) =>
          atual.map((p) =>
            p.id === idAlvo ? { ...p, fotos: [...p.fotos, novaFoto] } : p
          )
        );
      };
      reader.readAsDataURL(arquivo);
    });
  };

  const handleRemoverFotoDaPasta = (idPasta: string, idFoto: string) => {
    setPastas((atual) =>
      atual.map((p) =>
        p.id === idPasta ? { ...p, fotos: p.fotos.filter((f) => f.id !== idFoto) } : p
      )
    );
  };

  const handleSalvarPortfolio = async () => {
    setSalvandoPortfolio(true);
    setErroPortfolio('');

    try {
      const sessao = await fetchAuthSession();
      const token = sessao.tokens?.idToken?.toString();

      if (!token) {
        setErroPortfolio('Sessão expirada. Faça login novamente.');
        return;
      }

      const payloadPastas = pastas.map((p) => ({
        id: p.id,
        titulo: p.titulo.trim() || 'Álbum',
        descricao: p.descricao.trim(),
        fotosExistentes: p.fotos
          .filter((f) => !f.novaBase64 && f.chaveOuUrl)
          .map((f) => f.chaveOuUrl),
        fotosNovas: p.fotos
          .filter((f) => Boolean(f.novaBase64))
          .map((f) => f.novaBase64),
      }));

      const resposta = await fetch(`${API_BASE_URL}/profile`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nome,
          email,
          telefone,
          cidade,
          categoria,
          preco,
          instagram,
          sobre,
          pastasPortfolio: payloadPastas,
        }),
      });

      const dados = await resposta.json().catch(() => ({}));

      if (!resposta.ok) {
        throw new Error(dados.message || 'Não foi possível salvar o portfólio.');
      }

      if (Array.isArray(dados.pastasPortfolio)) {
        const atualizadas = normalizarPastas(dados.pastasPortfolio);
        setPastas(atualizadas);
        if (atualizadas.length > 0 && !atualizadas.some((p) => p.id === pastaSelecionadaId)) {
          setPastaSelecionadaId(atualizadas[0].id);
        }
      }

      mostrarSucesso('Pastas e fotos do portfólio salvas com sucesso.');
    } catch (erro) {
      console.error('Erro ao salvar portfólio:', erro);
      setErroPortfolio(
        erro instanceof Error ? erro.message : 'Erro ao salvar as pastas do portfólio.'
      );
    } finally {
      setSalvandoPortfolio(false);
    }
  };

  const resumo = [
    { rotulo: 'Total recebido', valor: contagem.Todos || 0, cor: 'text-text-main' },
    { rotulo: 'Aguardando resposta', valor: contagem.Pendente || 0, cor: 'text-yellow-500' },
    { rotulo: 'Propostas enviadas', valor: contagem.Respondido || 0, cor: 'text-green-400' },
    { rotulo: 'Confirmados', valor: contagem.Confirmado || 0, cor: 'text-blue-400' },
  ];

  const abas = [
    { id: 'solicitacoes' as const, rotulo: 'Solicitações', icone: ICONES.lista, contador: orcamentos.length },
    { id: 'perfil' as const, rotulo: 'Meu perfil', icone: ICONES.usuario },
    { id: 'portfolio' as const, rotulo: 'Portfólio', icone: ICONES.pasta, contador: pastas.length },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      {/* CABEÇALHO */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold text-text-main">Painel do Fotógrafo</h1>
          <p className="text-sm text-text-secondary mt-1">
            Responda aos pedidos de orçamento, atualize seu perfil e organize as pastas do portfólio.
          </p>
        </div>
        <div className="self-start md:self-auto flex items-center gap-3 bg-bg-secondary border border-border-custom pl-2 pr-4 py-2 rounded-full">
          <span className="w-8 h-8 rounded-full overflow-hidden bg-wine-primary/10 border border-wine-primary/40 text-wine-primary text-xs font-semibold flex items-center justify-center">
            {fotoPerfil ? (
              <img src={fotoPerfil} alt="" className="w-full h-full object-cover" />
            ) : (
              iniciais(nome)
            )}
          </span>
          <div className="leading-tight">
            <p className="text-sm text-text-main font-medium">{nome}</p>
            <p className="text-[11px] text-text-secondary">Fotógrafo</p>
          </div>
        </div>
      </header>

      {/* AVISO DE SUCESSO */}
      {mensagemSucesso && (
        <div
          role="status"
          className="mb-6 flex items-center gap-3 bg-wine-primary/10 border border-wine-primary text-wine-primary text-sm p-4 rounded-xl"
        >
          <Icone d={ICONES.check} className="w-4 h-4 shrink-0" />
          {mensagemSucesso}
        </div>
      )}

      {/* ABAS */}
      <div className="flex border-b border-border-custom mb-8 gap-6 overflow-x-auto" role="tablist">
        {abas.map((aba) => {
          const ativa = abaAtiva === aba.id;
          return (
            <button
              key={aba.id}
              role="tab"
              aria-selected={ativa}
              onClick={() => setAbaAtiva(aba.id)}
              className={`shrink-0 flex items-center gap-2 pb-3 text-sm font-medium border-b-2 transition-colors ${
                ativa
                  ? 'border-wine-primary text-wine-primary'
                  : 'border-transparent text-text-secondary hover:text-text-main'
              }`}
            >
              <Icone d={aba.icone} />
              {aba.rotulo}
              {aba.contador !== undefined && (
                <span
                  className={`text-[11px] px-1.5 py-0.5 rounded-full ${
                    ativa ? 'bg-wine-primary/10' : 'bg-bg-secondary border border-border-custom'
                  }`}
                >
                  {aba.contador}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ============ ABA: SOLICITAÇÕES ============ */}
      {abaAtiva === 'solicitacoes' && (
        <div>
          <section aria-label="Resumo" className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
            {resumo.map((r) => (
              <div
                key={r.rotulo}
                className="bg-bg-secondary border border-border-custom rounded-xl px-4 py-4"
              >
                <p className={`text-2xl font-semibold ${r.cor}`}>{r.valor}</p>
                <p className="text-xs text-text-secondary mt-1">{r.rotulo}</p>
              </div>
            ))}
          </section>

          <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
            <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Filtrar por status">
              {FILTROS.map((f) => {
                const ativo = filtro === f;
                return (
                  <button
                    key={f}
                    role="tab"
                    aria-selected={ativo}
                    onClick={() => setFiltro(f)}
                    className={`shrink-0 text-xs px-3.5 py-2 rounded-full border transition-colors ${
                      ativo
                        ? 'bg-wine-primary text-bg-main border-wine-primary font-medium'
                        : 'bg-bg-secondary text-text-secondary border-border-custom hover:text-text-main hover:border-wine-primary/50'
                    }`}
                  >
                    {f}
                    <span className={`ml-1.5 ${ativo ? 'opacity-80' : 'opacity-60'}`}>
                      {contagem[f] || 0}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-72">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary">
                <Icone d={ICONES.busca} />
              </span>
              <input
                type="search"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Buscar por cliente, e-mail ou evento"
                aria-label="Buscar solicitações"
                className="w-full bg-bg-secondary border border-border-custom rounded-lg pl-9 pr-3 py-2.5 text-sm text-text-main placeholder:text-text-secondary/60 focus:outline-none focus:border-wine-primary"
              />
            </div>
          </section>

          <section className="space-y-4" aria-label="Solicitações recebidas">
            {listaFiltrada.length === 0 ? (
              <div className="bg-bg-secondary border border-border-custom rounded-xl p-10 text-center">
                <span className="mx-auto mb-3 w-12 h-12 rounded-full bg-bg-main border border-border-custom text-text-secondary flex items-center justify-center">
                  <Icone d={ICONES.caixa} className="w-5 h-5" />
                </span>
                <p className="text-sm font-medium text-text-main">
                  {orcamentos.length === 0
                    ? 'Nenhuma solicitação recebida ainda'
                    : 'Nenhum resultado para este filtro'}
                </p>
                <p className="text-xs text-text-secondary mt-1">
                  {orcamentos.length === 0
                    ? 'Quando um cliente pedir um orçamento, ele aparecerá aqui.'
                    : 'Tente outro status ou limpe a busca.'}
                </p>
                {orcamentos.length > 0 && (
                  <button
                    onClick={() => {
                      setFiltro('Todos');
                      setBusca('');
                    }}
                    className="mt-4 text-xs text-wine-primary hover:underline"
                  >
                    Limpar filtros
                  </button>
                )}
              </div>
            ) : (
              listaFiltrada.map((item) => (
                <article
                  key={item.id}
                  className="bg-bg-secondary border border-border-custom rounded-xl hover:border-wine-primary/40 transition-colors overflow-hidden"
                >
                  <div className="p-5 sm:p-6 flex flex-col md:flex-row justify-between gap-6">
                    <div className="space-y-4 flex-1 min-w-0">
                      <div className="flex items-start gap-3">
                        {(() => {
                          const itemComFoto = item as Orcamento & {
                            clienteFoto?: string;
                            fotoCliente?: string;
                            fotoPerfil?: string;
                          };
                          const fotoCliente = (
                            itemComFoto.clienteFoto ||
                            itemComFoto.fotoCliente ||
                            itemComFoto.fotoPerfil ||
                            ''
                          ).trim();

                          return fotoCliente ? (
                            <img
                              src={fotoCliente}
                              alt={item.clienteNome || 'Cliente'}
                              className="w-10 h-10 rounded-full object-cover border border-border-custom shrink-0"
                            />
                          ) : (
                            <span className="w-10 h-10 rounded-full bg-wine-primary/10 border border-wine-primary/30 text-wine-primary text-sm font-semibold flex items-center justify-center shrink-0">
                              {iniciais(item.clienteNome)}
                            </span>
                          );
                        })()}
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                            <h3 className="text-base font-semibold text-text-main truncate">
                              {item.clienteNome || 'Cliente'}
                            </h3>
                            <span
                              className={`text-xs px-2.5 py-0.5 rounded-full border ${getBadgeStatus(
                                item.status
                              )}`}
                            >
                              {item.status}
                            </span>
                          </div>
                          <p className="text-xs text-text-secondary mt-0.5 flex items-center gap-1.5 truncate">
                            <Icone d={ICONES.mail} className="w-3.5 h-3.5 shrink-0" />
                            {item.clienteEmail}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-xs bg-bg-main p-4 rounded-lg border border-border-custom">
                        <div className="flex items-center gap-2.5">
                          <span className="text-wine-primary">
                            <Icone d={ICONES.camera} />
                          </span>
                          <div>
                            <p className="text-text-secondary">Tipo de evento</p>
                            <p className="text-text-main font-medium">{item.tipoEvento}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <span className="text-wine-primary">
                            <Icone d={ICONES.calendario} />
                          </span>
                          <div>
                            <p className="text-text-secondary">Data</p>
                            <p className="text-text-main font-medium">{item.dataEvento}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <span className="text-wine-primary">
                            <Icone d={ICONES.relogio} />
                          </span>
                          <div>
                            <p className="text-text-secondary">Horário</p>
                            <p className="text-text-main font-medium">{item.horario}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <span className="text-wine-primary">
                            <Icone d={ICONES.local} />
                          </span>
                          <div className="min-w-0">
                            <p className="text-text-secondary">Local</p>
                            <p className="text-text-main font-medium truncate">{item.local}</p>
                          </div>
                        </div>
                      </div>

                      {item.observacoes && (
                        <div className="border-l-2 border-border-custom pl-3">
                          <p className="text-xs text-text-main font-medium mb-0.5">Detalhes do cliente</p>
                          <p className="text-xs text-text-secondary leading-relaxed">{item.observacoes}</p>
                        </div>
                      )}

                      {item.valorProposto && (
                        <div className="text-xs bg-green-500/5 p-3.5 rounded-lg border border-green-500/20">
                          <p className="text-green-400 font-medium">
                            Proposta enviada: {item.valorProposto}
                          </p>
                          {item.respostaFotografo && (
                            <p className="mt-1 text-text-secondary leading-relaxed">
                              {item.respostaFotografo}
                            </p>
                          )}
                        </div>
                      )}

                      <p className="text-[11px] text-text-secondary">
                        Recebido em {item.dataSolicitacao}
                      </p>
                    </div>

                    <div className="border-t md:border-t-0 md:border-l border-border-custom pt-4 md:pt-0 md:pl-6 flex flex-row md:flex-col justify-center items-stretch gap-3 md:min-w-[190px]">
                      {item.status !== 'Recusado' && (
                        <button
                          onClick={() => handleAbrirModalResposta(item)}
                          className="flex-1 md:flex-none text-xs bg-wine-primary hover:bg-wine-dark text-bg-main font-medium px-4 py-2.5 rounded-lg transition-colors text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-wine-primary/60"
                        >
                          {item.status === 'Respondido' ? 'Alterar proposta' : 'Enviar proposta'}
                        </button>
                      )}

                      {item.status === 'Pendente' && (
                        <button
                          onClick={() => setRecusandoId(item.id)}
                          className="flex-1 md:flex-none text-xs bg-bg-main border border-border-custom text-red-400 hover:bg-red-500/10 hover:border-red-500/30 px-4 py-2.5 rounded-lg transition-colors text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40"
                        >
                          Recusar pedido
                        </button>
                      )}

                      {item.status === 'Recusado' && (
                        <p className="text-xs text-text-secondary md:text-right">
                          Pedido recusado. Nenhuma ação disponível.
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              ))
            )}
          </section>
        </div>
      )}

      {/* ============ ABA: MEU PERFIL ============ */}
      {abaAtiva === 'perfil' && (
        <div className="grid md:grid-cols-3 gap-6">
          <aside className="bg-bg-secondary border border-border-custom rounded-xl p-6 flex flex-col items-center text-center h-fit">
            <div className="relative mb-4">
              {fotoPerfil ? (
                <img
                  src={fotoPerfil}
                  alt={nome}
                  className="w-28 h-28 rounded-full object-cover border-2 border-wine-primary"
                />
              ) : (
                <div className="w-28 h-28 bg-wine-primary/10 rounded-full flex items-center justify-center text-4xl font-semibold text-wine-primary border-2 border-wine-primary">
                  {iniciais(nome)}
                </div>
              )}

              {modoEdicao && (
                <label
                  htmlFor="upload-foto"
                  className="absolute bottom-0 right-0 bg-wine-primary hover:bg-wine-dark text-bg-main p-2 rounded-full cursor-pointer shadow-md transition-colors"
                  title="Alterar foto"
                >
                  <Icone d={ICONES.camera} />
                  <span className="sr-only">Alterar foto</span>
                </label>
              )}
              <input
                id="upload-foto"
                type="file"
                accept="image/*"
                onChange={handleFotoChange}
                className="hidden"
                disabled={!modoEdicao}
              />
            </div>

            {erroFoto && (
              <p className="flex items-center gap-1.5 text-xs text-wine-primary mb-3" role="alert">
                <Icone d={ICONES.alerta} className="w-3.5 h-3.5 shrink-0" />
                {erroFoto}
              </p>
            )}

            <h2 className="text-lg font-semibold text-text-main">{nome}</h2>
            <p className="text-xs text-text-secondary mb-1">
              Fotógrafo de {(categoria || 'eventos').toLowerCase()}
            </p>
            {preco && (
              <p className="text-xs font-medium text-wine-primary mb-4">{preco}</p>
            )}

            <ul className="w-full pt-5 border-t border-border-custom text-left text-xs text-text-secondary space-y-3">
              <li className="flex items-center gap-2.5 min-w-0">
                <span className="text-wine-primary shrink-0">
                  <Icone d={ICONES.mail} />
                </span>
                <span className="truncate">{email}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="text-wine-primary shrink-0">
                  <Icone d={ICONES.telefone} />
                </span>
                {telefone || 'Não informado'}
              </li>
              <li className="flex items-center gap-2.5">
                <span className="text-wine-primary shrink-0">
                  <Icone d={ICONES.local} />
                </span>
                {cidade || 'Não informada'}
              </li>
              <li className="flex items-center gap-2.5 min-w-0">
                <span className="text-wine-primary shrink-0">
                  <Icone d={ICONES.link} />
                </span>
                <span className="truncate">{instagram || 'Não informado'}</span>
              </li>
            </ul>
          </aside>

          <section className="md:col-span-2 bg-bg-secondary border border-border-custom rounded-xl p-6">
            <div className="flex justify-between items-center gap-3 mb-6 pb-4 border-b border-border-custom">
              <div>
                <h2 className="text-lg font-medium text-text-main">Informações profissionais</h2>
                <p className="text-xs text-text-secondary mt-0.5">
                  {modoEdicao
                    ? 'Altere os campos e salve para atualizar seu perfil.'
                    : 'Estes dados ajudam os clientes a conhecer e contatar você.'}
                </p>
              </div>

              {!modoEdicao && (
                <button
                  type="button"
                  onClick={handleEntrarModoEdicao}
                  className="shrink-0 flex items-center gap-2 text-xs bg-wine-primary hover:bg-wine-dark text-bg-main px-4 py-2.5 rounded-lg transition-colors font-medium"
                >
                  <Icone d={ICONES.editar} className="w-3.5 h-3.5" />
                  Editar perfil
                </button>
              )}
            </div>

            <form onSubmit={handleSalvarPerfil} className="space-y-5">
              <div>
                <label htmlFor="nome" className="block text-xs font-medium text-text-secondary mb-1.5">
                  Nome completo
                </label>
                <input
                  id="nome"
                  type="text"
                  value={nome}
                  disabled={!modoEdicao}
                  onChange={(e) => setNome(e.target.value)}
                  required
                  autoComplete="name"
                  className={classeInput}
                />
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="email" className="block text-xs font-medium text-text-secondary mb-1.5">
                    E-mail
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    disabled
                    className={classeInput}
                  />
                </div>

                <div>
                  <label htmlFor="telefone" className="block text-xs font-medium text-text-secondary mb-1.5">
                    Telefone / WhatsApp
                  </label>
                  <input
                    id="telefone"
                    type="tel"
                    inputMode="numeric"
                    value={telefone}
                    disabled={!modoEdicao}
                    onChange={(e) => setTelefone(mascaraTelefone(e.target.value))}
                    placeholder="(00) 00000-0000"
                    autoComplete="tel"
                    className={classeInput}
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-5">
                <div>
                  <label htmlFor="cidade" className="block text-xs font-medium text-text-secondary mb-1.5">
                    Cidade / Estado
                  </label>
                  <input
                    id="cidade"
                    type="text"
                    value={cidade}
                    disabled={!modoEdicao}
                    onChange={(e) => setCidade(e.target.value)}
                    placeholder="Cidade - UF"
                    className={classeInput}
                  />
                </div>

                <div>
                  <label htmlFor="categoria" className="block text-xs font-medium text-text-secondary mb-1.5">
                    Categoria principal
                  </label>
                  <select
                    id="categoria"
                    value={categoria}
                    disabled={!modoEdicao}
                    onChange={(e) => setCategoria(e.target.value)}
                    className={classeInput}
                  >
                    {CATEGORIAS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="preco" className="block text-xs font-medium text-text-secondary mb-1.5">
                    Faixa de preço
                  </label>
                  <input
                    id="preco"
                    type="text"
                    value={preco}
                    disabled={!modoEdicao}
                    onChange={(e) => setPreco(e.target.value)}
                    placeholder="Ex: A partir de R$ 900"
                    className={classeInput}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="instagram" className="block text-xs font-medium text-text-secondary mb-1.5">
                  Instagram ou portfólio
                </label>
                <input
                  id="instagram"
                  type="text"
                  value={instagram}
                  disabled={!modoEdicao}
                  onChange={(e) => setInstagram(e.target.value)}
                  placeholder="@seuperfil ou link do portfólio"
                  className={classeInput}
                />
              </div>

              <div>
                <label htmlFor="sobre" className="block text-xs font-medium text-text-secondary mb-1.5">
                  Sobre você
                </label>
                <textarea
                  id="sobre"
                  rows={4}
                  maxLength={400}
                  value={sobre}
                  disabled={!modoEdicao}
                  onChange={(e) => setSobre(e.target.value)}
                  placeholder="Conte sua experiência, estilo de trabalho e o que está incluso nos seus serviços."
                  className={`${classeInput} resize-none`}
                />
                {modoEdicao && (
                  <p className="text-[11px] text-text-secondary mt-1 text-right">{sobre.length}/400</p>
                )}
              </div>

              {modoEdicao && (
                <div className="pt-5 border-t border-border-custom flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={handleCancelarEdicao}
                    disabled={salvando}
                    className="text-xs bg-bg-main border border-border-custom text-text-secondary px-4 py-2.5 rounded-lg hover:text-text-main transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={salvando}
                    className="bg-wine-primary hover:bg-wine-dark text-bg-main text-xs font-medium px-5 py-2.5 rounded-lg transition-colors disabled:opacity-60"
                  >
                    {salvando ? 'Salvando...' : 'Salvar alterações'}
                  </button>
                </div>
              )}
            </form>
          </section>
        </div>
      )}

      {/* ============ ABA: PORTFÓLIO (PASTAS) ============ */}
      {abaAtiva === 'portfolio' && (
        <div className="space-y-6">
          {/* Barra superior de resumo e salvar */}
          <div className="bg-bg-secondary border border-border-custom rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-medium text-text-main">
                Pastas e álbuns do portfólio
              </h2>
              <p className="text-xs text-text-secondary mt-0.5">
                Organize suas fotos por estilo ou cenário ({pastas.length}{' '}
                {pastas.length === 1 ? 'pasta' : 'pastas'} · {totalFotosPortfolio}{' '}
                {totalFotosPortfolio === 1 ? 'foto' : 'fotos'}).
              </p>
            </div>
            <button
              type="button"
              onClick={handleSalvarPortfolio}
              disabled={salvandoPortfolio}
              className="shrink-0 bg-wine-primary hover:bg-wine-dark text-bg-main text-xs font-medium px-5 py-2.5 rounded-lg transition-colors disabled:opacity-60"
            >
              {salvandoPortfolio ? 'Salvando portfólio...' : 'Salvar portfólio'}
            </button>
          </div>

          {erroPortfolio && (
            <div
              role="alert"
              className="flex items-center gap-2 bg-wine-primary/10 border border-wine-primary/40 text-wine-primary text-xs font-medium p-3.5 rounded-xl"
            >
              <Icone d={ICONES.alerta} className="w-4 h-4 shrink-0" />
              <span>{erroPortfolio}</span>
            </div>
          )}

          <div className="grid md:grid-cols-3 gap-6">
            {/* Coluna esquerda: Criar pasta + Lista de pastas */}
            <aside className="space-y-5">
              <div className="bg-bg-secondary border border-border-custom rounded-xl p-5 space-y-4">
                <h3 className="text-sm font-semibold text-text-main">Nova pasta</h3>

                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1">
                    Nome da pasta
                  </label>
                  <input
                    type="text"
                    value={novoTituloPasta}
                    onChange={(e) => setNovoTituloPasta(e.target.value)}
                    placeholder="Ex: Casamento na praia"
                    className={classeInput}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1">
                    Descrição curta (opcional)
                  </label>
                  <input
                    type="text"
                    value={novaDescricaoPasta}
                    onChange={(e) => setNovaDescricaoPasta(e.target.value)}
                    placeholder="Ex: Luz natural no fim da tarde"
                    className={classeInput}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => handleCriarPasta()}
                  className="w-full flex items-center justify-center gap-1.5 bg-wine-primary hover:bg-wine-dark text-bg-main text-xs font-medium py-2.5 rounded-lg transition-colors"
                >
                  <Icone d={ICONES.plus} className="w-3.5 h-3.5" />
                  Criar pasta
                </button>

                <div className="pt-2 border-t border-border-custom">
                  <p className="text-[11px] text-text-secondary mb-2">Sugestões rápidas:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {SUGESTOES_PASTAS.map((sugestao) => (
                      <button
                        key={sugestao}
                        type="button"
                        onClick={() => handleCriarPasta(sugestao)}
                        className="text-[11px] bg-bg-main border border-border-custom hover:border-wine-primary text-text-secondary hover:text-wine-primary px-2.5 py-1 rounded-full transition-colors"
                      >
                        + {sugestao}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Lista de pastas criadas */}
              <div className="bg-bg-secondary border border-border-custom rounded-xl p-4 space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary px-1 mb-2">
                  Suas pastas
                </h3>

                {pastas.length === 0 ? (
                  <p className="text-xs text-text-secondary py-4 text-center">
                    Nenhuma pasta criada ainda.
                  </p>
                ) : (
                  pastas.map((pasta) => {
                    const selecionada = pastaAtiva?.id === pasta.id;
                    const capa = pasta.fotos[0]?.preview;

                    return (
                      <button
                        key={pasta.id}
                        type="button"
                        onClick={() => setPastaSelecionadaId(pasta.id)}
                        className={`w-full flex items-center gap-3 p-2.5 rounded-xl border text-left transition-colors ${
                          selecionada
                            ? 'bg-wine-primary/10 border-wine-primary text-text-main'
                            : 'bg-bg-main border-border-custom text-text-secondary hover:text-text-main'
                        }`}
                      >
                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-bg-secondary border border-border-custom shrink-0 flex items-center justify-center text-wine-primary">
                          {capa ? (
                            <img src={capa} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <Icone d={ICONES.pasta} className="w-5 h-5" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-text-main truncate">
                            {pasta.titulo}
                          </p>
                          <p className="text-[11px] text-text-secondary">
                            {pasta.fotos.length} {pasta.fotos.length === 1 ? 'foto' : 'fotos'}
                          </p>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </aside>

            {/* Coluna direita: Conteúdo da pasta selecionada */}
            <section className="md:col-span-2 bg-bg-secondary border border-border-custom rounded-xl p-6">
              {!pastaAtiva ? (
                <div className="py-14 text-center space-y-2">
                  <span className="mx-auto w-12 h-12 rounded-full bg-bg-main border border-border-custom text-text-secondary flex items-center justify-center">
                    <Icone d={ICONES.pasta} className="w-5 h-5" />
                  </span>
                  <p className="text-sm font-medium text-text-main">
                    Crie ou selecione uma pasta para gerenciar fotos
                  </p>
                  <p className="text-xs text-text-secondary max-w-sm mx-auto">
                    Separe seus trabalhos em álbuns como &ldquo;Casamento na praia&rdquo; ou
                    &ldquo;Casamento no campo&rdquo; para deixar sua vitrine mais organizada.
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border-custom">
                    <div>
                      <span className="text-[11px] uppercase tracking-wider text-wine-primary font-semibold">
                        Pasta selecionada
                      </span>
                      <h3 className="text-lg font-medium text-text-main">{pastaAtiva.titulo}</h3>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <label
                        htmlFor="upload-fotos-pasta"
                        className="flex items-center gap-1.5 text-xs bg-wine-primary hover:bg-wine-dark text-bg-main px-3.5 py-2 rounded-lg cursor-pointer transition-colors font-medium"
                      >
                        <Icone d={ICONES.plus} className="w-3.5 h-3.5" />
                        Adicionar fotos
                      </label>
                      <input
                        id="upload-fotos-pasta"
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleUploadFotosNaPasta}
                        className="hidden"
                      />

                      <button
                        type="button"
                        onClick={() => handleExcluirPasta(pastaAtiva.id)}
                        className="flex items-center gap-1 text-xs bg-bg-main border border-border-custom text-red-400 hover:bg-red-500/10 hover:border-red-500/30 px-3 py-2 rounded-lg transition-colors"
                      >
                        <Icone d={ICONES.lixeira} className="w-3.5 h-3.5" />
                        Excluir pasta
                      </button>
                    </div>
                  </div>

                  {/* Editar nome e descrição da pasta */}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-text-secondary mb-1">
                        Título da pasta
                      </label>
                      <input
                        type="text"
                        value={pastaAtiva.titulo}
                        onChange={(e) => handleAtualizarPasta('titulo', e.target.value)}
                        className={classeInput}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-text-secondary mb-1">
                        Descrição da pasta
                      </label>
                      <input
                        type="text"
                        value={pastaAtiva.descricao}
                        onChange={(e) => handleAtualizarPasta('descricao', e.target.value)}
                        placeholder="Ex: Cerimônias ao ar livre"
                        className={classeInput}
                      />
                    </div>
                  </div>

                  {/* Grade de fotos da pasta */}
                  {pastaAtiva.fotos.length === 0 ? (
                    <div className="bg-bg-main border border-border-custom rounded-xl p-10 text-center">
                      <p className="text-xs text-text-secondary">
                        Esta pasta ainda não tem fotos. Clique em{' '}
                        <span className="text-text-main font-medium">Adicionar fotos</span> para
                        enviar imagens (até 2 MB cada).
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      {pastaAtiva.fotos.map((foto, idx) => (
                        <div
                          key={foto.id}
                          className="relative group rounded-xl overflow-hidden border border-border-custom bg-bg-main aspect-[4/3]"
                        >
                          <img
                            src={foto.preview}
                            alt={`${pastaAtiva.titulo} - foto ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                          {foto.novaBase64 && (
                            <span className="absolute top-2 left-2 text-[10px] bg-wine-primary text-bg-main px-2 py-0.5 rounded font-medium">
                              Nova foto
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => handleRemoverFotoDaPasta(pastaAtiva.id, foto.id)}
                            aria-label={`Remover foto ${idx + 1}`}
                            className="absolute top-2 right-2 bg-black/75 hover:bg-red-500 text-white p-1.5 rounded-lg transition-colors"
                          >
                            <Icone d={ICONES.lixeira} className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {/* MODAL DE PROPOSTA */}
      {modalAberto && orcamentoSelecionado && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setModalAberto(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-proposta"
            onClick={(e) => e.stopPropagation()}
            className="bg-bg-secondary border border-border-custom rounded-xl max-w-lg w-full relative shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 p-6 pb-4 border-b border-border-custom">
              <div>
                <h3 id="titulo-proposta" className="text-lg font-semibold text-text-main">
                  Responder orçamento
                </h3>
                <p className="text-xs text-text-secondary mt-1">
                  {orcamentoSelecionado.clienteNome} · {orcamentoSelecionado.tipoEvento} em{' '}
                  {orcamentoSelecionado.dataEvento}
                </p>
              </div>
              <button
                onClick={() => setModalAberto(false)}
                aria-label="Fechar"
                className="text-text-secondary hover:text-text-main p-1 rounded-md hover:bg-bg-main transition-colors"
              >
                <Icone d={ICONES.fechar} className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEnviarProposta} className="p-6 space-y-5">
              <div>
                <label
                  htmlFor="valor-proposta"
                  className="block text-xs font-medium text-text-secondary mb-1.5"
                >
                  Valor da proposta
                </label>
                <input
                  id="valor-proposta"
                  type="text"
                  inputMode="numeric"
                  required
                  autoFocus
                  placeholder="R$ 1.500,00"
                  value={valorProposto}
                  onChange={(e) => setValorProposto(formatarMoeda(e.target.value))}
                  className={classeInput}
                />
              </div>

              <div>
                <label
                  htmlFor="mensagem-proposta"
                  className="block text-xs font-medium text-text-secondary mb-1.5"
                >
                  Mensagem e condições de pagamento
                </label>
                <textarea
                  id="mensagem-proposta"
                  rows={4}
                  maxLength={500}
                  placeholder="Ex: Inclui 6 horas de cobertura e álbum impresso. Entrada de 30% e saldo no dia."
                  value={respostaFotografo}
                  onChange={(e) => setRespostaFotografo(e.target.value)}
                  className={`${classeInput} resize-none`}
                />
                <p className="text-[11px] text-text-secondary mt-1 text-right">
                  {respostaFotografo.length}/500
                </p>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-border-custom">
                <button
                  type="button"
                  onClick={() => setModalAberto(false)}
                  className="text-xs bg-bg-main border border-border-custom text-text-secondary px-4 py-2.5 rounded-lg hover:text-text-main transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="text-xs bg-wine-primary hover:bg-wine-dark text-bg-main font-medium px-5 py-2.5 rounded-lg transition-colors"
                >
                  Enviar proposta
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DE CONFIRMAÇÃO DE RECUSA */}
      {recusandoId !== null && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setRecusandoId(null)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="titulo-recusa"
            onClick={(e) => e.stopPropagation()}
            className="bg-bg-secondary border border-border-custom rounded-xl max-w-sm w-full p-6 shadow-2xl"
          >
            <h3 id="titulo-recusa" className="text-base font-semibold text-text-main">
              Recusar este pedido?
            </h3>
            <p className="text-sm text-text-secondary mt-2 leading-relaxed">
              O cliente será informado de que o orçamento foi recusado. Essa ação não pode ser
              desfeita.
            </p>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setRecusandoId(null)}
                className="text-xs bg-bg-main border border-border-custom text-text-secondary px-4 py-2.5 rounded-lg hover:text-text-main transition-colors"
              >
                Voltar
              </button>
              <button
                onClick={handleConfirmarRecusa}
                className="text-xs bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 font-medium px-4 py-2.5 rounded-lg transition-colors"
              >
                Recusar pedido
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}