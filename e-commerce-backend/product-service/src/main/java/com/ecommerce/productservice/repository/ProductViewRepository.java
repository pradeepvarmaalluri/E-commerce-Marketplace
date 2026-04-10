package com.ecommerce.productservice.repository;

import com.ecommerce.productservice.entity.ProductView;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ProductViewRepository extends JpaRepository<ProductView, Long> {

    List<ProductView> findTop20ByUserIdOrderByViewedAtDesc(Long userId);

    @Query("SELECT pv.product.category.id FROM ProductView pv WHERE pv.userId = :userId AND pv.viewedAt > :since GROUP BY pv.product.category.id ORDER BY COUNT(pv.id) DESC")
    List<Long> findTopCategoryIdsForUser(@Param("userId") Long userId, @Param("since") LocalDateTime since);
}


