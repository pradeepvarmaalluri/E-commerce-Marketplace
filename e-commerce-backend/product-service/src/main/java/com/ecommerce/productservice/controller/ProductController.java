package com.ecommerce.productservice.controller;

import com.ecommerce.productservice.dto.*;
import com.ecommerce.productservice.entity.Product;
import com.ecommerce.productservice.service.*;
import com.ecommerce.productservice.specification.ProductSpecification;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpHeaders;
import com.ecommerce.productservice.util.JwtUtil;

import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    @Autowired
    private ProductService productService;

    @Autowired
    private CartService cartService;

    @Autowired
    private WishlistService wishlistService;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private CategoryService categoryService;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<ProductDto>>> getAllProducts(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String categoryName,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) String brand,
            @RequestParam(required = false) String color,
            @RequestParam(required = false) String size,
            @RequestParam(required = false) Integer minRating,
            @RequestParam(required = false) Boolean admin,
            Pageable pageable) {

        Page<ProductDto> products;
        
        // If admin=true, return all products (including inactive ones)
        if (Boolean.TRUE.equals(admin)) {
            products = productService.getAllProductsForAdmin(search, categoryId, categoryName, 
                    minPrice, maxPrice, brand, color, size, minRating, pageable);
        } else {
            // Public API - only active products
            products = productService.getPublicProductsCached(search, categoryId, categoryName, 
                    minPrice, maxPrice, brand, color, size, minRating, pageable);
        }
        
        ApiResponse<Page<ProductDto>> response = new ApiResponse<>(true, "Products retrieved successfully.", products);
        return ResponseEntity.ok(response);
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ProductDto>> createProduct(
            @Valid @RequestBody ProductDto productDto,
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization) {
        Long sellerId = extractUserId(authorization);
        String role = extractUserRole(authorization);
        
        if (!"SELLER".equals(role) && !"ADMIN".equals(role)) {
            throw new RuntimeException("Only sellers and admins can create products");
        }

        // Ensure seller is approved
        boolean sellerApproved = isSellerApproved(sellerId);
        if (!sellerApproved && !"ADMIN".equals(role)) {
            throw new RuntimeException("Seller is not approved to add products");
        }
        
        ProductDto createdProduct = productService.createProduct(productDto, sellerId);
        ApiResponse<ProductDto> response = new ApiResponse<>(true, "Product created successfully.", createdProduct);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ProductDto>> getProductById(@PathVariable Long id, @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization) {
        Long userId = null;
        if (authorization != null && authorization.startsWith("Bearer ")) {
            try { userId = jwtUtil.getUserId(authorization.substring(7)); } catch (Exception ignored) {}
        }
        if (userId != null) {
            productService.trackProductView(userId, id);
        }
        ProductDto product = productService.getProductById(id);
        ApiResponse<ProductDto> response = new ApiResponse<>(true, "Product retrieved successfully.", product);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}/recommendations")
    public ResponseEntity<ApiResponse<List<ProductDto>>> getRecommendations(@PathVariable Long id) {
        List<ProductDto> recs = productService.getRecommendations(id);
        ApiResponse<List<ProductDto>> response = new ApiResponse<>(true, "Recommendations fetched successfully.", recs);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/personalized")
    public ResponseEntity<ApiResponse<List<ProductDto>>> getPersonalizedRecommendations(
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization,
            @RequestParam(defaultValue = "10") int limit) {
        Long userId = extractUserId(authorization);
        List<ProductDto> recs = productService.getPersonalizedRecommendations(userId, Math.max(1, Math.min(50, limit)));
        ApiResponse<List<ProductDto>> response = new ApiResponse<>(true, "Personalized recommendations fetched successfully.", recs);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}/stock")
    public ResponseEntity<ApiResponse<Void>> updateProductStock(
            @PathVariable Long id, 
            @RequestParam Integer quantity,
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization) {
        String role = extractUserRole(authorization);
        
        if (!"SELLER".equals(role) && !"ADMIN".equals(role)) {
            throw new RuntimeException("Only sellers and admins can update product stock");
        }
        
        productService.updateProductStock(id, quantity);
        ApiResponse<Void> response = new ApiResponse<>(true, "Product stock updated successfully.", null);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/export/csv")
    public ResponseEntity<String> exportProductsToCsv(@RequestParam(required = false) Long categoryId) {
        String csvData = categoryId == null ? productService.exportProductsToCsv() : productService.exportProductsToCsv(categoryId);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.TEXT_PLAIN);
        headers.setContentDispositionFormData("attachment", "products.csv");
        return ResponseEntity.ok().headers(headers).body(csvData);
    }

    @PostMapping(value = "/import/csv", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<Void>> importProductsFromCsv(
            @RequestPart("file") org.springframework.web.multipart.MultipartFile file,
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization) throws java.io.IOException {
        Long sellerId = extractUserId(authorization);
        String role = extractUserRole(authorization);
        if (!"SELLER".equals(role) && !"ADMIN".equals(role)) {
            throw new RuntimeException("Only sellers and admins can import products");
        }
        productService.importProductsFromCsv(file.getInputStream(), sellerId);
        ApiResponse<Void> response = new ApiResponse<>(true, "Products imported successfully.", null);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/import/template")
    public ResponseEntity<String> downloadImportTemplate() {
        String header = "Name,Description,Price,Quantity,Brand,Color,Size,CategoryID,ImageUrls\n";
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.TEXT_PLAIN);
        headers.setContentDispositionFormData("attachment", "product_import_template.csv");
        return ResponseEntity.ok().headers(headers).body(header);
    }

    @GetMapping("/export/pdf")
    public ResponseEntity<byte[]> exportProductsToPdf(@RequestParam(required = false) Long categoryId) {
        byte[] pdf = productService.exportProductsToPdf(categoryId);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDispositionFormData("attachment", "products.pdf");
        return ResponseEntity.ok().headers(headers).body(pdf);
    }

    // Cart endpoints
    @PostMapping("/cart/add")
    public ResponseEntity<ApiResponse<CartDto>> addToCart(
            @Valid @RequestBody AddToCartRequest request,
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization) {
        Long userId = extractUserId(authorization);
        CartDto cart = cartService.addToCart(userId, request);
        ApiResponse<CartDto> response = new ApiResponse<>(true, "Product added to cart successfully.", cart);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/cart")
    public ResponseEntity<ApiResponse<CartDto>> getCart(@RequestHeader(HttpHeaders.AUTHORIZATION) String authorization) {
        Long userId = extractUserId(authorization);
        CartDto cart = cartService.getCartByUserId(userId);
        ApiResponse<CartDto> response = new ApiResponse<>(true, "Cart retrieved successfully.", cart);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/cart/update")
    public ResponseEntity<ApiResponse<CartDto>> updateCartItem(
            @RequestParam Long productId,
            @RequestParam Integer quantity,
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization) {
        Long userId = extractUserId(authorization);
        CartDto cart = cartService.updateCartItemQuantity(userId, productId, quantity);
        ApiResponse<CartDto> response = new ApiResponse<>(true, "Cart updated successfully.", cart);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/cart/remove")
    public ResponseEntity<ApiResponse<Void>> removeFromCart(
            @RequestParam Long productId,
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization) {
        Long userId = extractUserId(authorization);
        cartService.removeFromCart(userId, productId);
        ApiResponse<Void> response = new ApiResponse<>(true, "Product removed from cart successfully.", null);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/cart/clear")
    public ResponseEntity<ApiResponse<Void>> clearCart(@RequestHeader(HttpHeaders.AUTHORIZATION) String authorization) {
        Long userId = extractUserId(authorization);
        cartService.clearCart(userId);
        ApiResponse<Void> response = new ApiResponse<>(true, "Cart cleared successfully.", null);
        return ResponseEntity.ok(response);
    }

    // Wishlist endpoints
    @PostMapping("/wishlist/add")
    public ResponseEntity<ApiResponse<WishlistDto>> addToWishlist(
            @RequestParam Long productId,
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization) {
        Long userId = extractUserId(authorization);
        WishlistDto wishlist = wishlistService.addToWishlist(userId, productId);
        ApiResponse<WishlistDto> response = new ApiResponse<>(true, "Product added to wishlist successfully.", wishlist);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/wishlist")
    public ResponseEntity<ApiResponse<List<WishlistDto>>> getWishlist(@RequestHeader(HttpHeaders.AUTHORIZATION) String authorization) {
        Long userId = extractUserId(authorization);
        List<WishlistDto> wishlist = wishlistService.getWishlistByUserId(userId);
        ApiResponse<List<WishlistDto>> response = new ApiResponse<>(true, "Wishlist retrieved successfully.", wishlist);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/wishlist/remove")
    public ResponseEntity<ApiResponse<Void>> removeFromWishlist(
            @RequestParam Long productId,
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization) {
        Long userId = extractUserId(authorization);
        wishlistService.removeFromWishlist(userId, productId);
        ApiResponse<Void> response = new ApiResponse<>(true, "Product removed from wishlist successfully.", null);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/wishlist/check")
    public ResponseEntity<ApiResponse<Boolean>> isInWishlist(
            @RequestParam Long productId,
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization) {
        Long userId = extractUserId(authorization);
        boolean isInWishlist = wishlistService.isInWishlist(userId, productId);
        ApiResponse<Boolean> response = new ApiResponse<>(true, "Wishlist status retrieved successfully.", isInWishlist);
        return ResponseEntity.ok(response);
    }

    // Seller endpoints
    @GetMapping("/seller/products")
    public ResponseEntity<ApiResponse<List<ProductDto>>> getSellerProducts(@RequestHeader(HttpHeaders.AUTHORIZATION) String authorization) {
        Long sellerId = extractUserId(authorization);
        String role = extractUserRole(authorization);
        
        if (!"SELLER".equals(role) && !"ADMIN".equals(role)) {
            throw new RuntimeException("Only sellers and admins can view seller products");
        }
        
        List<ProductDto> products = productService.getProductsBySeller(sellerId);
        ApiResponse<List<ProductDto>> response = new ApiResponse<>(true, "Seller products retrieved successfully.", products);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/seller/products/{productId}")
    public ResponseEntity<ApiResponse<ProductDto>> updateSellerProduct(
            @PathVariable Long productId,
            @Valid @RequestBody ProductDto productDto,
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization) {
        Long sellerId = extractUserId(authorization);
        String role = extractUserRole(authorization);
        
        if (!"SELLER".equals(role) && !"ADMIN".equals(role)) {
            throw new RuntimeException("Only sellers and admins can update products");
        }
        
        ProductDto updatedProduct = productService.updateProduct(productId, productDto, sellerId);
        ApiResponse<ProductDto> response = new ApiResponse<>(true, "Product updated successfully.", updatedProduct);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/seller/products/{productId}")
    public ResponseEntity<ApiResponse<Void>> deleteSellerProduct(
            @PathVariable Long productId,
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization) {
        Long sellerId = extractUserId(authorization);
        String role = extractUserRole(authorization);
        
        if (!"SELLER".equals(role) && !"ADMIN".equals(role)) {
            throw new RuntimeException("Only sellers and admins can delete products");
        }
        
        productService.deleteProduct(productId, sellerId);
        ApiResponse<Void> response = new ApiResponse<>(true, "Product deleted successfully.", null);
        return ResponseEntity.ok(response);
    }

    private Long extractUserId(String authorizationHeader) {
        if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {
            throw new RuntimeException("Missing or invalid Authorization header");
        }
        String token = authorizationHeader.substring(7);
        Long id = jwtUtil.getUserId(token);
        if (id == null) {
            throw new RuntimeException("Invalid token: user id missing");
        }
        return id;
    }

    private String extractUserRole(String authorizationHeader) {
        if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {
            throw new RuntimeException("Missing or invalid Authorization header");
        }
        String token = authorizationHeader.substring(7);
        String role = jwtUtil.getUserRole(token);
        if (role == null) {
            throw new RuntimeException("Invalid token: user role missing");
        }
        return role;
    }

    private boolean isSellerApproved(Long sellerId) {
        try {
            // Single DB cross-service access via JDBC Template
            // SELECT seller_approved flag from user table
            String sql = "SELECT seller_approved FROM user WHERE id = ?";
            // Use the ProductService's jdbcTemplate through a helper or add a minimal method;
            // here we delegate to service where JdbcTemplate is available
            return productService.isSellerApproved(sellerId);
        } catch (Exception ex) {
            return false;
        }
    }

    // Inventory management endpoints
    @GetMapping("/inventory/low-stock")
    public ResponseEntity<ApiResponse<List<ProductDto>>> getLowStockProducts(@RequestParam(defaultValue = "5") Integer threshold) {
        List<ProductDto> products = productService.getLowStockProducts(threshold);
        ApiResponse<List<ProductDto>> response = new ApiResponse<>(true, "Low stock products retrieved successfully.", products);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/inventory/available")
    public ResponseEntity<ApiResponse<List<ProductDto>>> getAvailableProducts() {
        List<ProductDto> products = productService.getAvailableProducts();
        ApiResponse<List<ProductDto>> response = new ApiResponse<>(true, "Available products retrieved successfully.", products);
        return ResponseEntity.ok(response);
    }

    // Category-wise product endpoints
    @GetMapping("/category/{categoryId}")
    public ResponseEntity<ApiResponse<Page<ProductDto>>> getProductsByCategory(
            @PathVariable Long categoryId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size,
            @RequestParam(required = false) String sortBy,
            @RequestParam(required = false) String sortOrder) {
        
        Pageable pageable = PageRequest.of(page, size);
        if (sortBy != null && !sortBy.isEmpty()) {
            Sort.Direction direction = "desc".equalsIgnoreCase(sortOrder) ? Sort.Direction.DESC : Sort.Direction.ASC;
            pageable = PageRequest.of(page, size, Sort.by(direction, sortBy));
        }
        
        Page<ProductDto> products = productService.getProductsByCategory(categoryId, pageable);
        ApiResponse<Page<ProductDto>> response = new ApiResponse<>(true, "Products by category retrieved successfully.", products);
        return ResponseEntity.ok(response);
    }


    @GetMapping("/category/{categoryId}/featured")
    public ResponseEntity<ApiResponse<List<ProductDto>>> getFeaturedProductsByCategory(
            @PathVariable Long categoryId,
            @RequestParam(defaultValue = "8") int limit) {
        
        List<ProductDto> products = productService.getFeaturedProductsByCategory(categoryId, limit);
        ApiResponse<List<ProductDto>> response = new ApiResponse<>(true, "Featured products by category retrieved successfully.", products);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/category/{categoryId}/new-arrivals")
    public ResponseEntity<ApiResponse<List<ProductDto>>> getNewArrivalsByCategory(
            @PathVariable Long categoryId,
            @RequestParam(defaultValue = "8") int limit) {
        
        List<ProductDto> products = productService.getNewArrivalsByCategory(categoryId, limit);
        ApiResponse<List<ProductDto>> response = new ApiResponse<>(true, "New arrivals by category retrieved successfully.", products);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/category/{categoryId}/top-rated")
    public ResponseEntity<ApiResponse<List<ProductDto>>> getTopRatedProductsByCategory(
            @PathVariable Long categoryId,
            @RequestParam(defaultValue = "8") int limit) {
        
        List<ProductDto> products = productService.getTopRatedProductsByCategory(categoryId, limit);
        ApiResponse<List<ProductDto>> response = new ApiResponse<>(true, "Top rated products by category retrieved successfully.", products);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/categories/featured")
    public ResponseEntity<ApiResponse<Map<String, List<ProductDto>>>> getFeaturedProductsByAllCategories(
            @RequestParam(defaultValue = "4") int limitPerCategory) {
        
        Map<String, List<ProductDto>> productsByCategory = productService.getFeaturedProductsByAllCategories(limitPerCategory);
        ApiResponse<Map<String, List<ProductDto>>> response = new ApiResponse<>(true, "Featured products by all categories retrieved successfully.", productsByCategory);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/categories/trending")
    public ResponseEntity<ApiResponse<Map<String, List<ProductDto>>>> getTrendingProductsByAllCategories(
            @RequestParam(defaultValue = "4") int limitPerCategory) {
        
        Map<String, List<ProductDto>> productsByCategory = productService.getTrendingProductsByAllCategories(limitPerCategory);
        ApiResponse<Map<String, List<ProductDto>>> response = new ApiResponse<>(true, "Trending products by all categories retrieved successfully.", productsByCategory);
        return ResponseEntity.ok(response);
    }
    
    @PostMapping("/cache/clear")
    public ResponseEntity<ApiResponse<String>> clearCache() {
        productService.clearAllCaches();
        ApiResponse<String> response = new ApiResponse<>(true, "All caches cleared successfully.", "Cache cleared");
        return ResponseEntity.ok(response);
    }
    
    @PostMapping("/cache/clear/{productId}")
    public ResponseEntity<ApiResponse<String>> clearProductCache(@PathVariable Long productId) {
        productService.clearProductCache(productId);
        ApiResponse<String> response = new ApiResponse<>(true, "Product cache cleared successfully.", "Cache cleared for product: " + productId);
        return ResponseEntity.ok(response);
    }
    
    // Public endpoint to clear cache without authentication (for testing)
    @PostMapping("/public/cache/clear")
    public ResponseEntity<ApiResponse<String>> clearCachePublic() {
        productService.clearAllCaches();
        ApiResponse<String> response = new ApiResponse<>(true, "All caches cleared successfully.", "Cache cleared");
        return ResponseEntity.ok(response);
    }
}
