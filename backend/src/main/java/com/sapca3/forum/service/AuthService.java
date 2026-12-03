package com.sapca3.forum.service;

import com.sapca3.forum.controller.AuthController;
import com.sapca3.forum.dto.LoginRequest;
import com.sapca3.forum.dto.RegisterRequest;
import com.sapca3.forum.event.SecurityEventAudit;
import com.sapca3.forum.exception.ForbiddenException;
import com.sapca3.forum.exception.UnauthorisedException;
import com.sapca3.forum.model.Role;
import com.sapca3.forum.model.User;
import com.sapca3.forum.repository.UserRepository;
import jakarta.servlet.http.HttpSession;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class AuthService {

    private static final int MAX_FAILED_ATTEMPTS = 5;
    private static final long LOCK_MINUTES = 15;

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final ApplicationEventPublisher events;

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       ApplicationEventPublisher events) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.events = events;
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

        User saved = userRepository.save(user);
        events.publishEvent(new SecurityEventAudit("REGISTER", saved.getUsername(), null));
        return saved;
    }

    @Transactional(noRollbackFor = { UnauthorisedException.class, ForbiddenException.class })
    public User login(LoginRequest request) {
        Optional<User> maybeUser = userRepository.findByUsername(request.username());
        if (maybeUser.isEmpty()) {
            events.publishEvent(new SecurityEventAudit("LOGIN_FAILURE", request.username(), "Unknown username"));
            throw new UnauthorisedException("Invalid username or password");
        }
        User user = maybeUser.get();

        //if a previous lock has expired - clear it and start from fresh
        if (user.getLockedUntil() != null && user.getLockedUntil().isBefore(LocalDateTime.now())) {
            user.setFailedLoginAttempts(0);
            user.setLockedUntil(null);
        }

        //if youre still locked
        if (user.getLockedUntil() != null && user.getLockedUntil().isAfter(LocalDateTime.now())) {
            events.publishEvent(new SecurityEventAudit("LOGIN_BLOCKED", user.getUsername(), "Attempt while locked"));
            throw new ForbiddenException(
                    "Account locked due to too many failed attempts. Try again later.");
        }

        //wrong password - count the failure and lock if the limit has reached
        if (!passwordEncoder.matches(request.password(), user.getPassword())) {
            user.setFailedLoginAttempts(user.getFailedLoginAttempts() + 1);
            if (user.getFailedLoginAttempts() >= MAX_FAILED_ATTEMPTS) {
                user.setLockedUntil(LocalDateTime.now().plusMinutes(LOCK_MINUTES));
                userRepository.save(user);
                events.publishEvent(new SecurityEventAudit("ACCOUNT_LOCKED", user.getUsername(),
                        "Locked after " + MAX_FAILED_ATTEMPTS + " failed attempts"));
                throw new ForbiddenException(
                        "Account locked due to too many failed attempts. Try again in "
                                + LOCK_MINUTES + " minutes.");
            }
            userRepository.save(user);
            events.publishEvent(new SecurityEventAudit("LOGIN_FAILURE", user.getUsername(),
                    "Failed attempt " + user.getFailedLoginAttempts()));
            throw new UnauthorisedException("Invalid username or password");
        }

        if (user.isBanned()) {
            events.publishEvent(new SecurityEventAudit("LOGIN_BLOCKED", user.getUsername(), "Banned account"));
            throw new ForbiddenException("This account has been banned");
        }

        //login success - reset the counter if its needed
        if (user.getFailedLoginAttempts() > 0 || user.getLockedUntil() != null) {
            user.setFailedLoginAttempts(0);
            user.setLockedUntil(null);
            userRepository.save(user);
        }
        events.publishEvent(new SecurityEventAudit("LOGIN_SUCCESS", user.getUsername(), null));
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