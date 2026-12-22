import { FC } from 'react';
import { Link } from 'react-router-dom';
import { Box, Typography } from '@mui/material';
import { nomeApp } from 'src/theme/tema';

// Marca do app: "</>" e "<Nome> Zero_" com os símbolos em verde.
const Logo: FC = () => {
  return (
    <Link
      to="/"
      aria-label={nomeApp}
      style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}
    >
      <Typography component="span" variant="h6" color="primary">
        {'</>'}
      </Typography>
      <Typography component="span" variant="h6" color="text.primary" noWrap>
        {nomeApp}
        <Box component="span" sx={{ color: 'primary.main' }}>
          _
        </Box>
      </Typography>
    </Link>
  );
};

export default Logo;
