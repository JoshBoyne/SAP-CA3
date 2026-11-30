package com.sapca3.forum.dto;

import com.sapca3.forum.model.Category;

public record CategoryDto(Long id, String name, String description) {

    public static CategoryDto from(Category category) {
        return new CategoryDto(category.getId(), category.getName(), category.getDescription());
    }
}