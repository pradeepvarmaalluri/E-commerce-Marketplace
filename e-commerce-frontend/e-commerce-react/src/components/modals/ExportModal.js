import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Box,
  Typography,
  CircularProgress,
  Alert
} from '@mui/material';
import { Download as DownloadIcon, Close as CloseIcon } from '@mui/icons-material';
import { orderAPI, productAPI, userAPI, paymentAPI } from '../../services/api';
import { showSnackbar } from '../../store/slices/uiSlice';
import { useDispatch } from 'react-redux';

// type: 'orders' | 'products' | 'users' | 'payments'
const ExportModal = ({ open, onClose, type = 'orders' }) => {
  const dispatch = useDispatch();
  const [exportFormat, setExportFormat] = useState('csv');
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState(null);

  const handleExport = async () => {
    setIsExporting(true);
    setError(null);

    try {
      let response;
      if (type === 'orders') {
        if (exportFormat === 'csv') {
          response = await orderAPI.exportOrdersToCsv();
        } else {
          response = await orderAPI.exportOrdersPdf();
        }
      } else if (type === 'products') {
        if (exportFormat === 'csv') {
          response = await productAPI.exportProductsCsv();
        } else {
          response = await productAPI.exportProductsPdf();
        }
      } else if (type === 'users') {
        if (exportFormat === 'csv') {
          response = await userAPI.exportUsersCsv();
        } else {
          response = await userAPI.exportUsersPdf();
        }
      } else if (type === 'payments') {
        // payments: PDF only
        response = await paymentAPI.exportPaymentsPdf();
      }

      // Create blob and download
      const blob = new Blob([response.data], { 
        type: exportFormat === 'csv' ? 'text/csv' : 'application/pdf' 
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const base = type === 'orders' ? 'orders' : type === 'products' ? 'products' : type === 'users' ? 'users' : 'payments';
      const ext = exportFormat === 'csv' ? 'csv' : 'pdf';
      link.download = `${base}_export.${ext}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      dispatch(showSnackbar({
        message: `${type[0].toUpperCase()}${type.slice(1)} exported successfully as ${exportFormat.toUpperCase()}`,
        severity: 'success'
      }));
      onClose();
    } catch (error) {
      console.error('Export error:', error);
      setError(error.response?.data?.message || 'Failed to export');
      dispatch(showSnackbar({
        message: 'Failed to export',
        severity: 'error'
      }));
    } finally {
      setIsExporting(false);
    }
  };

  const handleClose = () => {
    if (!isExporting) {
      setError(null);
      onClose();
    }
  };

  return (
    <Dialog 
      open={open} 
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: { borderRadius: 2 }
      }}
    >
      <DialogTitle sx={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        pb: 1
      }}>
        <Typography variant="h6" fontWeight={600}>
          {type === 'orders' ? 'Export Orders' : type === 'products' ? 'Export Products' : type === 'users' ? 'Export Users' : 'Export Payments'}
        </Typography>
        <Button
          onClick={handleClose}
          disabled={isExporting}
          sx={{ minWidth: 'auto', p: 1 }}
        >
          <CloseIcon />
        </Button>
      </DialogTitle>

      <DialogContent sx={{ pt: 2 }}>
        <Typography variant="body2" color="text.secondary" mb={3}>
          Choose the format for exporting your {type} data.
        </Typography>

        <FormControl component="fieldset" fullWidth>
          <FormLabel component="legend" sx={{ mb: 2, fontWeight: 600 }}>
            Export Format
          </FormLabel>
          <RadioGroup
            value={exportFormat}
            onChange={(e) => setExportFormat(e.target.value)}
            sx={{ gap: 1 }}
          >
            {type !== 'payments' && (
            <FormControlLabel
              value="csv"
              control={<Radio />}
              label={
                <Box>
                  <Typography variant="body1" fontWeight={500}>
                    CSV (Excel Compatible)
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Spreadsheet format, editable in Excel
                  </Typography>
                </Box>
              }
              sx={{ 
                alignItems: 'flex-start',
                '& .MuiFormControlLabel-label': { width: '100%' }
              }}
            />
            )}
            {(type === 'products' || type === 'orders' || type === 'users' || type === 'payments') && (
            <FormControlLabel
              value="pdf"
              control={<Radio />}
              label={
                <Box>
                  <Typography variant="body1" fontWeight={500}>
                    PDF Document
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Read-only format, suitable for reports
                  </Typography>
                </Box>
              }
              sx={{ 
                alignItems: 'flex-start',
                '& .MuiFormControlLabel-label': { width: '100%' }
              }}
            />
            )}
          </RadioGroup>
        </FormControl>

        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 3, pt: 2 }}>
        <Button
          onClick={handleClose}
          disabled={isExporting}
          sx={{ 
            textTransform: 'none',
            fontWeight: 600
          }}
        >
          Cancel
        </Button>
        <Button
          onClick={handleExport}
          disabled={isExporting}
          variant="contained"
          startIcon={isExporting ? <CircularProgress size={16} /> : <DownloadIcon />}
          sx={{ 
            textTransform: 'none',
            fontWeight: 600,
            minWidth: 120
          }}
        >
          {isExporting ? 'Exporting...' : 'Download'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ExportModal;
