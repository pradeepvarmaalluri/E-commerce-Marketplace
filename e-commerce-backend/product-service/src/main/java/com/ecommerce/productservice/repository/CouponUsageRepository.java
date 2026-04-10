package com.ecommerce.productservice.repository;

import com.ecommerce.productservice.entity.CouponUsage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CouponUsageRepository extends JpaRepository<CouponUsage, Long> {
    int countByCouponIdAndUserId(Long couponId, Long userId);
}
