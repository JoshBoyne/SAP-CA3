package com.sapca3.forum.service;

import com.sapca3.forum.dto.ReportRequest;
import com.sapca3.forum.exception.NotFoundException;
import com.sapca3.forum.model.Post;
import com.sapca3.forum.model.Report;
import com.sapca3.forum.model.User;
import com.sapca3.forum.repository.PostRepository;
import com.sapca3.forum.repository.ReportRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ModerationService {
    private final ReportRepository reportRepository;
    private final PostRepository postRepository;

    public ModerationService(ReportRepository reportRepository, PostRepository postRepository){
        this.reportRepository = reportRepository;
        this.postRepository = postRepository;
    }

    @Transactional
    public void reportPost(Long postId, ReportRequest request, User reporter) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new NotFoundException("Post not found"));

        if (reportRepository.existsByPost_IdAndReporter_Id(postId, reporter.getId())) {
            throw new IllegalArgumentException("You have already reported this post");
        }

        Report report = new Report();
        report.setPost(post);
        report.setReporter(reporter);
        report.setReason(request.reason().trim());
        reportRepository.save(report);
    }
}