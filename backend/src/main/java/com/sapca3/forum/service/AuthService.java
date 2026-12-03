package com.sapca3.forum.service;

import com.sapca3.forum.controller.AuthController;
import com.sapca3.forum.dto.LoginRequest;
import com.sapca3.forum.dto.RegisterRequest;
import com.sapca3.forum.exception.ForbiddenException;
import com.sapca3.forum.exception.UnauthorisedException;
import com.sapca3.forum.model.Role;
import com.sapca3.forum.model.User;
import com.sapca3.forum.repository.UserRepository;
import jakarta.servlet.http.HttpSession;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public User register(RegisterRequest request) {
        if (userRepository.existsByUsername(request.username())) {
            throw new IllegalArgumentException("Username is already taken");
        }
        if (userRepository.existsByEmail(request.email())) {
            throw new IllegalArgumentException("Email is already registered");
        }

        User user = new User();
        user.setUsername(request.username());
        user.setEmail(request.email());
        user.setPassword(passwordEncoder.encode(request.password()));//hashed with BCrypt
        user.setGamertag(request.gamertag());
        user.setRole(Role.MEMBER);

        return userRepository.save(user);
    }

    @Transactional(readOnly = true)
    public User login(LoginRequest request) {
        User user = userRepository.findByUsername(request.username())
                .orElseThrow(() -> new UnauthorisedException("Invalid username or password"));

        if (!passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new UnauthorisedException("Invalid username or password");
        }

        if (user.isBanned()) {
            throw new ForbiddenException("This account has been banned");
        }
        return user;
    }

    @Transactional(readOnly = true)
    public User getById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new UnauthorisedException("Not logged in"));
    }

    @Transactional(readOnly = true)
    public User requireCurrentUser(HttpSession session) {
        Long userId = (Long) session.getAttribute(AuthController.SESSION_USER_ID);
        if (userId == null) {
            throw new UnauthorisedException("You must be logged in");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UnauthorisedException("You must be logged in"));

        if (user.isBanned()) {
            throw new ForbiddenException("This account has been banned");
        }

        return user;
    }
}