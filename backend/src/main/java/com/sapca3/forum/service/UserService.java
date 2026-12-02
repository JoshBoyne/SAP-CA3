package com.sapca3.forum.service;

import com.sapca3.forum.dto.MyProfileDto;
import com.sapca3.forum.dto.UpdateProfileRequest;
import com.sapca3.forum.dto.UserProfileDto;
import com.sapca3.forum.exception.NotFoundException;
import com.sapca3.forum.model.User;
import com.sapca3.forum.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
@Service
public class UserService{
    private final UserRepository userRepository;

    public UserService(UserRepository userRepository){
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public UserProfileDto getPublicProfile(String username){
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new NotFoundException("User not found"));
        return UserProfileDto.from(user);
    }

    @Transactional(readOnly = true)
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public MyProfileDto getMyProfile(User user){
        return MyProfileDto.from(user);
    }

    @Transactional
    public MyProfileDto updateMyProfile(User user, UpdateProfileRequest request) {
        user.setGamertag(blankToNull(request.gamertag()));
        user.setDiscordHandle(blankToNull(request.discordHandle()));
        user.setBio(blankToNull(request.bio()));
        return MyProfileDto.from(userRepository.save(user));
    }

    private String blankToNull(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }
}