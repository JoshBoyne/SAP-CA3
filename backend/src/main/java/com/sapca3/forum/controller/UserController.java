package com.sapca3.forum.controller;

import com.sapca3.forum.dto.MyProfileDto;
import com.sapca3.forum.dto.UpdateProfileRequest;
import com.sapca3.forum.dto.UserProfileDto;
import com.sapca3.forum.model.User;
import com.sapca3.forum.service.AuthService;
import com.sapca3.forum.service.UserService;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController{
    private final UserService userService;
    private final AuthService authService;

    public UserController(UserService userService, AuthService authService){
        this.userService = userService;
        this.authService = authService;
    }

    @GetMapping
    public List<User> getAllUsers() {
        return userService.getAllUsers();
    }

    @GetMapping("/me")
    public MyProfileDto getMyProfile(HttpSession session){
        User user = authService.requireCurrentUser(session);
        return userService.getMyProfile(user);
    }

    @PutMapping("/me")
    public MyProfileDto updateMyProfile(@Valid @RequestBody UpdateProfileRequest request,
                                        HttpSession session) {
        User user = authService.requireCurrentUser(session);
        return userService.updateMyProfile(user, request);
    }

    @GetMapping("/{username}")
    public UserProfileDto getPublicProfile(@PathVariable String username) {
        return userService.getPublicProfile(username);
    }
}