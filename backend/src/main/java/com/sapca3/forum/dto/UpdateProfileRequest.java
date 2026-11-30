package com.sapca3.forum.dto;
import jakarta.validation.constraints.Size;

public record UpdateProfileRequest(
        @Size(max = 50, message = "Gamertag must be under 50 characters")
        String gamertag,

        @Size(max = 50, message = "Discord handle must be under 50 characters")
        String discordHandle,

        @Size(max = 500, message = "Bio must be under 500 charactesr")
        String bio
) {
}
