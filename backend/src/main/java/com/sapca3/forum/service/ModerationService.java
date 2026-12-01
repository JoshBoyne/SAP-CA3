package com.sapca3.forum.service;

import com.sapca3.forum.dto.ReportDto;
import com.sapca3.forum.dto.ReportRequest;
import com.sapca3.forum.exception.ForbiddenException;
import com.sapca3.forum.exception.NotFoundException;
import com.sapca3.forum.model.*;
import com.sapca3.forum.repository.PostRepository;
import com.sapca3.forum.repository.ReportRepository;
import com.sapca3.forum.repository.ThreadRepository;
import com.sapca3.forum.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ModerationService {

    private final ReportRepository reportRepository;
    private final PostRepository postRepository;
    private final ThreadRepository threadRepository;
    private final UserRepository userRepository;

    public ModerationService(ReportRepository reportRepository,
                             PostRepository postRepository,
                             ThreadRepository threadRepository,
                             UserRepository userRepository) {
        this.reportRepository = reportRepository;
        this.postRepository = postRepository;
        this.threadRepository = threadRepository;
        this.userRepository = userRepository;
    }

    // MEMBERS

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

    // MODERATORS

    public void requireModerator(User user) {
        if (user.getRole() != Role.MODERATOR) {
            throw new ForbiddenException("Moderator access required");
        }
    }

    @Transactional(readOnly = true)
    public List<ReportDto> getOpenReports() {
        return reportRepository.findByStatusOrderByCreatedAtDesc(ReportStatus.OPEN).stream()
                .map(ReportDto::from)
                .toList();
    }

    @Transactional
    public void dismissReport(Long reportId, User moderator) {
        Report report = findReportForAction(reportId, moderator);
        report.setStatus(ReportStatus.CLOSED);
    }

    @Transactional
    public void deleteReportedPost(Long reportId, User moderator) {
        Report report = findReportForAction(reportId, moderator);
        postRepository.deleteById(report.getPost().getId());
    }

    @Transactional
    public void banReportedAuthor(Long reportId, User moderator) {
        Report report = findReportForAction(reportId, moderator);
        User author = report.getPost().getAuthor();

        if (author.getId().equals(moderator.getId())) {
            throw new ForbiddenException("You cannot ban yourself");
        }
        if (author.getRole() == Role.MODERATOR) {
            throw new ForbiddenException("Moderators cannot ban other moderators");
        }

        author.setBanned(true);
        userRepository.save(author);
        report.setStatus(ReportStatus.CLOSED);
    }

    @Transactional
    public void deleteThread(Long threadId) {
        if (!threadRepository.existsById(threadId)) {
            throw new NotFoundException("Thread not found");
        }
        threadRepository.deleteById(threadId);
    }

    private Report findReportForAction(Long reportId, User moderator) {
        Report report = reportRepository.findById(reportId)
                .orElseThrow(() -> new NotFoundException("Report not found"));

        if (report.getReporter().getId().equals(moderator.getId())) {
            throw new ForbiddenException("You cannot act on a report you submitted");
        }
        if (report.getStatus() != ReportStatus.OPEN) {
            throw new IllegalArgumentException("This report has already been handled");
        }
        return report;
    }
}