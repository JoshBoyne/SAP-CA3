package com.sapca3.forum.service;

import com.sapca3.forum.dto.CreatePostRequest;
import com.sapca3.forum.dto.PostDto;
import com.sapca3.forum.model.ForumThread;
import com.sapca3.forum.model.Post;
import com.sapca3.forum.model.User;
import com.sapca3.forum.repository.PostRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PostService {

    private final PostRepository postRepository;
    private final ThreadService threadService;

    public PostService(PostRepository postRepository, ThreadService threadService) {
        this.postRepository = postRepository;
        this.threadService = threadService;
    }

    @Transactional
    public PostDto reply(Long threadId, CreatePostRequest request, User author) {
        ForumThread thread = threadService.find(threadId);

        Post post = new Post();
        post.setThread(thread);
        post.setAuthor(author);
        post.setBody(request.body());
        postRepository.save(post);

        return PostDto.from(post);
    }
}