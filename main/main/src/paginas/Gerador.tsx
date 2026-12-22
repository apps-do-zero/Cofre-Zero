import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Box,
  Button,
  Card,
  Chip,
  Divider,
  Grid,
  MenuItem,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from '@mui/material';
import { Check, Copy, Download, RefreshCw, Save, Trash2, X } from 'lucide-react';
import CaixaOpcao from 'src/components/CaixaOpcao';
import LinhaSenha from 'src/components/LinhaSenha';
import MedidorForca from 'src/components/MedidorForca';
import TituloCard from 'src/components/TituloCard';
import VerificarVazamento from 'src/components/VerificarVazamento';
import { AVISO_FALHA_COPIA, useArmazenado, useAtalhoGerar, useCopiar } from 'src/hooks';
import { baixarArquivo, dataParaNome } from 'src/lib/arquivo';
import { nivelDeBits } from 'src/lib/forca';
import {
  analisar,
  EstadoGerador,
  gerarVarias,
  mesclar,
  PADRAO,
  Predefinicao,
  PREDEFINICOES,
  QUANTIDADES,
  Resultado,
  Tipo,
  TIPOS,
} from 'src/lib/gerador';
import { OpcoesFrase, OpcoesPin, OpcoesPronunciavel, OpcoesSenha } from './OpcoesGerador';

const LIMITE_HISTORICO = 50;

interface EntradaHistorico {
  id: number;
  texto: string;
}

interface PredefinicaoSalva {
  id: string;
  nome: string;
  estado: EstadoGerador;
}

const Gerador = ({ ativo }: { ativo: boolean }) => {
  const [est, setEst] = useState<EstadoGerador>(PADRAO);
  const [mostrar, setMostrar] = useArmazenado('mostrar-senha', true);
  const [colorir, setColorir] = useArmazenado('colorir-senha', true);
  const [limpar, setLimpar] = useArmazenado('limpar-area-de-transferencia', true);
  const [salvas, setSalvas] = useArmazenado<PredefinicaoSalva[]>('predefinicoes', []);
  const [resultado, setResultado] = useState<Resultado>({ senhas: [], erro: null });
  const [historico, setHistorico] = useState<EntradaHistorico[]>([]);
  const [nomeNovo, setNomeNovo] = useState('');
  const atual = useRef<string[]>([]);
  const proximoId = useRef(1);
  const { copiado, copiar, falhou } = useCopiar(limpar);

  const analise = useMemo(() => analisar(est), [est]);
  const erro = analise.erro ?? resultado.erro;
  const nivel = nivelDeBits(analise.bits);
  const varias = resultado.senhas.length > 1;

  const gerar = useCallback(
    (explicito: boolean) => {
      // Ao gerar de propósito, a senha que estava na tela vai para o histórico.
      if (explicito && atual.current.length > 0) {
        const antigas = atual.current.map((texto) => ({ id: proximoId.current++, texto }));
        setHistorico((h) => [...antigas.reverse(), ...h].slice(0, LIMITE_HISTORICO));
      }
      const novo = gerarVarias(est);
      atual.current = novo.senhas;
      setResultado(novo);
    },
    [est],
  );

  // Gera ao abrir e sempre que as opções mudam.
  useEffect(() => gerar(false), [gerar]);
  useAtalhoGerar(ativo, () => gerar(true));

  const mudarSecao =
    <K extends 'senha' | 'frase' | 'pron' | 'pin'>(secao: K) =>
    (parcial: Partial<EstadoGerador[K]>) =>
      setEst((e) => ({ ...e, [secao]: { ...e[secao], ...parcial } }));

  const aplicar = (p: Predefinicao | PredefinicaoSalva) => setEst(mesclar(p.estado));

  const salvarPredefinicao = () => {
    const nome = nomeNovo.trim();
    if (!nome) return;
    setSalvas((s) => [...s, { id: `${Date.now()}`, nome, estado: est }]);
    setNomeNovo('');
  };

  const baixarSenhas = (textos: string[]) =>
    baixarArquivo(`senhas-${dataParaNome()}.txt`, textos.join('\n') + '\n');

  const unica = resultado.senhas[0] ?? '';

  return (
    <Box sx={{ maxWidth: 960, mx: 'auto' }}>
      <Typography variant="h3" mb={1}>
        Gerador de senhas
      </Typography>
      <Typography color="text.secondary" mb={3}>
        Crie uma senha forte. Ela é gerada no seu navegador e não é enviada a lugar nenhum.
      </Typography>

      <Box
        sx={{
          display: 'grid',
          gap: 3,
          gridTemplateColumns: 'minmax(0, 1fr)',
          gridTemplateAreas: '"senha" "opcoes" "historico"',
          // A partir de ~1000px: opções à esquerda, senha à direita.
          '@media (min-width: 1000px)': {
            gridTemplateColumns: 'minmax(0, 1fr) 400px',
            gridTemplateAreas: '"opcoes senha" "historico historico"',
          },
        }}
      >
        <Card
          sx={{
            gridArea: 'senha',
            alignSelf: 'start',
            // Fixa no topo ao rolar (logo abaixo da barra do topo de 56 px) em telas largas.
            '@media (min-width: 1000px)': {
              position: 'sticky',
              top: 72,
              maxHeight: 'calc(100vh - 88px)',
              overflowY: 'auto',
            },
          }}
        >
          <TituloCard>{varias ? 'Suas senhas' : 'Sua senha'}</TituloCard>

          {varias ? (
            <Stack spacing={1}>
              {resultado.senhas.map((s, i) => (
                <LinhaSenha
                  key={i}
                  texto={s}
                  mostrar={mostrar}
                  colorir={colorir}
                  copiado={copiado === `linha-${i}`}
                  onCopiar={() => copiar(s, `linha-${i}`)}
                />
              ))}
            </Stack>
          ) : (
            <>
              <Typography variant="subtitle1" id="rotulo-senha" mb={1}>
                {est.tipo === 'frase'
                  ? 'Frase-senha gerada'
                  : est.tipo === 'pin'
                    ? 'PIN gerado'
                    : 'Senha gerada'}
              </Typography>
              <LinhaSenha
                grande
                rotuloId="rotulo-senha"
                texto={unica}
                mostrar={mostrar}
                colorir={colorir}
                erro={!!erro}
                semCopiar
                copiado={copiado === 'principal'}
                onCopiar={() => copiar(unica, 'principal')}
              />
            </>
          )}
          <Typography
            variant="caption"
            color={erro || falhou ? 'error' : 'text.secondary'}
            display="block"
            mt={0.5}
            role={erro || falhou ? 'alert' : undefined}
          >
            {erro ?? (falhou ? AVISO_FALHA_COPIA : 'Clique em Copiar para usar onde precisar.')}
          </Typography>

          <Box mt={2}>
            <MedidorForca nivel={nivel} bits={analise.bits} desativado={!!erro} />
            {est.tipo === 'pin' && !erro && (
              <Typography variant="caption" color="text.secondary" display="block" mt={0.5}>
                Todo PIN é fraco contra ataque offline. Ele protege bem só quando o site limita as
                tentativas.
              </Typography>
            )}
          </Box>

          <Grid container mt={2}>
            <Grid item xs={12}>
              <CaixaOpcao
                marcada={mostrar}
                onChange={() => setMostrar((v) => !v)}
                rotulo="Mostrar senha"
                exemplo="desmarque se houver gente olhando"
              />
            </Grid>
            <Grid item xs={12}>
              <CaixaOpcao
                marcada={colorir}
                onChange={() => setColorir((v) => !v)}
                rotulo="Colorir caracteres"
                exemplo="números e símbolos em cores"
              />
            </Grid>
            <Grid item xs={12}>
              <CaixaOpcao
                marcada={limpar}
                onChange={() => setLimpar((v) => !v)}
                rotulo="Limpar área de transferência"
                exemplo="30 s depois de copiar"
              />
            </Grid>
          </Grid>

          <Stack direction="row" flexWrap="wrap" gap={2} mt={3}>
            <Button
              variant="contained"
              color="primary"
              onClick={() => gerar(true)}
              disabled={!!analise.erro}
              startIcon={<RefreshCw size={20} strokeWidth={1.75} />}
            >
              Gerar senha
              <Chip
                label="Ctrl+G"
                size="small"
                variant="outlined"
                sx={{ ml: 1, color: 'inherit', borderColor: 'currentColor' }}
              />
            </Button>
            <Button
              variant="contained"
              color="inherit"
              onClick={() => copiar(resultado.senhas.join('\n'), 'todas')}
              disabled={resultado.senhas.length === 0}
              startIcon={
                copiado === 'todas' ? (
                  <Check size={20} strokeWidth={1.75} />
                ) : (
                  <Copy size={20} strokeWidth={1.75} />
                )
              }
            >
              {copiado === 'todas' ? 'Copiado' : varias ? 'Copiar todas' : 'Copiar'}
            </Button>
            <Button
              variant="contained"
              color="inherit"
              onClick={() => baixarSenhas(resultado.senhas)}
              disabled={resultado.senhas.length === 0}
              startIcon={<Download size={20} strokeWidth={1.75} />}
            >
              Baixar .txt
            </Button>
          </Stack>
          <Typography variant="caption" color="text.secondary" display="block" mt={1}>
            O arquivo .txt fica sem proteção no seu aparelho. Apague depois de usar.
          </Typography>

          {!varias && unica && !erro && (
            <>
              <Divider sx={{ my: 3 }} />
              <VerificarVazamento senha={unica} />
            </>
          )}
        </Card>

        <Card sx={{ gridArea: 'opcoes' }}>
          <TituloCard>Opções</TituloCard>

          <Typography variant="subtitle1">Predefinições</Typography>
          <Stack direction="row" flexWrap="wrap" gap={1} mt={1} mb={1}>
            {PREDEFINICOES.map((p) => (
              <Tooltip key={p.id} title={p.descricao}>
                <Chip label={p.nome} variant="outlined" onClick={() => aplicar(p)} />
              </Tooltip>
            ))}
            {salvas.map((p) => (
              <Chip
                key={p.id}
                label={p.nome}
                variant="outlined"
                onClick={() => aplicar(p)}
                onDelete={() => setSalvas((s) => s.filter((x) => x.id !== p.id))}
                deleteIcon={
                  <span aria-label={`Apagar predefinição ${p.nome}`} role="img">
                    <X size={14} strokeWidth={1.75} />
                  </span>
                }
              />
            ))}
          </Stack>
          <Stack direction="row" spacing={1} alignItems="flex-start" mb={3}>
            <TextField
              size="small"
              label="Nome da predefinição"
              value={nomeNovo}
              onChange={(e) => setNomeNovo(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && salvarPredefinicao()}
              helperText="Guarda as opções atuais neste navegador."
              inputProps={{ maxLength: 30 }}
              sx={{ flex: 1, maxWidth: 320 }}
            />
            <Button
              variant="contained"
              color="inherit"
              onClick={salvarPredefinicao}
              disabled={!nomeNovo.trim()}
              startIcon={<Save size={20} strokeWidth={1.75} />}
            >
              Salvar opções
            </Button>
          </Stack>

          <Typography variant="subtitle1" id="rotulo-modo">
            Tipo
          </Typography>
          <ToggleButtonGroup
            exclusive
            fullWidth
            size="small"
            color="primary"
            aria-labelledby="rotulo-modo"
            value={est.tipo}
            onChange={(_, v: Tipo | null) => v && setEst((e) => ({ ...e, tipo: v }))}
            sx={{ mb: 3, mt: 1 }}
          >
            {(Object.keys(TIPOS) as Tipo[]).map((t) => (
              <ToggleButton key={t} value={t} sx={{ textTransform: 'none' }}>
                {TIPOS[t]}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>

          {est.tipo === 'senha' && <OpcoesSenha cfg={est.senha} mudar={mudarSecao('senha')} />}
          {est.tipo === 'frase' && <OpcoesFrase cfg={est.frase} mudar={mudarSecao('frase')} />}
          {est.tipo === 'pronunciavel' && (
            <OpcoesPronunciavel cfg={est.pron} mudar={mudarSecao('pron')} />
          )}
          {est.tipo === 'pin' && <OpcoesPin cfg={est.pin} mudar={mudarSecao('pin')} />}

          <Divider sx={{ my: 3 }} />

          <Grid container spacing={2}>
            <Grid item xs={12} sm={4}>
              <TextField
                select
                fullWidth
                label="Quantidade"
                value={est.quantidade}
                onChange={(e) => setEst((s) => ({ ...s, quantidade: Number(e.target.value) }))}
                helperText="Gere várias de uma vez e escolha uma."
              >
                {QUANTIDADES.map((q) => (
                  <MenuItem key={q} value={q}>
                    {q}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
          </Grid>
        </Card>

        {historico.length > 0 && (
          <Card sx={{ gridArea: 'historico' }}>
            <TituloCard>Histórico</TituloCard>
            <Typography variant="body2" color="text.secondary" mb={2}>
              Senhas que você substituiu nesta visita. Ficam só na memória e somem ao fechar a
              página.
            </Typography>
            <Stack spacing={1}>
              {historico.map((h) => (
                <LinhaSenha
                  key={h.id}
                  texto={h.texto}
                  mostrar={mostrar}
                  colorir={colorir}
                  copiado={copiado === `hist-${h.id}`}
                  onCopiar={() => copiar(h.texto, `hist-${h.id}`)}
                />
              ))}
            </Stack>
            <Stack direction="row" flexWrap="wrap" gap={2} mt={3}>
              <Button
                variant="contained"
                color="inherit"
                onClick={() => baixarSenhas(historico.map((h) => h.texto))}
                startIcon={<Download size={20} strokeWidth={1.75} />}
              >
                Baixar histórico
              </Button>
              <Button
                variant="outlined"
                color="error"
                onClick={() => setHistorico([])}
                startIcon={<Trash2 size={20} strokeWidth={1.75} />}
              >
                Limpar histórico
              </Button>
            </Stack>
          </Card>
        )}
      </Box>
    </Box>
  );
};

export default Gerador;
