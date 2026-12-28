const componentStyles = {
  MuiPaper: {
    defaultProps: { elevation: 0 },
    styleOverrides: { outlined: { borderRadius: 22 } },
  },
  MuiButton: {
    defaultProps: { disableElevation: true },
    styleOverrides: { root: { borderRadius: 999, minHeight: 42, paddingInline: 20 } },
  },
  MuiTextField: { defaultProps: { fullWidth: true, size: 'small' } },
  MuiChip: { styleOverrides: { root: { fontWeight: 600 } } },
  MuiTableCell: { styleOverrides: { head: { fontWeight: 600, color: '#52606d' } } },
  MuiDialog: { styleOverrides: { paper: { borderRadius: 24, padding: 8 } } },
};

export default componentStyles;
