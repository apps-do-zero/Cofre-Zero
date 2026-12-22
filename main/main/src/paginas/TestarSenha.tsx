import { useMemo, useState } from 'react';
import { Box, Card, Divider, List, ListItem, Typography } from '@mui/material';
import CampoSenha from 'src/components/CampoSenha';
import MedidorForca from 'src/components/MedidorForca';
import TituloCard from 'src/components/TituloCard';
import VerificarVazamento from 'src/components/VerificarVazamento';
import { avaliarSenha } from 'src/lib/forca';

const TestarSenha = () => {
  const [senha, setSenha] = useState('');
  const av = useMemo(() => avaliarSenha(senha), [senha]);
  const vazia = senha === '';

  return (
    <Box sx={{ maxWidth: 960, mx: 'auto' }}>
      <Typography variant="h3" mb={1}>
        Testar senha
      </Typography>
      <Typography color="text.secondary" mb={3}>
        Veja a força de uma senha que você já usa. O que você digita fica só neste navegador.
      </Typography>

      <Card>
        <TituloCard>Sua senha</TituloCard>
        <CampoSenha
          fullWidth
          label="Senha para testar"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          autoComplete="off"
          helperText="Digite ou cole a senha. Nada é salvo."
          inputProps={{ spellCheck: false }}
        />

        <Box mt={3}>
          <MedidorForca nivel={av.nivel} bits={av.bits} desativado={vazia} />
          {!vazia && (
            <Typography variant="caption" color="text.secondary" display="block" mt={0.5}>
              É uma estimativa: supõe caracteres escolhidos ao acaso, com desconto para repetições,
              sequências e senhas comuns. Senhas que você inventou costumam ser mais fracas que isso.
            </Typography>
          )}
        </Box>

        {!vazia && av.avisos.length > 0 && (
          <Box mt={3}>
            <Typography variant="subtitle1">O que melhorar</Typography>
            <List dense disablePadding>
              {av.avisos.map((a) => (
                <ListItem key={a} disableGutters sx={{ color: 'text.secondary' }}>
                  {a}
                </ListItem>
              ))}
            </List>
          </Box>
        )}
        {!vazia && av.avisos.length === 0 && (
          <Typography color="text.secondary" mt={3}>
            Nenhum problema óbvio encontrado.
          </Typography>
        )}

        <Divider sx={{ my: 3 }} />
        <VerificarVazamento principal senha={senha} />
      </Card>
    </Box>
  );
};

export default TestarSenha;
