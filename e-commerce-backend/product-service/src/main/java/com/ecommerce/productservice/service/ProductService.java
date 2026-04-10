package com.ecommerce.productservice.service;

import com.ecommerce.productservice.dto.ProductDto;
import com.ecommerce.productservice.entity.Category;
import com.ecommerce.productservice.entity.Product;
import com.ecommerce.productservice.entity.ProductView;
import com.ecommerce.productservice.exception.ResourceNotFoundException;
import com.ecommerce.productservice.repository.CategoryRepository;
import com.ecommerce.productservice.repository.ProductRepository;
import com.ecommerce.productservice.repository.ProductViewRepository;
import com.ecommerce.productservice.specification.ProductSpecification;
import com.ecommerce.productservice.service.CategoryService;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.CachePut;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.Caching;
import org.springframework.cache.CacheManager;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.PrintWriter;
import java.io.StringWriter;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
@Slf4j
@Transactional
public class ProductService {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private EmailService emailService;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private ProductViewRepository productViewRepository;

    @Autowired
    private CategoryService categoryService;

    @Autowired
    private CacheManager cacheManager;

    @Cacheable(value = "products", key = "#spec.toString() + '_' + #pageable.pageNumber + '_' + #pageable.pageSize")
    public Page<ProductDto> getAllProducts(Specification<Product> spec, Pageable pageable) {
        log.info("Fetching all products from database");
        return productRepository.findAll(spec, pageable).map(this::toDto);
    }

    // Admin method to get all products (including inactive ones)
    public Page<ProductDto> getAllProductsForAdmin(String search, Long categoryId, String categoryName, 
            BigDecimal minPrice, BigDecimal maxPrice, String brand, String color, String size, 
            Integer minRating, Pageable pageable) {
        log.info("🔍 Admin: Fetching all products from database (including inactive)");
        
        // For admin dashboard stats, we want ALL products without any filtering
        // This is the simplest approach - just get all products
        Page<Product> productPage = productRepository.findAll(pageable);
        log.info("🔍 Admin: Found {} products, total: {}", productPage.getContent().size(), productPage.getTotalElements());
        
        return productPage.map(this::toDto);
    }

    @Caching(
        put = { @CachePut(value = "product", key = "#result.id") },  // store newly created product
        evict = { 
            @CacheEvict(value = "products", allEntries = true),  // clear search cache
            @CacheEvict(value = "public-products-content", allEntries = true),  // clear public products content cache
            @CacheEvict(value = "public-products-count", allEntries = true),  // clear public products count cache
            @CacheEvict(value = "seller-products", key = "#sellerId")  // clear seller's product cache
        }
    )
    public ProductDto createProduct(ProductDto productDto, Long sellerId) {
        log.info("Creating product with name: {} for seller: {}", productDto.getName(), sellerId);
        Product product = toEntity(productDto);
        product.setSellerId(sellerId);
        product.setCreatedAt(LocalDateTime.now());
        product.setUpdatedAt(LocalDateTime.now());
        Product savedProduct = productRepository.save(product);
        log.info("Product created successfully with id: {}", savedProduct.getId());
        return toDto(savedProduct);
    }

    public boolean isSellerApproved(Long sellerId) {
        try {
            String sql = "SELECT seller_approved FROM user WHERE id = ?";
            Boolean flag = jdbcTemplate.queryForObject(sql, Boolean.class, sellerId);
            return flag != null && flag;
        } catch (Exception ex) {
            log.warn("Failed to check seller approval for {}: {}", sellerId, ex.getMessage());
            return false;
        }
    }

    @Cacheable(value = "product", key = "#id")
    public ProductDto getProductById(Long id) {
        log.info("🔍 CACHE MISS: Fetching product by id: {} from database", id);
        Product product = productRepository.findById(id)
                .orElseThrow(() -> {
                    log.error("Product not found with id: {}", id);
                    return new ResourceNotFoundException("Product not found with id: " + id);
                });
        
        // Force load all collections to avoid lazy loading issues
        forceLoadCollections(product);
        
        // Convert to DTO (this will be cached by @Cacheable)
        ProductDto result = toDto(product);
        log.info("✅ CACHE STORE: Product {} stored in cache", id);
        return result;
    }
    
    // Helper method to force load all collections to avoid lazy loading issues
    private void forceLoadCollections(Product product) {
        try {
            // Force load imageUrls collection
            if (product.getImageUrls() != null) {
                // Force load by iterating through the collection
                for (String url : product.getImageUrls()) {
                    // This forces each element to be loaded
                    url.toString();
                }
            }
            
            // Force load category and its parent
            if (product.getCategory() != null) {
                product.getCategory().getName(); // Force load category
                product.getCategory().getId(); // Force load category ID
                if (product.getCategory().getParent() != null) {
                    product.getCategory().getParent().getName(); // Force load parent category
                    product.getCategory().getParent().getId(); // Force load parent category ID
                }
            }
        } catch (Exception e) {
            log.warn("Could not force load collections for product {}: {}", product.getId(), e.getMessage());
        }
    }

    public void trackProductView(Long userId, Long productId) {
        try {
            if (userId == null || productId == null) return;
            Product product = productRepository.findById(productId).orElse(null);
            if (product == null) return;
            ProductView view = new ProductView();
            view.setUserId(userId);
            view.setProduct(product);
            view.setViewedAt(java.time.LocalDateTime.now());
            productViewRepository.save(view);
        } catch (Exception ex) {
            log.warn("Failed to track view for user {} product {}: {}", userId, productId, ex.getMessage());
        }
    }

    public List<ProductDto> getRecommendations(Long productId) {
        log.info("Fetching recommendations for product: {}", productId);
        Product base = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + productId));
        Long categoryId = base.getCategory() != null ? base.getCategory().getId() : null;
        if (categoryId == null) {
            return List.of();
        }
        return productRepository.findRecommendations(productId, categoryId)
                .stream().map(this::toDto).collect(java.util.stream.Collectors.toList());
    }

    public List<ProductDto> getPersonalizedRecommendations(Long userId, int limit) {
        List<ProductDto> result = new java.util.ArrayList<>();
        if (userId == null) return result;
        java.time.LocalDateTime since = java.time.LocalDateTime.now().minusDays(30);
        java.util.List<Long> topCategories = productViewRepository.findTopCategoryIdsForUser(userId, since);
        int remaining = limit;
        for (Long catId : topCategories) {
            if (remaining <= 0) break;
            List<Product> products = productRepository.findRecommendations(-1L, catId);
            for (Product p : products) {
                if (remaining <= 0) break;
                result.add(toDto(p));
                remaining--;
            }
        }
        return result;
    }

    // Removed duplicate older variant to avoid ambiguity

    public String exportProductsToCsv() {
        log.info("Exporting all products to CSV");
        List<Product> products = productRepository.findAll();
        return convertProductsToCsv(products);
    }

    public String exportProductsToCsv(Long categoryId) {
        log.info("Exporting products to CSV for category: {}", categoryId);
        List<Product> products = getProductsForCategoryFilter(categoryId);
        return convertProductsToCsv(products);
    }

    private String convertProductsToCsv(List<Product> products) {
        try {
            org.apache.commons.csv.CSVFormat format = org.apache.commons.csv.CSVFormat.DEFAULT
                    .withHeader("ID","Name","Description","Price","Quantity","Brand","Color","Size","CategoryID");
            StringWriter out = new StringWriter();
            try (org.apache.commons.csv.CSVPrinter printer = new org.apache.commons.csv.CSVPrinter(out, format)) {
                for (Product product : products) {
                    printer.printRecord(
                            product.getId(),
                            product.getName(),
                            product.getDescription(),
                            product.getPrice(),
                            product.getQuantity(),
                            product.getBrand(),
                            product.getColor(),
                            product.getSize(),
                            product.getCategory() != null ? product.getCategory().getId() : null
                    );
                }
            }
            return out.toString();
        } catch (Exception ex) {
            throw new RuntimeException("Failed to build CSV", ex);
        }
    }

    public void importProductsFromCsv(InputStream inputStream, Long sellerId) {
        if (inputStream == null) {
            throw new IllegalArgumentException("CSV input stream is null");
        }
        try (org.apache.commons.csv.CSVParser parser = org.apache.commons.csv.CSVFormat.DEFAULT
                .withFirstRecordAsHeader()
                .parse(new InputStreamReader(inputStream))) {
            for (org.apache.commons.csv.CSVRecord record : parser) {
                Product product = new Product();
                product.setName(record.get("Name"));
                product.setDescription(record.get("Description"));
                product.setPrice(new java.math.BigDecimal(record.get("Price")));
                product.setQuantity(Integer.parseInt(record.get("Quantity")));
                product.setBrand(record.get("Brand"));
                product.setColor(record.get("Color"));
                product.setSize(record.get("Size"));
                product.setSellerId(sellerId);
                String categoryIdStr = record.get("CategoryID");
                if (categoryIdStr != null && !categoryIdStr.isBlank()) {
                    Long categoryId = Long.parseLong(categoryIdStr.trim());
                    Category category = categoryRepository.findByIdAndIsActiveTrue(categoryId)
                            .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + categoryId));
                    product.setCategory(category);
                }
                String imageUrlsStr = null;
                try { imageUrlsStr = record.get("ImageUrls"); } catch (Exception ignored) {}
                if (imageUrlsStr != null && !imageUrlsStr.isBlank()) {
                    java.util.List<String> urls = java.util.Arrays.stream(imageUrlsStr.split("[;|]"))
                            .map(String::trim)
                            .filter(s -> !s.isEmpty())
                            .toList();
                    product.setImageUrls(urls);
                }
                productRepository.save(product);
            }
        } catch (Exception e) {
            throw new RuntimeException("Failed to import CSV", e);
        }
    }

    public byte[] exportProductsToPdf(Long categoryId) {
        try {
            List<Product> products = getProductsForCategoryFilter(categoryId);
            java.io.ByteArrayOutputStream baos = new java.io.ByteArrayOutputStream();
            com.lowagie.text.Document document = new com.lowagie.text.Document();
            com.lowagie.text.pdf.PdfWriter.getInstance(document, baos);
            document.open();
            com.lowagie.text.Font titleFont = com.lowagie.text.FontFactory.getFont(com.lowagie.text.FontFactory.HELVETICA_BOLD, 16);
            document.add(new com.lowagie.text.Paragraph("Product Catalog", titleFont));
            document.add(new com.lowagie.text.Paragraph("\n"));
            com.lowagie.text.pdf.PdfPTable table = new com.lowagie.text.pdf.PdfPTable(6);
            table.addCell("ID");
            table.addCell("Name");
            table.addCell("Price");
            table.addCell("Qty");
            table.addCell("Brand");
            table.addCell("CategoryID");
            for (Product p : products) {
                table.addCell(String.valueOf(p.getId()));
                table.addCell(p.getName());
                table.addCell(String.valueOf(p.getPrice()));
                table.addCell(String.valueOf(p.getQuantity()));
                table.addCell(p.getBrand() != null ? p.getBrand() : "");
                table.addCell(p.getCategory() != null ? String.valueOf(p.getCategory().getId()) : "");
            }
            document.add(table);
            document.close();
            return baos.toByteArray();
        } catch (com.lowagie.text.DocumentException e) {
            throw new RuntimeException("Failed to generate PDF", e);
        }
    }

    private List<Product> getProductsForCategoryFilter(Long categoryId) {
        if (categoryId == null) {
            return productRepository.findAll();
        }
        List<Long> ids = categoryService.getDescendantCategoryIds(categoryId);
        org.springframework.data.jpa.domain.Specification<Product> spec = ProductSpecification.hasCategoryIn(ids);
        return productRepository.findAll(spec);
    }

    // Seller-specific methods
    @Cacheable(value = "seller-products", key = "#sellerId")
    public List<ProductDto> getProductsBySeller(Long sellerId) {
        log.info("Fetching products for seller: {} from database", sellerId);
        List<Product> products = productRepository.findBySellerId(sellerId);
        return products.stream().map(this::toDto).collect(java.util.stream.Collectors.toList());
    }

    @Caching(
        put = { @CachePut(value = "product", key = "#productId") },  // update cache with new data
        evict = { 
            @CacheEvict(value = "products", allEntries = true),  // clear search cache
            @CacheEvict(value = "public-products-content", allEntries = true),  // clear public products content cache
            @CacheEvict(value = "public-products-count", allEntries = true),  // clear public products count cache
            @CacheEvict(value = "seller-products", key = "#sellerId")  // clear seller's product cache
        }
    )
    public ProductDto updateProduct(Long productId, ProductDto productDto, Long sellerId) {
        log.info("Updating product {} for seller: {}", productId, sellerId);
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + productId));

        if (!product.getSellerId().equals(sellerId)) {
            throw new RuntimeException("Unauthorized: Product does not belong to seller");
        }

        // Update product fields
        product.setName(productDto.getName());
        product.setDescription(productDto.getDescription());
        product.setPrice(productDto.getPrice());
        product.setQuantity(productDto.getQuantity());
        product.setBrand(productDto.getBrand());
        product.setColor(productDto.getColor());
        product.setSize(productDto.getSize());
        product.setImageUrls(productDto.getImageUrls());
        product.setUpdatedAt(LocalDateTime.now());

        if (productDto.getCategoryId() != null) {
            Category category = categoryRepository.findById(productDto.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + productDto.getCategoryId()));
            product.setCategory(category);
        }

        Product savedProduct = productRepository.save(product);
        log.info("Product updated successfully");
        return toDto(savedProduct);
    }

    @Caching(
        evict = { 
            @CacheEvict(value = "product", key = "#productId"),  // remove specific product from cache
            @CacheEvict(value = "products", allEntries = true),  // clear search cache
            @CacheEvict(value = "public-products-content", allEntries = true),  // clear public products content cache
            @CacheEvict(value = "public-products-count", allEntries = true),  // clear public products count cache
            @CacheEvict(value = "seller-products", key = "#sellerId")  // clear seller's product cache
        }
    )
    public void deleteProduct(Long productId, Long sellerId) {
        log.info("Deleting product {} for seller: {}", productId, sellerId);
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + productId));

        if (!product.getSellerId().equals(sellerId)) {
            throw new RuntimeException("Unauthorized: Product does not belong to seller");
        }

        product.setActive(false);
        product.setUpdatedAt(LocalDateTime.now());
        productRepository.save(product);
        log.info("Product deactivated successfully");
    }

    // Inventory management
    public List<ProductDto> getLowStockProducts(Integer threshold) {
        log.info("Fetching low stock products with threshold: {}", threshold);
        List<Product> products = productRepository.findLowStockProducts(threshold);
        return products.stream().map(this::toDto).collect(java.util.stream.Collectors.toList());
    }

    public List<ProductDto> getAvailableProducts() {
        log.info("Fetching available products");
        List<Product> products = productRepository.findAvailableProducts();
        return products.stream().map(this::toDto).collect(java.util.stream.Collectors.toList());
    }

    @Transactional
    public void updateProductStock(Long id, Integer quantity) {
        log.info("Updating stock for product id: {} by quantity: {}", id, quantity);
        Product product = productRepository.findById(id)
                .orElseThrow(() -> {
                    log.error("Product not found with id: {}", id);
                    return new ResourceNotFoundException("Product not found with id: " + id);
                });
        
        int newQuantity = product.getQuantity() + quantity;
        if (newQuantity < 0) {
            throw new RuntimeException("Insufficient stock");
        }
        
        product.setQuantity(newQuantity);
        product.setUpdatedAt(LocalDateTime.now());
        productRepository.save(product);
        log.info("Stock updated successfully for product id: {}", id);

        if (newQuantity < 5) {
            try {
                String sellerEmail = fetchUserEmail(product.getSellerId());
                if (sellerEmail != null) {
                    emailService.sendSimpleEmail(
                            sellerEmail,
                            "Low Stock Alert: " + product.getName(),
                            "Dear Seller,\n\nYour product '" + product.getName() + "' is low on stock (" + newQuantity + ") . Please restock soon.\n\nThanks."
                    );
                }
            } catch (Exception ex) {
                log.warn("Failed to send low stock email for product {}: {}", id, ex.getMessage());
            }
        }
    }

    // Public product browsing (only active products) - Custom caching solution
    public Page<ProductDto> getPublicProductsCached(String search, Long categoryId, String categoryName, 
            BigDecimal minPrice, BigDecimal maxPrice, String brand, String color, String size, 
            Integer minRating, Pageable pageable) {
        log.info("🔍 Fetching public products with custom caching");
        
        // Create cache key for this specific query
        String cacheKey = createPublicProductsCacheKey(search, categoryId, categoryName, 
                minPrice, maxPrice, brand, color, size, minRating, pageable);
        
        // Try to get from cache first
        List<ProductDto> cachedProducts = getCachedPublicProducts(cacheKey);
        Long cachedTotalCount = getCachedPublicProductsCount(cacheKey);
        
        if (cachedProducts != null && cachedTotalCount != null) {
            log.info("✅ CACHE HIT: Using cached public products");
            return createPageFromCachedData(cachedProducts, cachedTotalCount, pageable);
        }
        
        log.info("🔍 CACHE MISS: Fetching public products from database");
        
        Specification<Product> spec = Specification.allOf(
                ProductSpecification.hasSearchTerm(search),
                ProductSpecification.hasCategoryName(categoryName),
                ProductSpecification.hasPriceBetween(minPrice, maxPrice),
                ProductSpecification.hasBrand(brand),
                ProductSpecification.hasColor(color),
                ProductSpecification.hasSize(size)
        );

        if (categoryId != null) {
            var ids = categoryService.getDescendantCategoryIds(categoryId);
            spec = Specification.allOf(spec, ProductSpecification.hasCategoryIn(ids));
        }

        if (minRating != null) {
            List<Long> ratedProductIds = findProductIdsByMinAverageRating(minRating);
            spec = Specification.allOf(spec, ProductSpecification.hasIdIn(ratedProductIds));
        }
        
        // Add filter for active products and active categories only
        Specification<Product> activeSpec = spec.and(ProductSpecification.hasActiveCategory()).and((root, query, cb) -> 
            cb.and(
                cb.equal(root.get("isActive"), true),
                cb.greaterThan(root.get("quantity"), 0)
            )
        );
        
        // Get total count for pagination
        long totalCount = productRepository.count(activeSpec);
        
        // Get the actual data
        Page<Product> productPage = productRepository.findAll(activeSpec, pageable);
        List<ProductDto> products = productPage.getContent().stream().map(this::toDto).collect(java.util.stream.Collectors.toList());
        
        // Cache the results
        cachePublicProducts(cacheKey, products, totalCount);
        
        log.info("✅ CACHE STORE: Public products stored in cache");
        return createPageFromCachedData(products, totalCount, pageable);
    }
    
    // Helper method to create cache key
    private String createPublicProductsCacheKey(String search, Long categoryId, String categoryName, 
            BigDecimal minPrice, BigDecimal maxPrice, String brand, String color, String size, 
            Integer minRating, Pageable pageable) {
        return String.format("public_%s_%s_%s_%s_%s_%s_%s_%s_%s_%d_%d_%s",
                search != null ? search : "null",
                categoryId != null ? categoryId : "null",
                categoryName != null ? categoryName : "null",
                minPrice != null ? minPrice : "null",
                maxPrice != null ? maxPrice : "null",
                brand != null ? brand : "null",
                color != null ? color : "null",
                size != null ? size : "null",
                minRating != null ? minRating : "null",
                pageable.getPageNumber(),
                pageable.getPageSize(),
                pageable.getSort() != null ? pageable.getSort().toString() : "no-sort"
        );
    }
    
    // Helper method to get cached products
    @Cacheable(value = "public-products-content", key = "#cacheKey")
    public List<ProductDto> getCachedPublicProducts(String cacheKey) {
        return null; // This will be called only when cache miss occurs
    }
    
    // Helper method to get cached count
    @Cacheable(value = "public-products-count", key = "#cacheKey")
    public Long getCachedPublicProductsCount(String cacheKey) {
        return null; // This will be called only when cache miss occurs
    }
    
    // Helper method to cache products
    @CachePut(value = "public-products-content", key = "#cacheKey")
    public List<ProductDto> cachePublicProducts(String cacheKey, List<ProductDto> products, Long totalCount) {
        return products;
    }
    
    // Helper method to cache count
    @CachePut(value = "public-products-count", key = "#cacheKey")
    public Long cachePublicProductsCount(String cacheKey, List<ProductDto> products, Long totalCount) {
        return totalCount;
    }
    
    // Helper method to create Page from cached data
    private Page<ProductDto> createPageFromCachedData(List<ProductDto> products, Long totalCount, Pageable pageable) {
        return new org.springframework.data.domain.PageImpl<>(
                products, 
                pageable, 
                totalCount
        );
    }
    
    // Method to clear all caches (useful for fixing serialization issues)
    public void clearAllCaches() {
        log.info("🧹 Clearing all Redis caches");
        cacheManager.getCacheNames().forEach(cacheName -> {
            cacheManager.getCache(cacheName).clear();
            log.info("✅ Cleared cache: {}", cacheName);
        });
    }
    
    // Method to clear specific product cache
    public void clearProductCache(Long productId) {
        log.info("🧹 Clearing cache for product: {}", productId);
        cacheManager.getCache("product").evict("product::" + productId);
        log.info("✅ Cleared cache for product: {}", productId);
    }
    

    // Public product browsing (only active products) - Non-cached version for backward compatibility
    public Page<ProductDto> getPublicProducts(Specification<Product> spec, Pageable pageable) {
        log.info("🔍 Fetching public products from database");
        // Add filter for active products and active categories only
        Specification<Product> activeSpec = spec.and(ProductSpecification.hasActiveCategory()).and((root, query, cb) -> 
            cb.and(
                cb.equal(root.get("isActive"), true),
                cb.greaterThan(root.get("quantity"), 0)
            )
        );
        Page<ProductDto> result = productRepository.findAll(activeSpec, pageable).map(this::toDto);
        return result;
    }

    /**
     * Returns product IDs whose average rating in the review service is >= minRating.
     * Expects a reviews table accessible via the same datasource (gateway DB) with columns: product_id, rating.
     */
    public List<Long> findProductIdsByMinAverageRating(int minRating) {
        try {
            String sql = "SELECT product_id FROM reviews GROUP BY product_id HAVING AVG(rating) >= ?";
            return jdbcTemplate.query(sql, (rs, rowNum) -> rs.getLong(1), minRating);
        } catch (Exception ex) {
            log.warn("Failed to fetch product ids by rating: {}", ex.getMessage());
            return java.util.Collections.emptyList();
        }
    }

    private ProductDto toDto(Product product) {
        ProductDto dto = new ProductDto();
        dto.setId(product.getId());
        dto.setName(product.getName());
        dto.setDescription(product.getDescription());
        dto.setPrice(product.getPrice());
        dto.setQuantity(product.getQuantity());
        dto.setBrand(product.getBrand());
        dto.setColor(product.getColor());
        dto.setSize(product.getSize());
        
        // Safely handle imageUrls collection - create a detached copy
        try {
            List<String> imageUrls = product.getImageUrls();
            if (imageUrls != null) {
                // Create a new ArrayList to detach from Hibernate proxies
                dto.setImageUrls(new java.util.ArrayList<>(imageUrls));
            } else {
                dto.setImageUrls(new java.util.ArrayList<>());
            }
        } catch (Exception e) {
            log.warn("Could not load imageUrls for product {}: {}", product.getId(), e.getMessage());
            dto.setImageUrls(new java.util.ArrayList<>()); // Set empty list as fallback
        }
        
        dto.setCreatedAt(product.getCreatedAt());
        dto.setUpdatedAt(product.getUpdatedAt());
        
        // Safely handle category information
        if (product.getCategory() != null) {
            dto.setCategoryId(product.getCategory().getId());
            dto.setCategoryName(product.getCategory().getName());
            try {
            if (product.getCategory().getParent() != null) {
                dto.setParentCategoryName(product.getCategory().getParent().getName());
                }
            } catch (Exception e) {
                log.warn("Could not load parent category for product {}: {}", product.getId(), e.getMessage());
                dto.setParentCategoryName(null);
            }
        }
        return dto;
    }

    private Product toEntity(ProductDto dto) {
        Product product = new Product();
        product.setName(dto.getName());
        product.setDescription(dto.getDescription());
        product.setPrice(dto.getPrice());
        product.setQuantity(dto.getQuantity());
        product.setBrand(dto.getBrand());
        product.setColor(dto.getColor());
        product.setSize(dto.getSize());
        product.setImageUrls(dto.getImageUrls());
        if (dto.getCategoryId() != null) {
            Category category = categoryRepository.findByIdAndIsActiveTrue(dto.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + dto.getCategoryId()));
            product.setCategory(category);
        }
        return product;
    }

    private String fetchUserEmail(Long userId) {
        if (userId == null) return null;
        try {
            String sql = "SELECT email FROM user WHERE id = ?";
            return jdbcTemplate.queryForObject(sql, String.class, userId);
        } catch (Exception ex) {
            log.warn("Failed to fetch user email for userId {}: {}", userId, ex.getMessage());
            return null;
        }
    }

    // Category-wise product methods
    public Page<ProductDto> getProductsByCategory(Long categoryId, Pageable pageable) {
        log.info("Fetching products for category: {}", categoryId);
        List<Long> categoryIds = categoryService.getDescendantCategoryIds(categoryId);
        Specification<Product> spec = ProductSpecification.hasCategoryIn(categoryIds)
                .and(ProductSpecification.hasActiveCategory())
                .and((root, query, cb) -> 
                    cb.and(
                        cb.equal(root.get("isActive"), true),
                        cb.greaterThan(root.get("quantity"), 0)
                    )
                );
        return productRepository.findAll(spec, pageable).map(this::toDto);
    }

    public List<ProductDto> getFeaturedProductsByCategory(Long categoryId, int limit) {
        log.info("Fetching featured products for category: {} with limit: {}", categoryId, limit);
        List<Long> categoryIds = categoryService.getDescendantCategoryIds(categoryId);
        Specification<Product> spec = ProductSpecification.hasCategoryIn(categoryIds)
                .and(ProductSpecification.hasActiveCategory())
                .and((root, query, cb) -> 
                    cb.and(
                        cb.equal(root.get("isActive"), true),
                        cb.greaterThan(root.get("quantity"), 0)
                    )
                );
        
        return productRepository.findAll(spec, 
            org.springframework.data.domain.PageRequest.of(0, limit, 
                org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "createdAt")))
            .getContent().stream().map(this::toDto).collect(java.util.stream.Collectors.toList());
    }

    public List<ProductDto> getNewArrivalsByCategory(Long categoryId, int limit) {
        log.info("Fetching new arrivals for category: {} with limit: {}", categoryId, limit);
        List<Long> categoryIds = categoryService.getDescendantCategoryIds(categoryId);
        Specification<Product> spec = ProductSpecification.hasCategoryIn(categoryIds)
                .and(ProductSpecification.hasActiveCategory())
                .and((root, query, cb) -> 
                    cb.and(
                        cb.equal(root.get("isActive"), true),
                        cb.greaterThan(root.get("quantity"), 0)
                    )
                );
        
        return productRepository.findAll(spec, 
            org.springframework.data.domain.PageRequest.of(0, limit, 
                org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "createdAt")))
            .getContent().stream().map(this::toDto).collect(java.util.stream.Collectors.toList());
    }

    public List<ProductDto> getTopRatedProductsByCategory(Long categoryId, int limit) {
        log.info("Fetching top rated products for category: {} with limit: {}", categoryId, limit);
        List<Long> categoryIds = categoryService.getDescendantCategoryIds(categoryId);
        Specification<Product> spec = ProductSpecification.hasCategoryIn(categoryIds)
                .and(ProductSpecification.hasActiveCategory())
                .and((root, query, cb) -> 
                    cb.and(
                        cb.equal(root.get("isActive"), true),
                        cb.greaterThan(root.get("quantity"), 0)
                    )
                );
        
        // Get products with ratings >= 4.0
        List<Long> ratedProductIds = findProductIdsByMinAverageRating(4);
        if (!ratedProductIds.isEmpty()) {
            spec = spec.and(ProductSpecification.hasIdIn(ratedProductIds));
        }
        
        return productRepository.findAll(spec, 
            org.springframework.data.domain.PageRequest.of(0, limit, 
                org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "createdAt")))
            .getContent().stream().map(this::toDto).collect(java.util.stream.Collectors.toList());
    }

    public Map<String, List<ProductDto>> getFeaturedProductsByAllCategories(int limitPerCategory) {
        log.info("Fetching featured products for all categories with limit: {}", limitPerCategory);
        Map<String, List<ProductDto>> result = new java.util.HashMap<>();
        
        List<Category> rootCategories = categoryRepository.findByParentIsNullAndIsActiveTrue();
        for (Category category : rootCategories) {
            List<ProductDto> products = getFeaturedProductsByCategory(category.getId(), limitPerCategory);
            if (!products.isEmpty()) {
                result.put(category.getName(), products);
            }
        }
        
        return result;
    }

    public Map<String, List<ProductDto>> getTrendingProductsByAllCategories(int limitPerCategory) {
        log.info("Fetching trending products for all categories with limit: {}", limitPerCategory);
        Map<String, List<ProductDto>> result = new java.util.HashMap<>();
        
        List<Category> rootCategories = categoryRepository.findByParentIsNullAndIsActiveTrue();
        for (Category category : rootCategories) {
            List<ProductDto> products = getNewArrivalsByCategory(category.getId(), limitPerCategory);
            if (!products.isEmpty()) {
                result.put(category.getName(), products);
            }
        }
        
        return result;
    }
}
