import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  CircularProgress,
  Alert,
  Paper,
  Divider
} from '@mui/material';
import { 
  Download as DownloadIcon, 
  Close as CloseIcon,
  Upload as UploadIcon,
  Description as DescriptionIcon
} from '@mui/icons-material';
import { productAPI } from '../../services/api';
import { showSnackbar } from '../../store/slices/uiSlice';
import { useDispatch } from 'react-redux';

const ImportModal = ({ open, onClose, onImportSuccess }) => {
  const dispatch = useDispatch();
  const [selectedFile, setSelectedFile] = useState(null);
  const [isImporting, setIsImporting] = useState(false);
  const [isDownloadingTemplate, setIsDownloadingTemplate] = useState(false);
  const [error, setError] = useState(null);

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Validate file type
      if (!file.name.toLowerCase().endsWith('.csv')) {
        setError('Please select a CSV file');
        return;
      }
      setSelectedFile(file);
      setError(null);
    }
  };

  const handleDownloadTemplate = async () => {
    setIsDownloadingTemplate(true);
    try {
      const response = await productAPI.exportProductsTemplate();
      
      // Create blob and download
      const blob = new Blob([response.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'products_import_template.csv';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      dispatch(showSnackbar({
        message: 'Template downloaded successfully',
        severity: 'success'
      }));
    } catch (error) {
      console.error('Template download error:', error);
      dispatch(showSnackbar({
        message: 'Failed to download template',
        severity: 'error'
      }));
    } finally {
      setIsDownloadingTemplate(false);
    }
  };

  const handleImport = async () => {
    if (!selectedFile) {
      setError('Please select a file to import');
      return;
    }

    setIsImporting(true);
    setError(null);

    try {
      await productAPI.importProductsCsv(selectedFile);
      
      dispatch(showSnackbar({
        message: 'Products imported successfully',
        severity: 'success'
      }));
      
      // Call success callback to refresh data
      if (onImportSuccess) {
        onImportSuccess();
      }
      
      onClose();
    } catch (error) {
      console.error('Import error:', error);
      setError(error.response?.data?.message || 'Failed to import products');
      dispatch(showSnackbar({
        message: 'Failed to import products',
        severity: 'error'
      }));
    } finally {
      setIsImporting(false);
    }
  };

  const handleClose = () => {
    if (!isImporting && !isDownloadingTemplate) {
      setSelectedFile(null);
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
          Import Products
        </Typography>
        <Button
          onClick={handleClose}
          disabled={isImporting || isDownloadingTemplate}
          sx={{ minWidth: 'auto', p: 1 }}
        >
          <CloseIcon />
        </Button>
      </DialogTitle>

      <DialogContent sx={{ pt: 2 }}>
        <Typography variant="body2" color="text.secondary" mb={3}>
          Import products from a CSV file. Download the template first to see the required format.
        </Typography>

        {/* Download Template Section */}
        <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
          <Box display="flex" alignItems="center" gap={2} mb={2}>
            <DescriptionIcon color="primary" />
            <Box flex={1}>
              <Typography variant="subtitle1" fontWeight={600}>
                Download Template
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Get the CSV template with the correct format
              </Typography>
            </Box>
            <Button
              variant="outlined"
              startIcon={isDownloadingTemplate ? <CircularProgress size={16} /> : <DownloadIcon />}
              onClick={handleDownloadTemplate}
              disabled={isDownloadingTemplate || isImporting}
              sx={{ textTransform: 'none' }}
            >
              {isDownloadingTemplate ? 'Downloading...' : 'Download'}
            </Button>
          </Box>
        </Paper>

        <Divider sx={{ mb: 3 }} />

        {/* File Upload Section */}
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Box display="flex" alignItems="center" gap={2} mb={2}>
            <UploadIcon color="primary" />
            <Box flex={1}>
              <Typography variant="subtitle1" fontWeight={600}>
                Select File
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Choose a CSV file to import
              </Typography>
            </Box>
          </Box>
          
          <input
            accept=".csv"
            style={{ display: 'none' }}
            id="file-upload"
            type="file"
            onChange={handleFileSelect}
            disabled={isImporting}
          />
          <label htmlFor="file-upload">
            <Button
              variant="outlined"
              component="span"
              disabled={isImporting}
              sx={{ textTransform: 'none' }}
            >
              Browse Files
            </Button>
          </label>
          
          {selectedFile && (
            <Box mt={2}>
              <Typography variant="body2" color="success.main" fontWeight={500}>
                ✓ Selected: {selectedFile.name}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Size: {(selectedFile.size / 1024).toFixed(1)} KB
              </Typography>
            </Box>
          )}
        </Paper>

        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 3, pt: 2 }}>
        <Button
          onClick={handleClose}
          disabled={isImporting || isDownloadingTemplate}
          sx={{ 
            textTransform: 'none',
            fontWeight: 600
          }}
        >
          Cancel
        </Button>
        <Button
          onClick={handleImport}
          disabled={isImporting || isDownloadingTemplate || !selectedFile}
          variant="contained"
          startIcon={isImporting ? <CircularProgress size={16} /> : <UploadIcon />}
          sx={{ 
            textTransform: 'none',
            fontWeight: 600,
            minWidth: 120
          }}
        >
          {isImporting ? 'Importing...' : 'Import'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ImportModal;
