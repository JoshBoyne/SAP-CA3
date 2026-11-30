package com.sapca3.forum.service;

import com.sapca3.forum.dto.CreateThreadRequest;
import com.sapca3.forum.dto.ThreadDto;
import com.sapca3.forum.dto.ThreadSummaryDto;
import com.sapca3.forum.exception.NotFoundException;
import com.sapca3.forum.model.Category;
import com.sapca3.forum.model.ForumThread;
import com.sapca3.forum.model.Post;
import com.sapca3.forum.model.User;
import com.sapca3.forum.repository.PostRepository;
import com.sapca3.forum.repository.ThreadRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ThreadService {

    private final ThreadRepository threadRepository;
    private final PostRepository postRepository;
    private final CategoryService categoryService;

    public ThreadService(ThreadRepository threadRepository,
                         PostRepository postRepository,
                         CategoryService categoryService) {
        this.threadRepository = threadRepository;
        this.postRepository = postRepository;
        this.categoryService = categoryService;
    }

    @Transactional(readOnly = true)
    public List<ThreadSummaryDto> getByCategory(Long categoryId) {
        categoryService.find(categoryId); // 404 if the category doesn't exist
        return threadRepository.findByCategory_IdOrderByCreatedAtDesc(categoryId).stream()
                .map(ThreadSummaryDto::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public ThreadDto getThread(Long id) {
        ForumThread thread = find(id);
        List<Post> posts = postRepository.findByThread_IdOrderByCreatedAtAsc(id);
        return ThreadDto.from(thread, posts);
    }

    @Transactional
    public ThreadDto create(CreateThreadRequest request, User author) {
        Category category = categoryService.find(request.categoryId());

        ForumThread thread = new ForumThread();
        thread.setCategory(category);
        thread.setAuthor(author);
        thread.setTitle(request.title());
        thread.setBody(request.body());
        threadRepository.save(thread);

        return ThreadDto.from(thread, List.of());
    }

    public ForumThread find(Long id) {
        return threadRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Thread not found"));
    }
}