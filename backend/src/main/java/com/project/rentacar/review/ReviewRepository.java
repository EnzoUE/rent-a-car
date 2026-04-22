package com.project.rentacar.review;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    List<Review> findByBookingVehicleId(Long vehicleId);

    boolean existsByBookingId(Long bookingId);

    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.booking.vehicle.id = :vehicleId")
    Double getAverageRatingByVehicleId(@Param("vehicleId") Long vehicleId);
}
