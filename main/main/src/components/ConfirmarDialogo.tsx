import { ReactNode } from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';

interface Props {
  aberto: boolean;
  titulo: string;
  children: ReactNode;
  rotuloConfirmar: string;
  perigo?: boolean;
  onConfirmar: () => void;
  onCancelar: () => void;
}

// Pede confirmação antes de uma ação que não dá para desfazer. Apagar usa o botão de perigo (borda vermelha).
const ConfirmarDialogo = ({ aberto, titulo, children, rotuloConfirmar, perigo, onConfirmar, onCancelar }: Props) => (
  <Dialog open={aberto} onClose={onCancelar} maxWidth="xs" fullWidth>
    <DialogTitle>{titulo}</DialogTitle>
    <DialogContent>{children}</DialogContent>
    <DialogActions sx={{ px: 3, pb: 2 }}>
      <Button color="inherit" onClick={onCancelar}>
        Cancelar
      </Button>
      {perigo ? (
        <Button variant="outlined" color="error" onClick={onConfirmar}>
          {rotuloConfirmar}
        </Button>
      ) : (
        <Button variant="contained" color="primary" onClick={onConfirmar}>
          {rotuloConfirmar}
        </Button>
      )}
    </DialogActions>
  </Dialog>
);

export default ConfirmarDialogo;
