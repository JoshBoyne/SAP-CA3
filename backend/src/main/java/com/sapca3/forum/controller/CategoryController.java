package com.sapca3.forum.controller;

import com.sapca3.forum.dto.CategoryDto;
import com.sapca3.forum.dto.ThreadSummaryDto;
import com.sapca3.forum.service.CategoryService;
import com.sapca3.forum.service.ThreadService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {

    private final CategoryService categoryService;
    private final ThreadService threadService;

    public CategoryController(CategoryService categoryService, ThreadService threadService) {
        this.categoryService = categoryService;
        this.threadService = threadService;
    }

    @GetMapping
    public List<CategoryDto> getAll() {
        return categoryService.getAll();
    }

    @GetMapping("/{id}")
    public CategoryDto getById(@PathVariable Long id) {
        return categoryService.getById(id);
    }

    @GetMapping("/{id}/threads")
    public List<ThreadSummaryDto> getThreads(@PathVariable Long id) {
        return threadService.getByCategory(id);
    }
}