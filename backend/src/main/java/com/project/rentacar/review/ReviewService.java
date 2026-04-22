package com.project.rentacar.review;

import com.project.rentacar.booking.Booking;
import com.project.rentacar.booking.BookingRepository;
import com.project.rentacar.booking.BookingStatus;
import com.project.rentacar.user.User;
import com.project.rentacar.user.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;

    public ReviewService(ReviewRepository reviewRepository,
                         BookingRepository bookingRepository,
                         UserRepository userRepository) {
        this.reviewRepository = reviewRepository;
        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
    }

    public ReviewDTO create(ReviewRequest request, String reviewerEmail) {
        User reviewer = userRepository.findByEmail(reviewerEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Booking booking = bookingRepository.findById(request.getBookingId())
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (!booking.getRenter().getEmail().equals(reviewerEmail)) {
            throw new RuntimeException("Only the renter can leave a review");
        }

        if (booking.getStatus() != BookingStatus.COMPLETED) {
            throw new RuntimeException("Can only review completed bookings");
        }

        if (reviewRepository.existsByBookingId(booking.getId())) {
            throw new RuntimeException("Review already exists for this booking");
        }

        Review review = new Review();
        review.setBooking(booking);
        review.setReviewer(reviewer);
        review.setRating(request.getRating());
        review.setComment(request.getComment());

        return ReviewDTO.from(reviewRepository.save(review));
    }

    public List<ReviewDTO> getByVehicle(Long vehicleId) {
        return reviewRepository.findByBookingVehicleId(vehicleId)
                .stream().map(ReviewDTO::from).toList();
    }

    public Double getAverageRating(Long vehicleId) {
        Double avg = reviewRepository.getAverageRatingByVehicleId(vehicleId);
        return avg != null ? avg : 0.0;
    }
}
