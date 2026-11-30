package com.sapca3.forum.dto;
import com.sapca3.forum.model.ForumThread;
import java.time.LocalDateTime;

public record ThreadSummaryDto(
        Long id,
        String title,
        String authorUsername,
        LocalDateTime createdAt
) {
    public static ThreadSummaryDto from(ForumThread thread){
        return new ThreadSummaryDto(
                thread.getId(),
                thread.getTitle(),
                thread.getAuthor().getUsername(),
                thread.getCreatedAt()
        );
    }
}
