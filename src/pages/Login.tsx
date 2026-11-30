// import { useState, type FormEvent } from 'react';
// import { useNavigate, Link } from 'react-router-dom';
// import {
//   signIn,
//   confirmSignIn,
//   signOut,
//   signUp,
//   confirmSignUp,
//   resendSignUpCode,
// } from 'aws-amplify/auth';
// import { useAuth, type Papel } from '../contexts/AuthContext';

// /* ---------- Ícones (SVG inline) ---------- */
// const Icone = ({ d, className = 'w-4 h-4' }: { d: string; className?: string }) => (
//   <svg
//     viewBox="0 0 24 24"
//     fill="none"
//     stroke="currentColor"
//     strokeWidth={1.8}
//     strokeLinecap="round"
//     strokeLinejoin="round"
//     className={className}
//     aria-hidden="true"
//   >
//     <path d={d} />
//   </svg>
// );

// const ICONES = {
//   mail: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM22 6l-10 7L2 6',
//   cadeado: 'M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zM7 11V7a5 5 0 0 1 10 0v4',
//   olho: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
//   olhoFechado:
//     'M17.9 17.9A10.1 10.1 0 0 1 12 20c-7 0-11-8-11-8a18.5 18.5 0 0 1 5.1-5.9M9.9 4.2A9.1 9.1 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.2 3.2M1 1l22 22M14.1 14.1a3 3 0 1 1-4.2-4.2',
//   alerta: 'M12 9v4M12 17h.01M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
//   camera: 'M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2v11zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
//   usuario: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
// };

// const LOGO_SRC = '/logo.png';
// const USUARIOS_API_URL = 'https://z5v4xcdjhj.execute-api.us-east-1.amazonaws.com/usuarios';

// const rotaInicial = (papel: Papel) => {
//   if (papel === 'admin') return '/funcionalidades';
//   if (papel === 'fotografo') return '/painel-fotografo';
//   return '/';
// };

// type ModoTela = 'login' | 'cadastro' | 'confirmar';

// export default function Login() {
//   const [modo, setModo] = useState<ModoTela>('login');
//   const [logoErro, setLogoErro] = useState(false);

//   // Campos comuns
//   const [email, setEmail] = useState('');
//   const [senha, setSenha] = useState('');
//   const [mostrarSenha, setMostrarSenha] = useState(false);

//   // Campos de cadastro
//   const [nome, setNome] = useState('');
//   const [papelCadastro, setPapelCadastro] = useState<'cliente' | 'fotografo'>('cliente');
//   const [cidade, setCidade] = useState('');
//   const [categoria, setCategoria] = useState('Casamentos');
//   const [telefone, setTelefone] = useState('');

//   // Confirmação / Troca de senha
//   const [codigoConfirmacao, setCodigoConfirmacao] = useState('');
//   const [novaSenha, setNovaSenha] = useState('');
//   const [trocarSenha, setTrocarSenha] = useState(false);

//   const [carregando, setCarregando] = useState(false);
//   const [erro, setErro] = useState('');
//   const [sucesso, setSucesso] = useState('');

//   const navigate = useNavigate();
//   const { recarregarPerfil } = useAuth();

//   const alternarModo = (novoModo: ModoTela) => {
//     setModo(novoModo);
//     setTrocarSenha(false);
//     setErro('');
//     setSucesso('');
//   };

//   const handleLogin = async (e: FormEvent) => {
//     e.preventDefault();

//     if (!email.trim() || !senha.trim()) {
//       setErro('Por favor, preencha todos os campos.');
//       return;
//     }

//     setCarregando(true);
//     setErro('');
//     setSucesso('');

//     try {
//       try {
//         await signOut();
//       } catch {
//         // Não havia uma sessão ativa para encerrar.
//       }

//       const emailNormalizado = email.trim().toLowerCase();

//       const resultado = await signIn({
//         username: emailNormalizado,
//         password: senha,
//       });

//       if (resultado.isSignedIn) {
//         const perfil = await recarregarPerfil();

//         if (!perfil) {
//           setErro(
//             'Login feito no Cognito, mas não foi possível carregar o seu perfil. Tente novamente.'
//           );
//           return;
//         }

//         navigate(rotaInicial(perfil.papel));
//         return;
//       }

//       if (
//         resultado.nextStep.signInStep ===
//         'CONFIRM_SIGN_IN_WITH_NEW_PASSWORD_REQUIRED'
//       ) {
//         setTrocarSenha(true);
//         setErro('');
//         return;
//       }

//       if (resultado.nextStep.signInStep === 'CONFIRM_SIGN_UP') {
//         setModo('confirmar');
//         setSucesso('Enviamos um código de verificação para o seu e-mail.');
//         return;
//       }

//       setErro(
//         'É necessário concluir uma etapa adicional de autenticação. Verifique a configuração da sua conta.'
//       );
//     } catch (err) {
//       console.error('Erro na autenticação Cognito:', err);
//       const erroAuth = err as Error;

//       if (erroAuth.name === 'NotAuthorizedException') {
//         setErro('E-mail ou senha incorretos.');
//       } else if (erroAuth.name === 'UserNotFoundException') {
//         setErro('Usuário não encontrado. Crie uma conta na aba "Criar conta".');
//       } else if (erroAuth.name === 'UserNotConfirmedException') {
//         setModo('confirmar');
//         setErro('Sua conta ainda não foi confirmada. Digite o código enviado ao seu e-mail.');
//       } else {
//         setErro(erroAuth.message || 'Erro ao realizar login.');
//       }
//     } finally {
//       setCarregando(false);
//     }
//   };

//   const handleCadastro = async (e: FormEvent) => {
//     e.preventDefault();

//     if (!nome.trim() || !email.trim() || !senha.trim()) {
//       setErro('Preencha nome, e-mail e senha para criar sua conta.');
//       return;
//     }

//     if (senha.length < 8) {
//       setErro('A senha deve ter pelo menos 8 caracteres.');
//       return;
//     }

//     setCarregando(true);
//     setErro('');
//     setSucesso('');

//     const emailNormalizado = email.trim().toLowerCase();

//     try {
//       const resultadoSignUp = await signUp({
//         username: emailNormalizado,
//         password: senha,
//         options: {
//           userAttributes: {
//             email: emailNormalizado,
//             name: nome.trim(),
//           },
//         },
//       });

//       // Grava o perfil inicial na tabela Usuarios do DynamoDB
//       const respostaApi = await fetch(USUARIOS_API_URL, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({
//           email: emailNormalizado,
//           nome: nome.trim(),
//           papel: papelCadastro,
//           cidade: cidade.trim(),
//           categoria: papelCadastro === 'fotografo' ? categoria : '',
//           telefone: telefone.trim(),
//         }),
//       });

//       if (!respostaApi.ok) {
//         const dadosErro = await respostaApi.json().catch(() => ({}));
//         throw new Error(dadosErro.message || 'Conta criada no Cognito, mas falhou ao salvar no banco.');
//       }

//       if (resultadoSignUp.isSignUpComplete) {
//         setSucesso('Conta criada com sucesso! Faça login para acessar.');
//         setSenha('');
//         setModo('login');
//       } else {
//         setModo('confirmar');
//         setSucesso(
//           `Enviamos um código de confirmação para ${emailNormalizado}. Insira-o abaixo para ativar sua conta.`
//         );
//       }
//     } catch (err) {
//       console.error('Erro ao cadastrar usuário:', err);
//       const erroCadastro = err as Error;

//       if (erroCadastro.name === 'UsernameExistsException') {
//         setErro('Este e-mail já está cadastrado. Tente entrar ou confirmar sua conta.');
//       } else if (erroCadastro.name === 'InvalidPasswordException') {
//         setErro(
//           'A senha não atende aos requisitos de segurança (use letras maiúsculas, minúsculas e números).'
//         );
//       } else {
//         setErro(erroCadastro.message || 'Não foi possível concluir o cadastro.');
//       }
//     } finally {
//       setCarregando(false);
//     }
//   };

//   const handleConfirmarCodigo = async (e: FormEvent) => {
//     e.preventDefault();

//     if (!email.trim() || !codigoConfirmacao.trim()) {
//       setErro('Informe seu e-mail e o código de verificação.');
//       return;
//     }

//     setCarregando(true);
//     setErro('');
//     setSucesso('');

//     try {
//       await confirmSignUp({
//         username: email.trim().toLowerCase(),
//         confirmationCode: codigoConfirmacao.trim(),
//       });

//       setCodigoConfirmacao('');
//       setSenha('');
//       setModo('login');
//       setSucesso('Conta confirmada com sucesso! Agora você já pode entrar.');
//     } catch (err) {
//       console.error('Erro ao confirmar código:', err);
//       const erroConf = err as Error;

//       if (erroConf.name === 'CodeMismatchException') {
//         setErro('Código inválido. Verifique o e-mail e tente novamente.');
//       } else if (erroConf.name === 'ExpiredCodeException') {
//         setErro('O código expirou. Clique em "Reenviar código" para receber um novo.');
//       } else {
//         setErro(erroConf.message || 'Não foi possível confirmar o código.');
//       }
//     } finally {
//       setCarregando(false);
//     }
//   };

//   const handleReenviarCodigo = async () => {
//     if (!email.trim()) {
//       setErro('Informe o e-mail cadastrado para reenviar o código.');
//       return;
//     }

//     setCarregando(true);
//     setErro('');
//     setSucesso('');

//     try {
//       await resendSignUpCode({
//         username: email.trim().toLowerCase(),
//       });
//       setSucesso('Novo código enviado para o seu e-mail.');
//     } catch (err) {
//       setErro((err as Error).message || 'Não foi possível reenviar o código.');
//     } finally {
//       setCarregando(false);
//     }
//   };

//   const handleTrocarSenha = async (e: FormEvent) => {
//     e.preventDefault();

//     if (!novaSenha.trim()) {
//       setErro('Digite sua nova senha.');
//       return;
//     }

//     if (novaSenha.length < 8) {
//       setErro('A nova senha deve ter pelo menos 8 caracteres.');
//       return;
//     }

//     setCarregando(true);
//     setErro('');

//     try {
//       const resultado = await confirmSignIn({
//         challengeResponse: novaSenha,
//       });

//       if (!resultado.isSignedIn) {
//         setErro(
//           'Não foi possível concluir o acesso. Verifique os requisitos da senha.'
//         );
//         return;
//       }

//       const perfil = await recarregarPerfil();

//       if (!perfil) {
//         setErro('Senha atualizada, mas não foi possível carregar o seu perfil.');
//         return;
//       }

//       navigate(rotaInicial(perfil.papel));
//     } catch (err) {
//       console.error('Erro ao definir nova senha:', err);
//       setErro(
//         (err as Error).message ||
//           'Não foi possível definir a nova senha. Verifique os requisitos do Cognito.'
//       );
//     } finally {
//       setCarregando(false);
//     }
//   };

//   const classeInput =
//     'w-full bg-bg-main border border-border-custom rounded-lg pl-10 pr-4 py-3 text-sm text-text-main placeholder:text-text-secondary/60 focus:outline-none focus:border-wine-primary focus:ring-2 focus:ring-wine-primary/20 transition-colors';

//   const classeInputSimples =
//     'w-full bg-bg-main border border-border-custom rounded-lg px-3.5 py-2.5 text-sm text-text-main placeholder:text-text-secondary/60 focus:outline-none focus:border-wine-primary focus:ring-2 focus:ring-wine-primary/20 transition-colors';

//   return (
//     <div className="fixed inset-0 z-50 overflow-y-auto bg-bg-main">
//       <div className="min-h-full flex items-center justify-center px-4 sm:px-6 py-10">
//         <div className="w-full max-w-md">
//           {/* Espaço da logo */}
//           <div className="flex flex-col items-center mb-6">
//             {logoErro ? (
//               <span className="w-16 h-16 rounded-2xl bg-wine-primary/10 border border-wine-primary/40 text-wine-primary flex items-center justify-center mb-4">
//                 <Icone d={ICONES.camera} className="w-8 h-8" />
//               </span>
//             ) : (
//               <img
//                 src={LOGO_SRC}
//                 alt="LuminaEvents"
//                 onError={() => setLogoErro(true)}
//                 className="h-16 w-auto max-w-[220px] object-contain mb-4"
//               />
//             )}
//             <h1 className="text-2xl font-semibold text-text-main text-center">
//               {modo === 'cadastro'
//                 ? 'Criar nova conta'
//                 : modo === 'confirmar'
//                 ? 'Confirmar e-mail'
//                 : 'Acesso ao sistema'}
//             </h1>
//             <p className="text-sm text-text-secondary text-center mt-1.5">
//               {modo === 'cadastro'
//                 ? 'Cadastre-se como cliente ou fotógrafo na plataforma.'
//                 : modo === 'confirmar'
//                 ? 'Digite o código enviado para validar seu cadastro.'
//                 : 'Entre com suas credenciais para continuar.'}
//             </p>
//           </div>

//           <div className="bg-bg-secondary border border-border-custom rounded-2xl p-6 sm:p-8 shadow-sm">
//             {/* Abas Entrar / Criar conta */}
//             {!trocarSenha && modo !== 'confirmar' && (
//               <div className="grid grid-cols-2 gap-1 bg-bg-main p-1 rounded-xl border border-border-custom mb-6">
//                 <button
//                   type="button"
//                   onClick={() => alternarModo('login')}
//                   className={`py-2 text-xs font-medium rounded-lg transition-colors ${
//                     modo === 'login'
//                       ? 'bg-wine-primary text-bg-main'
//                       : 'text-text-secondary hover:text-text-main'
//                   }`}
//                 >
//                   Entrar
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => alternarModo('cadastro')}
//                   className={`py-2 text-xs font-medium rounded-lg transition-colors ${
//                     modo === 'cadastro'
//                       ? 'bg-wine-primary text-bg-main'
//                       : 'text-text-secondary hover:text-text-main'
//                   }`}
//                 >
//                   Criar conta
//                 </button>
//               </div>
//             )}

//             {/* Mensagem de sucesso */}
//             {sucesso && (
//               <div className="mb-5 bg-wine-primary/10 border border-wine-primary/40 text-wine-primary text-xs font-medium p-3 rounded-lg">
//                 {sucesso}
//               </div>
//             )}

//             {/* ==================== FORMULÁRIO DE LOGIN ==================== */}
//             {modo === 'login' && (
//               <form
//                 onSubmit={trocarSenha ? handleTrocarSenha : handleLogin}
//                 className="space-y-5"
//                 noValidate
//               >
//                 <div>
//                   <label
//                     htmlFor="email"
//                     className="block text-xs font-medium text-text-secondary mb-1.5"
//                   >
//                     E-mail
//                   </label>
//                   <div className="relative">
//                     <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none">
//                       <Icone d={ICONES.mail} />
//                     </span>
//                     <input
//                       id="email"
//                       type="email"
//                       autoComplete="email"
//                       autoFocus
//                       value={email}
//                       onChange={(e) => setEmail(e.target.value)}
//                       placeholder="seu@email.com"
//                       aria-invalid={!!erro}
//                       className={classeInput}
//                     />
//                   </div>
//                 </div>

//                 <div>
//                   <label
//                     htmlFor="senha"
//                     className="block text-xs font-medium text-text-secondary mb-1.5"
//                   >
//                     Senha
//                   </label>
//                   <div className="relative">
//                     <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none">
//                       <Icone d={ICONES.cadeado} />
//                     </span>
//                     <input
//                       id="senha"
//                       type={mostrarSenha ? 'text' : 'password'}
//                       autoComplete="current-password"
//                       value={senha}
//                       onChange={(e) => setSenha(e.target.value)}
//                       placeholder="Digite sua senha"
//                       aria-invalid={!!erro}
//                       className={`${classeInput} pr-11`}
//                     />
//                     <button
//                       type="button"
//                       onClick={() => setMostrarSenha((v) => !v)}
//                       aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
//                       className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-text-secondary hover:text-text-main transition-colors"
//                     >
//                       <Icone d={mostrarSenha ? ICONES.olhoFechado : ICONES.olho} />
//                     </button>
//                   </div>
//                 </div>

//                 {trocarSenha && (
//                   <div>
//                     <label
//                       htmlFor="novaSenha"
//                       className="block text-xs font-medium text-text-secondary mb-1.5"
//                     >
//                       Nova senha
//                     </label>
//                     <div className="relative">
//                       <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none">
//                         <Icone d={ICONES.cadeado} />
//                       </span>
//                       <input
//                         id="novaSenha"
//                         type="password"
//                         value={novaSenha}
//                         onChange={(e) => setNovaSenha(e.target.value)}
//                         placeholder="Digite sua nova senha"
//                         autoComplete="new-password"
//                         className={classeInput}
//                         required
//                         minLength={8}
//                       />
//                     </div>
//                     <p className="mt-2 text-xs text-text-secondary">
//                       Escolha uma senha que atenda aos requisitos de segurança da sua conta.
//                     </p>
//                   </div>
//                 )}

//                 {erro && (
//                   <div
//                     role="alert"
//                     className="flex items-start gap-2.5 bg-wine-primary/10 border border-wine-primary/40 text-wine-primary text-xs font-medium p-3 rounded-lg"
//                   >
//                     <Icone d={ICONES.alerta} className="w-4 h-4 shrink-0 mt-px" />
//                     <span>{erro}</span>
//                   </div>
//                 )}

//                 <button
//                   type="submit"
//                   disabled={carregando}
//                   className="w-full flex items-center justify-center gap-2 bg-wine-primary hover:bg-wine-dark text-bg-main font-medium py-3 rounded-lg transition-colors text-sm disabled:opacity-60 disabled:cursor-not-allowed"
//                 >
//                   {carregando
//                     ? trocarSenha
//                       ? 'Salvando senha...'
//                       : 'Entrando...'
//                     : trocarSenha
//                     ? 'Definir nova senha'
//                     : 'Entrar'}
//                 </button>
//               </form>
//             )}

//             {/* ==================== FORMULÁRIO DE CADASTRO ==================== */}
//             {modo === 'cadastro' && (
//               <form onSubmit={handleCadastro} className="space-y-4" noValidate>
//                 {/* Seleção de Perfil */}
//                 <div>
//                   <label className="block text-xs font-medium text-text-secondary mb-1.5">
//                     Tipo de conta
//                   </label>
//                   <div className="grid grid-cols-2 gap-2.5">
//                     <button
//                       type="button"
//                       onClick={() => setPapelCadastro('cliente')}
//                       className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg border text-xs font-medium transition-colors ${
//                         papelCadastro === 'cliente'
//                           ? 'bg-wine-primary/10 border-wine-primary text-wine-primary'
//                           : 'bg-bg-main border-border-custom text-text-secondary hover:text-text-main'
//                       }`}
//                     >
//                       <Icone d={ICONES.usuario} className="w-4 h-4" />
//                       Sou Cliente
//                     </button>

//                     <button
//                       type="button"
//                       onClick={() => setPapelCadastro('fotografo')}
//                       className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg border text-xs font-medium transition-colors ${
//                         papelCadastro === 'fotografo'
//                           ? 'bg-wine-primary/10 border-wine-primary text-wine-primary'
//                           : 'bg-bg-main border-border-custom text-text-secondary hover:text-text-main'
//                       }`}
//                     >
//                       <Icone d={ICONES.camera} className="w-4 h-4" />
//                       Sou Fotógrafo
//                     </button>
//                   </div>
//                 </div>

//                 <div>
//                   <label className="block text-xs font-medium text-text-secondary mb-1">
//                     Nome completo
//                   </label>
//                   <input
//                     type="text"
//                     value={nome}
//                     onChange={(e) => setNome(e.target.value)}
//                     placeholder="Seu nome ou nome do estúdio"
//                     className={classeInputSimples}
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-xs font-medium text-text-secondary mb-1">
//                     E-mail
//                   </label>
//                   <input
//                     type="email"
//                     autoComplete="email"
//                     value={email}
//                     onChange={(e) => setEmail(e.target.value)}
//                     placeholder="seu@email.com"
//                     className={classeInputSimples}
//                   />
//                 </div>

//                 <div className="grid grid-cols-2 gap-3">
//                   <div>
//                     <label className="block text-xs font-medium text-text-secondary mb-1">
//                       Cidade / UF
//                     </label>
//                     <input
//                       type="text"
//                       value={cidade}
//                       onChange={(e) => setCidade(e.target.value)}
//                       placeholder="Ex: Mossoró - RN"
//                       className={classeInputSimples}
//                     />
//                   </div>

//                   <div>
//                     <label className="block text-xs font-medium text-text-secondary mb-1">
//                       Telefone
//                     </label>
//                     <input
//                       type="tel"
//                       value={telefone}
//                       onChange={(e) => setTelefone(e.target.value)}
//                       placeholder="(84) 99999-9999"
//                       className={classeInputSimples}
//                     />
//                   </div>
//                 </div>

//                 {papelCadastro === 'fotografo' && (
//                   <div>
//                     <label className="block text-xs font-medium text-text-secondary mb-1">
//                       Especialidade principal
//                     </label>
//                     <select
//                       value={categoria}
//                       onChange={(e) => setCategoria(e.target.value)}
//                       className={classeInputSimples}
//                     >
//                       <option value="Casamentos">Casamentos</option>
//                       <option value="Aniversários">Aniversários</option>
//                       <option value="Corporativo">Corporativo</option>
//                       <option value="Formaturas">Formaturas</option>
//                       <option value="Ensaios">Ensaios</option>
//                     </select>
//                     <p className="text-[11px] text-text-secondary mt-1">
//                       Perfis de fotógrafos passam por aprovação administrativa antes de aparecerem no catálogo.
//                     </p>
//                   </div>
//                 )}

//                 <div>
//                   <label className="block text-xs font-medium text-text-secondary mb-1">
//                     Senha
//                   </label>
//                   <div className="relative">
//                     <input
//                       type={mostrarSenha ? 'text' : 'password'}
//                       autoComplete="new-password"
//                       value={senha}
//                       onChange={(e) => setSenha(e.target.value)}
//                       placeholder="Mínimo 8 caracteres"
//                       className={`${classeInputSimples} pr-10`}
//                     />
//                     <button
//                       type="button"
//                       onClick={() => setMostrarSenha((v) => !v)}
//                       aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
//                       className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-text-secondary hover:text-text-main transition-colors"
//                     >
//                       <Icone d={mostrarSenha ? ICONES.olhoFechado : ICONES.olho} />
//                     </button>
//                   </div>
//                 </div>

//                 {erro && (
//                   <div
//                     role="alert"
//                     className="flex items-start gap-2.5 bg-wine-primary/10 border border-wine-primary/40 text-wine-primary text-xs font-medium p-3 rounded-lg"
//                   >
//                     <Icone d={ICONES.alerta} className="w-4 h-4 shrink-0 mt-px" />
//                     <span>{erro}</span>
//                   </div>
//                 )}

//                 <button
//                   type="submit"
//                   disabled={carregando}
//                   className="w-full bg-wine-primary hover:bg-wine-dark text-bg-main font-medium py-3 rounded-lg transition-colors text-sm disabled:opacity-60"
//                 >
//                   {carregando ? 'Criando conta...' : 'Cadastrar'}
//                 </button>
//               </form>
//             )}

//             {/* ==================== CONFIRMAÇÃO DE CÓDIGO ==================== */}
//             {modo === 'confirmar' && (
//               <form onSubmit={handleConfirmarCodigo} className="space-y-4" noValidate>
//                 <div>
//                   <label className="block text-xs font-medium text-text-secondary mb-1">
//                     E-mail cadastrado
//                   </label>
//                   <input
//                     type="email"
//                     value={email}
//                     onChange={(e) => setEmail(e.target.value)}
//                     placeholder="seu@email.com"
//                     className={classeInputSimples}
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-xs font-medium text-text-secondary mb-1">
//                     Código de verificação
//                   </label>
//                   <input
//                     type="text"
//                     value={codigoConfirmacao}
//                     onChange={(e) => setCodigoConfirmacao(e.target.value)}
//                     placeholder="Ex: 123456"
//                     className={classeInputSimples}
//                   />
//                 </div>

//                 {erro && (
//                   <div
//                     role="alert"
//                     className="flex items-start gap-2.5 bg-wine-primary/10 border border-wine-primary/40 text-wine-primary text-xs font-medium p-3 rounded-lg"
//                   >
//                     <Icone d={ICONES.alerta} className="w-4 h-4 shrink-0 mt-px" />
//                     <span>{erro}</span>
//                   </div>
//                 )}

//                 <button
//                   type="submit"
//                   disabled={carregando}
//                   className="w-full bg-wine-primary hover:bg-wine-dark text-bg-main font-medium py-3 rounded-lg transition-colors text-sm disabled:opacity-60"
//                 >
//                   {carregando ? 'Confirmando...' : 'Confirmar conta'}
//                 </button>

//                 <div className="flex items-center justify-between pt-2 text-xs">
//                   <button
//                     type="button"
//                     onClick={handleReenviarCodigo}
//                     disabled={carregando}
//                     className="text-wine-primary hover:underline"
//                   >
//                     Reenviar código
//                   </button>
//                   <button
//                     type="button"
//                     onClick={() => alternarModo('login')}
//                     className="text-text-secondary hover:text-text-main"
//                   >
//                     Voltar para o login
//                   </button>
//                 </div>
//               </form>
//             )}
//           </div>

//           <div className="text-center mt-5">
//             <Link
//               to="/"
//               className="text-xs text-text-secondary hover:text-wine-primary transition-colors"
//             >
//               ← Voltar para a página inicial
//             </Link>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }


import { useState, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  signIn,
  confirmSignIn,
  signOut,
  signUp,
  confirmSignUp,
  resendSignUpCode,
  resetPassword,
  confirmResetPassword,
} from 'aws-amplify/auth';
import { useAuth, type Papel } from '../contexts/AuthContext';

/* ---------- Ícones (SVG inline) ---------- */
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
  mail: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM22 6l-10 7L2 6',
  cadeado: 'M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zM7 11V7a5 5 0 0 1 10 0v4',
  olho: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  olhoFechado:
    'M17.9 17.9A10.1 10.1 0 0 1 12 20c-7 0-11-8-11-8a18.5 18.5 0 0 1 5.1-5.9M9.9 4.2A9.1 9.1 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.2 3.2M1 1l22 22M14.1 14.1a3 3 0 1 1-4.2-4.2',
  alerta: 'M12 9v4M12 17h.01M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
  camera: 'M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2v11zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  usuario: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
};

const LOGO_SRC = '/logo.png';
const USUARIOS_API_URL = 'https://z5v4xcdjhj.execute-api.us-east-1.amazonaws.com/usuarios';

const rotaInicial = (papel: Papel) => {
  if (papel === 'admin') return '/funcionalidades';
  if (papel === 'fotografo') return '/painel-fotografo';
  return '/';
};

type ModoTela = 'login' | 'cadastro' | 'confirmar' | 'recuperar_solicitar' | 'recuperar_confirmar';

export default function Login() {
  const [modo, setModo] = useState<ModoTela>('login');
  const [logoErro, setLogoErro] = useState(false);

  // Campos comuns
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);

  // Campos de cadastro
  const [nome, setNome] = useState('');
  const [papelCadastro, setPapelCadastro] = useState<'cliente' | 'fotografo'>('cliente');
  const [cidade, setCidade] = useState('');
  const [categoria, setCategoria] = useState('Casamentos');
  const [telefone, setTelefone] = useState('');

  // Confirmação / Troca de senha / Recuperação de senha
  const [codigoConfirmacao, setCodigoConfirmacao] = useState('');
  const [codigoRecuperacao, setCodigoRecuperacao] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [trocarSenha, setTrocarSenha] = useState(false);

  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  const navigate = useNavigate();
  const { recarregarPerfil } = useAuth();

  const alternarModo = (novoModo: ModoTela) => {
    setModo(novoModo);
    setTrocarSenha(false);
    setErro('');
    setSucesso('');
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();

    if (!email.trim() || !senha.trim()) {
      setErro('Por favor, preencha todos os campos.');
      return;
    }

    setCarregando(true);
    setErro('');
    setSucesso('');

    try {
      try {
        await signOut();
      } catch {
        // Não havia uma sessão ativa para encerrar.
      }

      const emailNormalizado = email.trim().toLowerCase();

      const resultado = await signIn({
        username: emailNormalizado,
        password: senha,
      });

      if (resultado.isSignedIn) {
        const perfil = await recarregarPerfil();

        if (!perfil) {
          setErro(
            'Login feito no Cognito, mas não foi possível carregar o seu perfil. Tente novamente.'
          );
          return;
        }

        navigate(rotaInicial(perfil.papel));
        return;
      }

      if (
        resultado.nextStep.signInStep ===
        'CONFIRM_SIGN_IN_WITH_NEW_PASSWORD_REQUIRED'
      ) {
        setTrocarSenha(true);
        setErro('');
        return;
      }

      if (resultado.nextStep.signInStep === 'CONFIRM_SIGN_UP') {
        setModo('confirmar');
        setSucesso('Enviamos um código de verificação para o seu e-mail.');
        return;
      }

      setErro(
        'É necessário concluir uma etapa adicional de autenticação. Verifique a configuração da sua conta.'
      );
    } catch (err) {
      console.error('Erro na autenticação Cognito:', err);
      const erroAuth = err as Error;

      if (erroAuth.name === 'NotAuthorizedException') {
        setErro('E-mail ou senha incorretos.');
      } else if (erroAuth.name === 'UserNotFoundException') {
        setErro('Usuário não encontrado. Crie uma conta na aba "Criar conta".');
      } else if (erroAuth.name === 'UserNotConfirmedException') {
        setModo('confirmar');
        setErro('Sua conta ainda não foi confirmada. Digite o código enviado ao seu e-mail.');
      } else {
        setErro(erroAuth.message || 'Erro ao realizar login.');
      }
    } finally {
      setCarregando(false);
    }
  };

  const handleCadastro = async (e: FormEvent) => {
    e.preventDefault();

    if (!nome.trim() || !email.trim() || !senha.trim()) {
      setErro('Preencha nome, e-mail e senha para criar sua conta.');
      return;
    }

    if (senha.length < 8) {
      setErro('A senha deve ter pelo menos 8 caracteres.');
      return;
    }

    setCarregando(true);
    setErro('');
    setSucesso('');

    const emailNormalizado = email.trim().toLowerCase();

    try {
      const resultadoSignUp = await signUp({
        username: emailNormalizado,
        password: senha,
        options: {
          userAttributes: {
            email: emailNormalizado,
            name: nome.trim(),
          },
        },
      });

      // Grava o perfil inicial na tabela Usuarios do DynamoDB
      const respostaApi = await fetch(USUARIOS_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: emailNormalizado,
          nome: nome.trim(),
          papel: papelCadastro,
          cidade: cidade.trim(),
          categoria: papelCadastro === 'fotografo' ? categoria : '',
          telefone: telefone.trim(),
        }),
      });

      if (!respostaApi.ok) {
        const dadosErro = await respostaApi.json().catch(() => ({}));
        throw new Error(dadosErro.message || 'Conta criada no Cognito, mas falhou ao salvar no banco.');
      }

      if (resultadoSignUp.isSignUpComplete) {
        setSucesso('Conta criada com sucesso! Faça login para acessar.');
        setSenha('');
        setModo('login');
      } else {
        setModo('confirmar');
        setSucesso(
          `Enviamos um código de confirmação para ${emailNormalizado}. Insira-o abaixo para ativar sua conta.`
        );
      }
    } catch (err) {
      console.error('Erro ao cadastrar usuário:', err);
      const erroCadastro = err as Error;

      if (erroCadastro.name === 'UsernameExistsException') {
        setErro('Este e-mail já está cadastrado. Tente entrar ou confirmar sua conta.');
      } else if (erroCadastro.name === 'InvalidPasswordException') {
        setErro(
          'A senha não atende aos requisitos de segurança (use letras maiúsculas, minúsculas e números).'
        );
      } else {
        setErro(erroCadastro.message || 'Não foi possível concluir o cadastro.');
      }
    } finally {
      setCarregando(false);
    }
  };

  const handleConfirmarCodigo = async (e: FormEvent) => {
    e.preventDefault();

    if (!email.trim() || !codigoConfirmacao.trim()) {
      setErro('Informe seu e-mail e o código de verificação.');
      return;
    }

    setCarregando(true);
    setErro('');
    setSucesso('');

    try {
      await confirmSignUp({
        username: email.trim().toLowerCase(),
        confirmationCode: codigoConfirmacao.trim(),
      });

      setCodigoConfirmacao('');
      setSenha('');
      setModo('login');
      setSucesso('Conta confirmada com sucesso! Agora você já pode entrar.');
    } catch (err) {
      console.error('Erro ao confirmar código:', err);
      const erroConf = err as Error;

      if (erroConf.name === 'CodeMismatchException') {
        setErro('Código inválido. Verifique o e-mail e tente novamente.');
      } else if (erroConf.name === 'ExpiredCodeException') {
        setErro('O código expirou. Clique em "Reenviar código" para receber um novo.');
      } else {
        setErro(erroConf.message || 'Não foi possível confirmar o código.');
      }
    } finally {
      setCarregando(false);
    }
  };

  const handleReenviarCodigo = async () => {
    if (!email.trim()) {
      setErro('Informe o e-mail cadastrado para reenviar o código.');
      return;
    }

    setCarregando(true);
    setErro('');
    setSucesso('');

    try {
      await resendSignUpCode({
        username: email.trim().toLowerCase(),
      });
      setSucesso('Novo código enviado para o seu e-mail.');
    } catch (err) {
      setErro((err as Error).message || 'Não foi possível reenviar o código.');
    } finally {
      setCarregando(false);
    }
  };

  const handleSolicitarRecuperacao = async (e: FormEvent) => {
    e.preventDefault();

    if (!email.trim()) {
      setErro('Informe o e-mail da sua conta para receber o código de recuperação.');
      return;
    }

    setCarregando(true);
    setErro('');
    setSucesso('');

    const emailNormalizado = email.trim().toLowerCase();

    try {
      await resetPassword({
        username: emailNormalizado,
      });

      setCodigoRecuperacao('');
      setNovaSenha('');
      setModo('recuperar_confirmar');
      setSucesso(
        `Se o e-mail ${emailNormalizado} estiver cadastrado, enviamos um código de recuperação para ele.`
      );
    } catch (err) {
      console.error('Erro ao solicitar recuperação de senha:', err);
      const erroRec = err as Error;

      if (erroRec.name === 'UserNotFoundException') {
        setErro('Nenhuma conta encontrada com este e-mail.');
      } else if (erroRec.name === 'LimitExceededException') {
        setErro('Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente novamente.');
      } else {
        setErro(erroRec.message || 'Não foi possível enviar o código de recuperação.');
      }
    } finally {
      setCarregando(false);
    }
  };

  const handleConfirmarRecuperacao = async (e: FormEvent) => {
    e.preventDefault();

    if (!email.trim() || !codigoRecuperacao.trim() || !novaSenha.trim()) {
      setErro('Preencha o e-mail, o código recebido e a nova senha.');
      return;
    }

    if (novaSenha.length < 8) {
      setErro('A nova senha deve ter pelo menos 8 caracteres.');
      return;
    }

    setCarregando(true);
    setErro('');
    setSucesso('');

    try {
      await confirmResetPassword({
        username: email.trim().toLowerCase(),
        confirmationCode: codigoRecuperacao.trim(),
        newPassword: novaSenha,
      });

      setCodigoRecuperacao('');
      setNovaSenha('');
      setSenha('');
      setModo('login');
      setSucesso('Senha redefinida com sucesso! Faça login com a sua nova senha.');
    } catch (err) {
      console.error('Erro ao redefinir senha:', err);
      const erroConfRec = err as Error;

      if (erroConfRec.name === 'CodeMismatchException') {
        setErro('Código de recuperação inválido. Confira o e-mail e tente novamente.');
      } else if (erroConfRec.name === 'ExpiredCodeException') {
        setErro('O código de recuperação expirou. Solicite um novo código.');
      } else if (erroConfRec.name === 'InvalidPasswordException') {
        setErro(
          'A nova senha não atende aos requisitos de segurança do Cognito (use letras maiúsculas, minúsculas, números e símbolo).'
        );
      } else {
        setErro(erroConfRec.message || 'Não foi possível redefinir a senha.');
      }
    } finally {
      setCarregando(false);
    }
  };

  const handleTrocarSenha = async (e: FormEvent) => {
    e.preventDefault();

    if (!novaSenha.trim()) {
      setErro('Digite sua nova senha.');
      return;
    }

    if (novaSenha.length < 8) {
      setErro('A nova senha deve ter pelo menos 8 caracteres.');
      return;
    }

    setCarregando(true);
    setErro('');

    try {
      const resultado = await confirmSignIn({
        challengeResponse: novaSenha,
      });

      if (!resultado.isSignedIn) {
        setErro(
          'Não foi possível concluir o acesso. Verifique os requisitos da senha.'
        );
        return;
      }

      const perfil = await recarregarPerfil();

      if (!perfil) {
        setErro('Senha atualizada, mas não foi possível carregar o seu perfil.');
        return;
      }

      navigate(rotaInicial(perfil.papel));
    } catch (err) {
      console.error('Erro ao definir nova senha:', err);
      setErro(
        (err as Error).message ||
          'Não foi possível definir a nova senha. Verifique os requisitos do Cognito.'
      );
    } finally {
      setCarregando(false);
    }
  };

  const tituloPagina =
    modo === 'cadastro'
      ? 'Criar nova conta'
      : modo === 'confirmar'
      ? 'Confirmar e-mail'
      : modo === 'recuperar_solicitar'
      ? 'Recuperar senha'
      : modo === 'recuperar_confirmar'
      ? 'Definir nova senha'
      : 'Acesso ao sistema';

  const subtituloPagina =
    modo === 'cadastro'
      ? 'Cadastre-se como cliente ou fotógrafo na plataforma.'
      : modo === 'confirmar'
      ? 'Digite o código enviado para validar seu cadastro.'
      : modo === 'recuperar_solicitar'
      ? 'Enviaremos um código de verificação para o seu e-mail.'
      : modo === 'recuperar_confirmar'
      ? 'Informe o código recebido por e-mail e escolha sua nova senha.'
      : 'Entre com suas credenciais para continuar.';

  const classeInput =
    'w-full bg-bg-main border border-border-custom rounded-lg pl-10 pr-4 py-3 text-sm text-text-main placeholder:text-text-secondary/60 focus:outline-none focus:border-wine-primary focus:ring-2 focus:ring-wine-primary/20 transition-colors';

  const classeInputSimples =
    'w-full bg-bg-main border border-border-custom rounded-lg px-3.5 py-2.5 text-sm text-text-main placeholder:text-text-secondary/60 focus:outline-none focus:border-wine-primary focus:ring-2 focus:ring-wine-primary/20 transition-colors';

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-bg-main">
      <div className="min-h-full flex items-center justify-center px-4 sm:px-6 py-10">
        <div className="w-full max-w-md">
          {/* Espaço da logo */}
          <div className="flex flex-col items-center mb-6">
            {logoErro ? (
              <span className="w-16 h-16 rounded-2xl bg-wine-primary/10 border border-wine-primary/40 text-wine-primary flex items-center justify-center mb-4">
                <Icone d={ICONES.camera} className="w-8 h-8" />
              </span>
            ) : (
              <img
                src={LOGO_SRC}
                alt="LuminaEvents"
                onError={() => setLogoErro(true)}
                className="h-16 w-auto max-w-[220px] object-contain mb-4"
              />
            )}
            <h1 className="text-2xl font-semibold text-text-main text-center">
              {tituloPagina}
            </h1>
            <p className="text-sm text-text-secondary text-center mt-1.5">
              {subtituloPagina}
            </p>
          </div>

          <div className="bg-bg-secondary border border-border-custom rounded-2xl p-6 sm:p-8 shadow-sm">
            {/* Abas Entrar / Criar conta */}
            {!trocarSenha && (modo === 'login' || modo === 'cadastro') && (
              <div className="grid grid-cols-2 gap-1 bg-bg-main p-1 rounded-xl border border-border-custom mb-6">
                <button
                  type="button"
                  onClick={() => alternarModo('login')}
                  className={`py-2 text-xs font-medium rounded-lg transition-colors ${
                    modo === 'login'
                      ? 'bg-wine-primary text-bg-main'
                      : 'text-text-secondary hover:text-text-main'
                  }`}
                >
                  Entrar
                </button>
                <button
                  type="button"
                  onClick={() => alternarModo('cadastro')}
                  className={`py-2 text-xs font-medium rounded-lg transition-colors ${
                    modo === 'cadastro'
                      ? 'bg-wine-primary text-bg-main'
                      : 'text-text-secondary hover:text-text-main'
                  }`}
                >
                  Criar conta
                </button>
              </div>
            )}

            {/* Mensagem de sucesso */}
            {sucesso && (
              <div className="mb-5 bg-wine-primary/10 border border-wine-primary/40 text-wine-primary text-xs font-medium p-3 rounded-lg">
                {sucesso}
              </div>
            )}

            {/* ==================== FORMULÁRIO DE LOGIN ==================== */}
            {modo === 'login' && (
              <form
                onSubmit={trocarSenha ? handleTrocarSenha : handleLogin}
                className="space-y-5"
                noValidate
              >
                <div>
                  <label
                    htmlFor="email"
                    className="block text-xs font-medium text-text-secondary mb-1.5"
                  >
                    E-mail
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none">
                      <Icone d={ICONES.mail} />
                    </span>
                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      autoFocus
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="seu@email.com"
                      aria-invalid={!!erro}
                      className={classeInput}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="senha"
                      className="block text-xs font-medium text-text-secondary"
                    >
                      Senha
                    </label>
                    {!trocarSenha && (
                      <button
                        type="button"
                        onClick={() => alternarModo('recuperar_solicitar')}
                        className="text-xs text-wine-primary hover:underline font-medium"
                      >
                        Esqueci minha senha
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none">
                      <Icone d={ICONES.cadeado} />
                    </span>
                    <input
                      id="senha"
                      type={mostrarSenha ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={senha}
                      onChange={(e) => setSenha(e.target.value)}
                      placeholder="Digite sua senha"
                      aria-invalid={!!erro}
                      className={`${classeInput} pr-11`}
                    />
                    <button
                      type="button"
                      onClick={() => setMostrarSenha((v) => !v)}
                      aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-text-secondary hover:text-text-main transition-colors"
                    >
                      <Icone d={mostrarSenha ? ICONES.olhoFechado : ICONES.olho} />
                    </button>
                  </div>
                </div>

                {trocarSenha && (
                  <div>
                    <label
                      htmlFor="novaSenha"
                      className="block text-xs font-medium text-text-secondary mb-1.5"
                    >
                      Nova senha
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none">
                        <Icone d={ICONES.cadeado} />
                      </span>
                      <input
                        id="novaSenha"
                        type="password"
                        value={novaSenha}
                        onChange={(e) => setNovaSenha(e.target.value)}
                        placeholder="Digite sua nova senha"
                        autoComplete="new-password"
                        className={classeInput}
                        required
                        minLength={8}
                      />
                    </div>
                    <p className="mt-2 text-xs text-text-secondary">
                      Escolha uma senha que atenda aos requisitos de segurança da sua conta.
                    </p>
                  </div>
                )}

                {erro && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 bg-wine-primary/10 border border-wine-primary/40 text-wine-primary text-xs font-medium p-3 rounded-lg"
                  >
                    <Icone d={ICONES.alerta} className="w-4 h-4 shrink-0 mt-px" />
                    <span>{erro}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={carregando}
                  className="w-full flex items-center justify-center gap-2 bg-wine-primary hover:bg-wine-dark text-bg-main font-medium py-3 rounded-lg transition-colors text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {carregando
                    ? trocarSenha
                      ? 'Salvando senha...'
                      : 'Entrando...'
                    : trocarSenha
                    ? 'Definir nova senha'
                    : 'Entrar'}
                </button>
              </form>
            )}

            {/* ==================== RECUPERAR SENHA: SOLICITAR CÓDIGO ==================== */}
            {modo === 'recuperar_solicitar' && (
              <form onSubmit={handleSolicitarRecuperacao} className="space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="email-recuperacao"
                    className="block text-xs font-medium text-text-secondary mb-1.5"
                  >
                    E-mail cadastrado
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none">
                      <Icone d={ICONES.mail} />
                    </span>
                    <input
                      id="email-recuperacao"
                      type="email"
                      autoComplete="email"
                      autoFocus
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="seu@email.com"
                      className={classeInput}
                    />
                  </div>
                </div>

                {erro && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 bg-wine-primary/10 border border-wine-primary/40 text-wine-primary text-xs font-medium p-3 rounded-lg"
                  >
                    <Icone d={ICONES.alerta} className="w-4 h-4 shrink-0 mt-px" />
                    <span>{erro}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={carregando}
                  className="w-full bg-wine-primary hover:bg-wine-dark text-bg-main font-medium py-3 rounded-lg transition-colors text-sm disabled:opacity-60"
                >
                  {carregando ? 'Enviando código...' : 'Enviar código de recuperação'}
                </button>

                <div className="flex items-center justify-between pt-2 text-xs">
                  <button
                    type="button"
                    onClick={() => alternarModo('recuperar_confirmar')}
                    className="text-wine-primary hover:underline"
                  >
                    Já tenho um código
                  </button>
                  <button
                    type="button"
                    onClick={() => alternarModo('login')}
                    className="text-text-secondary hover:text-text-main"
                  >
                    Voltar para o login
                  </button>
                </div>
              </form>
            )}

            {/* ==================== RECUPERAR SENHA: CONFIRMAR CÓDIGO E NOVA SENHA ==================== */}
            {modo === 'recuperar_confirmar' && (
              <form onSubmit={handleConfirmarRecuperacao} className="space-y-4" noValidate>
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1">
                    E-mail cadastrado
                  </label>
                  <input
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seu@email.com"
                    className={classeInputSimples}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1">
                    Código de recuperação
                  </label>
                  <input
                    type="text"
                    autoFocus
                    value={codigoRecuperacao}
                    onChange={(e) => setCodigoRecuperacao(e.target.value)}
                    placeholder="Ex: 123456"
                    className={classeInputSimples}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1">
                    Nova senha
                  </label>
                  <div className="relative">
                    <input
                      type={mostrarSenha ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={novaSenha}
                      onChange={(e) => setNovaSenha(e.target.value)}
                      placeholder="Mínimo 8 caracteres"
                      className={`${classeInputSimples} pr-10`}
                    />
                    <button
                      type="button"
                      onClick={() => setMostrarSenha((v) => !v)}
                      aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-text-secondary hover:text-text-main transition-colors"
                    >
                      <Icone d={mostrarSenha ? ICONES.olhoFechado : ICONES.olho} />
                    </button>
                  </div>
                </div>

                {erro && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 bg-wine-primary/10 border border-wine-primary/40 text-wine-primary text-xs font-medium p-3 rounded-lg"
                  >
                    <Icone d={ICONES.alerta} className="w-4 h-4 shrink-0 mt-px" />
                    <span>{erro}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={carregando}
                  className="w-full bg-wine-primary hover:bg-wine-dark text-bg-main font-medium py-3 rounded-lg transition-colors text-sm disabled:opacity-60"
                >
                  {carregando ? 'Redefinindo senha...' : 'Salvar nova senha'}
                </button>

                <div className="flex items-center justify-between pt-2 text-xs">
                  <button
                    type="button"
                    onClick={() => alternarModo('recuperar_solicitar')}
                    className="text-wine-primary hover:underline"
                  >
                    Reenviar código
                  </button>
                  <button
                    type="button"
                    onClick={() => alternarModo('login')}
                    className="text-text-secondary hover:text-text-main"
                  >
                    Voltar para o login
                  </button>
                </div>
              </form>
            )}

            {/* ==================== FORMULÁRIO DE CADASTRO ==================== */}
            {modo === 'cadastro' && (
              <form onSubmit={handleCadastro} className="space-y-4" noValidate>
                {/* Seleção de Perfil */}
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">
                    Tipo de conta
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setPapelCadastro('cliente')}
                      className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg border text-xs font-medium transition-colors ${
                        papelCadastro === 'cliente'
                          ? 'bg-wine-primary/10 border-wine-primary text-wine-primary'
                          : 'bg-bg-main border-border-custom text-text-secondary hover:text-text-main'
                      }`}
                    >
                      <Icone d={ICONES.usuario} className="w-4 h-4" />
                      Sou Cliente
                    </button>

                    <button
                      type="button"
                      onClick={() => setPapelCadastro('fotografo')}
                      className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg border text-xs font-medium transition-colors ${
                        papelCadastro === 'fotografo'
                          ? 'bg-wine-primary/10 border-wine-primary text-wine-primary'
                          : 'bg-bg-main border-border-custom text-text-secondary hover:text-text-main'
                      }`}
                    >
                      <Icone d={ICONES.camera} className="w-4 h-4" />
                      Sou Fotógrafo
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1">
                    Nome completo
                  </label>
                  <input
                    type="text"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    placeholder="Seu nome ou nome do estúdio"
                    className={classeInputSimples}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1">
                    E-mail
                  </label>
                  <input
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seu@email.com"
                    className={classeInputSimples}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-text-secondary mb-1">
                      Cidade / UF
                    </label>
                    <input
                      type="text"
                      value={cidade}
                      onChange={(e) => setCidade(e.target.value)}
                      placeholder="Ex: Mossoró - RN"
                      className={classeInputSimples}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-text-secondary mb-1">
                      Telefone
                    </label>
                    <input
                      type="tel"
                      value={telefone}
                      onChange={(e) => setTelefone(e.target.value)}
                      placeholder="(84) 99999-9999"
                      className={classeInputSimples}
                    />
                  </div>
                </div>

                {papelCadastro === 'fotografo' && (
                  <div>
                    <label className="block text-xs font-medium text-text-secondary mb-1">
                      Especialidade principal
                    </label>
                    <select
                      value={categoria}
                      onChange={(e) => setCategoria(e.target.value)}
                      className={classeInputSimples}
                    >
                      <option value="Casamentos">Casamentos</option>
                      <option value="Aniversários">Aniversários</option>
                      <option value="Corporativo">Corporativo</option>
                      <option value="Formaturas">Formaturas</option>
                      <option value="Ensaios">Ensaios</option>
                    </select>
                    <p className="text-[11px] text-text-secondary mt-1">
                      Perfis de fotógrafos passam por aprovação administrativa antes de aparecerem no catálogo.
                    </p>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1">
                    Senha
                  </label>
                  <div className="relative">
                    <input
                      type={mostrarSenha ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={senha}
                      onChange={(e) => setSenha(e.target.value)}
                      placeholder="Mínimo 8 caracteres"
                      className={`${classeInputSimples} pr-10`}
                    />
                    <button
                      type="button"
                      onClick={() => setMostrarSenha((v) => !v)}
                      aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-text-secondary hover:text-text-main transition-colors"
                    >
                      <Icone d={mostrarSenha ? ICONES.olhoFechado : ICONES.olho} />
                    </button>
                  </div>
                </div>

                {erro && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 bg-wine-primary/10 border border-wine-primary/40 text-wine-primary text-xs font-medium p-3 rounded-lg"
                  >
                    <Icone d={ICONES.alerta} className="w-4 h-4 shrink-0 mt-px" />
                    <span>{erro}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={carregando}
                  className="w-full bg-wine-primary hover:bg-wine-dark text-bg-main font-medium py-3 rounded-lg transition-colors text-sm disabled:opacity-60"
                >
                  {carregando ? 'Criando conta...' : 'Cadastrar'}
                </button>
              </form>
            )}

            {/* ==================== CONFIRMAÇÃO DE CÓDIGO ==================== */}
            {modo === 'confirmar' && (
              <form onSubmit={handleConfirmarCodigo} className="space-y-4" noValidate>
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1">
                    E-mail cadastrado
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seu@email.com"
                    className={classeInputSimples}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1">
                    Código de verificação
                  </label>
                  <input
                    type="text"
                    value={codigoConfirmacao}
                    onChange={(e) => setCodigoConfirmacao(e.target.value)}
                    placeholder="Ex: 123456"
                    className={classeInputSimples}
                  />
                </div>

                {erro && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 bg-wine-primary/10 border border-wine-primary/40 text-wine-primary text-xs font-medium p-3 rounded-lg"
                  >
                    <Icone d={ICONES.alerta} className="w-4 h-4 shrink-0 mt-px" />
                    <span>{erro}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={carregando}
                  className="w-full bg-wine-primary hover:bg-wine-dark text-bg-main font-medium py-3 rounded-lg transition-colors text-sm disabled:opacity-60"
                >
                  {carregando ? 'Confirmando...' : 'Confirmar conta'}
                </button>

                <div className="flex items-center justify-between pt-2 text-xs">
                  <button
                    type="button"
                    onClick={handleReenviarCodigo}
                    disabled={carregando}
                    className="text-wine-primary hover:underline"
                  >
                    Reenviar código
                  </button>
                  <button
                    type="button"
                    onClick={() => alternarModo('login')}
                    className="text-text-secondary hover:text-text-main"
                  >
                    Voltar para o login
                  </button>
                </div>
              </form>
            )}
          </div>

          <div className="text-center mt-5">
            <Link
              to="/"
              className="text-xs text-text-secondary hover:text-wine-primary transition-colors"
            >
              ← Voltar para a página inicial
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}