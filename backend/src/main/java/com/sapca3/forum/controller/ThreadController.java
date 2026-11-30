package com.sapca3.forum.controller;

import com.sapca3.forum.dto.CreateThreadRequest;
import com.sapca3.forum.dto.ThreadDto;
import com.sapca3.forum.model.User;
import com.sapca3.forum.service.AuthService;
import com.sapca3.forum.service.ThreadService;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/threads")
public class ThreadController {

    private final ThreadService threadService;
    private final AuthService authService;

    public ThreadController(ThreadService threadService, AuthService authService) {
        this.threadService = threadService;
        this.authService = authService;
    }

    @GetMapping("/{id}")
    public ThreadDto getThread(@PathVariable Long id) {
        return threadService.getThread(id);
    }

    @PostMapping
    public ResponseEntity<ThreadDto> create(@Valid @RequestBody CreateThreadRequest request,
                                            HttpSession session) {
        User author = authService.requireCurrentUser(session);
        ThreadDto created = threadService.create(request, author);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }
}