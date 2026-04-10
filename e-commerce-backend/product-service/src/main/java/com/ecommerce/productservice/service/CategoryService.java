package com.ecommerce.productservice.service;

import com.ecommerce.productservice.dto.CategoryDto;
import com.ecommerce.productservice.entity.Category;
import com.ecommerce.productservice.exception.ResourceNotFoundException;
import com.ecommerce.productservice.exception.BusinessException;
import com.ecommerce.productservice.repository.CategoryRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;
import java.util.ArrayList;
import java.util.LinkedList;
import java.util.Queue;

@Service
@Slf4j
public class CategoryService {

    @Autowired
    private CategoryRepository categoryRepository;

    @Transactional
    public CategoryDto createCategory(CategoryDto categoryDto) {
        log.info("Creating category with name: {}", categoryDto.getName());
        
        // Check for duplicate category name at the same level
        if (isDuplicateCategoryName(categoryDto.getName(), categoryDto.getParentId())) {
            throw new BusinessException("Category with name '" + categoryDto.getName() + "' already exists at this level");
        }
        
        Category category = toEntity(categoryDto);
        Category savedCategory = categoryRepository.save(category);
        log.info("Category created successfully with id: {}", savedCategory.getId());
        return toDto(savedCategory);
    }

    public List<CategoryDto> getAllCategories() {
        log.info("Fetching all active categories");
        return categoryRepository.findByIsActiveTrue().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public CategoryDto getCategoryById(Long id) {
        log.info("Fetching category with id: {}", id);
        Category category = categoryRepository.findByIdAndIsActiveTrue(id)
                .orElseThrow(() -> {
                    log.error("Category not found with id: {}", id);
                    return new ResourceNotFoundException("Category not found with id: " + id);
                });
        return toDto(category);
    }

    @Transactional
    public CategoryDto updateCategory(Long id, CategoryDto categoryDto) {
        log.info("Updating category with id: {}", id);
        
        Category existingCategory = categoryRepository.findByIdAndIsActiveTrue(id)
                .orElseThrow(() -> {
                    log.error("Category not found with id: {}", id);
                    return new ResourceNotFoundException("Category not found with id: " + id);
                });

        // Check for duplicate category name at the same level (excluding current category)
        if (isDuplicateCategoryNameForUpdate(categoryDto.getName(), categoryDto.getParentId(), id)) {
            throw new BusinessException("Category with name '" + categoryDto.getName() + "' already exists at this level");
        }

        // Check for circular reference
        if (categoryDto.getParentId() != null && categoryDto.getParentId().equals(id)) {
            throw new BusinessException("Category cannot be its own parent");
        }

        if (categoryDto.getParentId() != null) {
            Category parent = categoryRepository.findByIdAndIsActiveTrue(categoryDto.getParentId())
                    .orElseThrow(() -> {
                        log.error("Parent category not found with id: {}", categoryDto.getParentId());
                        return new ResourceNotFoundException("Parent category not found with id: " + categoryDto.getParentId());
                    });
            
            // Check for circular reference in hierarchy
            if (isCircularReference(id, categoryDto.getParentId())) {
                throw new BusinessException("Cannot set parent: would create circular reference");
            }
            
            existingCategory.setParent(parent);
        } else {
            existingCategory.setParent(null);
        }

        existingCategory.setName(categoryDto.getName());
        existingCategory.setDescription(categoryDto.getDescription());
        existingCategory.setImageUrl(categoryDto.getImageUrl());
        if (categoryDto.getIsActive() != null) {
            existingCategory.setIsActive(categoryDto.getIsActive());
        }

        Category updatedCategory = categoryRepository.save(existingCategory);
        log.info("Category updated successfully with id: {}", updatedCategory.getId());
        return toDto(updatedCategory);
    }

    @Transactional
    public void deleteCategory(Long id) {
        log.info("Deleting category with id: {}", id);
        
        Category category = categoryRepository.findByIdAndIsActiveTrue(id)
                .orElseThrow(() -> {
                    log.error("Category not found with id: {}", id);
                    return new ResourceNotFoundException("Category not found with id: " + id);
                });

        // Check if category has children
        List<Category> children = categoryRepository.findActiveChildrenByParentId(id);
        if (!children.isEmpty()) {
            throw new BusinessException("Cannot delete category with active children. Please delete or move children first.");
        }

        // Check if category has products (you might want to add this check based on your Product entity)
        // Long productCount = categoryRepository.countProductsByCategoryId(id);
        // if (productCount > 0) {
        //     throw new BusinessException("Cannot delete category with products. Please move or delete products first.");
        // }

        // Soft delete
        category.setIsActive(false);
        categoryRepository.save(category);
        log.info("Category soft deleted successfully with id: {}", id);
    }

    public List<CategoryDto> getCategoryTree() {
        log.info("Fetching category tree");
        List<Category> rootCategories = categoryRepository.findByParentIsNullAndIsActiveTrue();
        return rootCategories.stream()
                .map(this::buildCategoryTree)
                .collect(Collectors.toList());
    }

    public List<CategoryDto> getCategoryTreeByParent(Long parentId) {
        log.info("Fetching category tree for parent id: {}", parentId);
        List<Category> children = categoryRepository.findActiveChildrenByParentId(parentId);
        return children.stream()
                .map(this::buildCategoryTree)
                .collect(Collectors.toList());
    }

    public List<Long> getDescendantCategoryIds(Long rootCategoryId) {
        List<Long> result = new ArrayList<>();
        if (rootCategoryId == null) {
            return result;
        }
        // BFS to gather all descendant ids
        Queue<Long> queue = new LinkedList<>();
        queue.add(rootCategoryId);
        while (!queue.isEmpty()) {
            Long currentId = queue.poll();
            result.add(currentId);
            List<Category> children = categoryRepository.findActiveChildrenByParentId(currentId);
            for (Category child : children) {
                queue.add(child.getId());
            }
        }
        return result;
    }

    private CategoryDto buildCategoryTree(Category category) {
        CategoryDto dto = toDto(category);
        List<Category> children = categoryRepository.findActiveChildrenByParentId(category.getId());
        if (!children.isEmpty()) {
            dto.setChildren(children.stream()
                    .map(this::buildCategoryTree)
                    .collect(Collectors.toList()));
        } else {
            dto.setChildren(new ArrayList<>());
        }
        return dto;
    }

    private boolean isDuplicateCategoryName(String name, Long parentId) {
        if (parentId == null) {
            return categoryRepository.findByNameAndParentIsNullAndIsActiveTrue(name).isPresent();
        } else {
            return categoryRepository.findByNameAndParentIdAndIsActiveTrue(name, parentId).isPresent();
        }
    }

    private boolean isDuplicateCategoryNameForUpdate(String name, Long parentId, Long excludeId) {
        if (parentId == null) {
            return categoryRepository.findByNameAndParentIsNullAndIsActiveTrue(name)
                    .map(category -> !category.getId().equals(excludeId))
                    .orElse(false);
        } else {
            return categoryRepository.findByNameAndParentIdAndIsActiveTrue(name, parentId)
                    .map(category -> !category.getId().equals(excludeId))
                    .orElse(false);
        }
    }

    private boolean isCircularReference(Long categoryId, Long parentId) {
        if (parentId == null) {
            return false;
        }
        
        Category parent = categoryRepository.findByIdAndIsActiveTrue(parentId).orElse(null);
        while (parent != null) {
            if (parent.getId().equals(categoryId)) {
                return true;
            }
            parent = parent.getParent();
        }
        return false;
    }

    private CategoryDto toDto(Category category) {
        CategoryDto dto = new CategoryDto();
        dto.setId(category.getId());
        dto.setName(category.getName());
        dto.setDescription(category.getDescription());
        dto.setImageUrl(category.getImageUrl());
        dto.setIsActive(category.getIsActive());
        dto.setCreatedAt(category.getCreatedAt());
        dto.setUpdatedAt(category.getUpdatedAt());
        
        if (category.getParent() != null) {
            dto.setParentId(category.getParent().getId());
            dto.setParentName(category.getParent().getName());
        }
        
        // Calculate level
        dto.setLevel(calculateLevel(category));
        
        // Count products (you might want to implement this based on your Product entity)
        // dto.setProductCount(categoryRepository.countProductsByCategoryId(category.getId()));
        
        return dto;
    }

    private Category toEntity(CategoryDto dto) {
        Category category = new Category();
        category.setName(dto.getName());
        category.setDescription(dto.getDescription());
        category.setImageUrl(dto.getImageUrl());
        category.setIsActive(dto.getIsActive() != null ? dto.getIsActive() : true);
        
        if (dto.getParentId() != null) {
            Category parent = categoryRepository.findByIdAndIsActiveTrue(dto.getParentId())
                    .orElseThrow(() -> {
                        log.error("Parent category not found with id: {}", dto.getParentId());
                        return new ResourceNotFoundException("Parent category not found with id: " + dto.getParentId());
                    });
            category.setParent(parent);
        }
        
        return category;
    }

    private Integer calculateLevel(Category category) {
        int level = 0;
        Category parent = category.getParent();
        while (parent != null) {
            level++;
            parent = parent.getParent();
        }
        return level;
    }
}