package com.sapca3.forum.service;

import com.sapca3.forum.dto.SearchResponse;
import com.sapca3.forum.dto.ThreadSummaryDto;
import com.sapca3.forum.repository.ThreadRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class SearchService{
    private final ThreadRepository threadRepository;

    public SearchService(ThreadRepository threadRepository){
        this.threadRepository = threadRepository;
    }

    @Transactional(readOnly = true)
    public SearchResponse search(String query){
        String q = query == null ? "" : query.trim();

        if(q.isEmpty()){
            throw new IllegalArgumentException("Enter a search term");
        }
        if(q.length() > 100){
            throw new IllegalArgumentException("Search term must be under 100 characters");
        }
        List<ThreadSummaryDto> results = threadRepository
                .findByTitleContainingIgnoreCaseOrBodyContainingIgnoreCaseOrderByCreatedAtDesc(q, q)
                .stream()
                .map(ThreadSummaryDto::from)
                .toList();
        return new SearchResponse(q, results);
    }
}