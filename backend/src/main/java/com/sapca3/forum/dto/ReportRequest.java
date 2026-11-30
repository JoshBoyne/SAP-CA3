package com.sapca3.forum.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ReportRequest(
        @NotBlank(message = "Please give a reason")
        @Size(max = 255, message = "Reason must be under 255 charactesr")
        String reason
){

}