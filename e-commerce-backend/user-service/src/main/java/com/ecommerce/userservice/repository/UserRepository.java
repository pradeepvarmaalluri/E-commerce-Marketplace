package com.ecommerce.userservice.repository;

import com.ecommerce.userservice.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long>, JpaSpecificationExecutor<User> {

    Optional<User> findByEmail(String email);
    
    List<User> findByRoleAndSellerApproved(User.Role role, boolean sellerApproved);
    
    // Find sellers that are pending (not approved and not rejected)
    List<User> findByRoleAndSellerApprovedAndSellerRejected(User.Role role, boolean sellerApproved, boolean sellerRejected);
    
    // Find rejected sellers
    List<User> findByRoleAndSellerRejected(User.Role role, boolean sellerRejected);
}
