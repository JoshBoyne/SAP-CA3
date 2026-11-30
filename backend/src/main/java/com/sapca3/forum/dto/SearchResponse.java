package com.sapca3.forum.dto;
import java.util.List;
public record SearchResponse(String query, List<ThreadSummaryDto> results) {
}
