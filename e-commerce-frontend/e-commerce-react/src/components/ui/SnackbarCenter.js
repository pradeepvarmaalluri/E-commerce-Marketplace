import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Snackbar, Alert, Slide, Box } from '@mui/material';
import { hideSnackbar } from '../../store/slices/uiSlice';

function SlideUp(props) {
  return <Slide {...props} direction="up" />;
}

const SnackbarCenter = () => {
  const dispatch = useDispatch();
  const { isOpen, message, severity } = useSelector((s) => s.ui.snackbar);

  useEffect(() => {
    if (!isOpen) return;
    const t = setTimeout(() => dispatch(hideSnackbar()), 2500);
    return () => clearTimeout(t);
  }, [isOpen, dispatch]);

  return (
    <Snackbar
      open={isOpen}
      onClose={() => dispatch(hideSnackbar())}
      TransitionComponent={SlideUp}
      anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
    >
      <Box>
        <Alert severity={severity} variant="filled" sx={{ borderRadius: 5 }}>
          {message}
        </Alert>
      </Box>
    </Snackbar>
  );
};

export default SnackbarCenter;


