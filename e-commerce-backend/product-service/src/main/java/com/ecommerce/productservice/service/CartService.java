package com.ecommerce.productservice.service;

import com.ecommerce.productservice.dto.*;
import com.ecommerce.productservice.entity.*;
import com.ecommerce.productservice.exception.ResourceNotFoundException;
import com.ecommerce.productservice.repository.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Slf4j
@Transactional
public class CartService {

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private CartItemRepository cartItemRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private DiscountService discountService;

    @Transactional
    public CartDto applyCouponToCart(Long userId, String couponCode) {
        log.info("Applying coupon {} to cart for user {}", couponCode, userId);

        Cart cart = cartRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found for user: " + userId));

        BigDecimal totalAmount = calculateTotalAmount(cart);
        BigDecimal discountAmount = discountService.applyCoupon(couponCode, userId, totalAmount);

        cart.setAppliedCouponCode(couponCode);
        cart.setDiscountAmount(discountAmount);
        cart.setUpdatedAt(LocalDateTime.now());
        cartRepository.save(cart);

        log.info("Coupon applied successfully");
        return convertToDto(cart);
    }

    @Transactional
    public CartDto removeCouponFromCart(Long userId) {
        log.info("Removing coupon from cart for user {}", userId);

        Cart cart = cartRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found for user: " + userId));

        cart.setAppliedCouponCode(null);
        cart.setDiscountAmount(null);
        cart.setUpdatedAt(LocalDateTime.now());
        cartRepository.save(cart);

        log.info("Coupon removed successfully");
        return convertToDto(cart);
    }

    @Transactional
    public CartDto addToCart(Long userId, AddToCartRequest request) {
        log.info("Adding product {} to cart for user {}", request.getProductId(), userId);

        // Get or create cart for user
        Cart cart = cartRepository.findByUserId(userId)
                .orElseGet(() -> {
                    Cart newCart = new Cart();
                    newCart.setUserId(userId);
                    return cartRepository.save(newCart);
                });

        // Get product details
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + request.getProductId()));

        // Check if product is available
        if (!product.isActive() || product.getQuantity() < request.getQuantity()) {
            throw new RuntimeException("Product not available or insufficient stock");
        }

        // Check if item already exists in cart
        Optional<CartItem> existingItem = cartItemRepository.findByCartIdAndProductId(cart.getId(), request.getProductId());
        
        if (existingItem.isPresent()) {
            // Update quantity
            CartItem item = existingItem.get();
            item.setQuantity(item.getQuantity() + request.getQuantity());
            cartItemRepository.save(item);
        } else {
            // Create new cart item
            CartItem cartItem = new CartItem();
            cartItem.setCart(cart);
            cartItem.setProduct(product);
            cartItem.setQuantity(request.getQuantity());
            cartItem.setPrice(product.getPrice());
            cartItemRepository.save(cartItem);
        }

        // Update cart timestamp
        cart.setUpdatedAt(LocalDateTime.now());
        cartRepository.save(cart);

        log.info("Product added to cart successfully");
        return getCartByUserId(userId);
    }

    public CartDto getCartByUserId(Long userId) {
        log.info("Fetching cart for user {}", userId);
        
        Cart cart = cartRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found for user: " + userId));

        return convertToDto(cart);
    }

    @Transactional
    public CartDto updateCartItemQuantity(Long userId, Long productId, Integer quantity) {
        log.info("Updating cart item quantity for user {} product {} to {}", userId, productId, quantity);

        Cart cart = cartRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found for user: " + userId));

        CartItem cartItem = cartItemRepository.findByCartIdAndProductId(cart.getId(), productId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found"));

        if (quantity <= 0) {
            cartItemRepository.delete(cartItem);
        } else {
            cartItem.setQuantity(quantity);
            cartItemRepository.save(cartItem);
        }

        cart.setUpdatedAt(LocalDateTime.now());
        cartRepository.save(cart);

        return convertToDto(cart);
    }

    @Transactional
    public void removeFromCart(Long userId, Long productId) {
        log.info("Removing product {} from cart for user {}", productId, userId);

        Cart cart = cartRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found for user: " + userId));

        cartItemRepository.deleteByCartIdAndProductId(cart.getId(), productId);
        
        cart.setUpdatedAt(LocalDateTime.now());
        cartRepository.save(cart);

        log.info("Product removed from cart successfully");
    }

    @Transactional
    public void clearCart(Long userId) {
        log.info("Clearing cart for user {}", userId);

        Cart cart = cartRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found for user: " + userId));

        cartItemRepository.deleteByCartId(cart.getId());
        
        cart.setUpdatedAt(LocalDateTime.now());
        cartRepository.save(cart);

        log.info("Cart cleared successfully");
    }

    private CartDto convertToDto(Cart cart) {
        CartDto dto = new CartDto();
        dto.setId(cart.getId());
        dto.setUserId(cart.getUserId());
        dto.setCreatedAt(cart.getCreatedAt());
        dto.setUpdatedAt(cart.getUpdatedAt());

        List<CartItemDto> cartItemDtos = (cart.getCartItems() == null ? java.util.Collections.<CartItem>emptyList() : cart.getCartItems()).stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
        dto.setCartItems(cartItemDtos);

        BigDecimal totalAmount = calculateTotalAmount(cart);
        dto.setTotalAmount(totalAmount);

        dto.setAppliedCouponCode(cart.getAppliedCouponCode());
        dto.setDiscountAmount(cart.getDiscountAmount());

        if (cart.getDiscountAmount() != null) {
            dto.setTotalAmountAfterDiscount(totalAmount.subtract(cart.getDiscountAmount()));
        } else {
            dto.setTotalAmountAfterDiscount(totalAmount);
        }

        return dto;
    }

    private CartItemDto convertToDto(CartItem cartItem) {
        CartItemDto dto = new CartItemDto();
        dto.setId(cartItem.getId());
        dto.setProductId(cartItem.getProduct().getId());
        dto.setQuantity(cartItem.getQuantity());
        dto.setPrice(cartItem.getPrice());
        dto.setProductName(cartItem.getProduct().getName());
        dto.setProductImage(cartItem.getProduct().getImageUrls() != null && !cartItem.getProduct().getImageUrls().isEmpty() 
                ? cartItem.getProduct().getImageUrls().get(0) : null);
        return dto;
    }

    private BigDecimal calculateTotalAmount(Cart cart) {
        return (cart.getCartItems() == null ? java.util.Collections.<CartItem>emptyList() : cart.getCartItems()).stream()
                .map(item -> item.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}
