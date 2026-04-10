import React, { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Avatar,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Typography,
  Box,
  Tooltip,
} from '@mui/material';
import {
  MoreVert as MoreVertIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Visibility as ViewIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';

const StyledTableContainer = styled(TableContainer)(({ theme }) => ({
  backgroundColor: '#fff',
  borderRadius: '4px',
  border: '1px solid #e0e0e0',
  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
  overflow: 'hidden',
}));

const StyledTable = styled(Table)(({ theme }) => ({
  '& .MuiTableHead-root': {
    backgroundColor: '#f8f9fa',
    '& .MuiTableCell-root': {
      fontWeight: 700,
      color: '#333',
      fontSize: '14px',
      padding: '16px',
      borderBottom: '2px solid #e0e0e0',
    },
  },
  '& .MuiTableBody-root': {
    '& .MuiTableRow-root': {
      transition: '0.2s ease',
      '&:hover': {
        backgroundColor: '#f8f9fa',
      },
      '& .MuiTableCell-root': {
        padding: '16px',
        borderBottom: '1px solid #e0e0e0',
        color: '#333',
        fontSize: '14px',
      },
    },
  },
}));

const UserAvatar = styled(Avatar)(({ theme }) => ({
  width: 40,
  height: 40,
  backgroundColor: '#fc8019',
  color: 'white',
  fontWeight: 700,
  fontSize: '16px',
}));

const ProductAvatar = styled(Avatar)(({ theme }) => ({
  width: 40,
  height: 40,
  borderRadius: '4px',
  backgroundColor: '#f5f5f5',
}));

const StatusChip = styled(Chip)(({ theme, status }) => ({
  fontWeight: 600,
  fontSize: '12px',
  height: 24,
  cursor: 'pointer',
  ...(status === 'active' && {
    backgroundColor: '#4caf50',
    color: 'white',
  }),
  ...(status === 'inactive' && {
    backgroundColor: '#9e9e9e',
    color: 'white',
  }),
}));

const RoleChip = styled(Chip)(({ theme, role }) => ({
  fontWeight: 600,
  fontSize: '12px',
  height: 24,
  textTransform: 'uppercase',
  ...(role === 'admin' && {
    backgroundColor: '#f44336',
    color: 'white',
  }),
  ...(role === 'seller' && {
    backgroundColor: '#2196f3',
    color: 'white',
  }),
  ...(role === 'buyer' && {
    backgroundColor: '#4caf50',
    color: 'white',
  }),
}));

const ActionButton = styled(IconButton)(({ theme }) => ({
  color: '#666',
  padding: '8px',
  '&:hover': {
    backgroundColor: '#f5f5f5',
  },
}));

const ContactInfo = ({ email, phone }) => (
  <Box>
    {email && (
      <Box display="flex" alignItems="center" gap={1} mb={0.5}>
        <EmailIcon sx={{ fontSize: 16, color: '#666' }} />
        <Typography variant="body2" sx={{ color: '#333', fontSize: '13px' }}>
          {email}
        </Typography>
      </Box>
    )}
    {phone && (
      <Box display="flex" alignItems="center" gap={1}>
        <PhoneIcon sx={{ fontSize: 16, color: '#666' }} />
        <Typography variant="body2" sx={{ color: '#666', fontSize: '13px' }}>
          {phone}
        </Typography>
      </Box>
    )}
  </Box>
);

const ActionMenu = ({ onView, onEdit, onDelete, extraActions, ...props }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  const handleClick = (event) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleAction = (action) => {
    action();
    handleClose();
  };

  return (
    <>
      <ActionButton onClick={handleClick} {...props}>
        <MoreVertIcon />
      </ActionButton>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        onClick={(e) => e.stopPropagation()}
        PaperProps={{
          sx: {
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.15)',
            borderRadius: '8px',
            minWidth: 160,
          },
        }}
      >
        {onView && (
          <MenuItem
            onClick={(e) => { e.stopPropagation(); handleAction(onView); }}
            sx={{
              color: '#2196f3',
              '&:hover': { backgroundColor: '#e3f2fd' },
            }}
          >
            <ViewIcon sx={{ mr: 1, fontSize: 18 }} />
            View
          </MenuItem>
        )}
        {onEdit && (
          <MenuItem
            onClick={(e) => { e.stopPropagation(); handleAction(onEdit); }}
            sx={{
              color: '#ff9800',
              '&:hover': { backgroundColor: '#fff3e0' },
            }}
          >
            <EditIcon sx={{ mr: 1, fontSize: 18 }} />
            Edit
          </MenuItem>
        )}
        {onDelete && (
          <MenuItem
            onClick={(e) => { e.stopPropagation(); handleAction(onDelete); }}
            sx={{
              color: '#f44336',
              '&:hover': { backgroundColor: '#ffebee' },
            }}
          >
            <DeleteIcon sx={{ mr: 1, fontSize: 18 }} />
            Delete
          </MenuItem>
        )}
        {Array.isArray(extraActions) && extraActions.map((action, idx) => (
          <MenuItem
            key={idx}
            onClick={(e) => { e.stopPropagation(); handleAction(action.onClick); }}
            sx={{
              color: action.color || '#333',
              '&:hover': { backgroundColor: action.hoverBg || '#f5f5f5' },
            }}
          >
            {action.icon && <Box sx={{ mr: 1, display: 'flex', alignItems: 'center' }}>{action.icon}</Box>}
            {action.label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};

const DashboardTable = ({
  columns = [],
  data = [],
  onRowClick,
  loading = false,
  ...props
}) => {
  // Helper function to get nested field values
  const getNestedValue = (obj, path) => {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  };

  const renderCellContent = (column, row, value) => {
    switch (column.type) {
      case 'avatar':
        return (
          <Box display="flex" alignItems="center" gap={2}>
            <UserAvatar>
              {value?.charAt(0)?.toUpperCase() || 'U'}
            </UserAvatar>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: '#333' }}>
                {value || 'No Name'}
              </Typography>
            </Box>
          </Box>
        );

      case 'product':
        return (
          <Box display="flex" alignItems="center" gap={2}>
            <ProductAvatar
              src={row.imageUrls?.[0]}
              alt={value}
              variant="square"
            >
              {value?.charAt(0)?.toUpperCase() || 'P'}
            </ProductAvatar>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: '#333' }}>
                {value || 'No Name'}
              </Typography>
              {row.brand && (
                <Typography variant="caption" sx={{ color: '#666', fontSize: '12px' }}>
                  {row.brand}
                </Typography>
              )}
            </Box>
          </Box>
        );

      case 'contact':
        return (
          <ContactInfo email={row.email} phone={row.phone} />
        );

      case 'status':
        // Handle return request status
        if (value === 'REQUESTED' || value === 'APPROVED' || value === 'REJECTED' || value === 'PROCESSED') {
          const getStatusColor = (status) => {
            switch (status) {
              case 'REQUESTED': return 'warning';
              case 'APPROVED': return 'info';
              case 'REJECTED': return 'error';
              case 'PROCESSED': return 'success';
              default: return 'default';
            }
          };
          
          return (
            <Chip
              label={value}
              color={getStatusColor(value)}
              size="small"
              sx={{ fontWeight: 600 }}
            />
          );
        }
        
        // Default status handling
        return (
          <Box onClick={column.onToggle ? () => column.onToggle(row) : undefined}>
            <StatusChip
              label={value ? 'Active' : 'Inactive'}
              status={value ? 'active' : 'inactive'}
              size="small"
            />
          </Box>
        );

      case 'role':
        return (
          <RoleChip
            label={value || 'Buyer'}
            role={value?.toLowerCase() || 'buyer'}
            size="small"
          />
        );

      case 'category':
        return (
          <Chip
            label={value || 'Uncategorized'}
            size="small"
            variant="outlined"
            sx={{
              fontSize: '12px',
              height: 24,
              borderColor: '#e0e0e0',
              color: '#666',
            }}
          />
        );

      case 'category-info':
        return (
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 700, color: '#333' }}>
              {value || 'No Name'}
            </Typography>
            {row.description && (
              <Typography variant="caption" sx={{ color: '#666', fontSize: '12px' }}>
                {row.description}
              </Typography>
            )}
          </Box>
        );

      case 'category-status':
        return (
          <StatusChip
            label={value ? 'Active' : 'Inactive'}
            status={value ? 'active' : 'inactive'}
            size="small"
          />
        );

      case 'parent-category':
        return (
          <Typography variant="body2" sx={{ color: '#666', fontSize: '13px' }}>
            {value || 'Root Category'}
          </Typography>
        );

      case 'stock':
        const stockValue = value || 0;
        const stockColor = stockValue > 10 ? '#4caf50' : stockValue > 0 ? '#ff9800' : '#f44336';
        return (
          <Typography variant="body2" sx={{ fontWeight: 600, color: stockColor }}>
            {stockValue} units
          </Typography>
        );

      case 'actions':
        return (
          <ActionMenu
            onView={column.onView ? () => column.onView(row) : null}
            onEdit={column.onEdit ? () => column.onEdit(row) : null}
            onDelete={column.onDelete ? () => column.onDelete(row) : null}
            extraActions={column.extraActions ? column.extraActions(row) : null}
          />
        );

      case 'price':
        return (
          <Typography variant="body2" sx={{ fontWeight: 600, color: '#333' }}>
            ₹{value || 0}
          </Typography>
        );

      case 'date':
        return (
          <Typography variant="body2" sx={{ color: '#666', fontSize: '13px' }}>
            {value ? new Date(value).toLocaleDateString() : '-'}
          </Typography>
        );

      case 'number':
        return (
          <Typography variant="body2" sx={{ fontWeight: 600, color: '#333' }}>
            {value && value > 0 ? value : '-'}
          </Typography>
        );

      case 'discount-value':
        return (
          <Typography variant="body2" sx={{ fontWeight: 600, color: '#333' }}>
            {value ? `${value}%` : '-'}
          </Typography>
        );

      case 'discount-type':
        return (
          <Chip
            label={value || 'Unknown'}
            size="small"
            variant="outlined"
            sx={{
              fontSize: '12px',
              height: 24,
              borderColor: value === 'PERCENTAGE' ? '#4caf50' : '#2196f3',
              color: value === 'PERCENTAGE' ? '#4caf50' : '#2196f3',
            }}
          />
        );

      case 'order-items':
        return (
          <Typography variant="body2" sx={{ fontWeight: 600, color: '#333' }}>
            {Array.isArray(value) ? value.length : 0} items
          </Typography>
        );

      default:
        // Handle arrays and objects properly
        if (Array.isArray(value)) {
          return (
            <Typography variant="body2" sx={{ color: '#333' }}>
              {value.length} items
            </Typography>
          );
        }
        if (typeof value === 'object' && value !== null) {
          return (
            <Typography variant="body2" sx={{ color: '#333' }}>
              {JSON.stringify(value)}
            </Typography>
          );
        }
        return (
          <Typography variant="body2" sx={{ color: '#333' }}>
            {value || '-'}
          </Typography>
        );
    }
  };

  if (loading) {
    return (
      <StyledTableContainer component={Paper} elevation={0}>
        <Box display="flex" justifyContent="center" alignItems="center" py={8}>
          <div className="ds-spinner-lg" />
        </Box>
      </StyledTableContainer>
    );
  }

  return (
    <StyledTableContainer component={Paper} elevation={0}>
      <StyledTable {...props}>
        <TableHead>
          <TableRow>
            {columns.map((column, index) => (
              <TableCell key={index} align={column.align || 'left'}>
                {column.label}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {data.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length} align="center" sx={{ py: 8 }}>
                <Typography variant="body2" color="#666">
                  No data available
                </Typography>
              </TableCell>
            </TableRow>
          ) : (
            data.map((row, rowIndex) => (
              <TableRow
                key={rowIndex}
                hover
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                sx={{ cursor: onRowClick ? 'pointer' : 'default' }}
              >
                {columns.map((column, colIndex) => (
                  <TableCell key={colIndex} align={column.align || 'left'}>
                    {renderCellContent(column, row, getNestedValue(row, column.field))}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </StyledTable>
    </StyledTableContainer>
  );
};

export default DashboardTable;
