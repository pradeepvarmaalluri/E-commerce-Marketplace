package com.ecommerce.productservice.service;

import com.ecommerce.productservice.dto.WishlistDto;
import com.ecommerce.productservice.entity.Product;
import com.ecommerce.productservice.entity.Wishlist;
import com.ecommerce.productservice.exception.ResourceNotFoundException;
import com.ecommerce.productservice.repository.ProductRepository;
import com.ecommerce.productservice.repository.WishlistRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Slf4j
@Transactional
public class WishlistService {

    @Autowired
    private WishlistRepository wishlistRepository;

    @Autowired
    private ProductRepository productRepository;

    @Transactional
    public WishlistDto addToWishlist(Long userId, Long productId) {
        log.info("Adding product {} to wishlist for user {}", productId, userId);

        // Check if product exists
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + productId));

        // Check if already in wishlist
        if (wishlistRepository.existsByUserIdAndProductId(userId, productId)) {
            throw new RuntimeException("Product already in wishlist");
        }

        // Add to wishlist
        Wishlist wishlist = new Wishlist();
        wishlist.setUserId(userId);
        wishlist.setProduct(product);
        Wishlist savedWishlist = wishlistRepository.save(wishlist);

        log.info("Product added to wishlist successfully");
        return convertToDto(savedWishlist);
    }

    public List<WishlistDto> getWishlistByUserId(Long userId) {
        log.info("Fetching wishlist for user {}", userId);
        
        List<Wishlist> wishlistItems = wishlistRepository.findByUserId(userId);
        return wishlistItems.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public void removeFromWishlist(Long userId, Long productId) {
        log.info("Removing product {} from wishlist for user {}", productId, userId);

        if (!wishlistRepository.existsByUserIdAndProductId(userId, productId)) {
            throw new ResourceNotFoundException("Product not found in wishlist");
        }

        wishlistRepository.deleteByUserIdAndProductId(userId, productId);
        log.info("Product removed from wishlist successfully");
    }

    public boolean isInWishlist(Long userId, Long productId) {
        return wishlistRepository.existsByUserIdAndProductId(userId, productId);
    }

    private WishlistDto convertToDto(Wishlist wishlist) {
        WishlistDto dto = new WishlistDto();
        dto.setId(wishlist.getId());
        dto.setUserId(wishlist.getUserId());
        dto.setProductId(wishlist.getProduct().getId());
        dto.setProductName(wishlist.getProduct().getName());
        dto.setProductPrice(wishlist.getProduct().getPrice());
        dto.setProductImage(wishlist.getProduct().getImageUrls() != null && !wishlist.getProduct().getImageUrls().isEmpty() 
                ? wishlist.getProduct().getImageUrls().get(0) : null);
        dto.setCreatedAt(wishlist.getCreatedAt());
        return dto;
    }
}
