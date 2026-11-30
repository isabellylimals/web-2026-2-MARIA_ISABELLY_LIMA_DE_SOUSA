import { useState } from 'react';
import { fetchAuthSession } from 'aws-amplify/auth';

type Mensagem = {
  tipo: 'usuario' | 'assistente';
  texto: string;
};

type MensagemHistorico = {
  role: 'user' | 'assistant';
  content: string;
};

const CHAT_API_URL = 'https://chat.isabelly.soneca.web.ufersa.dev.br/chat';

// Monta o histórico só com pares completos (usuário + assistente)
const montarHistorico = (lista: Mensagem[]): MensagemHistorico[] => {
  const historico: MensagemHistorico[] = [];

  for (let i = 0; i < lista.length - 1; i++) {
    if (lista[i].tipo === 'usuario' && lista[i + 1].tipo === 'assistente') {
      historico.push(
        { role: 'user', content: lista[i].texto },
        { role: 'assistant', content: lista[i + 1].texto }
      );
      i++;
    }
  }

  return historico;
};

export default function ChatIA() {
  const [mensagem, setMensagem] = useState('');
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');

  const enviarMensagem = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const texto = mensagem.trim();

    if (!texto || carregando) return;

    const history = montarHistorico(mensagens);

    setMensagens((anteriores) => [
      ...anteriores,
      { tipo: 'usuario', texto },
    ]);

    setMensagem('');
    setErro('');
    setCarregando(true);

    try {
      const sessao = await fetchAuthSession();
      const token =
        sessao.tokens?.idToken?.toString() ||
        sessao.tokens?.accessToken?.toString();

      if (!token) {
        setErro('Sessão não encontrada. Faça login para usar o chat.');
        return;
      }

      const resposta = await fetch(CHAT_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message: texto, history }),
      });

      const dados = await resposta.json().catch(() => ({}));

      if (!resposta.ok) {
        if (resposta.status === 401) {
          setErro('Sessão expirada ou não autorizada. Faça login novamente.');
          return;
        }

        setErro(
          dados.error ||
            dados.message ||
            'Não foi possível obter uma resposta da IA.'
        );
        return;
      }

      const textoResposta = dados.response;

      if (typeof textoResposta === 'string' && textoResposta.trim()) {
        setMensagens((anteriores) => [
          ...anteriores,
          { tipo: 'assistente', texto: textoResposta.trim() },
        ]);
      } else {
        setErro('O servidor enviou uma resposta vazia.');
      }
    } catch (erroRequisicao) {
      console.error('Erro ao chamar a API de chat:', erroRequisicao);
      setErro('Não foi possível conectar à API. Tente novamente.');
    } finally {
      setCarregando(false);
    }
  };

  return (
    <section className="min-h-[70vh] px-4 py-10">
      <div className="mx-auto flex max-w-3xl flex-col overflow-hidden rounded-2xl border border-border-custom bg-bg-secondary shadow-sm">
        <header className="border-b border-border-custom p-6">
          <h1 className="text-2xl font-semibold text-text-main">
            Assistente IA
          </h1>

          <p className="mt-2 text-sm text-text-secondary">
            Converse com nosso assistente inteligente.
          </p>
        </header>

        <div
          className="flex min-h-80 flex-1 flex-col gap-4 overflow-y-auto p-6"
          aria-live="polite"
        >
          {mensagens.length === 0 && (
            <div className="m-auto max-w-md text-center">
              <p className="text-lg font-medium text-text-main">
                Como posso ajudar?
              </p>

              <p className="mt-2 text-sm text-text-secondary">
                Digite sua pergunta abaixo para começar a conversa.
              </p>
            </div>
          )}

          {mensagens.map((item, indice) => (
            <div
              key={indice}
              className={`max-w-[85%] whitespace-pre-wrap break-words rounded-xl px-4 py-3 text-sm ${
                item.tipo === 'usuario'
                  ? 'self-end bg-wine-primary text-white'
                  : 'self-start border border-border-custom bg-bg-main text-text-main'
              }`}
            >
              {item.texto}
            </div>
          ))}

          {carregando && (
            <p className="self-start text-sm text-text-secondary">
              Aguardando resposta do assistente...
            </p>
          )}

          {erro && (
            <p role="alert" className="text-sm text-red-600">
              {erro}
            </p>
          )}
        </div>

        <form
          onSubmit={enviarMensagem}
          className="flex gap-3 border-t border-border-custom p-4"
        >
          <input
            type="text"
            value={mensagem}
            onChange={(e) => setMensagem(e.target.value)}
            placeholder="Digite sua pergunta..."
            aria-label="Digite sua pergunta"
            className="min-w-0 flex-1 rounded-lg border border-border-custom bg-bg-main px-4 py-3 text-sm text-text-main outline-none focus:border-wine-primary"
          />

          <button
            type="submit"
            disabled={!mensagem.trim() || carregando}
            className="rounded-lg bg-wine-primary px-5 py-3 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Enviar
          </button>
        </form>
      </div>
    </section>
  );
}