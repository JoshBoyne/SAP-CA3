package com.sapca3.forum.service;

import com.sapca3.forum.dto.LoginRequest;
import com.sapca3.forum.dto.RegisterRequest;
import com.sapca3.forum.exception.ForbiddenException;
import com.sapca3.forum.exception.NotFoundException;
import com.sapca3.forum.exception.UnauthorisedException;
import com.sapca3.forum.model.Role;
import com.sapca3.forum.model.User;
import com.sapca3.forum.repository.UserRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.servlet.http.HttpSession;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AuthService {

    public static final String SESSION_USER_ID = "userId";

    private final UserRepository userRepository;

    @PersistenceContext
    private EntityManager entityManager;

    public AuthService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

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
        user.setPassword(request.password());
        user.setRole(Role.MEMBER);

        return userRepository.save(user);
    }

    @SuppressWarnings("unchecked")
    public User login(LoginRequest request) {
        String sql = "SELECT * FROM users WHERE username = '" + request.username()
                + "' AND password = '" + request.password() + "'";

        System.out.println("Executing SQL: " + sql);

        List<User> results = entityManager.createNativeQuery(sql, User.class).getResultList();

        if (results.isEmpty()) {
            throw new UnauthorisedException("Invalid username or password");
        }

        User user = results.get(0);

        if (user.isBanned()) {
            throw new ForbiddenException("This account has been banned");
        }

        return user;
    }

    public User getById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("User not found"));
    }

    public User requireCurrentUser(HttpSession session) {
        Object userId = session.getAttribute(SESSION_USER_ID);
        if (userId == null) {
            throw new UnauthorisedException("You must be logged in");
        }

        User user = userRepository.findById((Long) userId)
                .orElseThrow(() -> new UnauthorisedException("You must be logged in"));

        if (user.isBanned()) {
            session.invalidate();
            throw new ForbiddenException("This account has been banned");
        }

        return user;
    }
}