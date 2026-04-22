package com.project.rentacar.review;

import jakarta.validation.constraints.*;

public class ReviewRequest {

    @NotNull
    private Long bookingId;

    @NotNull
    @Min(1) @Max(5)
    private Integer rating;

    private String comment;

    public Long getBookingId() { return bookingId; }
    public Integer getRating() { return rating; }
    public String getComment() { return comment; }

    public void setBookingId(Long bookingId) { this.bookingId = bookingId; }
    public void setRating(Integer rating) { this.rating = rating; }
    public void setComment(String comment) { this.comment = comment; }
}
