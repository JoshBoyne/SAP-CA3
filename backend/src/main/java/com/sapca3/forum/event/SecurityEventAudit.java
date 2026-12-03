package com.sapca3.forum.event;

public record SecurityEventAudit(String type, String username, String detail) {
}
