import { useEffect, useRef, useState } from 'react';
import { Alert, Box, Button, Typography } from '@mui/material';
import { ShieldCheck } from 'lucide-react';
import { FalhaConsulta, MotivoFalha, verificarVazamento } from 'src/lib/vazamento';

interface Props {
  senha: string;
  principal?: boolean;
  desativado?: boolean;
}

type Estado =
  | { fase: 'parado' }
  | { fase: 'consultando' }
  | { fase: 'achou'; vezes: number }
  | { fase: 'limpa' }
  | { fase: 'falhou'; motivo: MotivoFalha };

const MENSAGEM_FALHA: Record<MotivoFalha, string> = {
  'sem-suporte': 'Este navegador só faz a consulta em páginas seguras (HTTPS ou localhost).',
  rede: 'Não foi possível consultar o serviço. Verifique a conexão e tente de novo.',
  servico: 'O serviço não respondeu direito. Tente de novo daqui a pouco.',
  resposta: 'A resposta do serviço veio em formato inesperado, então não dá para dizer se a senha vazou. Tente de novo em outra rede.',
};

// Consulta opcional ao Have I Been Pwned. Só os 5 primeiros caracteres do hash saem do navegador.
const VerificarVazamento = ({ senha, principal, desativado }: Props) => {
  const [estado, setEstado] = useState<Estado>({ fase: 'parado' });
  const consulta = useRef<AbortController | null>(null);

  // Uma senha nova cancela a consulta em andamento e invalida o resultado anterior: sem isso, a resposta
  // da senha antiga apareceria como se fosse da nova.
  useEffect(() => {
    consulta.current?.abort();
    consulta.current = null;
    setEstado({ fase: 'parado' });
  }, [senha]);

  useEffect(() => () => consulta.current?.abort(), []);

  const verificar = async () => {
    consulta.current?.abort();
    const controle = new AbortController();
    consulta.current = controle;
    setEstado({ fase: 'consultando' });
    try {
      const vezes = await verificarVazamento(senha, controle.signal);
      if (controle.signal.aborted) return;
      setEstado(vezes > 0 ? { fase: 'achou', vezes } : { fase: 'limpa' });
    } catch (e) {
      if (controle.signal.aborted) return;
      setEstado({ fase: 'falhou', motivo: e instanceof FalhaConsulta ? e.motivo : 'rede' });
    }
  };

  return (
    <Box>
      <Button
        variant="contained"
        color={principal ? 'primary' : 'inherit'}
        onClick={verificar}
        disabled={desativado || !senha || estado.fase === 'consultando'}
        startIcon={<ShieldCheck size={20} strokeWidth={1.75} />}
      >
        {estado.fase === 'consultando' ? 'Verificando...' : 'Verificar vazamento'}
      </Button>
      <Typography variant="caption" color="text.secondary" display="block" mt={1}>
        Consulta opcional ao Have I Been Pwned. Só os 5 primeiros caracteres do hash SHA-1 saem do
        navegador. A senha nunca é enviada.
      </Typography>
      <Box aria-live="polite">
        {estado.fase === 'achou' && (
          <Alert severity="error" variant="outlined" sx={{ mt: 1 }}>
            Esta senha apareceu {estado.vezes.toLocaleString('pt-BR')} vezes em vazamentos. Não use.
          </Alert>
        )}
        {estado.fase === 'limpa' && (
          <Alert severity="success" variant="outlined" sx={{ mt: 1 }}>
            Não encontrada em vazamentos conhecidos. Isso não garante que seja forte.
          </Alert>
        )}
        {estado.fase === 'falhou' && (
          <Alert severity="warning" variant="outlined" sx={{ mt: 1 }}>
            {MENSAGEM_FALHA[estado.motivo]}
          </Alert>
        )}
      </Box>
    </Box>
  );
};

export default VerificarVazamento;
