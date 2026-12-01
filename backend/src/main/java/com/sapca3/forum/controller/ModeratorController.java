package com.sapca3.forum.controller;

import com.sapca3.forum.dto.ReportDto;
import com.sapca3.forum.model.User;
import com.sapca3.forum.service.AuthService;
import com.sapca3.forum.service.ModerationService;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/mod")
public class ModeratorController {
    private final ModerationService moderationService;
    private final AuthService authService;

    public ModeratorController(ModerationService moderationService, AuthService authService){
        this.moderationService = moderationService;
        this.authService = authService;
    }

    private User requireModerator(HttpSession session) {
        User user = authService.requireCurrentUser(session);
        moderationService.requireModerator(user);
        return user;
    }

    @GetMapping("/reports")
    public List<ReportDto> getOpenReports(HttpSession session) {
        requireModerator(session);
        return moderationService.getOpenReports();
    }

    @PostMapping("/reports/{id}/dismiss")
    public ResponseEntity<Void> dismiss(@PathVariable Long id, HttpSession session) {
        User moderator = requireModerator(session);
        moderationService.dismissReport(id, moderator);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/reports/{id}/delete-post")
    public ResponseEntity<Void> deletePost(@PathVariable Long id, HttpSession session) {
        User moderator = requireModerator(session);
        moderationService.deleteReportedPost(id, moderator);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/reports/{id}/ban-author")
    public ResponseEntity<Void> banAuthor(@PathVariable Long id, HttpSession session) {
        User moderator = requireModerator(session);
        moderationService.banReportedAuthor(id, moderator);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/threads/{id}")
    public ResponseEntity<Void> deleteThread(@PathVariable Long id, HttpSession session) {
        requireModerator(session);
        moderationService.deleteThread(id);
        return ResponseEntity.noContent().build();
    }
}