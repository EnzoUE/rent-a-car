package com.project.rentacar.review;

import java.time.LocalDateTime;

public class ReviewDTO {

    private Long id;
    private Long bookingId;
    private Long vehicleId;
    private String vehicleMake;
    private String vehicleModel;
    private Long reviewerId;
    private String reviewerName;
    private Integer rating;
    private String comment;
    private LocalDateTime createdAt;

    public static ReviewDTO from(Review r) {
        ReviewDTO dto = new ReviewDTO();
        dto.setId(r.getId());
        dto.setBookingId(r.getBooking().getId());
        dto.setVehicleId(r.getBooking().getVehicle().getId());
        dto.setVehicleMake(r.getBooking().getVehicle().getMake());
        dto.setVehicleModel(r.getBooking().getVehicle().getModel());
        dto.setReviewerId(r.getReviewer().getId());
        dto.setReviewerName(r.getReviewer().getName());
        dto.setRating(r.getRating());
        dto.setComment(r.getComment());
        dto.setCreatedAt(r.getCreatedAt());
        return dto;
    }

    public Long getId() { return id; }
    public Long getBookingId() { return bookingId; }
    public Long getVehicleId() { return vehicleId; }
    public String getVehicleMake() { return vehicleMake; }
    public String getVehicleModel() { return vehicleModel; }
    public Long getReviewerId() { return reviewerId; }
    public String getReviewerName() { return reviewerName; }
    public Integer getRating() { return rating; }
    public String getComment() { return comment; }
    public LocalDateTime getCreatedAt() { return createdAt; }

    public void setId(Long id) { this.id = id; }
    public void setBookingId(Long bookingId) { this.bookingId = bookingId; }
    public void setVehicleId(Long vehicleId) { this.vehicleId = vehicleId; }
    public void setVehicleMake(String vehicleMake) { this.vehicleMake = vehicleMake; }
    public void setVehicleModel(String vehicleModel) { this.vehicleModel = vehicleModel; }
    public void setReviewerId(Long reviewerId) { this.reviewerId = reviewerId; }
    public void setReviewerName(String reviewerName) { this.reviewerName = reviewerName; }
    public void setRating(Integer rating) { this.rating = rating; }
    public void setComment(String comment) { this.comment = comment; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
