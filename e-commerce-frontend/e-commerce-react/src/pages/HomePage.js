import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, IconButton, Button, CircularProgress, Alert, Chip, Divider, Toolbar, Menu, MenuItem, Badge } from '@mui/material';
import { fetchProducts, fetchCategories } from '../store/slices/productSlice';
import { addToCart } from '../store/slices/cartSlice';
import ProductCard from '../components/ui/ProductCard';
import { productAPI } from '../services/api';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, Navigation, EffectFade } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';
import 'swiper/css/effect-fade';
import Grid from '@mui/material/Grid';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import NewReleasesIcon from '@mui/icons-material/NewReleases';
import PersonIcon from '@mui/icons-material/Person';
import StarIcon from '@mui/icons-material/Star';
import FlashOnIcon from '@mui/icons-material/FlashOn';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import SearchIcon from '@mui/icons-material/Search';
import MenuIcon from '@mui/icons-material/Menu';
import StoreIcon from '@mui/icons-material/Store';
import AdminIcon from '@mui/icons-material/AdminPanelSettings';
import WishIcon from '@mui/icons-material/FavoriteBorder';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import VerifiedIcon from '@mui/icons-material/Verified';
import ThumbUpIcon from '@mui/icons-material/ThumbUp';
import { styled, alpha } from '@mui/material/styles';
import { Link as RouterLink } from 'react-router-dom';
import { logoutUser } from '../store/slices/authSlice';
import { toggleSidebar } from '../store/slices/uiSlice';
import Sidebar from '../components/layout/Sidebar';
import { grey } from '@mui/material/colors';

const Search = styled('div')(({ theme }) => ({
  position: 'relative',
  borderRadius: '24px', // More rounded corners
  backgroundColor: alpha(theme.palette.common.white, 0.2),
  border: '1px solid rgba(255, 255, 255, 0.3)',
  '&:hover': {
    backgroundColor: alpha(theme.palette.common.white, 0.3),
    border: '1px solid rgba(255, 255, 255, 0.5)',
  },
  marginRight: theme.spacing(2),
  marginLeft: 0,
  width: '100%',
  maxWidth: '800px', // Increased width
  [theme.breakpoints.up('sm')]: {
    marginLeft: theme.spacing(3),
    width: 'auto',
    maxWidth: '900px', // Even wider on larger screens
  },
}));

const SearchIconWrapper = styled('div')(({ theme }) => ({
  padding: theme.spacing(0, 2),
  height: '100%',
  position: 'absolute',
  pointerEvents: 'none',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
}));

const StyledInputBase = styled('input')(({ theme }) => ({
  color: 'white',
  border: 'none',
  background: 'transparent',
  padding: theme.spacing(1.5, 1, 1.5, 0),
  paddingLeft: `calc(1em + ${theme.spacing(4)})`,
  transition: theme.transitions.create('width'),
  width: '100%',
  fontSize: '16px',
  '&::placeholder': {
    color: 'rgba(255, 255, 255, 0.7)',
    opacity: 1,
  },
  [theme.breakpoints.up('md')]: {
    width: '40ch', // Increased width
  },
}));

// Component for section banner with product images
const SectionBanner = ({ title, type, icon, onClick }) => {
  // Get appropriate product image URLs based on section type
  const getSectionImages = (sectionType) => {
    switch(sectionType) {
      case 'featured':
        return [
          'https://images.pexels.com/photos/298863/pexels-photo-298863.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
          'https://images.pexels.com/photos/90946/pexels-photo-90946.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
          'https://images.pexels.com/photos/1486222/pexels-photo-1486222.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1'
        ];
      case 'personalized':
        return [
          'https://images.pexels.com/photos/322207/pexels-photo-322207.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
          'https://images.pexels.com/photos/291762/pexels-photo-291762.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
          'https://images.pexels.com/photos/762020/pexels-photo-762020.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1'
        ];
      case 'available':
        return [
          'https://images.pexels.com/photos/5632371/pexels-photo-5632371.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
          'https://images.pexels.com/photos/4463466/pexels-photo-4463466.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
          'https://images.pexels.com/photos/264832/pexels-photo-264832.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1'
        ];
      case 'new':
        return [
          'https://images.pexels.com/photos/1598505/pexels-photo-1598505.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
          'https://images.pexels.com/photos/1082528/pexels-photo-1082528.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
          'https://images.pexels.com/photos/298864/pexels-photo-298864.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1'
        ];
      case 'deals':
        return [
          'https://images.pexels.com/photos/1478442/pexels-photo-1478442.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
          'https://images.pexels.com/photos/187041/pexels-photo-187041.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
          'https://images.pexels.com/photos/1552242/pexels-photo-1552242.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1'
        ];
      default:
        return [
          'https://images.pexels.com/photos/298863/pexels-photo-298863.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
          'https://images.pexels.com/photos/90946/pexels-photo-90946.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
          'https://images.pexels.com/photos/1486222/pexels-photo-1486222.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1'
        ];
    }
  };

  // Get background image based on section type
  const getBackgroundImage = (sectionType) => {
    switch(sectionType) {
      case 'featured':
        return 'https://images.pexels.com/photos/5632372/pexels-photo-5632372.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1';
      case 'personalized':
        return 'https://imgs.search.brave.com/uce9kWAVOfkRg0vWTUDG_Ao64jWy4epFR95OAU2fMBw/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly9pLnBp/bmltZy5jb20vb3Jp/Z2luYWxzLzZiLzEw/L2NlLzZiMTBjZTg3/MzRmMDhlMWU0NzIy/YTA0MTVkZDhlNmVk/LmpwZw';
      case 'available':
        return 'https://imgs.search.brave.com/oWmDYAvh9Sk3jTz2W_arALSSxP9J-OpBrUh8HBxTEPU/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly9zdGF0/aWMuYXNpYW5wYWlu/dHMuY29tL2NvbnRl/bnQvZGFtL2FwY29s/b3VyY2F0YWxvZ3Vl/L2Fzc2V0L2FwLXJl/dmFtcC9kZXNpZ24t/Z3VpZGUvaW50ZXJp/b3ItZ3VpZGUvd2Fs/bC10ZXh0dXJlLWZv/ci1saXZpbmctcm9v/bS5wbmc';
      case 'new':
        return 'https://images.pexels.com/photos/1089438/pexels-photo-1089438.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1';
      case 'deals':
        return 'https://images.pexels.com/photos/5632370/pexels-photo-5632370.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1';
      default:
        return 'https://images.pexels.com/photos/5632372/pexels-photo-5632372.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1';
    }
  };

  const sectionImages = getSectionImages(type);
  const backgroundImage = getBackgroundImage(type);

  return (
    <Box 
      className="w-full cursor-pointer transition-all duration-300 hover:shadow-lg"
      onClick={onClick}
      sx={{ 
        height: '180px',
        backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.5)), url(${backgroundImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        borderRadius: '12px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
        mb: 2,
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: '0 12px 30px rgba(0, 0, 0, 0.2)',
          '&::before': {
            background: 'linear-gradient(rgba(0, 0, 0, 0.2), rgba(0, 0, 0, 0.3))'
          }
        },
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.5))',
          zIndex: 1,
          transition: 'background 0.3s ease'
        }
      }}
    >
      {/* Left side images - incremental sizes */}
      <Box sx={{ display: 'flex', alignItems: 'center', mr: 3, zIndex: 2 }}>
        {sectionImages.map((imageUrl, index) => (
          <Box 
            key={`left-${index}`} 
            sx={{ 
              mr: -2, 
              opacity: 0.8 + (index * 0.07),
              transition: 'all 0.3s ease',
              '&:hover': {
                opacity: 1,
                transform: 'scale(1.1) translateX(5px)',
                zIndex: 3
              }
            }}
          >
            <Box
              component="img"
              src={imageUrl}
              alt={`${title} product ${index + 1}`}
              sx={{ 
                width: `${60 + (index * 20)}px`, 
                height: `${80 + (index * 20)}px`,
                objectFit: 'cover',
                borderRadius: '8px',
                border: '3px solid white',
                boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
              }}
            />
          </Box>
        ))}
      </Box>
      
      {/* Center title */}
      <Box sx={{ zIndex: 2, textAlign: 'center' }}>
        <Typography 
          variant="h3" 
          component="h2" 
          sx={{ 
            fontWeight: 800,
            color: 'white',
            textAlign: 'center',
            textShadow: '2px 2px 8px rgba(0,0,0,0.8)',
            fontSize: { xs: '1.8rem', sm: '2.2rem', md: '2.5rem' },
            mb: 1
          }}
        >
          {title}
        </Typography>
        <Typography 
          variant="body1"
          sx={{ 
            color: 'white',
            textShadow: '1px 1px 4px rgba(0,0,0,0.8)',
            fontSize: { xs: '0.9rem', sm: '1rem', md: '1.1rem' },
            opacity: 0.9
          }}
        >
          {type === 'featured' && 'Handpicked just for you'}
          {type === 'personalized' && 'Based on your preferences'}
          {type === 'available' && 'Ready to ship now'}
          {type === 'new' && 'Fresh arrivals this week'}
          {type === 'deals' && 'Limited time offers'}
        </Typography>
      </Box>
      
      {/* Right side images - incremental sizes */}
      <Box sx={{ display: 'flex', alignItems: 'center', ml: 3, zIndex: 2 }}>
        {sectionImages.map((imageUrl, index) => (
          <Box 
            key={`right-${index}`} 
            sx={{ 
              ml: -2, 
              opacity: 0.8 + (index * 0.07),
              transition: 'all 0.3s ease',
              '&:hover': {
                opacity: 1,
                transform: 'scale(1.1) translateX(-5px)',
                zIndex: 3
              }
            }}
          >
            <Box
              component="img"
              src={imageUrl}
              alt={`${title} product ${index + 1}`}
              sx={{ 
                width: `${60 + (index * 20)}px`, 
                height: `${80 + (index * 20)}px`,
                objectFit: 'cover',
                borderRadius: '8px',
                border: '3px solid white',
                boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
              }}
            />
          </Box>
        ))}
      </Box>
      
      {/* Decorative shimmer effect */}
      <Box
        sx={{
          position: 'absolute',
          top: '-50%',
          left: '-50%',
          width: '200%',
          height: '200%',
          background: 'linear-gradient(45deg, transparent 30%, rgba(255,255,255,0.1) 50%, transparent 70%)',
          transform: 'rotate(45deg)',
          animation: 'shimmer 3s infinite',
          pointerEvents: 'none',
          zIndex: 1,
          '@keyframes shimmer': {
            '0%': { transform: 'translateX(-100%) translateY(-100%) rotate(45deg)' },
            '100%': { transform: 'translateX(100%) translateY(100%) rotate(45deg)' }
          }
        }}
      />
    </Box>
  );
};

const HomePage = () => {
  const dispatch = useDispatch();
  const { products, isLoading, categories, error } = useSelector((state) => state.products);
  const { user, isAuthenticated, role } = useSelector((state) => state.auth || {});
  const totalItems = useSelector((state) => (state.cart && typeof state.cart.totalItems === 'number') ? state.cart.totalItems : 0);
  const navigate = useNavigate();
  const textSwiperRef = useRef(null);
  
  const [personalized, setPersonalized] = useState([]);
  const [available, setAvailable] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [loadingBlocks, setLoadingBlocks] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [featuredByCategory, setFeaturedByCategory] = useState({});
  const [loadingCategoryProducts, setLoadingCategoryProducts] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Pagination states for each section
  const [featuredPage, setFeaturedPage] = useState(0);
  const [personalizedPage, setPersonalizedPage] = useState(0);
  const [availablePage, setAvailablePage] = useState(0);
  const [newArrivalsPage, setNewArrivalsPage] = useState(0);
  const [dealsPage, setDealsPage] = useState(0);
  
  // Refs for each section
  const featuredRef = useRef(null);
  const personalizedRef = useRef(null);
  const availableRef = useRef(null);
  const newArrivalsRef = useRef(null);
  const dealsRef = useRef(null);

  useEffect(() => {
    dispatch(fetchProducts({ page: 0, size: 8 }));
  }, [dispatch]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoadingBlocks(true);
        setApiError(null);
        
        const tasks = [
          productAPI.getAvailableProducts(),
          productAPI.getProducts({ page: 0, size: 8, sort: 'createdAt,desc' }),
        ];
        
        if (isAuthenticated) tasks.push(productAPI.getPersonalized(8));
        
        const results = await Promise.all(tasks);
        const [avail, newest, pers] = results;
        
        if (!cancelled) {
          setAvailable(Array.isArray(avail?.data) ? avail.data : (avail?.data?.content || []));
          setNewArrivals(Array.isArray(newest?.data) ? newest.data : (newest?.data?.content || []));
          if (isAuthenticated && pers) {
            setPersonalized(Array.isArray(pers?.data) ? pers.data : (pers?.data?.content || []));
          }
        }
      } catch (err) {
        if (!cancelled) {
          setApiError('Failed to load products. Please try again later.');
          setAvailable([]);
          setPersonalized([]);
          setNewArrivals([]);
        }
      } finally {
        if (!cancelled) setLoadingBlocks(false);
      }
    })();
    return () => { cancelled = true; };
  }, [isAuthenticated]);

  useEffect(() => {
    if (!Array.isArray(categories) || categories.length === 0) {
      dispatch(fetchCategories());
    }
  }, [dispatch, categories]);

  // Load category-wise products
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoadingCategoryProducts(true);
        setApiError(null);
        
        const [featuredRes, trendingRes] = await Promise.all([
          productAPI.getFeaturedProductsByAllCategories(8),
          productAPI.getTrendingProductsByAllCategories(8)
        ]);
        
        if (!cancelled) {
          const featured = featuredRes?.data || {};
          const trending = trendingRes?.data || {};
          
          // Combine featured and trending, prioritizing featured
          const combinedCategories = {};
          
          // Add all featured categories
          Object.keys(featured).forEach(categoryName => {
            combinedCategories[categoryName] = {
              products: featured[categoryName],
              type: 'featured'
            };
          });
          
          // Add trending categories only if they don't already exist
          Object.keys(trending).forEach(categoryName => {
            if (!combinedCategories[categoryName]) {
              combinedCategories[categoryName] = {
                products: trending[categoryName],
                type: 'trending'
              };
            }
          });
          
          setFeaturedByCategory(combinedCategories);
        }
      } catch (err) {
        if (!cancelled) {
          console.error('Failed to load category products:', err);
          setFeaturedByCategory({});
        }
      } finally {
        if (!cancelled) setLoadingCategoryProducts(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const goPrev = () => {
    if (textSwiperRef.current) textSwiperRef.current.swiper.slidePrev();
  };

  const goNext = () => {
    if (textSwiperRef.current) textSwiperRef.current.swiper.slideNext();
  };

  const handleBannerClick = () => {
    navigate('/products');
  };

  const handleCategoryClick = (categoryId) => {
    navigate(`/products?category=${encodeURIComponent(categoryId)}`);
  };

  const handleViewAll = (type) => {
    if (type === 'featured') {
      navigate('/products?featured=true');
    } else if (type === 'personalized') {
      navigate('/products?personalized=true');
    } else if (type === 'available') {
      navigate('/products?available=true');
    } else if (type === 'new') {
      navigate('/products?sort=createdAt,desc');
    } else if (type === 'deals') {
      navigate('/products?deals=true');
    }
  };

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate('/');
    handleMenuClose();
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleMenuToggle = () => {
    dispatch(toggleSidebar());
  };

  const getDashboardLink = () => {
    switch (role) {
      case 'ADMIN':
        return '/admin/dashboard';
      case 'SELLER':
        return '/seller/dashboard';
      default:
        return '/profile';
    }
  };

  const getDashboardIcon = () => {
    switch (role) {
      case 'ADMIN':
        return <AdminIcon />;
      case 'SELLER':
        return <StoreIcon />;
      default:
        return <PersonIcon />;
    }
  };

  const featuredProducts = products.slice(0, 8);

  // Navigation functions for each section
  const handleSectionPrev = (sectionRef) => {
    if (sectionRef.current) {
      sectionRef.current.scrollBy({ left: -280 * 6, behavior: 'smooth' });
    }
  };

  const handleSectionNext = (sectionRef) => {
    if (sectionRef.current) {
      sectionRef.current.scrollBy({ left: 280 * 6, behavior: 'smooth' });
    }
  };

  const renderCategoryProducts = (categoryName, products, type) => {
    if (!products || products.length === 0) return null;
    
    return (
      <Box key={`${categoryName}-${type}`} className="w-full mt-0 px-2 sm:px-4 md:px-6 lg:px-8" sx={{ backgroundColor: '#f5f5f5', py: 4 }}>
        <Box className="flex justify-between items-center mb-4">
          <Box className="flex items-center">
            <Typography variant="h5" component="h3" className="ml-2" sx={{ 
              color: '#0a0a0aff',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center'
            }}>
              {categoryName}
            </Typography>
          </Box>
          <Typography 
            variant="body2" 
            className="cursor-pointer hover:underline"
            sx={{ color: '#fc8019', fontWeight: 600 }}
            onClick={() => navigate(`/products?category=${encodeURIComponent(categoryName)}`)}
          >
            View All
          </Typography>
        </Box>
        
        <Box className="relative">
          {/* Left Arrow */}
          <IconButton
            sx={{
              position: 'absolute',
              left: 0,
              top: '50%',
              transform: 'translateY(-50%)',
              backgroundColor: 'white',
              boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
              zIndex: 1,
              '&:hover': {
                backgroundColor: '#fc8019',
                color: 'white'
              }
            }}
            onClick={() => handleSectionPrev(featuredRef)}
          >
            <ChevronLeftIcon />
          </IconButton>
          
          {/* Product Cards Container */}
          <Box 
            ref={featuredRef}
            className="overflow-x-auto pb-4 px-12" 
            sx={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            <Box className="flex gap-4" style={{ width: `${products.length * 280}px` }}>
              {products.map((product) => (
                <Box key={product.id} className="flex-shrink-0 w-64">
                  <ProductCard product={product} noCard />
                </Box>
              ))}
            </Box>
          </Box>
          
          {/* Right Arrow */}
          <IconButton
            sx={{
              position: 'absolute',
              right: 0,
              top: '50%',
              transform: 'translateY(-50%)',
              backgroundColor: 'white',
              boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
              zIndex: 1,
              '&:hover': {
                backgroundColor: '#fc8019',
                color: 'white'
              }
            }}
            onClick={() => handleSectionNext(featuredRef)}
          >
            <ChevronRightIcon />
          </IconButton>
        </Box>
      </Box>
    );
  };

  const renderProductCarousel = (title, products, icon, type, badge, bgColor) => {
    if (!products || products.length === 0) return null;

    // Get the appropriate ref based on type
    let sectionRef;
    switch (type) {
      case 'featured':
        sectionRef = featuredRef;
        break;
      case 'personalized':
        sectionRef = personalizedRef;
        break;
      case 'available':
        sectionRef = availableRef;
        break;
      case 'new':
        sectionRef = newArrivalsRef;
        break;
      case 'deals':
        sectionRef = dealsRef;
        break;
      default:
        sectionRef = featuredRef;
    }

    return (
      <Box className="w-full mt-0 px-2 sm:px-4 md:px-6 lg:px-8" sx={{ backgroundColor: bgColor, py: 4 }}>
        {/* Section Banner */}
        <SectionBanner 
          title={title} 
          type={type} 
          icon={icon}
          onClick={() => handleViewAll(type)}
        />
        
        <Box className="relative">
          {/* Left Arrow */}
          <IconButton
            sx={{
              position: 'absolute',
              left: 0,
              top: '50%',
              transform: 'translateY(-50%)',
              backgroundColor: 'white',
              boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
              zIndex: 1,
              '&:hover': {
                backgroundColor: '#fc8019',
                color: 'white'
              }
            }}
            onClick={() => handleSectionPrev(sectionRef)}
          >
            <ChevronLeftIcon />
          </IconButton>
          
          {/* Product Cards Container */}
          <Box 
            ref={sectionRef}
            className="overflow-x-auto pb-4 px-12" 
            sx={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            <Box className="flex gap-4" style={{ width: `${products.length * 280}px` }}>
              {products.map((product) => (
                <Box key={product.id} className="flex-shrink-0 w-64">
                  <ProductCard product={product} noCard />
                </Box>
              ))}
            </Box>
          </Box>
          
          {/* Right Arrow */}
          <IconButton
            sx={{
              position: 'absolute',
              right: 0,
              top: '50%',
              transform: 'translateY(-50%)',
              backgroundColor: 'white',
              boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
              zIndex: 1,
              '&:hover': {
                backgroundColor: '#fc8019',
                color: 'white'
              }
            }}
            onClick={() => handleSectionNext(sectionRef)}
          >
            <ChevronRightIcon />
          </IconButton>
        </Box>
      </Box>
    );
  };

  // Hero text content
  const heroTexts = [
    {
      title: "Get Started",
      subtitle: "Your Favorite Shopping",
      buttonText: "Shop Now"
    },
    {
      title: "New Arrivals",
      subtitle: "Latest Collection",
      buttonText: "Explore"
    },
    {
      title: "Special Offers",
      subtitle: "Up to 50% Off",
      buttonText: "View Deals"
    },
    {
      title: "Premium Quality",
      subtitle: "Trusted Brands",
      buttonText: "Shop Now"
    }
  ];

  return (
    <Box className="mt-0" sx={{ 
      margin: 0, 
      padding: 0, 
      maxWidth: '100vw', 
      overflowX: 'hidden',
      backgroundColor: '#f8f9fa',
      color: '#000000ff',
      // Hide scrollbars
      '&::-webkit-scrollbar': {
        display: 'none',
      },
      '&': {
        msOverflowStyle: 'none',
        scrollbarWidth: 'none',
      }
    }}>
      {/* Sidebar Component */}
      <Sidebar />
      
      {/* Hero Section with Enhanced Visual Effects */}
      <Box className="relative w-full" sx={{ 
        height: { xs: '70vh', sm: '80vh', md: '90vh', lg: '100vh' },
        maxHeight: '1000px',
        backgroundImage: 'url(https://4kwallpapers.com/images/walls/thumbs_3t/23950.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        position: 'relative',
        // Add animation and highlight effects
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'linear-gradient(135deg, rgba(252, 128, 25, 0.3), rgba(0, 0, 0, 0.7))',
          zIndex: 1,
          animation: 'pulse 8s infinite alternate'
        },
        '@keyframes pulse': {
          '0%': { opacity: 0.7 },
          '50%': { opacity: 0.85 },
          '100%': { opacity: 0.7 }
        }
      }}>
        {/* Home Navbar - Transparent, positioned on top of hero */}
        <Box 
          position="absolute" 
          top={0} 
          left={0} 
          right={0} 
          zIndex={10}
          sx={{
            backgroundColor: 'transparent',
            color: 'white',
          }}
        >
          <Toolbar sx={{ 
            gap: 2, 
            minHeight: '64px',
            px: { xs: 2, sm: 3 },
            paddingBottom: 0,
          }}>
            <IconButton
              edge="start"
              color="inherit"
              aria-label="menu"
              sx={{ 
                mr: 1,
                color: 'white',
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                }
              }}
              onClick={handleMenuToggle}
            >
              <MenuIcon />
            </IconButton>
            
            <Typography
              variant="h5"
              component={RouterLink}
              to="/"
              sx={{
                flexGrow: 0,
                textDecoration: 'none',
                color: '#ffffffff', // Made orange
                fontWeight: 'bold',
                fontSize: { xs: '1.8rem', sm: '2.2rem', md: '2.5rem' }, // Made bigger
                '&:hover': {
                  color: '#e6740a98' // Darker orange on hover
                }
              }}
            >
              Zylo
            </Typography>

            <Box sx={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
              <Search>
                <SearchIconWrapper>
                  <SearchIcon sx={{ color: 'white' }} />
                </SearchIconWrapper>
                <form onSubmit={handleSearch} style={{ width: '100%' }}>
                  <StyledInputBase
                    placeholder="Search products..."
                    inputProps={{ 'aria-label': 'search' }}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </form>
              </Search>
            </Box>

            <Box sx={{ flexGrow: 1 }} />

            {/* Show cart, wishlist, and products only for buyers (not admin/seller) */}
            {isAuthenticated && role !== 'ADMIN' && role !== 'SELLER' && (
              <>
                <IconButton
                  component={RouterLink}
                  to="/wishlist"
                  sx={{ 
                    mr: 1,
                    color: 'white',
                    '&:hover': {
                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    }
                  }}
                  aria-label="Wishlist"
                >
                  <WishIcon />
                </IconButton>

                <IconButton
                  component={RouterLink}
                  to="/cart"
                  sx={{ 
                    mr: 1,
                    color: 'white',
                    '&:hover': {
                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    }
                  }}
                  aria-label="Cart"
                >
                  <Badge badgeContent={totalItems} color="error" overlap="circular">
                    <ShoppingCartIcon />
                  </Badge>
                </IconButton>
              </>
            )}

            {/* Become Seller Button only for buyers (not admin/seller) */}
            {isAuthenticated && role !== 'ADMIN' && role !== 'SELLER' && (
              <Button 
                component={RouterLink} 
                to="/register/seller" 
                sx={{ 
                  mr: 1,
                  color: 'white',
                  fontWeight: 'bold',
                  textTransform: 'none',
                  fontSize: '0.95rem',
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  }
                }}
              >
                Become Seller
              </Button>
            )}

            {isAuthenticated ? (
              <>
                {/* Only show dashboard icon for admin and seller, not for buyers */}
                {(role === 'ADMIN' || role === 'SELLER') && (
                  <IconButton
                    component={RouterLink}
                    to={getDashboardLink()}
                    sx={{ 
                      mr: 1,
                      color: 'white',
                      '&:hover': {
                        backgroundColor: 'rgba(255, 255, 255, 0.1)',
                      }
                    }}
                  >
                    {getDashboardIcon()}
                  </IconButton>
                )}

                <Box 
                  onClick={(e) => setAnchorEl(e.currentTarget)} 
                  sx={{ 
                    display: 'flex',
                    alignItems: 'center',
                    cursor: 'pointer',
                    '&:hover': {
                      color: 'rgba(255, 255, 255, 0.8)'
                    }
                  }}
                >
                  <IconButton 
                    sx={{ 
                      color: 'inherit',
                      p: 0,
                      mr: 1
                    }}
                  >
                    <PersonIcon />
                  </IconButton>
                  <Typography 
                    variant="body1" 
                    sx={{ 
                      fontWeight: 'medium',
                      color: 'inherit'
                    }}
                  >
                    {user?.name || 'User'}
                  </Typography>
                </Box>
                <Menu 
                  anchorEl={anchorEl} 
                  open={Boolean(anchorEl)} 
                  onClose={handleMenuClose}
                  PaperProps={{
                    sx: {
                      mt: 1,
                      minWidth: 160,
                      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      borderRadius: '8px'
                    }
                  }}
                >
                  {/* Show Profile only for non-admin users */}
                  {role !== 'ADMIN' && (
                    <MenuItem 
                      onClick={() => { navigate('/profile'); handleMenuClose(); }}
                      sx={{
                        fontSize: '0.9rem',
                        fontWeight: 'medium',
                      }}
                    >
                      Profile
                    </MenuItem>
                  )}
                  
                  {/* Show Orders only for buyers (not admin or seller) */}
                  {role !== 'ADMIN' && role !== 'SELLER' && (
                    <MenuItem 
                      onClick={() => { navigate('/orders'); handleMenuClose(); }}
                      sx={{
                        fontSize: '0.9rem',
                        fontWeight: 'medium',
                      }}
                    >
                      Orders
                    </MenuItem>
                  )}
                  
                  <MenuItem 
                    onClick={handleLogout}
                    sx={{
                      fontSize: '0.9rem',
                      fontWeight: 'medium',
                      color: 'red',
                    }}
                  >
                    Logout
                  </MenuItem>
                </Menu>
              </>
            ) : (
              <>
                <Button 
                  component={RouterLink} 
                  to="/login" 
                  sx={{ 
                    mr: 1,
                    color: 'white',
                    fontWeight: 'medium',
                    textTransform: 'none',
                    fontSize: '0.95rem',
                    '&:hover': {
                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    }
                  }}
                >
                  Login
                </Button>
                <Button 
                  component={RouterLink} 
                  to="/register/seller" 
                  sx={{ 
                    color: 'white',
                    fontWeight: 'bold',
                    textTransform: 'none',
                    fontSize: '0.95rem',
                    '&:hover': {
                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    }
                  }}
                >
                  Become Seller
                </Button>
              </>
            )}
          </Toolbar>
        </Box>
        
        {/* Animated overlay for better text visibility */}
        <Box 
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'linear-gradient(to bottom, rgba(0,0,0,0.2), rgba(0,0,0,0.7))',
            zIndex: 2,
            animation: 'fadeIn 2s ease-in-out'
          }}
        />
        
        {/* Text Content Swiper with Enhanced Effects */}
        <Box sx={{ 
          position: 'relative', 
          zIndex: 3, 
          height: '100%', 
          display: 'flex', 
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <Swiper
            ref={textSwiperRef}
            modules={[Autoplay, Navigation, EffectFade]}
            autoplay={{ delay: 4000, disableOnInteraction: false }}
            effect="fade"
            fadeEffect={{ crossFade: true }}
            loop
            style={{ width: '80%', maxWidth: '800px' }}
          >
            {heroTexts.map((text, i) => (
              <SwiperSlide key={i}>
                <Box className="flex flex-col items-center justify-center text-center text-white">
                  <Typography 
                    variant="h1" 
                    component="h1" 
                    sx={{ 
                      fontWeight: 800, 
                      fontSize: { xs: '2.5rem', sm: '3rem', md: '4.5rem' },
                      mb: 2,
                      textShadow: '3px 3px 6px rgba(0,0,0,0.7)',
                      animation: 'slideInFromTop 1s ease-out',
                      '@keyframes slideInFromTop': {
                        '0%': { transform: 'translateY(-50px)', opacity: 0 },
                        '100%': { transform: 'translateY(0)', opacity: 1 }
                      }
                    }}
                  >
                    {text.title}
                  </Typography>
                  <Typography 
                    variant="h4" 
                    component="h2" 
                    sx={{ 
                      fontWeight: 400, 
                      fontSize: { xs: '1.5rem', sm: '1.8rem', md: '2.5rem' },
                      mb: 4,
                      textShadow: '2px 2px 4px rgba(0,0,0,0.7)',
                      animation: 'slideInFromBottom 1s ease-out',
                      '@keyframes slideInFromBottom': {
                        '0%': { transform: 'translateY(50px)', opacity: 0 },
                        '100%': { transform: 'translateY(0)', opacity: 1 }
                      }
                    }}
                  >
                    {text.subtitle}
                  </Typography>
                  <Button 
                    variant="contained" 
                    size="large"
                    sx={{ 
                      backgroundColor: '#fc8019', 
                      '&:hover': { backgroundColor: '#e6730a' },
                      borderRadius: '30px',
                      px: 5,
                      py: 2,
                      fontSize: '1.2rem',
                      fontWeight: 600,
                      textTransform: 'none',
                      boxShadow: '0 6px 16px rgba(252, 128, 25, 0.4)',
                      transform: 'scale(1)',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        transform: 'scale(1.05)',
                        boxShadow: '0 8px 20px rgba(252, 128, 25, 0.6)'
                      },
                      animation: 'pulseButton 2s infinite',
                      '@keyframes pulseButton': {
                        '0%': { boxShadow: '0 6px 16px rgba(252, 128, 25, 0.4)' },
                        '50%': { boxShadow: '0 6px 20px rgba(252, 128, 25, 0.7)' },
                        '100%': { boxShadow: '0 6px 16px rgba(252, 128, 25, 0.4)' }
                      }
                    }}
                    onClick={handleBannerClick}
                  >
                    {text.buttonText}
                  </Button>
                </Box>
              </SwiperSlide>
            ))}
          </Swiper>
        </Box>
        
        {/* Enhanced Custom Navigation Buttons - Made Transparent */}
        <Box
          className="absolute left-4 top-1/2 transform -translate-y-1/2 z-10 rounded-full"
          sx={{
            width: { xs: '50px', sm: '56px' },
            height: { xs: '50px', sm: '56px' },
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            backgroundColor: 'transparent', // Made transparent
            '&:hover': {
              transform: 'translateY(-50%) scale(1.1)',
              backgroundColor: 'rgba(255, 255, 255, 0.2)', // Semi-transparent on hover
            },
            '&:hover svg': {
              color: '#fc8019' // Orange on hover
            }
          }}
          onClick={goPrev}
        >
          <ChevronLeftIcon sx={{ fontSize: { xs: 28, sm: 32 }, color: 'white', transition: 'all 0.3s ease' }} />
        </Box>
        
        <Box
          className="absolute right-4 top-1/2 transform -translate-y-1/2 z-10 rounded-full"
          sx={{
            width: { xs: '50px', sm: '56px' },
            height: { xs: '50px', sm: '56px' },
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            backgroundColor: 'transparent', // Made transparent
            '&:hover': {
              transform: 'translateY(-50%) scale(1.1)',
              backgroundColor: 'rgba(255, 255, 255, 0.2)', // Semi-transparent on hover
            },
            '&:hover svg': {
              color: '#fc8019' // Orange on hover
            }
          }}
          onClick={goNext}
        >
          <ChevronRightIcon sx={{ fontSize: { xs: 28, sm: 32 }, color: 'white', transition: 'all 0.3s ease' }} />
        </Box>
      </Box>

      {/* Categories Section with Images - Now below hero */}
      <Box className="w-full mb-4 mt-4 px-2 sm:px-4 md:px-6 lg:px-8">
        <Typography variant="h4" component="h2" className="mb-8 text-center" sx={{ 
          color: '#333', 
          fontWeight: 700,
          fontSize: { xs: '1.5rem', md: '2rem' },
          position: 'relative',
          display: 'inline-block',
          width: '100%',
          mb: 4,
          '&::after': {
            content: '""',
            position: 'absolute',
            bottom: '-8px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '80px',
            height: '3px',
            backgroundColor: '#fc8019',
            borderRadius: '2px'
          }
        }}>
          Popular Categories
        </Typography>
        
        <Box className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {(categories || []).slice(0, 12).map((cat) => (
            <Box
              key={cat.id}
              className="group cursor-pointer transform transition-all duration-300 hover:scale-105 hover:shadow-lg"
              onClick={() => navigate(`/products?category=${encodeURIComponent(cat.id)}`)}
              sx={{
                borderRadius: '12px',
                overflow: 'hidden',
                backgroundColor: '#fff',
                boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                border: '1px solid #f0f0f0',
                '&:hover': {
                  boxShadow: '0 8px 24px rgba(252, 128, 25, 0.15)',
                  borderColor: '#fc8019',
                  transform: 'translateY(-5px)'
                }
              }}
            >
              {/* Category Image */}
              <Box
                className="relative w-full h-24 md:h-32 bg-gradient-to-br from-orange-100 to-orange-200"
                sx={{
                  backgroundImage: cat.imageUrl ? `url(${cat.imageUrl})` : 'none',
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: cat.imageUrl 
                      ? 'linear-gradient(rgba(0,0,0,0.1), rgba(0,0,0,0.2))' 
                      : 'linear-gradient(135deg, #fc8019, #ff9f4d)',
                    zIndex: 1
                  }
                }}
              >
                {/* Fallback icon if no image */}
                {!cat.imageUrl && (
                  <Box
                    sx={{
                      fontSize: '2rem',
                      color: 'white',
                      zIndex: 2,
                      position: 'relative'
                    }}
                  >
                    🛍️
                  </Box>
                )}
              </Box>
              
              {/* Category Name */}
              <Box className="p-3 text-center">
                <Typography 
                  variant="body2" 
                  className="font-semibold text-sm md:text-base"
                  sx={{ 
                    color: '#333',
                    fontWeight: 600,
                    lineHeight: 1.2,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical'
                  }}
                >
                  {cat.name}
                </Typography>
                
                {/* Product count if available */}
                {cat.productCount && cat.productCount > 0 && (
                  <Typography 
                    variant="caption" 
                    sx={{ 
                      color: '#666',
                      fontSize: '0.75rem',
                      mt: 0.5,
                      display: 'block'
                    }}
                  >
                    {cat.productCount} products
                  </Typography>
                )}
              </Box>
            </Box>
          ))}
        </Box>
        
        
      </Box>

      {/* Error Handling */}
      {apiError && (
        <Box className="w-full px-4 mb-8">
          <Alert severity="error">{apiError}</Alert>
        </Box>
      )}

      {/* Loading Indicator */}
      {loadingBlocks && (
        <Box className="w-full flex justify-center mb-8">
          <CircularProgress sx={{ color: '#fc8019' }} />
        </Box>
      )}

      {/* Featured Products */}
      {renderProductCarousel("Featured Products", featuredProducts, <LocalOfferIcon sx={{ color: '#0a0a0aff' }} />, "featured", "TOP PICKS", "#fff3e0")}

      {/* Just For You */}
      {isAuthenticated && renderProductCarousel("Just For You", personalized, <PersonIcon sx={{ color: '#0a0a0aff' }} />, "personalized", "RECOMMENDED", "#e8f5e9")}


      {/* Final Promo Banner - Full Width */}
      <Box 
        className="w-full my-16 overflow-hidden shadow-lg cursor-pointer"
        onClick={handleBannerClick}
        sx={{ margin: 0, padding: 0 }}
      >
        <img
          src="https://www.only.in/cdn/shop/files/1800-x-600px_Only_Autumm-Desktop.jpg?v=1754457895&width=1800"
          alt="Final Banner"
          className="w-full"
          style={{ display: 'block', width: '100%' }}
        />
      </Box>

      {/* Available Now */}
      {renderProductCarousel("Available Now", available, <ShoppingCartIcon sx={{ color: '#0a0a0aff' }} />, "available", "IN STOCK", "#e3f2fd")}

      {/* New Arrivals */}
      {renderProductCarousel("New Arrivals", newArrivals, <NewReleasesIcon sx={{ color: '#0a0a0aff' }} />, "new", "FRESH", "#fce4ec")}

      {/* Today's Deals (use Swiper here, no manual arrows) */}
      {renderProductCarousel("Today's Deals", featuredProducts, <LocalOfferIcon sx={{ color: '#0a0a0aff' }} />, "deals", "LIMITED TIME", "#f3e5f5")}

      {/* Final Promo Banner - Full Width */}
      {/* <Box 
        className="w-full my-16 overflow-hidden shadow-lg cursor-pointer"
        onClick={handleBannerClick}
        sx={{ margin: 0, padding: 0 }}
      >
        <img
          src="https://rukminim2.flixcart.com/fk-p-flap/50/50/image/e6f79ea8d5594428.jpg?q=50"
          alt="Final Banner"
          className="w-full"
          style={{ display: 'block', width: '100%' }}
        />
      </Box> */}
      
      {/* Category-wise Products (Featured or Trending) */}
      {loadingCategoryProducts ? (
        <Box className="w-full flex justify-center mb-8">
          <CircularProgress sx={{ color: '#fc8019' }} />
        </Box>
      ) : (
        Object.entries(featuredByCategory).map(([categoryName, categoryData]) => 
          renderCategoryProducts(categoryName, categoryData.products, categoryData.type)
        )
      )}

      
        {/* Fraud Notice Section */}
        <Box className="w-full px-2 sm:px-4 md:px-6 lg:px-8">
          <Box sx={{ 
            backgroundColor: '#fff', 
            p: 4, 
            borderRadius: 2, 
            boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
            border: '1px solid #eaeaea'
          }}>
            <Typography variant="h5" sx={{ fontWeight: 700, color: '#1f0000ff', mb: 2 }}>
              CAUTION NOTICE – BEWARE OF FRAUD
            </Typography>
            
            <Typography variant="body2" sx={{ color: '#555', mb: 2 }}>
              It has come to the notice of https://www.zylo.com (Portal) that, some fraudsters are approaching customers: (a) with promotional offers from the Portal; (b) through fake email IDs as well as fake domain names/website links which may appear confusingly similar or identical with the Portal and its Group Companies; and (c) through Social media Apps such as WhatsApp /Facebook/Instagram/Twitter by including the trademark/logo of the and/or the logo as part of their profile pic and pushing fake offers to the innocent public, by luring them with false promises.
            </Typography>
            
            <Typography variant="body2" sx={{ color: '#555', mb: 2, fontWeight: 600 }}>
              CUSTOMERS, GENERAL PUBLIC AND PROSPECTIVE CUSTOMERS ARE HEREBY CAUTIONED:
            </Typography>
            
            <Typography variant="body2" sx={{ color: '#555', mb: 1 }}>
              (i) To exercise caution against fraudsters who may use fake email IDs, fake profiles on Social media (WhatsApp, Facebook, Instagram, Twitter, etc.,) domains, websites, telephones and advertisements in newspapers/magazines, etc. by impersonating themselves to be from the Portal and/or its Group Companies and claim to offer promotional offers, collect customer account details, ask for advance money to process winners, etc.
            </Typography>
            
            <Typography variant="body2" sx={{ color: '#555', mb: 1 }}>
              (ii) Portal or its Group Companies or any of its representatives will NOT call for any advance payment of money from any of its prospects/customers;
            </Typography>
            
            <Typography variant="body2" sx={{ color: '#555', mb: 1 }}>
              (iii) Portal or any of its representatives would NOT ask for any OTP or PIN to offer any promotional offers. You are obliged NOT to share OTP/PIN with any person or authorizing UPI requests in wallets, received from unknown sources, as the same may lead to a fraud, through which, money may be debited from your Bank account and credited to fraudster's account
            </Typography>
            
            <Typography variant="body2" sx={{ color: '#555', mb: 1 }}>
              (iv) Portal email ID contains "https://www.zylo.com" ALONE and does NOT contain any other domain name such as Gmail/Yahoo/Rediff/Ymail, etc., or in any other form.
            </Typography>
            
            <Typography variant="body2" sx={{ color: '#555', mb: 1 }}>
              (v) To exercise caution against fraudsters luring you with fictitious offers by calling you over unidentified phone numbers, fake email ids, fake website/domain and/or through any other physical or electronic medium and styling themselves to be employee/representative of Portal and/or its Group Companies. Before dealing with such fraudsters and/or responding/accessing any fraudulent advertisements, telephone calls, emails and website, to protect themselves against any fraud and criminal acts of the perpetrators, you are advised to act responsibly and are solely obliged to verify: (a) by reaching out to Official customer care number of Portal; or (b) the veracity of such claims from the Company's official website https://www.zylo.com.
            </Typography>
            
            <Typography variant="body2" sx={{ color: '#555', mb: 2 }}>
              General Public and prospective customers are also advised to immediately report any suspicious incident and/or incident of defrauding of money as a result of these fraudulent acts and practices to the authorities in their jurisdiction, i.e. the Police and the Telecommunications regulator, including the Cyber Crime Cell. Please note that any person dealing with such fraudsters will be dealing at his/her own risk and responsibility. https://www.zylo.com and/or any of its Group Companies will not be responsible for any loss suffered or otherwise in this respect.
            </Typography>
          </Box>
        </Box>
        {/* Footer Section with Features and Fraud Notice */}
      <Box sx={{ backgroundColor: '#f8f9fa', py: 6, mt: 8 }}>
        {/* Features Section */}
        <Box className="w-full px-2 sm:px-4 md:px-6 lg:px-8 mb-8">
          <Box className="flex flex-col md:flex-row justify-center items-center gap-8 md:gap-16">
            <Box className="flex flex-col items-center">
              <SwapHorizIcon sx={{ fontSize: 48, color: '#fc8019', mb: 2 }} />
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#333', textAlign: 'center' }}>
                EASY EXCHANGE*
              </Typography>
            </Box>
            
            <Box className="flex flex-col items-center">
              <VerifiedIcon sx={{ fontSize: 48, color: '#fc8019', mb: 2 }} />
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#333', textAlign: 'center' }}>
                100% HANDPICKED
              </Typography>
            </Box>
            
            <Box className="flex flex-col items-center">
              <ThumbUpIcon sx={{ fontSize: 48, color: '#fc8019', mb: 2 }} />
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#333', textAlign: 'center' }}>
                ASSURED QUALITY
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default HomePage;