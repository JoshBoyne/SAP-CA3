package com.sapca3.forum.dto;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreatePostRequest(
        @NotBlank(message = "Reply can't be empty")
        @Size(max = 5000, message = "Reply must be under 5,000 characters")
        String body
){

}