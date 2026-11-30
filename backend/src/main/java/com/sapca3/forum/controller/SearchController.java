package com.sapca3.forum.controller;

import com.sapca3.forum.dto.SearchResponse;
import com.sapca3.forum.service.SearchService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/search")
public class SearchController{
    private final SearchService searchService;

    public SearchController(SearchService searchService){
        this.searchService = searchService;
    }

    @GetMapping
    public SearchResponse search(@RequestParam(name = "q", required = false)String q){
        return searchService.search(q);
    }
}