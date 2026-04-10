package com.ecommerce.productservice.repository;

import com.ecommerce.productservice.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {
    
    List<Category> findByParentIsNullAndIsActiveTrue();
    
    List<Category> findByParentIdAndIsActiveTrue(Long parentId);
    
    List<Category> findByIsActiveTrue();
    
    Optional<Category> findByIdAndIsActiveTrue(Long id);
    
    @Query("SELECT c FROM Category c WHERE c.parent.id = :parentId AND c.isActive = true ORDER BY c.name")
    List<Category> findActiveChildrenByParentId(@Param("parentId") Long parentId);
    
    @Query("SELECT COUNT(p) FROM Product p WHERE p.category.id = :categoryId")
    Long countProductsByCategoryId(@Param("categoryId") Long categoryId);
    
    @Query("SELECT c FROM Category c WHERE c.name = :name AND c.parent.id = :parentId AND c.isActive = true")
    Optional<Category> findByNameAndParentIdAndIsActiveTrue(@Param("name") String name, @Param("parentId") Long parentId);
    
    @Query("SELECT c FROM Category c WHERE c.name = :name AND c.parent IS NULL AND c.isActive = true")
    Optional<Category> findByNameAndParentIsNullAndIsActiveTrue(@Param("name") String name);
    
    boolean existsByIdAndIsActiveTrue(Long id);
}
