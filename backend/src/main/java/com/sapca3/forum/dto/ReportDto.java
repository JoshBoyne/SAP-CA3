package com.sapca3.forum.dto;
import com.sapca3.forum.model.Post;
import com.sapca3.forum.model.Report;
import org.springframework.cglib.core.Local;

import java.time.LocalDateTime;
public record ReportDto(
        Long id,
        String reason,
        String status,
        LocalDateTime createdAt,
        String reporterUsername,
        Long postId,
        String postBody,
        Long postAuthorId,
        String postAuthorUsername,
        Long threadId,
        String threadTitle
) {
    public static ReportDto from(Report report) {
        Post post = report.getPost();
        return new ReportDto(
                report.getId(),
                report.getReason(),
                report.getStatus().name(),
                report.getCreatedAt(),
                report.getReporter().getUsername(),
                post.getId(),
                post.getBody(),
                post.getAuthor().getId(),
                post.getAuthor().getUsername(),
                post.getThread().getId(),
                post.getThread().getTitle()
        );
    }
}