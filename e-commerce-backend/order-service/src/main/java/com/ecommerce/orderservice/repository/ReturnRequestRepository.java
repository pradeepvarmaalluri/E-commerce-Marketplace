package com.ecommerce.orderservice.repository;

import com.ecommerce.orderservice.entity.ReturnRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ReturnRequestRepository extends JpaRepository<ReturnRequest, Long> {
    Page<ReturnRequest> findBySellerIdOrderByRequestedAtDesc(Long sellerId, Pageable pageable);
    Page<ReturnRequest> findBySellerIdOrderByRequestedAtAsc(Long sellerId, Pageable pageable);
    Page<ReturnRequest> findBySellerIdAndStatusOrderByRequestedAtAsc(Long sellerId, ReturnRequest.ReturnStatus status, Pageable pageable);
}


