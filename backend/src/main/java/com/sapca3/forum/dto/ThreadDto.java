package com.sapca3.forum.dto;
import com.sapca3.forum.model.ForumThread;
import com.sapca3.forum.model.Post;
import java.time.LocalDateTime;
import java.util.List;

public record ThreadDto(
        Long id,
        String title,
        String body,
        String authorUsername,
        Long categoryId,
        String categoryName,
        LocalDateTime createdAt,
        List<PostDto> posts
) {
    public static ThreadDto from(ForumThread thread, List<Post> posts) {
        return new ThreadDto(
                thread.getId(),
                thread.getTitle(),
                thread.getBody(),
                thread.getAuthor().getUsername(),
                thread.getCategory().getId(),
                thread.getCategory().getName(),
                thread.getCreatedAt(),
                posts.stream().map(PostDto::from).toList()
        );
    }
}