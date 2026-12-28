import { LinearProgress, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow } from '@mui/material';

// columns: [{ label, align, render(row) }]
export default function DataTable({ label, columns, rows, loading, emptyText, pagination }) {
  return (
    <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
      <LinearProgress sx={{ visibility: loading ? 'visible' : 'hidden' }} />
      <TableContainer>
        <Table aria-label={label} sx={{ minWidth: columns.length * 130 }}>
          <TableHead>
            <TableRow>
              {columns.map((column) => (
                <TableCell key={column.label} align={column.align}>
                  {column.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row._id} hover>
                {columns.map((column) => (
                  <TableCell key={column.label} align={column.align}>
                    {column.render(row)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
            {!loading && rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={columns.length} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                  {emptyText}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
      {pagination && <TablePagination component="div" rowsPerPageOptions={[10, 25, 50]} {...pagination} />}
    </Paper>
  );
}
