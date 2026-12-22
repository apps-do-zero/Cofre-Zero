import { ChangeEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  ButtonBase,
  Card,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  Check,
  Download,
  KeyRound,
  Lock,
  Pencil,
  Plus,
  Search,
  StickyNote,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import CaixaOpcao from 'src/components/CaixaOpcao';
import CampoSenha from 'src/components/CampoSenha';
import ConfirmarDialogo from 'src/components/ConfirmarDialogo';
import MedidorForca from 'src/components/MedidorForca';
import TituloCard from 'src/components/TituloCard';
import { AVISO_FALHA_COPIA, useArmazenado, useCopiar } from 'src/hooks';
import { baixarArquivo, dataParaNome } from 'src/lib/arquivo';
import {
  abrirCofre,
  apagarCofre,
  CofreAlterado,
  CofreJaExiste,
  criarCofre,
  existeCofre,
  Item,
  lerBackup,
  novoId,
  ouvirCofre,
  restaurarBackup,
  salvarItens,
  Sessao,
  SenhaMestraErrada,
  trocarSenhaMestra,
} from 'src/lib/cofre';
import { avaliarSenha } from 'src/lib/forca';
import ItemDialogo from './ItemDialogo';

const MINUTOS_INATIVIDADE = 5;
const AVISO_SALVAR = 'Não foi possível salvar. O armazenamento do navegador pode estar cheio ou bloqueado.';

// Erros que já trazem uma mensagem pronta para a pessoa; os outros viram o aviso genérico de salvar.
const mensagemDe = (e: unknown): string =>
  e instanceof CofreAlterado || e instanceof CofreJaExiste ? e.message : AVISO_SALVAR;
const TAMANHO_MINIMO_MESTRA = 12;

type Fase = 'sem' | 'bloqueado' | 'aberto';

const Pagina = ({ children }: { children: React.ReactNode }) => (
  <Box sx={{ maxWidth: 960, mx: 'auto' }}>
    <Typography variant="h3" mb={1}>
      Cofre
    </Typography>
    <Typography color="text.secondary" mb={3}>
      Guarde senhas e notas criptografadas neste navegador. Sem conta, sem servidor: só quem tem a
      senha mestra abre.
    </Typography>
    {children}
  </Box>
);

// Lê o arquivo de backup escolhido. Quem chama decide o que fazer com o texto.
const BotaoRestaurar = ({ onTexto }: { onTexto: (texto: string) => void }) => {
  const entrada = useRef<HTMLInputElement>(null);
  const aoEscolher = async (e: ChangeEvent<HTMLInputElement>) => {
    const arquivo = e.target.files?.[0];
    e.target.value = '';
    if (arquivo) onTexto(await arquivo.text());
  };
  return (
    <>
      <input
        ref={entrada}
        type="file"
        accept=".json,application/json"
        hidden
        onChange={aoEscolher}
        aria-label="Arquivo de backup"
      />
      <Button
        variant="contained"
        color="inherit"
        onClick={() => entrada.current?.click()}
        startIcon={<Upload size={20} strokeWidth={1.75} />}
      >
        Restaurar backup
      </Button>
    </>
  );
};

interface PedidoMestra {
  titulo: string;
  rotuloBotao: string;
  ocupadoRotulo: string;
  onConfirmar: (senha: string) => Promise<void>;
}

// Campos de senha mestra nova (com confirmação e medidor), usados ao criar o cofre e ao trocar a senha.
const FormularioMestra = ({ rotuloBotao, ocupadoRotulo, onConfirmar, comAviso }: Omit<PedidoMestra, 'titulo'> & { comAviso: boolean }) => {
  const [senha, setSenha] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [entendi, setEntendi] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const av = useMemo(() => avaliarSenha(senha), [senha]);

  const curta = senha !== '' && Array.from(senha).length < TAMANHO_MINIMO_MESTRA;
  const diferente = confirmar !== '' && confirmar !== senha;
  const pronto =
    Array.from(senha).length >= TAMANHO_MINIMO_MESTRA && senha === confirmar && entendi && !ocupado;

  const enviar = async () => {
    if (!pronto) return;
    setOcupado(true);
    setErro(null);
    try {
      await onConfirmar(senha);
    } catch (e) {
      setErro(mensagemDe(e));
    } finally {
      setOcupado(false);
    }
  };

  return (
    <Stack spacing={2}>
      <CampoSenha
        fullWidth
        label="Nova senha mestra"
        value={senha}
        onChange={(e) => setSenha(e.target.value)}
        error={curta}
        helperText={
          curta
            ? `Use pelo menos ${TAMANHO_MINIMO_MESTRA} caracteres.`
            : 'Dica: uma frase-senha de 6 palavras é longa e fácil de lembrar.'
        }
        autoComplete="new-password"
      />
      {senha !== '' && <MedidorForca nivel={av.nivel} bits={av.bits} detalhes={false} />}
      <CampoSenha
        fullWidth
        label="Repita a senha mestra"
        value={confirmar}
        onChange={(e) => setConfirmar(e.target.value)}
        error={diferente}
        helperText={diferente ? 'As senhas não são iguais.' : ' '}
        autoComplete="new-password"
        onKeyDown={(e) => e.key === 'Enter' && enviar()}
      />
      {comAviso && (
        <Alert severity="warning" variant="outlined">
          Se você esquecer a senha mestra, não há como recuperar os dados. Nem nós conseguimos abrir
          o cofre.
        </Alert>
      )}
      <CaixaOpcao
        marcada={entendi}
        onChange={() => setEntendi((v) => !v)}
        rotulo="Entendi que não há como recuperar a senha mestra"
      />
      {erro && (
        <Alert severity="error" variant="outlined" role="alert">
          {erro}
        </Alert>
      )}
      <Box>
        <Button variant="contained" color="primary" onClick={enviar} disabled={!pronto}>
          {ocupado ? ocupadoRotulo : rotuloBotao}
        </Button>
      </Box>
    </Stack>
  );
};

interface CriarProps {
  onCriado: (s: Sessao) => void;
  onRestaurar: (t: string) => void;
  onJaExiste: () => void;
}

const CriarCofre = ({ onCriado, onRestaurar, onJaExiste }: CriarProps) => (
  <Card>
    <TituloCard>Criar cofre</TituloCard>
    <Typography color="text.secondary" mb={3}>
      Escolha uma senha mestra. Ela criptografa tudo que você guardar e nunca sai do seu navegador.
    </Typography>
    <FormularioMestra
      comAviso
      rotuloBotao="Criar cofre"
      ocupadoRotulo="Criando..."
      onConfirmar={async (senha) => {
        try {
          onCriado(await criarCofre(senha));
        } catch (e) {
          if (e instanceof CofreJaExiste) onJaExiste(); // outra aba criou um cofre antes: não sobrescreve
          throw e;
        }
      }}
    />
    <Typography variant="body2" color="text.secondary" mt={3} mb={1}>
      Já tem um backup deste cofre?
    </Typography>
    <BotaoRestaurar onTexto={onRestaurar} />
  </Card>
);

interface DesbloquearProps {
  aviso: string | null;
  onAberto: (s: Sessao, itens: Item[]) => void;
  onRestaurar: (texto: string) => void;
  onApagado: () => void;
}

const Desbloquear = ({ aviso, onAberto, onRestaurar, onApagado }: DesbloquearProps) => {
  const [senha, setSenha] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [apagando, setApagando] = useState(false);

  const abrir = async () => {
    if (!senha || ocupado) return;
    setOcupado(true);
    setErro(null);
    try {
      const { sessao, itens } = await abrirCofre(senha);
      onAberto(sessao, itens);
    } catch (e) {
      setErro(
        e instanceof SenhaMestraErrada
          ? 'Senha mestra incorreta. Confira e tente de novo.'
          : 'Não foi possível abrir o cofre. O arquivo salvo pode estar danificado ou ser de outra versão do app.',
      );
      setOcupado(false);
    }
  };

  return (
    <Card>
      <TituloCard>Cofre bloqueado</TituloCard>
      {aviso && (
        <Alert severity="info" variant="outlined" sx={{ mb: 2 }}>
          {aviso}
        </Alert>
      )}
      <CampoSenha
        fullWidth
        autoFocus
        label="Senha mestra"
        value={senha}
        onChange={(e) => setSenha(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && abrir()}
        error={!!erro}
        helperText={erro ?? 'Digite a senha mestra para abrir o cofre.'}
        autoComplete="current-password"
      />
      <Stack direction="row" flexWrap="wrap" gap={2} mt={3}>
        <Button
          variant="contained"
          color="primary"
          onClick={abrir}
          disabled={!senha || ocupado}
          startIcon={<Lock size={20} strokeWidth={1.75} />}
        >
          {ocupado ? 'Abrindo...' : 'Abrir cofre'}
        </Button>
        <BotaoRestaurar onTexto={onRestaurar} />
        <Button
          variant="outlined"
          color="error"
          onClick={() => setApagando(true)}
          startIcon={<Trash2 size={20} strokeWidth={1.75} />}
        >
          Apagar cofre
        </Button>
      </Stack>
      <ConfirmarDialogo
        aberto={apagando}
        titulo="Apagar o cofre inteiro?"
        rotuloConfirmar="Apagar cofre"
        perigo
        onCancelar={() => setApagando(false)}
        onConfirmar={() => {
          apagarCofre();
          setApagando(false);
          onApagado();
        }}
      >
        <Typography>
          Todas as senhas e notas guardadas neste navegador serão apagadas para sempre. Se você tem
          um backup, ele continua valendo.
        </Typography>
      </ConfirmarDialogo>
    </Card>
  );
};

interface AbertoProps {
  itens: Item[];
  onMudar: (itens: Item[]) => Promise<void>; // lança se não conseguir salvar
  onBloquear: () => void;
  onTrocarMestra: (senha: string) => Promise<void>;
}

const CofreAberto = ({ itens, onMudar, onBloquear, onTrocarMestra }: AbertoProps) => {
  const [limpar] = useArmazenado('limpar-area-de-transferencia', true);
  const { copiado, copiar, falhou } = useCopiar(limpar);
  const [busca, setBusca] = useState('');
  const [filtro, setFiltro] = useState<'todos' | Item['tipo']>('todos');
  const [editando, setEditando] = useState<{ item: Item; novo: boolean } | null>(null);
  const [apagando, setApagando] = useState<Item | null>(null);
  const [trocando, setTrocando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const visiveis = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return itens
      .filter((i) => filtro === 'todos' || i.tipo === filtro)
      .filter(
        (i) =>
          !termo ||
          [i.titulo, i.site, i.usuario, i.nota].some((campo) => campo.toLowerCase().includes(termo)),
      )
      .sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR'));
  }, [itens, busca, filtro]);

  // Devolve a mensagem de erro, ou null se salvou.
  const guardar = async (novos: Item[]): Promise<string | null> => {
    try {
      await onMudar(novos);
      setErro(null);
      return null;
    } catch (e) {
      return mensagemDe(e);
    }
  };

  const novoItem = (): Item => ({
    id: novoId(),
    tipo: 'senha',
    titulo: '',
    site: '',
    usuario: '',
    senha: '',
    nota: '',
    atualizado: Date.now(),
  });

  // O diálogo só fecha se salvou; se falhar, mostra o erro nele e mantém o que foi digitado.
  const salvarItem = async (item: Item): Promise<string | null> => {
    const existe = itens.some((i) => i.id === item.id);
    const mensagem = await guardar(existe ? itens.map((i) => (i.id === item.id ? item : i)) : [...itens, item]);
    if (mensagem === null) setEditando(null);
    return mensagem;
  };

  const baixarBackup = () => {
    const conteudo = lerBackup();
    if (conteudo) baixarArquivo(`cofre-zero-backup-${dataParaNome()}.json`, conteudo, 'application/json');
  };

  const botaoCopiar = (texto: string, chave: string, rotulo: string, icone: React.ReactNode) => (
    <Tooltip key={chave} title={copiado === chave ? 'Copiado' : rotulo}>
      <IconButton aria-label={rotulo} onClick={() => copiar(texto, chave)}>
        {copiado === chave ? <Check size={20} strokeWidth={1.75} /> : icone}
      </IconButton>
    </Tooltip>
  );

  return (
    <Stack spacing={3}>
      <Card>
        <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2} mb={2}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <TituloCard mb={0}>Seu cofre</TituloCard>
            <Chip size="small" label={`${itens.length} ${itens.length === 1 ? 'item' : 'itens'}`} />
            <Chip size="small" label="Aberto" sx={{ bgcolor: 'primary.light', color: 'primary.main' }} />
          </Stack>
          <Stack direction="row" gap={1.5} flexWrap="wrap">
            <Button
              variant="contained"
              color="primary"
              onClick={() => setEditando({ item: novoItem(), novo: true })}
              startIcon={<Plus size={20} strokeWidth={1.75} />}
            >
              Novo item
            </Button>
            <Button
              variant="contained"
              color="inherit"
              onClick={onBloquear}
              startIcon={<Lock size={20} strokeWidth={1.75} />}
            >
              Bloquear
            </Button>
          </Stack>
        </Stack>

        {erro && (
          <Alert severity="error" variant="outlined" sx={{ mb: 2 }}>
            {erro}
          </Alert>
        )}
        {falhou && (
          <Alert severity="warning" variant="outlined" sx={{ mb: 2 }} role="alert">
            {AVISO_FALHA_COPIA}
          </Alert>
        )}

        <Stack direction={{ xs: 'column', sm: 'row' }} gap={2} mb={2}>
          <TextField
            fullWidth
            label="Buscar"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search size={20} strokeWidth={1.75} />
                </InputAdornment>
              ),
            }}
          />
          <ToggleButtonGroup
            exclusive
            size="small"
            color="primary"
            aria-label="Filtrar por tipo"
            value={filtro}
            onChange={(_, v: typeof filtro | null) => v && setFiltro(v)}
            sx={{ flexShrink: 0, alignSelf: 'flex-start', height: 40 }}
          >
            <ToggleButton value="todos" sx={{ textTransform: 'none' }}>
              Todos
            </ToggleButton>
            <ToggleButton value="senha" sx={{ textTransform: 'none' }}>
              Senhas
            </ToggleButton>
            <ToggleButton value="nota" sx={{ textTransform: 'none' }}>
              Notas
            </ToggleButton>
          </ToggleButtonGroup>
        </Stack>

        {itens.length === 0 ? (
          <Typography color="text.secondary" py={3} textAlign="center">
            O cofre está vazio. Clique em Novo item para guardar sua primeira senha ou nota.
          </Typography>
        ) : visiveis.length === 0 ? (
          <Typography color="text.secondary" py={3} textAlign="center">
            Nenhum item encontrado.
          </Typography>
        ) : (
          <Stack spacing={1}>
            {visiveis.map((i) => (
              <Stack
                key={i.id}
                direction="row"
                alignItems="center"
                spacing={1}
                sx={{ border: 1, borderColor: 'divider', borderRadius: '6px', pl: 1.5, pr: 0.5, py: 0.5 }}
              >
                <Box sx={{ color: 'text.secondary', display: 'flex' }}>
                  {i.tipo === 'nota' ? (
                    <StickyNote size={20} strokeWidth={1.75} />
                  ) : (
                    <KeyRound size={20} strokeWidth={1.75} />
                  )}
                </Box>
                <ButtonBase
                  onClick={() => setEditando({ item: i, novo: false })}
                  sx={{ flex: 1, minWidth: 0, textAlign: 'left', display: 'block', py: 0.75, borderRadius: '6px' }}
                  aria-label={`Abrir ${i.titulo}`}
                >
                  <Typography noWrap>{i.titulo}</Typography>
                  <Typography variant="body2" color="text.secondary" noWrap>
                    {i.tipo === 'nota' ? i.nota.split('\n')[0] || 'Nota vazia' : i.usuario || i.site || 'Sem usuário'}
                  </Typography>
                </ButtonBase>
                {i.tipo === 'senha' && i.usuario && (
                  botaoCopiar(i.usuario, `u-${i.id}`, 'Copiar usuário', <User size={20} strokeWidth={1.75} />)
                )}
                {i.tipo === 'senha' && i.senha && (
                  botaoCopiar(i.senha, `s-${i.id}`, 'Copiar senha', <KeyRound size={20} strokeWidth={1.75} />)
                )}
                {i.tipo === 'nota' && i.nota && (
                  botaoCopiar(i.nota, `n-${i.id}`, 'Copiar nota', <StickyNote size={20} strokeWidth={1.75} />)
                )}
                <Tooltip title="Editar">
                  <IconButton aria-label={`Editar ${i.titulo}`} onClick={() => setEditando({ item: i, novo: false })}>
                    <Pencil size={20} strokeWidth={1.75} />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Apagar">
                  <IconButton aria-label={`Apagar ${i.titulo}`} onClick={() => setApagando(i)} sx={{ color: 'error.main' }}>
                    <Trash2 size={20} strokeWidth={1.75} />
                  </IconButton>
                </Tooltip>
              </Stack>
            ))}
          </Stack>
        )}
      </Card>

      <Card>
        <TituloCard>Backup e segurança</TituloCard>
        <Typography color="text.secondary" mb={2}>
          O cofre fica só neste navegador. Se você limpar os dados do site ou trocar de aparelho,
          perde tudo. Baixe um backup de vez em quando: o arquivo já vem criptografado e só abre com
          a sua senha mestra. O cofre também se bloqueia sozinho após {MINUTOS_INATIVIDADE} minutos sem uso.
        </Typography>
        <Stack direction="row" flexWrap="wrap" gap={2}>
          <Button
            variant="contained"
            color="inherit"
            onClick={baixarBackup}
            startIcon={<Download size={20} strokeWidth={1.75} />}
          >
            Baixar backup
          </Button>
          <Button variant="contained" color="inherit" onClick={() => setTrocando(true)} startIcon={<KeyRound size={20} strokeWidth={1.75} />}>
            Trocar senha mestra
          </Button>
        </Stack>
      </Card>

      <ItemDialogo
        item={editando?.item ?? null}
        novo={editando?.novo ?? false}
        onSalvar={salvarItem}
        onCancelar={() => setEditando(null)}
      />

      <ConfirmarDialogo
        aberto={apagando !== null}
        titulo="Apagar este item?"
        rotuloConfirmar="Apagar item"
        perigo
        onCancelar={() => setApagando(null)}
        onConfirmar={async () => {
          const alvo = apagando;
          setApagando(null);
          if (alvo) setErro(await guardar(itens.filter((i) => i.id !== alvo.id)));
        }}
      >
        <Typography>
          &quot;{apagando?.titulo}&quot; será apagado do cofre. Isso não pode ser desfeito.
        </Typography>
      </ConfirmarDialogo>

      <Dialog open={trocando} onClose={() => setTrocando(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Trocar senha mestra</DialogTitle>
        <DialogContent>
          <Box pt={1}>
            <FormularioMestra
              comAviso={false}
              rotuloBotao="Trocar senha"
              ocupadoRotulo="Trocando..."
              onConfirmar={async (senha) => {
                await onTrocarMestra(senha);
                setTrocando(false);
              }}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button color="inherit" onClick={() => setTrocando(false)}>
            Cancelar
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
};

const Cofre = () => {
  const [fase, setFase] = useState<Fase>(() => (existeCofre() ? 'bloqueado' : 'sem'));
  const [itens, setItens] = useState<Item[]>([]);
  const [aviso, setAviso] = useState<string | null>(null);
  const [restaurar, setRestaurar] = useState<string | null>(null);
  const [erroBackup, setErroBackup] = useState<string | null>(null);
  const sessao = useRef<Sessao | null>(null);

  const bloquear = useCallback((motivo: string | null = null) => {
    sessao.current = null;
    setItens([]);
    setAviso(motivo);
    setFase('bloqueado');
  }, []);

  const abrir = (s: Sessao, lista: Item[]) => {
    sessao.current = s;
    setItens(lista);
    setAviso(null);
    setFase('aberto');
  };

  // Bloqueia sozinho depois de alguns minutos sem mouse, toque ou teclado.
  useEffect(() => {
    if (fase !== 'aberto') return;
    const bloquearPorInatividade = () =>
      bloquear(`O cofre foi bloqueado após ${MINUTOS_INATIVIDADE} minutos sem uso.`);
    let temporizador = window.setTimeout(bloquearPorInatividade, MINUTOS_INATIVIDADE * 60_000);
    const reiniciar = () => {
      window.clearTimeout(temporizador);
      temporizador = window.setTimeout(bloquearPorInatividade, MINUTOS_INATIVIDADE * 60_000);
    };
    const eventos = ['pointerdown', 'keydown'] as const;
    eventos.forEach((e) => window.addEventListener(e, reiniciar));
    return () => {
      window.clearTimeout(temporizador);
      eventos.forEach((e) => window.removeEventListener(e, reiniciar));
    };
  }, [fase, bloquear]);

  // Se outra aba mexeu no cofre, bloqueia: continuar gravaria por cima do trabalho dela.
  const aoCofreAlterado = (e: unknown) => {
    if (e instanceof CofreAlterado) bloquear(e.message);
    throw e;
  };

  const mudarItens = async (novos: Item[]) => {
    if (!sessao.current) return;
    try {
      await salvarItens(sessao.current, novos);
    } catch (e) {
      return aoCofreAlterado(e);
    }
    setItens(novos);
  };

  const trocarMestra = async (senha: string) => {
    if (!sessao.current) return;
    try {
      sessao.current = await trocarSenhaMestra(senha, itens, sessao.current);
    } catch (e) {
      aoCofreAlterado(e);
    }
  };

  // Outra aba criou, restaurou ou apagou o cofre: esta tela precisa acompanhar.
  useEffect(
    () =>
      ouvirCofre(() => {
        if (existeCofre()) {
          if (fase === 'sem') {
            setAviso('Já existe um cofre neste navegador, criado em outra aba. Digite a senha mestra para abrir.');
            setFase('bloqueado');
          } else if (fase === 'aberto') {
            bloquear('O cofre foi alterado em outra aba. Digite a senha mestra para abrir de novo.');
          }
        } else if (fase !== 'sem') {
          sessao.current = null;
          setItens([]);
          setFase('sem');
        }
      }),
    [fase, bloquear],
  );

  const confirmarRestauracao = () => {
    try {
      if (restaurar !== null) restaurarBackup(restaurar);
      setErroBackup(null);
      bloquear('Backup restaurado. Digite a senha mestra do backup para abrir.');
    } catch (e) {
      setErroBackup(e instanceof Error ? e.message : 'Não foi possível restaurar o backup.');
    }
    setRestaurar(null);
  };

  // Se ainda não há cofre, restaura direto; se há, pergunta antes de substituir.
  const pedirRestauracao = (texto: string) => {
    setErroBackup(null);
    if (existeCofre()) setRestaurar(texto);
    else {
      try {
        restaurarBackup(texto);
        bloquear('Backup restaurado. Digite a senha mestra do backup para abrir.');
      } catch (e) {
        setErroBackup(e instanceof Error ? e.message : 'Não foi possível restaurar o backup.');
      }
    }
  };

  return (
    <Pagina>
      {erroBackup && (
        <Alert severity="error" variant="outlined" sx={{ mb: 2 }} role="alert">
          {erroBackup}
        </Alert>
      )}
      {fase === 'sem' && (
        <CriarCofre
          onCriado={(s) => abrir(s, [])}
          onRestaurar={pedirRestauracao}
          onJaExiste={() => bloquear('Já existe um cofre neste navegador, criado em outra aba. Digite a senha mestra para abrir.')}
        />
      )}
      {fase === 'bloqueado' && (
        <Desbloquear
          aviso={aviso}
          onAberto={abrir}
          onRestaurar={pedirRestauracao}
          onApagado={() => setFase('sem')}
        />
      )}
      {fase === 'aberto' && (
        <CofreAberto
          itens={itens}
          onMudar={mudarItens}
          onBloquear={() => bloquear()}
          onTrocarMestra={trocarMestra}
        />
      )}

      <ConfirmarDialogo
        aberto={restaurar !== null}
        titulo="Substituir o cofre atual?"
        rotuloConfirmar="Restaurar backup"
        perigo
        onCancelar={() => setRestaurar(null)}
        onConfirmar={confirmarRestauracao}
      >
        <Typography>
          O cofre guardado neste navegador será trocado pelo do arquivo. Se não tiver backup do atual,
          os itens dele se perdem.
        </Typography>
      </ConfirmarDialogo>
    </Pagina>
  );
};

export default Cofre;
