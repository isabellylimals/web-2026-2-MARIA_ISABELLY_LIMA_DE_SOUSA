import { useState, useEffect, useMemo, type FormEvent } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { fetchAuthSession } from 'aws-amplify/auth';
import { useAuth } from '../contexts/AuthContext';
import { enriquecerFotografo } from '../utils/enriquecerFotografo';
import type { PastaPortfolio } from '../utils/distribuirPortfolio';

interface FotografoDetalhe {
  id?: string;
  email: string;
  nome: string;
  cidade: string;
  categoria: string;
  preco: string;
  bio?: string;
  sobre?: string;
  descricao?: string;
  imagem?: string;
  trabalhos: string[];
  pastasPortfolio?: PastaPortfolio[];
}

export default function Portfolio() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { usuario } = useAuth();

  const [fotografo, setFotografo] = useState<FotografoDetalhe | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [pastaSelecionada, setPastaSelecionada] = useState<string>('todas');

  const [modalAberto, setModalAberto] = useState(false);
  const [dataEvento, setDataEvento] = useState('');
  const [horario, setHorario] = useState('');
  const [local, setLocal] = useState('');
  const [tipoEvento, setTipoEvento] = useState('Casamentos');
  const [observacoes, setObservacoes] = useState('');
  const [mensagemSucesso, setMensagemSucesso] = useState(false);

  const usuarioLogado = useMemo(() => {
    if (usuario) return usuario;
    const sessaoStr = localStorage.getItem('usuarioLogado');
    return sessaoStr ? JSON.parse(sessaoStr) : null;
  }, [usuario]);

  useEffect(() => {
    const carregarFotografo = async () => {
      try {
        const resposta = await fetch(
          'https://z5v4xcdjhj.execute-api.us-east-1.amazonaws.com/fotografos'
        );
        if (resposta.ok) {
          const dados = await resposta.json();
          const lista: FotografoDetalhe[] = Array.isArray(dados)
            ? dados
            : dados.fotografos || [];

          const idDecodificado = id ? decodeURIComponent(id).toLowerCase() : '';
          const indiceEncontrado = lista.findIndex(
            (f) =>
              (f.id && f.id.toLowerCase() === idDecodificado) ||
              (f.email && f.email.toLowerCase() === idDecodificado)
          );

          const base =
            indiceEncontrado >= 0 ? lista[indiceEncontrado] : lista[0] || null;

          if (base) {
            const enriquecido = enriquecerFotografo(
              base,
              indiceEncontrado >= 0 ? indiceEncontrado : 0
            );
            setFotografo(enriquecido);
            setPastaSelecionada('todas');
            if (enriquecido.categoria) {
              setTipoEvento(enriquecido.categoria);
            }
          } else {
            setFotografo(null);
          }
        }
      } catch (erro) {
        console.error('Erro ao carregar portfólio:', erro);
      } finally {
        setCarregando(false);
      }
    };

    carregarFotografo();
  }, [id]);

  const pastasComFotos = useMemo(() => {
    if (!fotografo || !Array.isArray(fotografo.pastasPortfolio)) return [];
    return fotografo.pastasPortfolio.filter(
      (p) => p && p.titulo && Array.isArray(p.fotos) && p.fotos.length > 0
    );
  }, [fotografo]);

  const pastaAtual = useMemo(() => {
    if (pastaSelecionada === 'todas') return null;
    return pastasComFotos.find((p) => p.id === pastaSelecionada) || null;
  }, [pastasComFotos, pastaSelecionada]);

  const fotosExibidas = useMemo(() => {
    if (!fotografo) return [];
    if (pastaAtual) return pastaAtual.fotos;
    return fotografo.trabalhos || [];
  }, [fotografo, pastaAtual]);

  const handleAbrirModal = () => {
    if (!usuarioLogado) {
      alert('Você precisa estar logado para solicitar um orçamento.');
      navigate('/login');
      return;
    }
    setModalAberto(true);
  };

  const handleEnviarOrcamento = async (e: FormEvent) => {
    e.preventDefault();
    if (!fotografo) return;

    try {
      const sessao = await fetchAuthSession();
      const token = sessao.tokens?.idToken?.toString();

      if (!token) {
        alert('Sua sessão expirou. Faça login novamente.');
        navigate('/login');
        return;
      }

      const resposta = await fetch(
        'https://z5v4xcdjhj.execute-api.us-east-1.amazonaws.com/orcamentos',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            fotografoId: fotografo.id || fotografo.email,
            fotografoNome: fotografo.nome,
            fotografoEmail: fotografo.email,
            clienteNome: usuarioLogado?.nome || usuarioLogado?.email || 'Cliente',
            tipoEvento,
            dataEvento,
            horario,
            local,
            observacoes,
            dataSolicitacao: new Date().toLocaleDateString('pt-BR'),
          }),
        }
      );

      if (!resposta.ok) {
        const erroDados = await resposta.json();
        throw new Error(erroDados.message || 'Erro ao enviar solicitação.');
      }

      setMensagemSucesso(true);
      setTimeout(() => {
        setMensagemSucesso(false);
        setModalAberto(false);
        setDataEvento('');
        setHorario('');
        setLocal('');
        setObservacoes('');
      }, 2000);
    } catch (erro) {
      console.error('Erro ao solicitar orçamento:', erro);
      alert(
        erro instanceof Error
          ? erro.message
          : 'Não foi possível enviar o pedido de orçamento.'
      );
    }
  };

  if (carregando) {
    return (
      <div className="max-w-5xl mx-auto px-6 py-16 text-center text-text-secondary">
        Carregando portfólio do fotógrafo...
      </div>
    );
  }

  if (!fotografo) {
    return (
      <div className="max-w-5xl mx-auto px-6 py-16 text-center space-y-4">
        <p className="text-text-secondary">Fotógrafo não encontrado.</p>
        <Link to="/" className="text-xs text-wine-primary hover:underline inline-block">
          Voltar ao Catálogo
        </Link>
      </div>
    );
  }

  const textoBio = fotografo.bio || fotografo.sobre || fotografo.descricao || '';

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <Link to="/" className="text-xs text-wine-primary hover:underline mb-6 inline-block">
        ← Voltar ao Catálogo
      </Link>

      <div className="bg-bg-secondary border border-border-custom rounded-xl p-8 mb-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-border-custom pb-6 mb-6">
          <div>
            <span className="text-xs text-wine-primary bg-bg-main border border-border-custom px-3 py-1 rounded-md uppercase font-medium">
              {fotografo.categoria}
            </span>
            <h1 className="text-3xl font-semibold text-text-main mt-2">{fotografo.nome}</h1>
            <p className="text-sm text-text-secondary">{fotografo.cidade}</p>
          </div>
          <div className="text-left md:text-right">
            <span className="text-sm text-text-secondary block">Investimento estimado</span>
            <span className="text-xl font-semibold text-wine-primary">{fotografo.preco}</span>
          </div>
        </div>

        <p className="text-sm text-text-main leading-relaxed mb-6">{textoBio}</p>

        <button
          onClick={handleAbrirModal}
          className="bg-wine-primary hover:bg-wine-dark text-bg-main text-xs font-medium px-6 py-3 rounded-lg transition-colors"
        >
          Solicitar Orçamento
        </button>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <h2 className="text-xl font-semibold text-text-main">Galeria de Trabalhos</h2>

        {pastasComFotos.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setPastaSelecionada('todas')}
              className={`shrink-0 text-xs px-3.5 py-1.5 rounded-full border transition-colors ${
                pastaSelecionada === 'todas'
                  ? 'bg-wine-primary text-bg-main border-wine-primary font-medium'
                  : 'bg-bg-secondary text-text-secondary border-border-custom hover:text-text-main'
              }`}
            >
              Todas ({fotografo.trabalhos.length})
            </button>

            {pastasComFotos.map((pasta) => {
              const ativa = pastaSelecionada === pasta.id;
              return (
                <button
                  key={pasta.id}
                  type="button"
                  onClick={() => setPastaSelecionada(pasta.id)}
                  className={`shrink-0 text-xs px-3.5 py-1.5 rounded-full border transition-colors ${
                    ativa
                      ? 'bg-wine-primary text-bg-main border-wine-primary font-medium'
                      : 'bg-bg-secondary text-text-secondary border-border-custom hover:text-text-main'
                  }`}
                >
                  {pasta.titulo} ({pasta.fotos.length})
                </button>
              );
            })}
          </div>
        )}
      </div>

      {pastaAtual?.descricao && (
        <p className="text-xs text-text-secondary mb-4">{pastaAtual.descricao}</p>
      )}

      <div className="grid md:grid-cols-3 gap-4">
        {fotosExibidas.map((img, index) => (
          <img
            key={`${pastaSelecionada}-${index}`}
            src={img}
            alt={pastaAtual ? `${pastaAtual.titulo} ${index + 1}` : `Trabalho ${index + 1}`}
            className="w-full h-60 object-cover rounded-xl border border-border-custom hover:opacity-95 transition-opacity"
          />
        ))}
      </div>

      {/* MODAL DE SOLICITAÇÃO DE ORÇAMENTO */}
      {modalAberto && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-bg-secondary border border-border-custom rounded-xl max-w-lg w-full p-6 relative">
            <button
              onClick={() => setModalAberto(false)}
              className="absolute top-4 right-4 text-text-secondary hover:text-text-main text-sm"
            >
              ✕
            </button>

            <h3 className="text-lg font-semibold text-text-main mb-1">
              Solicitar Orçamento para {fotografo.nome}
            </h3>
            <p className="text-xs text-text-secondary mb-6">
              Preencha os detalhes do seu evento para receber a proposta.
            </p>

            {mensagemSucesso ? (
              <div className="bg-wine-primary/10 border border-wine-primary text-wine-primary p-4 rounded-xl text-center text-sm font-medium my-6">
                Pedido de orçamento enviado com sucesso!
              </div>
            ) : (
              <form onSubmit={handleEnviarOrcamento} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1">
                    Tipo de Evento
                  </label>
                  <select
                    value={tipoEvento}
                    onChange={(e) => setTipoEvento(e.target.value)}
                    className="w-full bg-bg-main border border-border-custom rounded-lg px-3 py-2 text-sm text-text-main focus:outline-none focus:border-wine-primary"
                  >
                    <option value="Casamentos">Casamento</option>
                    <option value="Aniversários">Aniversário</option>
                    <option value="Corporativo">Corporativo</option>
                    <option value="Formaturas">Formatura</option>
                    <option value="Ensaio">Ensaio Fotográfico</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-text-secondary mb-1">
                      Data do Evento
                    </label>
                    <input
                      type="date"
                      required
                      value={dataEvento}
                      onChange={(e) => setDataEvento(e.target.value)}
                      className="w-full bg-bg-main border border-border-custom rounded-lg px-3 py-2 text-sm text-text-main focus:outline-none focus:border-wine-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-text-secondary mb-1">
                      Horário
                    </label>
                    <input
                      type="time"
                      required
                      value={horario}
                      onChange={(e) => setHorario(e.target.value)}
                      className="w-full bg-bg-main border border-border-custom rounded-lg px-3 py-2 text-sm text-text-main focus:outline-none focus:border-wine-primary"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1">
                    Local / Cidade
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Cerimonial Recanto, Pau dos Ferros - RN"
                    value={local}
                    onChange={(e) => setLocal(e.target.value)}
                    className="w-full bg-bg-main border border-border-custom rounded-lg px-3 py-2 text-sm text-text-main focus:outline-none focus:border-wine-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1">
                    Observações ou detalhes adicionais
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Conte um pouco sobre o evento ou quantidade estimada de convidados..."
                    value={observacoes}
                    onChange={(e) => setObservacoes(e.target.value)}
                    className="w-full bg-bg-main border border-border-custom rounded-lg px-3 py-2 text-sm text-text-main focus:outline-none focus:border-wine-primary"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-border-custom">
                  <button
                    type="button"
                    onClick={() => setModalAberto(false)}
                    className="text-xs bg-bg-main border border-border-custom text-text-secondary px-4 py-2.5 rounded-lg hover:text-text-main"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="text-xs bg-wine-primary hover:bg-wine-dark text-bg-main font-medium px-5 py-2.5 rounded-lg transition-colors"
                  >
                    Enviar Solicitação
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}