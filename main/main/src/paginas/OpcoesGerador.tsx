import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  ButtonBase,
  Collapse,
  Divider,
  Grid,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { ChevronDown } from 'lucide-react';
import CaixaOpcao from 'src/components/CaixaOpcao';
import Deslizante from 'src/components/Deslizante';
import TituloCard from 'src/components/TituloCard';
import {
  ConfigFrase,
  IDIOMAS,
  Idioma,
  PALAVRAS_MAX,
  PALAVRAS_MIN,
  POSICOES_NUMERO,
  PosicaoNumero,
  SEPARADORES,
  Separador,
} from 'src/lib/frase';
import { ConfigPin, PIN_MAX, PIN_MIN } from 'src/lib/pin';
import { ConfigPronunciavel, PRON_MAX, PRON_MIN } from 'src/lib/pronunciavel';
import {
  ConfigSenha,
  Grupo,
  GRUPOS,
  SIMBOLOS_PADRAO,
  TAMANHO_MAX,
  TAMANHO_MIN,
  TerminarCom,
} from 'src/lib/senha';

interface Mudar<T> {
  cfg: T;
  mudar: (parcial: Partial<T>) => void;
}

const lerMinimo = (valor: string) =>
  Math.min(TAMANHO_MAX, Math.max(1, Math.floor(Number(valor)) || 1));

const GRUPOS_LISTA = Object.keys(GRUPOS) as Grupo[];

interface CampoMinimoProps {
  rotulo: string;
  valor: number;
  desativado: boolean;
  onChange: (valor: number) => void;
}

// Campo numérico que deixa apagar o número para digitar outro. Enquanto está vazio, vale o último valor;
// ao sair do campo, ele volta a mostrar o valor em uso.
const CampoMinimo = ({ rotulo, valor, desativado, onChange }: CampoMinimoProps) => {
  const [texto, setTexto] = useState(String(valor));
  useEffect(() => setTexto(String(valor)), [valor]);

  return (
    <TextField
      fullWidth
      type="number"
      label={rotulo}
      value={texto}
      onChange={(e) => {
        if (e.target.value.trim() === '') {
          setTexto('');
          return;
        }
        const n = lerMinimo(e.target.value);
        setTexto(String(n));
        onChange(n);
      }}
      onBlur={() => setTexto(String(valor))}
      disabled={desativado}
      inputProps={{ min: 1, max: TAMANHO_MAX }}
    />
  );
};

const EXTRAS = [
  { chave: 'evitarAmbiguos', rotulo: 'Evitar caracteres ambíguos', exemplo: 'O 0 I l 1 |' },
  { chave: 'semRepetidos', rotulo: 'Sem caracteres repetidos', exemplo: 'cada um aparece uma vez' },
  { chave: 'semSequencias', rotulo: 'Sem sequências', exemplo: 'evita abc, 123 e aaa' },
  {
    chave: 'comecarComLetra',
    rotulo: 'Começar com letra',
    exemplo: 'A–Z ou a–z na primeira posição',
  },
] as const;

const ROTULO_MINIMO: Record<Grupo, string> = {
  maiusculas: 'Mínimo de maiúsculas',
  minusculas: 'Mínimo de minúsculas',
  numeros: 'Mínimo de números',
  simbolos: 'Mínimo de símbolos',
};

export const OpcoesSenha = ({ cfg, mudar }: Mudar<ConfigSenha>) => {
  const [refinar, setRefinar] = useState(false);

  return (
    <>
      <Deslizante
        id="rotulo-tamanho"
        rotulo="Tamanho"
        valor={cfg.tamanho}
        min={TAMANHO_MIN}
        max={TAMANHO_MAX}
        onChange={(tamanho) => mudar({ tamanho })}
      />

      <Grid container>
        {GRUPOS_LISTA.map((g) => (
          <Grid item xs={12} sm={6} md={3} key={g}>
            <CaixaOpcao
              marcada={cfg.grupos[g]}
              onChange={() => mudar({ grupos: { ...cfg.grupos, [g]: !cfg.grupos[g] } })}
              rotulo={GRUPOS[g].rotulo}
              exemplo={GRUPOS[g].exemplo}
            />
          </Grid>
        ))}
      </Grid>

      <Divider sx={{ my: 3 }} />

      <ButtonBase
        onClick={() => setRefinar((v) => !v)}
        aria-expanded={refinar}
        aria-controls="painel-refinar"
        sx={{
          width: '100%',
          justifyContent: 'space-between',
          borderRadius: '6px',
          '&.Mui-focusVisible': {
            outline: '2px solid',
            outlineColor: 'primary.main',
            outlineOffset: 2,
          },
        }}
      >
        <TituloCard mb={0}>Refinar</TituloCard>
        <Stack direction="row" spacing={1} alignItems="center" sx={{ color: 'text.secondary' }}>
          <Typography variant="body2" color="inherit">
            {refinar ? 'Ocultar' : 'Mostrar'}
          </Typography>
          <ChevronDown
            size={20}
            strokeWidth={1.75}
            style={{ transform: refinar ? 'rotate(180deg)' : 'none', transition: 'transform 150ms' }}
          />
        </Stack>
      </ButtonBase>

      <Collapse in={refinar} id="painel-refinar">
        <Box pt={2}>
          <Grid container mb={2}>
            {EXTRAS.map((o) => (
              <Grid item xs={12} sm={6} md={4} key={o.chave}>
                <CaixaOpcao
                  marcada={cfg[o.chave]}
                  onChange={() => mudar({ [o.chave]: !cfg[o.chave] })}
                  rotulo={o.rotulo}
                  exemplo={o.exemplo}
                />
              </Grid>
            ))}
          </Grid>

          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField
                select
                fullWidth
                label="Terminar com"
                value={cfg.terminarCom}
                onChange={(e) => mudar({ terminarCom: e.target.value as TerminarCom })}
                helperText="Alguns sites exigem que a senha termine com letra ou número."
              >
                <MenuItem value="qualquer">Qualquer caractere</MenuItem>
                <MenuItem value="letra">Letra</MenuItem>
                <MenuItem value="numero">Número</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Excluir caracteres"
                value={cfg.excluir}
                onChange={(e) => mudar({ excluir: e.target.value })}
                helperText={'Esses caracteres nunca aparecem na senha. Exemplo: {}[]\'"'}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Símbolos permitidos"
                value={cfg.simbolos}
                onChange={(e) => mudar({ simbolos: e.target.value })}
                disabled={!cfg.grupos.simbolos}
                helperText="Alguns sites recusam certos símbolos. Deixe só os que o site aceita."
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <Button
                        size="small"
                        color="inherit"
                        onClick={() => mudar({ simbolos: SIMBOLOS_PADRAO })}
                        disabled={!cfg.grupos.simbolos || cfg.simbolos === SIMBOLOS_PADRAO}
                      >
                        Restaurar
                      </Button>
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            {GRUPOS_LISTA.map((g) => (
              <Grid item xs={12} sm={6} md={3} key={g}>
                <CampoMinimo
                  rotulo={ROTULO_MINIMO[g]}
                  valor={cfg.minimos[g]}
                  desativado={!cfg.grupos[g]}
                  onChange={(n) => mudar({ minimos: { ...cfg.minimos, [g]: n } })}
                />
              </Grid>
            ))}
          </Grid>
        </Box>
      </Collapse>
    </>
  );
};

export const OpcoesFrase = ({ cfg, mudar }: Mudar<ConfigFrase>) => (
  <>
    <Deslizante
      id="rotulo-palavras"
      rotulo="Número de palavras"
      valor={cfg.palavras}
      min={PALAVRAS_MIN}
      max={PALAVRAS_MAX}
      onChange={(palavras) => mudar({ palavras })}
    />

    <Grid container spacing={2} mb={1}>
      <Grid item xs={12} md={4}>
        <TextField
          select
          fullWidth
          label="Separador"
          value={cfg.separador}
          onChange={(e) => mudar({ separador: e.target.value as Separador })}
        >
          {(Object.keys(SEPARADORES) as Separador[]).map((k) => (
            <MenuItem key={k} value={k}>
              {SEPARADORES[k].rotulo}
            </MenuItem>
          ))}
        </TextField>
      </Grid>
      <Grid item xs={12} md={4}>
        <TextField
          select
          fullWidth
          label="Número"
          value={cfg.numero}
          onChange={(e) => mudar({ numero: e.target.value as PosicaoNumero })}
        >
          {(Object.keys(POSICOES_NUMERO) as PosicaoNumero[]).map((k) => (
            <MenuItem key={k} value={k}>
              {POSICOES_NUMERO[k]}
            </MenuItem>
          ))}
        </TextField>
      </Grid>
      <Grid item xs={12} md={4}>
        <TextField
          select
          fullWidth
          label="Idioma das palavras"
          value={cfg.idioma}
          onChange={(e) => mudar({ idioma: e.target.value as Idioma })}
        >
          {(Object.keys(IDIOMAS) as Idioma[]).map((k) => (
            <MenuItem key={k} value={k}>
              {IDIOMAS[k].rotulo} ({IDIOMAS[k].palavras.length} palavras)
            </MenuItem>
          ))}
        </TextField>
      </Grid>
    </Grid>

    <CaixaOpcao
      marcada={cfg.capitalizar}
      onChange={() => mudar({ capitalizar: !cfg.capitalizar })}
      rotulo="Iniciais maiúsculas"
      exemplo="Cavalo-Nuvem-Ferro"
    />
  </>
);

export const OpcoesPronunciavel = ({ cfg, mudar }: Mudar<ConfigPronunciavel>) => (
  <>
    <Typography color="text.secondary" mb={2}>
      Alterna consoantes e vogais, como bako-mite-zuro. Fácil de ler, ditar e digitar no celular.
    </Typography>
    <Deslizante
      id="rotulo-letras"
      rotulo="Quantidade de letras"
      valor={cfg.tamanho}
      min={PRON_MIN}
      max={PRON_MAX}
      onChange={(tamanho) => mudar({ tamanho })}
    />
    <Grid container>
      <Grid item xs={12} sm={4}>
        <CaixaOpcao
          marcada={cfg.blocos}
          onChange={() => mudar({ blocos: !cfg.blocos })}
          rotulo="Separar em blocos"
          exemplo="bako-mite-zuro"
        />
      </Grid>
      <Grid item xs={12} sm={4}>
        <CaixaOpcao
          marcada={cfg.misturarMaiusculas}
          onChange={() => mudar({ misturarMaiusculas: !cfg.misturarMaiusculas })}
          rotulo="Misturar maiúsculas"
          exemplo="bAkO-MitE"
        />
      </Grid>
      <Grid item xs={12} sm={4}>
        <CaixaOpcao
          marcada={cfg.comNumero}
          onChange={() => mudar({ comNumero: !cfg.comNumero })}
          rotulo="Adicionar número no final"
          exemplo="bako-mite-47"
        />
      </Grid>
    </Grid>
  </>
);

export const OpcoesPin = ({ cfg, mudar }: Mudar<ConfigPin>) => (
  <>
    <Typography color="text.secondary" mb={2}>
      Um PIN é curto por natureza. Use só onde o site ou o aparelho pedir apenas números.
    </Typography>
    <Deslizante
      id="rotulo-digitos"
      rotulo="Quantidade de dígitos"
      valor={cfg.tamanho}
      min={PIN_MIN}
      max={PIN_MAX}
      onChange={(tamanho) => mudar({ tamanho })}
    />
    <CaixaOpcao
      marcada={cfg.evitarPadroes}
      onChange={() => mudar({ evitarPadroes: !cfg.evitarPadroes })}
      rotulo="Evitar sequências e repetições"
      exemplo="evita 1234, 4321 e 0000"
    />
  </>
);
