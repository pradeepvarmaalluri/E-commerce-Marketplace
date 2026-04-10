import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Grid,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Pagination,
  CircularProgress,
  Slider,
  Divider,
  Checkbox,
  FormControlLabel,
  RadioGroup,
  Radio,
  Paper,
} from '@mui/material';
import { ExpandMore, ChevronRight } from '@mui/icons-material';
import { Search as SearchIcon, FilterList as FilterListIcon } from '@mui/icons-material';
import { fetchProducts, setFilters, fetchCategories } from '../../store/slices/productSlice';
import { addToCart } from '../../store/slices/cartSlice';
import ProductCard from '../../components/ui/ProductCard';
import { Chip, Rating, Box as MuiBox } from '@mui/material';
import Button from '../../components/ui/Button';
import FilterPanel from '../../components/ui/FilterPanel';

const ProductListPage = () => {
  const dispatch = useDispatch();
  const { products, categories, isLoading, pagination, filters } = useSelector((state) => state.products);
  const { isAuthenticated } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const location = useLocation();
  const query = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  useEffect(() => {
    dispatch(fetchProducts(filters));
  }, [dispatch, filters]);

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  // Sync URL -> filters on mount and when URL changes
  useEffect(() => {
    const search = query.get('search') || '';
    const category = query.get('category') || query.get('categoryId') || '';
    const page = Number(query.get('page') || 0);
    const minPrice = query.get('minPrice') || '';
    const maxPrice = query.get('maxPrice') || '';
    const brand = query.get('brand') || '';
    const size = query.get('size') || '';
    const color = query.get('color') || '';
    const minRating = query.get('minRating') || '';
    const sortBy = query.get('sortBy') || filters.sortBy;
    const sortOrder = query.get('sortOrder') || filters.sortOrder;
    dispatch(setFilters({ search, category, page, minPrice, maxPrice, brand, size, color, minRating, sortBy, sortOrder }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query.toString()]);

  const handleSearch = (e) => {
    e.preventDefault();
    dispatch(setFilters({ search: searchQuery }));
    const params = new URLSearchParams({ ...filters, search: searchQuery, page: 0 });
    navigate(`/products?${params.toString()}`);
  };

  const handleCategoryChange = (category) => {
    dispatch(setFilters({ category, page: 0 }));
    const params = new URLSearchParams({ ...filters, category, page: 0 });
    // Include backend-compatible key for shareable URLs
    if (category) params.set('categoryId', category);
    else params.delete('categoryId');
    navigate(`/products?${params.toString()}`);
  };

  const handleSortChange = (sortBy, sortOrder) => {
    const next = { sortBy, ...(sortOrder ? { sortOrder } : {}) };
    dispatch(setFilters(next));
    const params = new URLSearchParams({ ...filters, ...next });
    navigate(`/products?${params.toString()}`);
  };

  const handleBrandChange = (brand) => {
    dispatch(setFilters({ brand, page: 0 }));
    const params = new URLSearchParams({ ...filters, brand, page: 0 });
    navigate(`/products?${params.toString()}`);
  };

  const handleSizeChange = (size) => {
    dispatch(setFilters({ size, page: 0 }));
    const params = new URLSearchParams({ ...filters, size, page: 0 });
    navigate(`/products?${params.toString()}`);
  };

  const handleColorChange = (color) => {
    dispatch(setFilters({ color, page: 0 }));
    const params = new URLSearchParams({ ...filters, color, page: 0 });
    navigate(`/products?${params.toString()}`);
  };

  const handleRatingChange = (minRating) => {
    dispatch(setFilters({ minRating, page: 0 }));
    const params = new URLSearchParams({ ...filters, minRating, page: 0 });
    navigate(`/products?${params.toString()}`);
  };

  const handleAddToCart = (product) => {
    if (!product?.id) return;
    if (isAuthenticated) {
      dispatch(addToCart({ productId: product.id, quantity: 1 }));
    } else {
      // Optional: prompt login via snackbar in UI slice if available
    }
  };

  const handlePageChange = (event, page) => {
    const next = page - 1;
    dispatch(setFilters({ page: next }));
    const params = new URLSearchParams({ ...filters, page: next });
    navigate(`/products?${params.toString()}`);
  };

  return (
    <Container maxWidth="lg" sx={{ pt: 2, pb: 0, px: 0 }}>
      {/* Filters */}
      <Box sx={{ mb: 0 }}>
        <form onSubmit={handleSearch}>
          <Box display="flex" gap={2} mb={0} alignItems="center">
            <Button
              variant="outlined"
              size="small"
              startIcon={<FilterListIcon />}
              onClick={() => setShowFiltersMobile((v) => !v)}
              sx={{
                display: 'inline-flex',
                borderRadius: '999px',
                textTransform: 'none',
                px: 2,
                height: 36,
              }}
            >
              Filters
            </Button>
            <TextField
              fullWidth
              size="small"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: <SearchIcon sx={{ ml: 1, mr: 1, color: 'text.secondary' }} />,
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  height: 36,
                  borderRadius: '999px',
                  pr: 1,
                },
              }}
            />
            <Button
              type="submit"
              variant="contained"
              size="small"
              startIcon={<SearchIcon />}
              sx={{
                borderRadius: '999px',
                textTransform: 'none',
                px: 2,
                height: 36,
              }}
            >
              Search
            </Button>
          </Box>
        </form>

        {/* Hero bar with total results and sort moved to panel; add subheader styling */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--text-secondary)', py: 1.5, px: 1 }}>
          <Typography variant="body2">Explore our curated selection</Typography>
          <Typography variant="body2">Updated just now</Typography>
        </Box>
      </Box>

      {/* Category Sidebar */}
      <Grid container spacing={0}>
        <Grid item xs={12} md={3} sx={{ display: showFiltersMobile ? 'block' : 'none' }}>
          <Box component={Paper} elevation={0} sx={{ position: { xs: 'static', md: 'sticky' }, top: 88, p: 2, border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', background: 'var(--background-color)' }}>
            <FilterPanel
              filters={filters}
              categories={categories}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              onSearch={handleSearch}
              onCategoryChange={handleCategoryChange}
              onPriceChange={(min, max) => dispatch(setFilters({ minPrice: min, maxPrice: max }))}
              onBrandChange={handleBrandChange}
              onSizeChange={handleSizeChange}
              onColorChange={handleColorChange}
              onRatingChange={handleRatingChange}
              onSortChange={handleSortChange}
              onClear={() => dispatch(setFilters({ category: '', search: '', minPrice: '', maxPrice: '', brand: '', size: '', color: '', minRating: '' }))}
            />
          </Box>
        </Grid>

        <Grid item xs={12} md={showFiltersMobile ? 9 : 12}>
          {/* Products Grid */}
          {isLoading ? (
            <Box display="flex" justifyContent="center" py={0}>
              <CircularProgress />
            </Box>
          ) : (
            <>
              <Box 
                sx={{ 
                  display: 'grid', 
                  gridTemplateColumns: { 
                    xs: 'repeat(1, 1fr)', 
                    sm: 'repeat(2, 1fr)', 
                    md: 'repeat(3, 1fr)', 
                    lg: showFiltersMobile ? 'repeat(4, 1fr)' : 'repeat(5, 1fr)',
                    xl: showFiltersMobile ? 'repeat(4, 1fr)' : 'repeat(5, 1fr)'
                  },
                  gap: 0,
                  borderRadius: 0,
                  overflow: 'hidden'
                }}
              >
                {products.map((product, index) => (
                  <Box 
                    key={product.id} 
                    sx={{ 
                      p: 0,
                      border: 'none',
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      backgroundColor: '#fff',
                      overflow: 'hidden'
                    }}
                  >
                    <Box sx={{ width: '100%', height: '100%', '& .MuiCard-root': { boxShadow: 'none', borderRadius: 0 } }}>
                      <ProductCard product={product} />
                    </Box>
                  </Box>
                ))}
              </Box>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <Box display="flex" justifyContent="center" mt={0}>
                  <Pagination
                    count={pagination.totalPages}
                    page={pagination.page + 1}
                    onChange={handlePageChange}
                    color="primary"
                    size="large"
                  />
                </Box>
              )}
            </>
          )}
        </Grid>
      </Grid>
    </Container>
  );
};

export default ProductListPage;