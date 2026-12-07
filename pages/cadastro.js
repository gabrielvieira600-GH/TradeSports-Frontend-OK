import { useState } from 'react';
import axios from 'axios';
import Link from 'next/link';
import { useRouter } from 'next/router';
import styled from 'styled-components';
import { useToast } from '../components/ToastProvider';
import {
  POLITICA_COMUNIDADE_PUBLICA,
  POLITICA_PRIVACIDADE_PUBLICA,
  POLITICA_RISCO_PUBLICA,
  TERMOS_USO_PUBLICOS,
} from '../lib/legal/publicDocuments';

const API = process.env.NEXT_PUBLIC_API_URL;
const VERSAO_TERMOS = '1.0';
const VERSAO_POLITICA_RISCO = '1.0';
const VERSAO_POLITICA_PRIVACIDADE = '1.0';
const VERSAO_POLITICA_COMUNIDADE = '1.0';

const docs = {
  termos: { title: 'Termos de Uso', text: TERMOS_USO_PUBLICOS },
  risco: { title: 'Aviso de Riscos', text: POLITICA_RISCO_PUBLICA },
  privacidade: { title: 'Política de Privacidade', text: POLITICA_PRIVACIDADE_PUBLICA },
  comunidade: { title: 'Política da Comunidade', text: POLITICA_COMUNIDADE_PUBLICA },
};

export default function Cadastro() {
  const router = useRouter();
  const { adicionarToast } = useToast();
  const [form, setForm] = useState({ nome: '', email: '', nomeUsuario: '', senha: '' });
  const [aceitoDocumentos, setAceitoDocumentos] = useState(false);
  const [modal, setModal] = useState(null);
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  const setCampo = (campo, valor) => setForm((prev) => ({ ...prev, [campo]: valor }));
  const validar = () => {
    if (!form.nome.trim() || !form.email.trim() || !form.nomeUsuario.trim() || !form.senha) return 'Preencha os quatro campos para começar.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return 'Informe um e-mail válido.';
    if (form.nome.trim().length < 2) return 'Informe seu primeiro nome.';
    if (!/^[A-Za-zÀ-ÖØ-öø-ÿ0-9._-]{3,32}$/.test(form.nomeUsuario.trim())) return 'O usuário deve ter de 3 a 32 caracteres, sem espaços.';
    if (form.senha.length < 8 || !/[a-z]/.test(form.senha) || !/[A-Z]/.test(form.senha) || !/\d/.test(form.senha)) {
      return 'Use pelo menos 8 caracteres, com letra maiúscula, minúscula e número.';
    }
    if (!aceitoDocumentos) return 'Leia e confirme os documentos obrigatórios.';
    return '';
  };

  const cadastrar = async (e) => {
    e.preventDefault();
    setErro('');
    const falha = validar();
    if (falha) { setErro(falha); return; }
    if (!API) { setErro('Endereço da API não configurado.'); return; }
    try {
      setEnviando(true);
      const resposta = await axios.post(`${API}/cadastro`, {
        nome: form.nome.trim(), email: form.email.trim(), nomeUsuario: form.nomeUsuario.trim(), senha: form.senha,
        aceitouTermos: true, versaoTermos: VERSAO_TERMOS,
        aceites: {
          termosUso: { versao: VERSAO_TERMOS, aceitou: aceitoDocumentos },
          politicaRisco: { versao: VERSAO_POLITICA_RISCO, aceitou: aceitoDocumentos },
          politicaPrivacidade: { versao: VERSAO_POLITICA_PRIVACIDADE, aceitou: aceitoDocumentos },
          politicaComunidade: { versao: VERSAO_POLITICA_COMUNIDADE, aceitou: aceitoDocumentos },
        },
      });
      adicionarToast?.(resposta.data?.mensagem || 'Conta criada. Confirme seu e-mail.', 'sucesso');
      router.push('/login?cadastro=concluido');
    } catch (err) {
      setErro(err.response?.data?.erro || err.response?.data?.mensagem || 'Não foi possível concluir o cadastro.');
    } finally { setEnviando(false); }
  };
  return (
    <Page>
      <Card>
        <Brand>TradeSports</Brand>
        <h1>Entre em campo. É grátis.</h1>
        <Intro>Crie sua conta para receber T$ 1.000 virtuais, escolher seus clubes e disputar o ranking. Sem dinheiro real.</Intro>
        <form onSubmit={cadastrar}>
          <Grid>
            <Field $wide><label htmlFor="cad-nome">Seu primeiro nome</label><input id="cad-nome" autoComplete="given-name" required maxLength={80} value={form.nome} onChange={(e) => setCampo('nome', e.target.value)} placeholder="Como podemos chamar você?" /></Field>
            <Field $wide><label htmlFor="cad-email">E-mail</label><input id="cad-email" type="email" autoComplete="email" required maxLength={200} value={form.email} onChange={(e) => setCampo('email', e.target.value)} placeholder="voce@email.com" /></Field>
            <Field $wide><label htmlFor="cad-usuario">Nome de jogador</label><input id="cad-usuario" autoComplete="username" required minLength={3} maxLength={32} value={form.nomeUsuario} onChange={(e) => setCampo('nomeUsuario', e.target.value)} placeholder="Seu nome no ranking" /><small>Este nome aparecerá no ranking e no perfil.</small></Field>
            <Field $wide><label htmlFor="cad-senha">Senha</label><input id="cad-senha" type="password" autoComplete="new-password" required minLength={8} value={form.senha} onChange={(e) => setCampo('senha', e.target.value)} placeholder="8 caracteres, maiúscula, minúscula e número" /></Field>
          </Grid>
          <LegalBox>
            <LegalRow>
              <input type="checkbox" checked={aceitoDocumentos} onChange={(e) => setAceitoDocumentos(e.target.checked)} aria-label="Confirmo a leitura e aceitação dos documentos" />
              <span>Li e aceito os <button type="button" onClick={() => setModal('termos')}>Termos de Uso</button> e o <button type="button" onClick={() => setModal('risco')}>Aviso de Riscos</button>; declaro ciência da <button type="button" onClick={() => setModal('privacidade')}>Política de Privacidade</button> e concordo com a <button type="button" onClick={() => setModal('comunidade')}>Política da Comunidade</button>.</span>
            </LegalRow>
          </LegalBox>
          {erro && <Error role="alert">{erro}</Error>}
          <Submit type="submit" disabled={enviando || !aceitoDocumentos}>{enviando ? 'Criando seu jogador...' : 'Criar minha conta grátis →'}</Submit>
        </form>
        <BottomText>Você receberá um e-mail para confirmar sua conta. CPF e outros dados não são exigidos neste cadastro.</BottomText>
        <BottomText>Já tem uma conta? <Link href="/login">Entrar</Link></BottomText>
      </Card>
      {modal && <LegalModal title={docs[modal].title} text={docs[modal].text} onClose={() => setModal(null)} onAccept={() => setModal(null)} />}
    </Page>
  );
}

function LegalModal({ title, text, onClose, onAccept }) {
  return (
    <Overlay role="dialog" aria-modal="true">
      <Modal>
        <ModalHeader>
          <strong>{title}</strong>
          <button type="button" onClick={onClose}>×</button>
        </ModalHeader>
        <ModalBody><pre>{text}</pre></ModalBody>
        <ModalActions>
          <button type="button" onClick={onClose}>Fechar</button>
          <Accept type="button" onClick={onAccept}>Li e aceito</Accept>
        </ModalActions>
      </Modal>
    </Overlay>
  );
}

const Page = styled.div`
  min-height: 100%;
  box-sizing: border-box;
  padding: 40px 18px;
  display: grid;
  place-items: center;
  background: #07111f;
`;

const Card = styled.div`
  width: min(760px, 100%);
  padding: 28px;
  border: 1px solid #1e293b;
  border-radius: 18px;
  background: #0f172a;
  color: #f8fafc;

  h1 { margin: 8px 0; }
`;

const Brand = styled.div`
  color: #00ff95;
  font-weight: 800;
`;

const Intro = styled.p`
  color: #94a3b8;
  margin-bottom: 24px;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;

  @media (max-width: 620px) {
    grid-template-columns: 1fr;
  }
`;

const Field = styled.div`
  grid-column: ${({ $wide }) => ($wide ? '1 / -1' : 'auto')};

  label {
    display: block;
    margin-bottom: 6px;
    color: #cbd5e1;
    font-size: .85rem;
    font-weight: 600;
  }

  input, select {
    width: 100%;
    box-sizing: border-box;
    padding: 11px 12px;
    border: 1px solid #334155;
    border-radius: 9px;
    background: #07111f;
    color: #f8fafc;
  }
`;

const LegalBox = styled.div`
  margin-top: 22px;
  padding: 16px;
  border: 1px solid #334155;
  border-radius: 12px;
  background: rgba(2,6,23,.45);
`;

const LegalRow = styled.label`
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin: 10px 0;
  color: #cbd5e1;
  font-size: .88rem;

  button {
    padding: 0;
    border: 0;
    background: transparent;
    color: #60a5fa;
    cursor: pointer;
    text-decoration: underline;
  }
`;

const Error = styled.p`
  color: #f87171;
  font-weight: 600;
`;

const Submit = styled.button`
  width: 100%;
  margin-top: 18px;
  padding: 13px;
  border: 0;
  border-radius: 10px;
  background: #00d881;
  color: #04100b;
  font-weight: 800;
  cursor: pointer;

  &:disabled {
    opacity: .45;
    cursor: not-allowed;
  }
`;

const BottomText = styled.p`
  margin: 18px 0 0;
  color: #94a3b8;
  text-align: center;

  a { color: #60a5fa; }
`;

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 9999;
  padding: 18px;
  display: grid;
  place-items: center;
  background: rgba(0,0,0,.65);
`;

const Modal = styled.div`
  width: min(900px, 96vw);
  max-height: 88vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 14px;
  background: #fff;
  color: #111827;
`;

const ModalHeader = styled.div`
  padding: 14px 16px;
  display: flex;
  justify-content: space-between;
  border-bottom: 1px solid #e5e7eb;

  button {
    border: 0;
    background: transparent;
    font-size: 1.3rem;
    cursor: pointer;
  }
`;

const ModalBody = styled.div`
  padding: 18px;
  overflow: auto;

  pre {
    margin: 0;
    white-space: pre-wrap;
    word-break: break-word;
    font: inherit;
    font-size: .88rem;
    line-height: 1.65;
  }
`;

const ModalActions = styled.div`
  padding: 12px 16px;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  border-top: 1px solid #e5e7eb;

  button {
    padding: 10px 14px;
    border: 1px solid #d1d5db;
    border-radius: 9px;
    background: #fff;
    cursor: pointer;
    font-weight: 700;
  }
`;

const Accept = styled.button`
  && {
    border-color: #2563eb;
    background: #2563eb;
    color: #fff;
  }
`;
