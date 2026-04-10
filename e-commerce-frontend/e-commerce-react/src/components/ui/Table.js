import React from 'react';
import { 
  Table as MuiTable, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow, 
  Paper,
  TablePagination,
  TableSortLabel
} from '@mui/material';
import { styled } from '@mui/material/styles';

const StyledTableContainer = styled(TableContainer)(({ theme }) => ({
  borderRadius: 'var(--radius-sm)',
  backgroundColor: 'var(--background-color)',
  border: '1px solid var(--border-color)',
  boxShadow: 'var(--shadow-sm)',
  overflow: 'hidden',
}));

const StyledTable = styled(MuiTable)(({ theme }) => ({
  '& .MuiTableHead-root': {
    backgroundColor: 'var(--surface-color)',
    borderBottom: '2px solid var(--border-color)',
  },
  
  '& .MuiTableHead-root .MuiTableCell-root': {
    fontWeight: 'var(--font-weight-bold)',
    color: 'var(--text-primary)',
    fontSize: '0.875rem',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    padding: 'var(--space-md)',
    borderBottom: 'none',
  },
  
  '& .MuiTableBody-root .MuiTableRow-root': {
    transition: 'var(--transition-fast)',
    '&:hover': {
      backgroundColor: 'var(--surface-color)',
    },
    
    '&:nth-of-type(even)': {
      backgroundColor: 'rgba(0, 0, 0, 0.02)',
    },
  },
  
  '& .MuiTableBody-root .MuiTableCell-root': {
    padding: 'var(--space-md)',
    borderBottom: '1px solid var(--border-light)',
    color: 'var(--text-primary)',
    fontSize: '0.875rem',
  },
}));

const StyledTableSortLabel = styled(TableSortLabel)(({ theme }) => ({
  '&.MuiTableSortLabel-root': {
    color: 'var(--text-primary)',
    fontWeight: 'var(--font-weight-bold)',
    
    '&:hover': {
      color: 'var(--primary-color)',
    },
    
    '&.Mui-active': {
      color: 'var(--primary-color)',
    },
    
    '& .MuiTableSortLabel-icon': {
      color: 'var(--text-secondary)',
    },
  },
}));

const StyledTablePagination = styled(TablePagination)(({ theme }) => ({
  borderTop: '1px solid var(--border-color)',
  backgroundColor: 'var(--surface-color)',
  
  '& .MuiTablePagination-toolbar': {
    padding: 'var(--space-sm) var(--space-md)',
  },
  
  '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': {
    color: 'var(--text-secondary)',
    fontSize: '0.875rem',
  },
  
  '& .MuiIconButton-root': {
    color: 'var(--text-secondary)',
    
    '&:hover': {
      backgroundColor: 'var(--primary-color)',
      color: 'white',
    },
    
    '&.Mui-disabled': {
      color: 'var(--text-muted)',
    },
  },
}));

const Table = ({ 
  children, 
  stickyHeader = false,
  ...props 
}) => {
  return (
    <StyledTableContainer component={Paper} elevation={0}>
      <StyledTable stickyHeader={stickyHeader} {...props}>
        {children}
      </StyledTable>
    </StyledTableContainer>
  );
};

const TableHeader = ({ children, ...props }) => {
  return <TableHead {...props}>{children}</TableHead>;
};

const TableBody = ({ children, ...props }) => {
  return <TableBody {...props}>{children}</TableBody>;
};

const TableRow = ({ children, hover = true, ...props }) => {
  return <TableRow hover={hover} {...props}>{children}</TableRow>;
};

const TableCell = ({ 
  children, 
  align = 'left',
  sortable = false,
  sortDirection = false,
  onSort = null,
  ...props 
}) => {
  if (sortable && onSort) {
    return (
      <TableCell align={align} {...props}>
        <StyledTableSortLabel
          active={sortDirection !== false}
          direction={sortDirection || 'asc'}
          onClick={onSort}
        >
          {children}
        </StyledTableSortLabel>
      </TableCell>
    );
  }
  
  return (
    <TableCell align={align} {...props}>
      {children}
    </TableCell>
  );
};

const TablePaginationComponent = ({ 
  count,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
  ...props 
}) => {
  return (
    <StyledTablePagination
      component="div"
      count={count}
      page={page}
      rowsPerPage={rowsPerPage}
      onPageChange={onPageChange}
      onRowsPerPageChange={onRowsPerPageChange}
      rowsPerPageOptions={[5, 10, 25, 50]}
      {...props}
    />
  );
};

// Action buttons for table rows
const TableActionButton = ({ 
  children, 
  color = 'primary',
  onClick,
  ...props 
}) => {
  const getColorStyles = (color) => {
    switch (color) {
      case 'primary':
        return {
          color: 'var(--primary-color)',
          '&:hover': { backgroundColor: 'rgba(252, 128, 25, 0.1)' }
        };
      case 'success':
        return {
          color: 'var(--success-color)',
          '&:hover': { backgroundColor: 'rgba(46, 125, 50, 0.1)' }
        };
      case 'warning':
        return {
          color: 'var(--warning-color)',
          '&:hover': { backgroundColor: 'rgba(237, 108, 2, 0.1)' }
        };
      case 'error':
        return {
          color: 'var(--error-color)',
          '&:hover': { backgroundColor: 'rgba(211, 47, 47, 0.1)' }
        };
      default:
        return {
          color: 'var(--text-secondary)',
          '&:hover': { backgroundColor: 'var(--surface-color)' }
        };
    }
  };

  return (
    <TableCell 
      align="right"
      sx={{
        ...getColorStyles(color),
        padding: 'var(--space-xs)',
        '& .MuiIconButton-root': {
          padding: 'var(--space-xs)',
          transition: 'var(--transition-fast)',
        }
      }}
      {...props}
    >
      {children}
    </TableCell>
  );
};

export { 
  Table, 
  TableHeader, 
  TableBody, 
  TableRow, 
  TableCell, 
  TablePaginationComponent,
  TableActionButton 
};
export default Table;
