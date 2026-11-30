package com.sapca3.forum.controller;

import com.sapca3.forum.dto.CreatePostRequest;
import com.sapca3.forum.dto.PostDto;
import com.sapca3.forum.model.User;
import com.sapca3.forum.service.AuthService;
import com.sapca3.forum.service.PostService;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/threads/{threadId}/posts")
public class PostController {

    private final PostService postService;
    private final AuthService authService;

    public PostController(PostService postService, AuthService authService) {
        this.postService = postService;
        this.authService = authService;
    }

    @PostMapping
    public ResponseEntity<PostDto> reply(@PathVariable Long threadId,
                                         @Valid @RequestBody CreatePostRequest request,
                                         HttpSession session) {
        User author = authService.requireCurrentUser(session);
        PostDto created = postService.reply(threadId, request, author);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }
}