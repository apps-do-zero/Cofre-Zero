import { AppBar, Box, IconButton, Toolbar, Typography } from '@mui/material';
import { Moon, Sun } from 'lucide-react';
import { alturaBarraTopo } from 'src/theme/tema';
import Logo from './Logo';

type Props = { escuro: boolean; onAlternarTema: () => void };

const Header = ({ escuro, onAlternarTema }: Props) => (
  <AppBar
    position="sticky"
    color="default"
    sx={{
      height: alturaBarraTopo,
      justifyContent: 'center',
      boxShadow: 'none',
      bgcolor: 'background.paper',
      borderBottom: 1,
      borderColor: 'divider',
    }}
  >
    <Toolbar sx={{ minHeight: `${alturaBarraTopo}px !important`, color: 'text.secondary' }}>
      <Logo />
      <Box flexGrow={1} />
      <IconButton
        color="inherit"
        aria-label={escuro ? 'Usar tema claro' : 'Usar tema escuro'}
        onClick={onAlternarTema}
      >
        {escuro ? <Sun size={20} strokeWidth={1.75} /> : <Moon size={20} strokeWidth={1.75} />}
      </IconButton>
      <Typography
        variant="body2"
        color="text.secondary"
        noWrap
        sx={{ pl: 2, display: { xs: 'none', sm: 'block' } }}
      >
        por apps do{' '}
        <Box component="span" sx={{ color: 'primary.main' }}>
          zero_
        </Box>
      </Typography>
    </Toolbar>
  </AppBar>
);

export default Header;
