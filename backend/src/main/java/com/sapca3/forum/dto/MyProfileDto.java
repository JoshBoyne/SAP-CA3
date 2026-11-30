package com.sapca3.forum.dto;
import com.sapca3.forum.model.User;
import java.time.LocalDateTime;
public record MyProfileDto(
        Long id,
        String username,
        String email,
        String role,
        String gamertag,
        String discordHandle,
        String bio,
        LocalDateTime createdAt
) {
    public static MyProfileDto from(User user){
        return new MyProfileDto(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getRole().name(),
                user.getGamertag(),
                user.getDiscordHandle(),
                user.getBio(),
                user.getCreatedAt()
        );
    }
}
