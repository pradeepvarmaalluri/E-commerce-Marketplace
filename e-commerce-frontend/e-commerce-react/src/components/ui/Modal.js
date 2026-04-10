import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Typography,
  Box,
  Slide,
} from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
import { styled } from '@mui/material/styles';
import Button from './Button';

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const StyledDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiDialog-paper': {
    borderRadius: 'var(--radius-sm)',
    maxHeight: '90vh',
    backgroundColor: 'var(--background-color)',
    border: '1px solid var(--border-color)',
    boxShadow: 'var(--shadow-xl)',
  },
  
  '& .MuiBackdrop-root': {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    backdropFilter: 'blur(4px)',
  },
}));

const StyledDialogTitle = styled(DialogTitle)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: 'var(--space-lg)',
  borderBottom: '1px solid var(--border-color)',
  position: 'sticky',
  top: 0,
  backgroundColor: 'var(--background-color)',
  zIndex: 1,
  
  '& .MuiTypography-root': {
    fontWeight: 'var(--font-weight-bold)',
    fontSize: '1.25rem',
    color: 'var(--text-primary)',
  },
}));

const StyledDialogContent = styled(DialogContent)(({ theme }) => ({
  padding: 'var(--space-lg)',
  overflow: 'auto',
  maxHeight: '60vh',
  backgroundColor: 'var(--background-color)',
  
  '&::-webkit-scrollbar': {
    width: '6px',
  },
  
  '&::-webkit-scrollbar-track': {
    backgroundColor: 'var(--surface-color)',
  },
  
  '&::-webkit-scrollbar-thumb': {
    backgroundColor: 'var(--border-color)',
    borderRadius: 'var(--radius-sm)',
  },
}));

const StyledDialogActions = styled(DialogActions)(({ theme }) => ({
  padding: 'var(--space-lg)',
  borderTop: '1px solid var(--border-color)',
  position: 'sticky',
  bottom: 0,
  backgroundColor: 'var(--background-color)',
  zIndex: 1,
  gap: 'var(--space-sm)',
  justifyContent: 'flex-end',
}));

const StyledCloseButton = styled(IconButton)(({ theme }) => ({
  color: 'var(--text-secondary)',
  padding: 'var(--space-xs)',
  transition: 'var(--transition-fast)',
  
  '&:hover': {
    backgroundColor: 'var(--surface-color)',
    color: 'var(--text-primary)',
  },
}));

const Modal = ({
  open,
  onClose,
  title,
  children,
  actions,
  maxWidth = 'sm',
  fullWidth = true,
  disableBackdropClick = false,
  ...props
}) => {
  const handleBackdropClick = (event) => {
    if (!disableBackdropClick && onClose) {
      onClose(event, 'backdropClick');
    }
  };

  return (
    <StyledDialog
      open={open}
      onClose={handleBackdropClick}
      maxWidth={maxWidth}
      fullWidth={fullWidth}
      TransitionComponent={Transition}
      {...props}
    >
      {title && (
        <StyledDialogTitle>
          <Typography variant="h6" component="div">
            {title}
          </Typography>
          <StyledCloseButton
            aria-label="close"
            onClick={onClose}
          >
            <CloseIcon />
          </StyledCloseButton>
        </StyledDialogTitle>
      )}
      
      <StyledDialogContent>
        {children}
      </StyledDialogContent>
      
      {actions && (
        <StyledDialogActions>
          {actions}
        </StyledDialogActions>
      )}
    </StyledDialog>
  );
};

// Confirmation Modal
const ConfirmationModal = ({
  open,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  confirmColor = 'primary',
  ...props
}) => {
  const actions = (
    <>
      <Button variant="outlined" onClick={onClose}>
        {cancelText}
      </Button>
      <Button 
        variant="contained" 
        color={confirmColor}
        onClick={onConfirm}
      >
        {confirmText}
      </Button>
    </>
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      actions={actions}
      maxWidth="xs"
      {...props}
    >
      <Typography variant="body1" color="var(--text-secondary)">
        {message}
      </Typography>
    </Modal>
  );
};

export { Modal, ConfirmationModal };
export default Modal;
