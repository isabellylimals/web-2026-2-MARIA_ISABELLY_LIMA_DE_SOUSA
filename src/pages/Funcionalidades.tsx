import { useState, useEffect, type FormEvent } from 'react';
import { fetchAuthSession } from 'aws-amplify/auth';

interface UsuarioAdmin {
  email: string;
  nome: string;
  papel: string;
  status: string;
  cidade?: string;
  categoria?: string;
  telefone?: string;
  preco?: string;
}

const API_ADMIN_URL = 'https://z5v4xcdjhj.execute-api.us-east-1.amazonaws.com/admin/usuarios';

export default function Funcionalidades() {
  const [usuarios, setUsuarios] = useState<UsuarioAdmin[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erroAcesso, setErroAcesso] = useState('');
  const [mensagemFeedback, setMensagemFeedback] = useState('');
  const [processandoEmail, setProcessandoEmail] = useState<string | null>(null);

  const [usuarioEditando, setUsuarioEditando] = useState<UsuarioAdmin | null>(null);
  const [excluindoEmail, setExcluindoEmail] = useState<string | null>(null);

  const emailLogado = (() => {
    try {
      const sessaoStr = localStorage.getItem('usuarioLogado');
      const dados = sessaoStr ? JSON.parse(sessaoStr) : null;
      return dados && typeof dados === 'object' ? (dados.email || '').toLowerCase() : '';
    } catch {
      return '';
    }
  })();

  const exibirFeedback = (texto: string) => {
    setMensagemFeedback(texto);
    setTimeout(() => setMensagemFeedback(''), 3500);
  };

  useEffect(() => {
    const carregarUsuarios = async () => {
      try {
        const sessao = await fetchAuthSession();
        const token = sessao.tokens?.idToken?.toString();

        if (!token) {
          setErroAcesso('Sessão expirada. Faça login novamente como administrador.');
          setCarregando(false);
          return;
        }

        const resposta = await fetch(API_ADMIN_URL, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
          throw new Error(dados.message || 'Não foi possível carregar os usuários.');
        }

        setUsuarios(Array.isArray(dados) ? dados : []);
      } catch (erro) {
        console.error('Erro ao carregar usuários no painel admin:', erro);
        setErroAcesso(
          erro instanceof Error ? erro.message : 'Erro ao carregar dados administrativos.'
        );
      } finally {
        setCarregando(false);
      }
    };

    carregarUsuarios();
  }, []);

  const handleAprovar = async (email: string) => {
    setProcessandoEmail(email);
    try {
      const sessao = await fetchAuthSession();
      const token = sessao.tokens?.idToken?.toString();
      if (!token) return;

      const resposta = await fetch(API_ADMIN_URL, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          status: 'Aprovado',
        }),
      });

      const dados = await resposta.json();
      if (!resposta.ok) {
        throw new Error(dados.message || 'Erro ao aprovar cadastro.');
      }

      setUsuarios((anteriores) =>
        anteriores.map((u) => (u.email === email ? { ...u, status: 'Aprovado' } : u))
      );
      exibirFeedback('Cadastro aprovado com sucesso.');
    } catch (erro) {
      console.error('Erro ao aprovar usuário:', erro);
      exibirFeedback(
        erro instanceof Error ? erro.message : 'Não foi possível aprovar o cadastro.'
      );
    } finally {
      setProcessandoEmail(null);
    }
  };

  const handleSalvarEdicao = async (e: FormEvent) => {
    e.preventDefault();
    if (!usuarioEditando) return;

    setProcessandoEmail(usuarioEditando.email);
    try {
      const sessao = await fetchAuthSession();
      const token = sessao.tokens?.idToken?.toString();
      if (!token) return;

      const resposta = await fetch(API_ADMIN_URL, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: usuarioEditando.email,
          nome: usuarioEditando.nome,
          papel: usuarioEditando.papel,
          status: usuarioEditando.status,
          cidade: usuarioEditando.cidade || '',
          categoria: usuarioEditando.categoria || '',
          preco: usuarioEditando.preco || '',
        }),
      });

      const dados = await resposta.json();
      if (!resposta.ok) {
        throw new Error(dados.message || 'Erro ao salvar alterações.');
      }

      setUsuarios((anteriores) =>
        anteriores.map((u) =>
          u.email === usuarioEditando.email ? { ...u, ...usuarioEditando } : u
        )
      );
      setUsuarioEditando(null);
      exibirFeedback('Dados do usuário atualizados no DynamoDB.');
    } catch (erro) {
      console.error('Erro ao editar usuário:', erro);
      exibirFeedback(
        erro instanceof Error ? erro.message : 'Não foi possível atualizar o usuário.'
      );
    } finally {
      setProcessandoEmail(null);
    }
  };

  const handleConfirmarExclusao = async () => {
    if (!excluindoEmail) return;

    setProcessandoEmail(excluindoEmail);
    try {
      const sessao = await fetchAuthSession();
      const token = sessao.tokens?.idToken?.toString();
      if (!token) return;

      const resposta = await fetch(
        `${API_ADMIN_URL}?email=${encodeURIComponent(excluindoEmail)}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const dados = await resposta.json();
      if (!resposta.ok) {
        throw new Error(dados.message || 'Erro ao remover usuário.');
      }

      setUsuarios((anteriores) => anteriores.filter((u) => u.email !== excluindoEmail));
      setExcluindoEmail(null);
      exibirFeedback('Usuário removido da tabela Usuarios.');
    } catch (erro) {
      console.error('Erro ao excluir usuário:', erro);
      exibirFeedback(
        erro instanceof Error ? erro.message : 'Não foi possível excluir o usuário.'
      );
    } finally {
      setProcessandoEmail(null);
    }
  };

  const totalUsuarios = usuarios.length;
  const fotografosAtivos = usuarios.filter(
    (u) =>
      u.papel === 'fotografo' &&
      u.status !== 'Pendente de Aprovação' &&
      u.status !== 'Bloqueado'
  ).length;
  const solicitacoesPendentes = usuarios.filter(
    (u) => u.status === 'Pendente de Aprovação'
  ).length;

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 space-y-10">
      <div className="border-b border-border-custom pb-6">
        <span className="text-xs uppercase tracking-widest text-wine-primary bg-bg-secondary px-3 py-1 rounded-full border border-border-custom font-medium">
          Acesso Restrito - Gerenciador Geral
        </span>
        <h1 className="text-3xl font-normal text-text-main mt-3">
          Painel Administrativo da Plataforma
        </h1>
        <p className="text-xs text-text-secondary mt-1">
          Controle de usuários cadastrados no DynamoDB, moderação de perfis e métricas de sistema.
        </p>
      </div>

      {mensagemFeedback && (
        <div className="bg-wine-primary/10 border border-wine-primary text-wine-primary px-4 py-3 rounded-xl text-xs font-medium">
          {mensagemFeedback}
        </div>
      )}

      {erroAcesso && (
        <div className="bg-bg-secondary border border-wine-primary text-wine-primary px-4 py-4 rounded-xl text-xs font-medium">
          {erroAcesso}
        </div>
      )}

      {/* Cartões de Métricas Globais */}
      <div className="grid sm:grid-cols-3 gap-6">
        <div className="bg-bg-secondary border border-border-custom p-6 rounded-2xl">
          <p className="text-xs text-text-secondary font-medium">Total de Usuários</p>
          <p className="text-3xl font-semibold text-wine-primary mt-2">{totalUsuarios}</p>
          <p className="text-[11px] text-text-secondary mt-1">Sincronizado com o DynamoDB</p>
        </div>
        <div className="bg-bg-secondary border border-border-custom p-6 rounded-2xl">
          <p className="text-xs text-text-secondary font-medium">Fotógrafos Ativos</p>
          <p className="text-3xl font-semibold text-wine-primary mt-2">{fotografosAtivos}</p>
          <p className="text-[11px] text-text-secondary mt-1">Perfis com portfólio visível</p>
        </div>
        <div className="bg-bg-secondary border border-border-custom p-6 rounded-2xl">
          <p className="text-xs text-text-secondary font-medium">Solicitações Pendentes</p>
          <p className="text-3xl font-semibold text-wine-primary mt-2">{solicitacoesPendentes}</p>
          <p className="text-[11px] text-text-secondary mt-1">Aguardando validação de cadastro</p>
        </div>
      </div>

      {/* Tabela de Gestão de Usuários */}
      <section className="bg-bg-secondary border border-border-custom rounded-2xl p-6 space-y-4">
        <h2 className="text-xl font-normal text-text-main">Gestão de Perfis no Banco de Dados</h2>

        {carregando ? (
          <p className="text-xs text-text-secondary py-6 text-center">
            Carregando usuários cadastrados no DynamoDB...
          </p>
        ) : usuarios.length === 0 ? (
          <p className="text-xs text-text-secondary py-6 text-center">
            Nenhum usuário encontrado na tabela.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border-custom text-text-secondary uppercase">
                <tr>
                  <th className="pb-3 font-semibold">Nome</th>
                  <th className="pb-3 font-semibold">E-mail (PK)</th>
                  <th className="pb-3 font-semibold">Papel</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-custom">
                {usuarios.map((u) => {
                  const emProcessamento = processandoEmail === u.email;
                  const ehPropriaConta = u.email.toLowerCase() === emailLogado;

                  return (
                    <tr key={u.email} className="hover:bg-bg-main/50 transition-colors">
                      <td className="py-3 font-medium text-text-main">{u.nome}</td>
                      <td className="py-3 text-text-secondary">{u.email}</td>
                      <td className="py-3">
                        <span className="uppercase text-[10px] bg-bg-main border border-border-custom px-2 py-0.5 rounded text-wine-primary font-semibold">
                          {u.papel}
                        </span>
                      </td>
                      <td className="py-3 text-text-secondary">{u.status}</td>
                      <td className="py-3 text-right space-x-2">
                        {u.status === 'Pendente de Aprovação' && (
                          <button
                            onClick={() => handleAprovar(u.email)}
                            disabled={emProcessamento}
                            className="bg-wine-primary text-bg-main px-2.5 py-1 rounded text-[11px] hover:bg-wine-dark transition-colors disabled:opacity-50"
                          >
                            Aprovar
                          </button>
                        )}
                        <button
                          onClick={() => setUsuarioEditando({ ...u })}
                          disabled={emProcessamento}
                          className="border border-border-custom text-text-secondary px-2.5 py-1 rounded text-[11px] hover:text-wine-primary transition-colors disabled:opacity-50"
                        >
                          Editar
                        </button>
                        {!ehPropriaConta && (
                          <button
                            onClick={() => setExcluindoEmail(u.email)}
                            disabled={emProcessamento}
                            className="border border-border-custom text-text-secondary px-2.5 py-1 rounded text-[11px] hover:border-wine-primary hover:text-wine-primary transition-colors disabled:opacity-50"
                          >
                            Excluir
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Modal de Edição de Usuário */}
      {usuarioEditando && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-bg-secondary border border-border-custom rounded-xl max-w-md w-full p-6 relative">
            <button
              onClick={() => setUsuarioEditando(null)}
              className="absolute top-4 right-4 text-text-secondary hover:text-text-main text-sm"
            >
              ✕
            </button>

            <h3 className="text-lg font-semibold text-text-main mb-1">Editar Perfil</h3>
            <p className="text-xs text-text-secondary mb-5">{usuarioEditando.email}</p>

            <form onSubmit={handleSalvarEdicao} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1">Nome</label>
                <input
                  type="text"
                  required
                  value={usuarioEditando.nome}
                  onChange={(e) =>
                    setUsuarioEditando({ ...usuarioEditando, nome: e.target.value })
                  }
                  className="w-full bg-bg-main border border-border-custom rounded-lg px-3 py-2 text-sm text-text-main focus:outline-none focus:border-wine-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1">
                    Papel
                  </label>
                  <select
                    value={usuarioEditando.papel}
                    onChange={(e) =>
                      setUsuarioEditando({ ...usuarioEditando, papel: e.target.value })
                    }
                    className="w-full bg-bg-main border border-border-custom rounded-lg px-3 py-2 text-sm text-text-main focus:outline-none focus:border-wine-primary"
                  >
                    <option value="cliente">cliente</option>
                    <option value="fotografo">fotografo</option>
                    <option value="admin">admin</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1">
                    Status
                  </label>
                  <select
                    value={usuarioEditando.status}
                    onChange={(e) =>
                      setUsuarioEditando({ ...usuarioEditando, status: e.target.value })
                    }
                    className="w-full bg-bg-main border border-border-custom rounded-lg px-3 py-2 text-sm text-text-main focus:outline-none focus:border-wine-primary"
                  >
                    <option value="Ativo">Ativo</option>
                    <option value="Aprovado">Aprovado</option>
                    <option value="Pendente de Aprovação">Pendente de Aprovação</option>
                    <option value="Bloqueado">Bloqueado</option>
                  </select>
                </div>
              </div>

              {usuarioEditando.papel === 'fotografo' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-text-secondary mb-1">
                        Cidade
                      </label>
                      <input
                        type="text"
                        value={usuarioEditando.cidade || ''}
                        onChange={(e) =>
                          setUsuarioEditando({ ...usuarioEditando, cidade: e.target.value })
                        }
                        className="w-full bg-bg-main border border-border-custom rounded-lg px-3 py-2 text-sm text-text-main focus:outline-none focus:border-wine-primary"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-text-secondary mb-1">
                        Categoria
                      </label>
                      <input
                        type="text"
                        value={usuarioEditando.categoria || ''}
                        onChange={(e) =>
                          setUsuarioEditando({ ...usuarioEditando, categoria: e.target.value })
                        }
                        className="w-full bg-bg-main border border-border-custom rounded-lg px-3 py-2 text-sm text-text-main focus:outline-none focus:border-wine-primary"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-text-secondary mb-1">
                      Faixa de Preço
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: A partir de R$ 800"
                      value={usuarioEditando.preco || ''}
                      onChange={(e) =>
                        setUsuarioEditando({ ...usuarioEditando, preco: e.target.value })
                      }
                      className="w-full bg-bg-main border border-border-custom rounded-lg px-3 py-2 text-sm text-text-main focus:outline-none focus:border-wine-primary"
                    />
                  </div>
                </>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-border-custom">
                <button
                  type="button"
                  onClick={() => setUsuarioEditando(null)}
                  className="text-xs bg-bg-main border border-border-custom text-text-secondary px-4 py-2 rounded-lg hover:text-text-main"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="text-xs bg-wine-primary hover:bg-wine-dark text-bg-main font-medium px-5 py-2 rounded-lg transition-colors"
                >
                  Salvar Alterações
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Confirmação de Exclusão */}
      {excluindoEmail && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-bg-secondary border border-border-custom rounded-xl max-w-sm w-full p-6 space-y-4">
            <h3 className="text-base font-semibold text-text-main">Confirmar Exclusão</h3>
            <p className="text-xs text-text-secondary">
              Deseja remover permanentemente o registro de{' '}
              <span className="text-text-main font-medium">{excluindoEmail}</span> da tabela
              Usuarios?
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setExcluindoEmail(null)}
                className="text-xs bg-bg-main border border-border-custom text-text-secondary px-4 py-2 rounded-lg hover:text-text-main"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmarExclusao}
                className="text-xs bg-wine-primary hover:bg-wine-dark text-bg-main font-medium px-4 py-2 rounded-lg transition-colors"
              >
                Confirmar Exclusão
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}