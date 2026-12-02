package com.sapca3.forum.service;

import com.sapca3.forum.dto.SearchResponse;
import com.sapca3.forum.dto.ThreadSummaryDto;
import com.sapca3.forum.model.ForumThread;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class SearchService {

    // Used to run the hand-built SQL below (insecure branch only)
    @PersistenceContext
    private EntityManager entityManager;

    @Transactional(readOnly = true)   // keeps the DB session open while the DTOs are built
    @SuppressWarnings("unchecked")
    public SearchResponse search(String q) {
        String query = q == null ? "" : q.trim();

        if (query.isEmpty()) {
            throw new IllegalArgumentException("Enter a search term");
        }

        // INSECURE (deliberate): the search term is concatenated straight into the SQL,
        // so a crafted term changes the query instead of just filtering by text.
        // The length check from the secure version is also removed here.
        String sql = "SELECT * FROM threads WHERE title LIKE '%" + query
                + "%' OR body LIKE '%" + query + "%' ORDER BY created_at DESC";

        System.out.println("Executing SQL: " + sql);

        List<ForumThread> threads =
                entityManager.createNativeQuery(sql, ForumThread.class).getResultList();

        List<ThreadSummaryDto> results = threads.stream()
                .map(ThreadSummaryDto::from)
                .toList();

        return new SearchResponse(query, results);
    }
}