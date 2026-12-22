import { useState } from 'react';
import { IconButton, InputAdornment, TextField, TextFieldProps, Tooltip } from '@mui/material';
import { Eye, EyeOff } from 'lucide-react';

type Props = Omit<TextFieldProps, 'type' | 'variant'>;

// Campo de senha com botão para mostrar ou ocultar o que foi digitado.
const CampoSenha = ({ InputProps, ...resto }: Props) => {
  const [visivel, setVisivel] = useState(false);
  const rotulo = visivel ? 'Ocultar senha' : 'Mostrar senha';
  return (
    <TextField
      {...resto}
      type={visivel ? 'text' : 'password'}
      InputProps={{
        ...InputProps,
        endAdornment: (
          <InputAdornment position="end">
            {InputProps?.endAdornment}
            <Tooltip title={rotulo}>
              <IconButton aria-label={rotulo} onClick={() => setVisivel((v) => !v)} edge="end">
                {visivel ? <EyeOff size={20} strokeWidth={1.75} /> : <Eye size={20} strokeWidth={1.75} />}
              </IconButton>
            </Tooltip>
          </InputAdornment>
        ),
      }}
    />
  );
};

export default CampoSenha;
