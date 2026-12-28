import { useState } from 'react';
import useApi from './useApi';

// Loads one page of a list. A changed filter goes back to the first page.
export default function usePagedList(url, filters = {}) {
  const filterKey = JSON.stringify(filters);
  const [position, setPosition] = useState({ filterKey, page: 0 });
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const page = position.filterKey === filterKey ? position.page : 0;
  const request = useApi(url, { ...filters, page: page + 1, limit: rowsPerPage });

  const pagination = {
    page,
    rowsPerPage,
    count: request.data?.pagination?.total || 0,
    onPageChange: (event, next) => setPosition({ filterKey, page: next }),
    onRowsPerPageChange: (event) => {
      setRowsPerPage(Number(event.target.value));
      setPosition({ filterKey, page: 0 });
    },
  };

  return { ...request, pagination };
}
