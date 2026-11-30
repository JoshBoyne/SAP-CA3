package com.sapca3.forum.dto;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateThreadRequest(

        @NotNull(message = "Category is required")
        Long categoryId,

        @NotBlank(message = "Title is required")
        @Size(max = 150, message = "Title must be under 150 characters")
        String title,

        @NotBlank(message = "Body is required")
        @Size(max = 10000, message = "Body must be under 10,000 characters")
        String body
) {}