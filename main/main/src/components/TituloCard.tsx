import { Box, Typography } from '@mui/material';
import { ReactNode } from 'react';

// Título de card do padrão "apps do zero": termina com "_" em verde.
const TituloCard = ({ children, mb = 2 }: { children: ReactNode; mb?: number }) => (
  <Typography variant="h5" mb={mb}>
    {children}
    <Box component="span" sx={{ color: 'primary.main' }}>
      _
    </Box>
  </Typography>
);

export default TituloCard;
