package com.sapca3.forum.dto;
import com.sapca3.forum.model.Post;
import org.springframework.cglib.core.Local;

import java.time.LocalDateTime;

public record PostDto(
        Long id,
        String body,
        String authorUsername,
        LocalDateTime createdAt
){
    public static PostDto from(Post post){
        return new PostDto(
                post.getId(),
                post.getBody(),
                post.getAuthor().getUsername(),
                post.getCreatedAt()
        );
    }
}