package com.ecommerce.productservice.service;

import com.ecommerce.productservice.dto.CategoryDto;
import com.ecommerce.productservice.entity.Category;
import com.ecommerce.productservice.exception.BusinessException;
import com.ecommerce.productservice.exception.ResourceNotFoundException;
import com.ecommerce.productservice.repository.CategoryRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CategoryServiceTest {

    @Mock
    private CategoryRepository categoryRepository;

    @InjectMocks
    private CategoryService categoryService;

    private CategoryDto categoryDto;
    private Category category;

    @BeforeEach
    void setUp() {
        categoryDto = new CategoryDto();
        categoryDto.setName("Electronics");
        categoryDto.setDescription("Electronic devices");
        categoryDto.setImageUrl("https://example.com/electronics.jpg");
        categoryDto.setParentId(null);
        categoryDto.setIsActive(true);

        category = new Category();
        category.setId(1L);
        category.setName("Electronics");
        category.setDescription("Electronic devices");
        category.setImageUrl("https://example.com/electronics.jpg");
        category.setParent(null);
        category.setIsActive(true);
        category.setCreatedAt(LocalDateTime.now());
        category.setUpdatedAt(LocalDateTime.now());
    }

    @Test
    void createCategory_ShouldReturnCreatedCategory() {
        // Given
        when(categoryRepository.findByNameAndParentIsNullAndIsActiveTrue(anyString())).thenReturn(Optional.empty());
        when(categoryRepository.save(any(Category.class))).thenReturn(category);

        // When
        CategoryDto result = categoryService.createCategory(categoryDto);

        // Then
        assertNotNull(result);
        assertEquals("Electronics", result.getName());
        assertEquals("Electronic devices", result.getDescription());
        verify(categoryRepository, times(1)).save(any(Category.class));
    }

    @Test
    void createCategory_WithDuplicateName_ShouldThrowBusinessException() {
        // Given
        when(categoryRepository.findByNameAndParentIsNullAndIsActiveTrue(anyString())).thenReturn(Optional.of(category));

        // When & Then
        BusinessException exception = assertThrows(BusinessException.class, () -> {
            categoryService.createCategory(categoryDto);
        });

        assertEquals("Category with name 'Electronics' already exists at this level", exception.getMessage());
        verify(categoryRepository, never()).save(any(Category.class));
    }

    @Test
    void getCategoryById_ShouldReturnCategory() {
        // Given
        when(categoryRepository.findByIdAndIsActiveTrue(1L)).thenReturn(Optional.of(category));

        // When
        CategoryDto result = categoryService.getCategoryById(1L);

        // Then
        assertNotNull(result);
        assertEquals("Electronics", result.getName());
        verify(categoryRepository, times(1)).findByIdAndIsActiveTrue(1L);
    }

    @Test
    void getCategoryById_WithNonExistentId_ShouldThrowResourceNotFoundException() {
        // Given
        when(categoryRepository.findByIdAndIsActiveTrue(999L)).thenReturn(Optional.empty());

        // When & Then
        ResourceNotFoundException exception = assertThrows(ResourceNotFoundException.class, () -> {
            categoryService.getCategoryById(999L);
        });

        assertEquals("Category not found with id: 999", exception.getMessage());
    }

    @Test
    void updateCategory_ShouldReturnUpdatedCategory() {
        // Given
        CategoryDto updateDto = new CategoryDto();
        updateDto.setName("Updated Electronics");
        updateDto.setDescription("Updated description");
        updateDto.setParentId(null);
        updateDto.setIsActive(true);

        when(categoryRepository.findByIdAndIsActiveTrue(1L)).thenReturn(Optional.of(category));
        when(categoryRepository.findByNameAndParentIsNullAndIsActiveTrue(anyString())).thenReturn(Optional.empty());
        when(categoryRepository.save(any(Category.class))).thenReturn(category);

        // When
        CategoryDto result = categoryService.updateCategory(1L, updateDto);

        // Then
        assertNotNull(result);
        verify(categoryRepository, times(1)).save(any(Category.class));
    }

    @Test
    void deleteCategory_ShouldSoftDeleteCategory() {
        // Given
        when(categoryRepository.findByIdAndIsActiveTrue(1L)).thenReturn(Optional.of(category));
        when(categoryRepository.findActiveChildrenByParentId(1L)).thenReturn(new ArrayList<>());
        when(categoryRepository.save(any(Category.class))).thenReturn(category);

        // When
        categoryService.deleteCategory(1L);

        // Then
        verify(categoryRepository, times(1)).save(any(Category.class));
        assertFalse(category.getIsActive());
    }

    @Test
    void deleteCategory_WithChildren_ShouldThrowBusinessException() {
        // Given
        List<Category> children = new ArrayList<>();
        children.add(new Category());
        
        when(categoryRepository.findByIdAndIsActiveTrue(1L)).thenReturn(Optional.of(category));
        when(categoryRepository.findActiveChildrenByParentId(1L)).thenReturn(children);

        // When & Then
        BusinessException exception = assertThrows(BusinessException.class, () -> {
            categoryService.deleteCategory(1L);
        });

        assertEquals("Cannot delete category with active children. Please delete or move children first.", exception.getMessage());
        verify(categoryRepository, never()).save(any(Category.class));
    }

    @Test
    void getCategoryTree_ShouldReturnTreeStructure() {
        // Given
        List<Category> rootCategories = new ArrayList<>();
        rootCategories.add(category);
        
        when(categoryRepository.findByParentIsNullAndIsActiveTrue()).thenReturn(rootCategories);
        when(categoryRepository.findActiveChildrenByParentId(anyLong())).thenReturn(new ArrayList<>());

        // When
        List<CategoryDto> result = categoryService.getCategoryTree();

        // Then
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("Electronics", result.get(0).getName());
        verify(categoryRepository, times(1)).findByParentIsNullAndIsActiveTrue();
    }
}
