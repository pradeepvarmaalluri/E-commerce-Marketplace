import React from 'react';
import { Box, Grid, Typography, Link, IconButton } from '@mui/material';
import {
  Facebook as FacebookIcon,
  Twitter as TwitterIcon,
  Instagram as InstagramIcon,
  LinkedIn as LinkedInIcon,
} from '@mui/icons-material';

const Footer = () => {
  return (
    <Box
      component="footer"
      sx={{
        backgroundColor: 'grey.100',
        py: 6,
        mt: 'auto',
      }}
    >
      <div style={{ maxWidth: 1200, margin: '0 auto', paddingLeft: 16, paddingRight: 16 }}>
        <Grid container spacing={4}>
          <Grid item xs={12} sm={6} md={3}>
            <Typography variant="h6" gutterBottom>
              E-Commerce
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Your one-stop destination for all your shopping needs. 
              Quality products, competitive prices, and excellent service.
            </Typography>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Typography variant="h6" gutterBottom>
              Quick Links
            </Typography>
            <Box>
              <Link href="/products" color="text.secondary" display="block" sx={{ mb: 1 }}>
                Products
              </Link>
              <Link href="/about" color="text.secondary" display="block" sx={{ mb: 1 }}>
                About Us
              </Link>
              <Link href="/contact" color="text.secondary" display="block" sx={{ mb: 1 }}>
                Contact
              </Link>
              <Link href="/help" color="text.secondary" display="block" sx={{ mb: 1 }}>
                Help Center
              </Link>
            </Box>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Typography variant="h6" gutterBottom>
              Customer Service
            </Typography>
            <Box>
              <Link href="/shipping" color="text.secondary" display="block" sx={{ mb: 1 }}>
                Shipping Info
              </Link>
              <Link href="/returns" color="text.secondary" display="block" sx={{ mb: 1 }}>
                Returns
              </Link>
              <Link href="/privacy" color="text.secondary" display="block" sx={{ mb: 1 }}>
                Privacy Policy
              </Link>
              <Link href="/terms" color="text.secondary" display="block" sx={{ mb: 1 }}>
                Terms of Service
              </Link>
            </Box>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Typography variant="h6" gutterBottom>
              Follow Us
            </Typography>
            <Box>
              <IconButton color="primary">
                <FacebookIcon />
              </IconButton>
              <IconButton color="primary">
                <TwitterIcon />
              </IconButton>
              <IconButton color="primary">
                <InstagramIcon />
              </IconButton>
              <IconButton color="primary">
                <LinkedInIcon />
              </IconButton>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              Subscribe to our newsletter for the latest updates and offers.
            </Typography>
          </Grid>
        </Grid>
        
        <Box
          sx={{
            borderTop: 1,
            borderColor: 'divider',
            mt: 4,
            pt: 4,
            textAlign: 'center',
          }}
        >
          <Typography variant="body2" color="text.secondary">
            © 2024 E-Commerce Platform. All rights reserved.
          </Typography>
        </Box>
      </div>
    </Box>
  );
};

export default Footer;
