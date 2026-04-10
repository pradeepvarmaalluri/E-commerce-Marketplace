package com.ecommerce.productservice.repository;

import com.ecommerce.productservice.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {
    
    List<Product> findBySellerId(Long sellerId);
    
    List<Product> findBySellerIdAndIsActiveTrue(Long sellerId);
    
    @Query("SELECT p FROM Product p WHERE p.isActive = true AND p.quantity > 0")
    List<Product> findAvailableProducts();
    
    @Query("SELECT p FROM Product p WHERE p.isActive = true AND p.quantity < :threshold")
    List<Product> findLowStockProducts(@Param("threshold") Integer threshold);

        @Query("SELECT p FROM Product p WHERE p.isActive = true AND p.id <> :productId AND p.category.id = :categoryId")
        List<Product> findRecommendations(@Param("productId") Long productId, @Param("categoryId") Long categoryId);
}
