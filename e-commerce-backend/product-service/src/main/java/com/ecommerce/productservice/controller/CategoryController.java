package com.ecommerce.productservice.controller;

import com.ecommerce.productservice.dto.ApiResponse;
import com.ecommerce.productservice.dto.CategoryDto;
import com.ecommerce.productservice.service.CategoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {

    @Autowired
    private CategoryService categoryService;

    @PostMapping
    public ResponseEntity<ApiResponse<CategoryDto>> createCategory(@Valid @RequestBody CategoryDto categoryDto) {
        CategoryDto createdCategory = categoryService.createCategory(categoryDto);
        ApiResponse<CategoryDto> response = new ApiResponse<>(true, "Category created successfully.", createdCategory);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<CategoryDto>>> getAllCategories() {
        List<CategoryDto> categories = categoryService.getAllCategories();
        ApiResponse<List<CategoryDto>> response = new ApiResponse<>(true, "Categories retrieved successfully.", categories);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<CategoryDto>> getCategoryById(@PathVariable Long id) {
        CategoryDto category = categoryService.getCategoryById(id);
        ApiResponse<CategoryDto> response = new ApiResponse<>(true, "Category retrieved successfully.", category);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<CategoryDto>> updateCategory(@PathVariable Long id, @Valid @RequestBody CategoryDto categoryDto) {
        CategoryDto updatedCategory = categoryService.updateCategory(id, categoryDto);
        ApiResponse<CategoryDto> response = new ApiResponse<>(true, "Category updated successfully.", updatedCategory);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteCategory(@PathVariable Long id) {
        categoryService.deleteCategory(id);
        ApiResponse<Void> response = new ApiResponse<>(true, "Category deleted successfully.", null);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/tree")
    public ResponseEntity<ApiResponse<List<CategoryDto>>> getCategoryTree() {
        List<CategoryDto> categoryTree = categoryService.getCategoryTree();
        ApiResponse<List<CategoryDto>> response = new ApiResponse<>(true, "Category tree retrieved successfully.", categoryTree);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/tree/{parentId}")
    public ResponseEntity<ApiResponse<List<CategoryDto>>> getCategoryTreeByParent(@PathVariable Long parentId) {
        List<CategoryDto> categoryTree = categoryService.getCategoryTreeByParent(parentId);
        ApiResponse<List<CategoryDto>> response = new ApiResponse<>(true, "Category tree retrieved successfully.", categoryTree);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/root")
    public ResponseEntity<ApiResponse<List<CategoryDto>>> getRootCategories() {
        List<CategoryDto> rootCategories = categoryService.getCategoryTree();
        ApiResponse<List<CategoryDto>> response = new ApiResponse<>(true, "Root categories retrieved successfully.", rootCategories);
        return ResponseEntity.ok(response);
    }
}
