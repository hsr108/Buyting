import { createTheme } from '@mui/material/styles';
import componentStyles from './componentStyles';

const display = '"Bricolage Grotesque", "Figtree", system-ui, sans-serif';
const heading = { fontFamily: display, fontWeight: 700, letterSpacing: '-0.02em' };

const theme = createTheme({
  palette: {
    primary: { main: '#15202b' },
    secondary: { main: '#ff9f1c', contrastText: '#15202b' },
    success: { main: '#0f7146' },
    warning: { main: '#855600' },
    error: { main: '#b3261e' },
    info: { main: '#2b6196' },
    text: { primary: '#15202b', secondary: '#52606d' },
    divider: '#dfe3e8',
    background: { default: '#f3f4f7', paper: '#ffffff' },
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: '"Figtree", system-ui, sans-serif',
    h1: { ...heading, fontSize: '2rem', fontWeight: 800 },
    h2: { ...heading, fontSize: '1.2rem' },
    h3: { ...heading, fontSize: '1rem' },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: componentStyles,
});

export default theme;
