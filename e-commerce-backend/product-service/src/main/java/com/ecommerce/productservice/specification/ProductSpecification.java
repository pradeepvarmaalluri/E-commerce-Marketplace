package com.ecommerce.productservice.specification;

import com.ecommerce.productservice.entity.Product;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;
import java.util.List;

public class ProductSpecification {

    public static Specification<Product> hasSearchTerm(String searchTerm) {
        return (root, query, criteriaBuilder) -> {
            if (searchTerm == null || searchTerm.isEmpty()) {
                return criteriaBuilder.conjunction();
            }

            String likePattern = "%" + searchTerm.toLowerCase() + "%";

            // Joins for category and parent/ancestor category names (up to grandparent)
            var categoryJoin = root.join("category", jakarta.persistence.criteria.JoinType.LEFT);
            var parentJoin = categoryJoin.join("parent", jakarta.persistence.criteria.JoinType.LEFT);
            var grandParentJoin = parentJoin.join("parent", jakarta.persistence.criteria.JoinType.LEFT);

            return criteriaBuilder.or(
                    criteriaBuilder.like(criteriaBuilder.lower(root.get("name")), likePattern),
                    criteriaBuilder.like(criteriaBuilder.lower(root.get("description")), likePattern),
                    criteriaBuilder.like(criteriaBuilder.lower(root.get("brand")), likePattern),
                    criteriaBuilder.like(criteriaBuilder.lower(root.get("color")), likePattern),
                    criteriaBuilder.like(criteriaBuilder.lower(categoryJoin.get("name")), likePattern),
                    criteriaBuilder.like(criteriaBuilder.lower(parentJoin.get("name")), likePattern),
                    criteriaBuilder.like(criteriaBuilder.lower(grandParentJoin.get("name")), likePattern)
            );
        };
    }

    public static Specification<Product> hasCategory(Long categoryId) {
        return (root, query, criteriaBuilder) -> {
            if (categoryId == null) {
                return criteriaBuilder.conjunction();
            }

            var categoryJoin = root.join("category", jakarta.persistence.criteria.JoinType.LEFT);
            var parentJoin = categoryJoin.join("parent", jakarta.persistence.criteria.JoinType.LEFT);
            var grandParentJoin = parentJoin.join("parent", jakarta.persistence.criteria.JoinType.LEFT);

            // Matches if product is in the given category OR its parent OR grandparent category
            return criteriaBuilder.or(
                    criteriaBuilder.equal(categoryJoin.get("id"), categoryId),
                    criteriaBuilder.equal(parentJoin.get("id"), categoryId),
                    criteriaBuilder.equal(grandParentJoin.get("id"), categoryId)
            );
        };
    }

    public static Specification<Product> hasActiveCategory() {
        return (root, query, criteriaBuilder) -> {
            var categoryJoin = root.join("category", jakarta.persistence.criteria.JoinType.LEFT);
            return criteriaBuilder.equal(categoryJoin.get("isActive"), true);
        };
    }

    public static Specification<Product> hasCategoryName(String categoryName) {
        return (root, query, criteriaBuilder) -> {
            if (categoryName == null || categoryName.isEmpty()) {
                return criteriaBuilder.conjunction();
            }

            var categoryJoin = root.join("category", jakarta.persistence.criteria.JoinType.LEFT);
            var parentJoin = categoryJoin.join("parent", jakarta.persistence.criteria.JoinType.LEFT);
            var grandParentJoin = parentJoin.join("parent", jakarta.persistence.criteria.JoinType.LEFT);

            String likePattern = "%" + categoryName.toLowerCase() + "%";

            return criteriaBuilder.or(
                    criteriaBuilder.like(criteriaBuilder.lower(categoryJoin.get("name")), likePattern),
                    criteriaBuilder.like(criteriaBuilder.lower(parentJoin.get("name")), likePattern),
                    criteriaBuilder.like(criteriaBuilder.lower(grandParentJoin.get("name")), likePattern)
            );
        };
    }

    public static Specification<Product> hasPriceBetween(BigDecimal minPrice, BigDecimal maxPrice) {
        return (root, query, criteriaBuilder) -> {
            if (minPrice != null && maxPrice != null) {
                return criteriaBuilder.between(root.get("price"), minPrice, maxPrice);
            }
            if (minPrice != null) {
                return criteriaBuilder.greaterThanOrEqualTo(root.get("price"), minPrice);
            }
            if (maxPrice != null) {
                return criteriaBuilder.lessThanOrEqualTo(root.get("price"), maxPrice);
            }
            return criteriaBuilder.conjunction();
        };
    }

    public static Specification<Product> hasCategoryIn(List<Long> categoryIds) {
        return (root, query, criteriaBuilder) -> {
            if (categoryIds == null || categoryIds.isEmpty()) {
                return criteriaBuilder.conjunction();
            }
            var categoryJoin = root.join("category", jakarta.persistence.criteria.JoinType.LEFT);
            return categoryJoin.get("id").in(categoryIds);
        };
    }

    public static Specification<Product> hasBrand(String brand) {
        return (root, query, cb) -> {
            if (brand == null || brand.isEmpty()) {
                return cb.conjunction();
            }
            return cb.like(cb.lower(root.get("brand")), "%" + brand.toLowerCase() + "%");
        };
    }

    public static Specification<Product> hasColor(String color) {
        return (root, query, cb) -> {
            if (color == null || color.isEmpty()) {
                return cb.conjunction();
            }
            return cb.like(cb.lower(root.get("color")), "%" + color.toLowerCase() + "%");
        };
    }

    public static Specification<Product> hasSize(String size) {
        return (root, query, cb) -> {
            if (size == null || size.isEmpty()) {
                return cb.conjunction();
            }
            return cb.equal(cb.lower(root.get("size")), size.toLowerCase());
        };
    }

    public static Specification<Product> hasMinRating(Integer minRating) {
        return (root, query, cb) -> {
            // No-op until rating/averageRating is available in Product or via join
            return cb.conjunction();
        };
    }

    public static Specification<Product> hasIdIn(List<Long> productIds) {
        return (root, query, cb) -> {
            if (productIds == null || productIds.isEmpty()) {
                // Return a predicate that yields no results when explicitly filtering empty set
                return cb.disjunction();
            }
            return root.get("id").in(productIds);
        };
    }
}
