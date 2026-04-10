import React, { useState } from 'react';
import {
  Box,
  Typography,
  Divider,
  TextField,
  FormControl,
  Select,
  MenuItem,
  Slider,
  Button,
  Chip,
  Radio,
  RadioGroup,
  FormControlLabel,
  Rating,
} from '@mui/material';

const FilterPanel = ({
  filters,
  categories,
  // search moved out of panel; keeping props for compatibility but not rendering the field
  searchQuery,
  setSearchQuery,
  onSearch,
  onCategoryChange,
  onPriceChange,
  onBrandChange,
  onSizeChange,
  onColorChange,
  onRatingChange,
  onSortChange,
  onClear,
}) => {
  const COLOR_OPTIONS = [
    { label: 'Black', value: 'black', hex: '#000000' },
    { label: 'White', value: 'white', hex: '#ffffff' },
    { label: 'Red', value: 'red', hex: '#ef4444' },
    { label: 'Blue', value: 'blue', hex: '#3b82f6' },
    { label: 'Green', value: 'green', hex: '#22c55e' },
    { label: 'Yellow', value: 'yellow', hex: '#f59e0b' },
    { label: 'Pink', value: 'pink', hex: '#ec4899' },
    { label: 'Grey', value: 'grey', hex: '#9ca3af' },
    { label: 'Brown', value: 'brown', hex: '#8b5e34' },
    { label: 'Purple', value: 'purple', hex: '#8b5cf6' },
    { label: 'Orange', value: 'orange', hex: '#fb923c' },
  ];
  const [showAllColors, setShowAllColors] = useState(false);
  const visibleColors = showAllColors ? COLOR_OPTIONS : COLOR_OPTIONS.slice(0, 5);

  const PRICE_BUCKETS = [
    { key: 'lt500', label: 'Below ₹500', min: '', max: 500 },
    { key: '500-1000', label: '₹500 - ₹1000', min: 500, max: 1000 },
    { key: '1001-1500', label: '₹1001 - ₹1500', min: 1001, max: 1500 },
    { key: '1501-2000', label: '₹1501 - ₹2000', min: 1501, max: 2000 },
    { key: '2001-2500', label: '₹2001 - ₹2500', min: 2001, max: 2500 },
  ];
  const [showAllPrices, setShowAllPrices] = useState(false);

  return (
    <Box sx={{ width: '100%' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>Filters</Typography>
        <Button variant="text" size="small" color="error" onClick={onClear} sx={{ textTransform: 'none' }}>Clear Filters</Button>
      </Box>
      <Divider sx={{ mb: 2 }} />

      {/* Place Sort at the top instead of search */}
      <Typography variant="caption" color="text.secondary">Sort By</Typography>
      <FormControl fullWidth sx={{ mb: 2 }}>
        <Select
          value={`${filters.sortBy},${filters.sortOrder}`}
          onChange={(e) => {
            const val = e.target.value;
            const [field, order] = String(val).split(',');
            onSortChange(field, order);
          }}
          size="small"
          sx={{ '& .MuiSelect-select': { py: 1 } }}
        >
          <MenuItem value={"createdAt,desc"}>Newest</MenuItem>
          <MenuItem value={"price,asc"}>Price: Low to High</MenuItem>
          <MenuItem value={"price,desc"}>Price: High to Low</MenuItem>
          <MenuItem value={"name,asc"}>Name: A-Z</MenuItem>
          <MenuItem value={"name,desc"}>Name: Z-A</MenuItem>
        </Select>
      </FormControl>

      <Typography variant="caption" color="text.secondary">Category</Typography>
      <FormControl fullWidth sx={{ mb: 2 }}>
        <Select value={filters.category} onChange={(e) => onCategoryChange(e.target.value)} size="small">
          <MenuItem value="">All</MenuItem>
          {categories.map((category) => (
            <MenuItem key={category.id} value={category.id}>{category.name}</MenuItem>
          ))}
        </Select>
      </FormControl>

      {/* Price slider remains primary control */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
        <Typography variant="caption" color="text.secondary">Price</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Chip size="small" label={`₹${Number(filters.minPrice) || 0}`} variant="outlined" />
          <Chip size="small" label={`₹${Number(filters.maxPrice) || 100000}`} variant="outlined" />
        </Box>
      </Box>
      <Slider
        min={0}
        max={100000}
        step={100}
        value={[Number(filters.minPrice) || 0, Number(filters.maxPrice) || 100000]}
        onChange={(_, v) => {
          const [min, max] = v;
          onPriceChange(min, max);
        }}
        valueLabelDisplay="auto"
        sx={{ mb: 1 }}
      />
      {/* Discrete buckets shown when expanded */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Button size="small" variant="text" onClick={() => setShowAllPrices(v => !v)} sx={{ minWidth: 'auto', p: 0, textTransform: 'none' }}>
          {showAllPrices ? 'See less' : 'See all'}
        </Button>
      </Box>
      {showAllPrices ? (
        <RadioGroup
          value={(() => {
            const min = filters.minPrice;
            const max = filters.maxPrice;
            const found = PRICE_BUCKETS.find(b => String(b.min) === String(min || '') && String(b.max) === String(max || ''));
            return found ? found.key : '';
          })()}
          onChange={(e) => {
            const val = e.target.value;
            if (!val) {
              onPriceChange('', '');
              return;
            }
            const sel = PRICE_BUCKETS.find(b => b.key === val);
            if (sel) onPriceChange(sel.min, sel.max);
          }}
          sx={{ display: 'grid', gridTemplateColumns: '1fr', rowGap: 0.5, mb: 2 }}
        >
          <FormControlLabel value="" control={<Radio size="small" />} label={<Typography variant="body2">All</Typography>} />
          {PRICE_BUCKETS.map((b) => (
            <FormControlLabel key={b.key} value={b.key} control={<Radio size="small" />} label={<Typography variant="body2">{b.label}</Typography>} />
          ))}
        </RadioGroup>
      ) : (
        <Divider sx={{ mb: 2 }} />
      )}

      <Typography variant="caption" color="text.secondary">Brand</Typography>
      <TextField
        fullWidth
        size="small"
        placeholder="e.g. Nike"
        value={filters.brand}
        onChange={(e) => onBrandChange(e.target.value)}
        sx={{ mb: 2 }}
      />

      <Typography variant="caption" color="text.secondary">Size</Typography>
      <FormControl fullWidth sx={{ mb: 2 }}>
        <Select value={filters.size} onChange={(e) => onSizeChange(e.target.value)} size="small"
          sx={{ '& .MuiSelect-select': { py: 1 } }}
        >
          <MenuItem value="">All</MenuItem>
          {['XS','S','M','L','XL','XXL'].map((s) => (
            <MenuItem key={s} value={s}>{s}</MenuItem>
          ))}
        </Select>
      </FormControl>

      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="caption" color="text.secondary">Color</Typography>
        <Button size="small" variant="text" onClick={() => setShowAllColors(v => !v)} sx={{ minWidth: 'auto', p: 0, textTransform: 'none' }}>
          {showAllColors ? 'See less' : 'See all'}
        </Button>
      </Box>
      <RadioGroup
        value={filters.color || ''}
        onChange={(e) => onColorChange(e.target.value)}
        sx={{ display: 'grid', gridTemplateColumns: '1fr', rowGap: 1, mb: 2, mt: 0.5 }}
      >
        <FormControlLabel
          value=""
          control={<Radio size="small" />}
          label={<Typography variant="body2">All</Typography>}
        />
        {visibleColors.map((opt) => (
          <FormControlLabel
            key={opt.value}
            value={opt.value}
            control={
              <Radio
                size="small"
                icon={<span style={{
                  display: 'inline-block',
                  width: 16,
                  height: 16,
                  borderRadius: '50%',
                  border: '1px solid #d1d5db',
                  background: opt.hex,
                }} />}
                checkedIcon={<span style={{
                  display: 'inline-block',
                  width: 16,
                  height: 16,
                  borderRadius: '50%',
                  border: '2px solid #fc8019',
                  boxShadow: '0 0 0 2px #e5e7eb inset',
                  background: opt.hex,
                }} />}
              />
            }
            label={<Typography variant="body2">{opt.label}</Typography>}
          />
        ))}
      </RadioGroup>

      <Typography variant="caption" color="text.secondary">Minimum Rating</Typography>
      <RadioGroup
        value={String(filters.minRating || '')}
        onChange={(e) => onRatingChange(Number(e.target.value))}
        sx={{ display: 'grid', gridTemplateColumns: '1fr', rowGap: 0.5, mb: 2 }}
      >
        <FormControlLabel value="" control={<Radio size="small" />} label={<Typography variant="body2">Any</Typography>} />
        {[5,4,3,2,1].map((r) => (
          <FormControlLabel
            key={r}
            value={String(r)}
            control={<Radio size="small" />}
            label={<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Rating name={`min-rating-${r}`} value={r} readOnly size="small" />
              <Typography variant="body2">&nbsp;and up</Typography>
            </Box>}
          />
        ))}
      </RadioGroup>

      
    </Box>
  );
};

export default FilterPanel;


