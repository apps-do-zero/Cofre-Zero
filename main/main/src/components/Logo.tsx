import { Box, Typography } from '@mui/material';
import { nomeApp } from 'src/theme/tema';

// Marca do app: "</>" e "<Nome> Zero_" com os símbolos em verde.
const Logo = () => (
  <Box aria-label={nomeApp} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
    <Typography component="span" variant="h6" color="primary">
      {'</>'}
    </Typography>
    <Typography component="span" variant="h6" color="text.primary" noWrap>
      {nomeApp}
      <Box component="span" sx={{ color: 'primary.main' }}>
        _
      </Box>
    </Typography>
  </Box>
);

export default Logo;
