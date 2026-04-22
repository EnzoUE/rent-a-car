package com.project.rentacar.vehicle;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public interface VehicleRepository extends JpaRepository<Vehicle, Long> {

    List<Vehicle> findByAvailableTrue();

    List<Vehicle> findByHostId(Long hostId);

    @Query("SELECT v FROM Vehicle v WHERE v.available = true " +
            "AND (:location IS NULL OR LOWER(v.location) LIKE LOWER(CONCAT('%', :location, '%'))) " +
            "AND (:category IS NULL OR v.category = :category) " +
            "AND (:minPrice IS NULL OR v.pricePerDay >= :minPrice) " +
            "AND (:maxPrice IS NULL OR v.pricePerDay <= :maxPrice) " +
            "AND (:startDate IS NULL OR :endDate IS NULL OR v.id NOT IN (" +
            "  SELECT b.vehicle.id FROM Booking b " +
            "  WHERE b.status != com.project.rentacar.booking.BookingStatus.CANCELLED " +
            "  AND b.status != com.project.rentacar.booking.BookingStatus.COMPLETED " +
            "  AND b.startDate < :endDate AND b.endDate > :startDate))")
    List<Vehicle> search(
            @Param("location") String location,
            @Param("category") VehicleCategory category,
            @Param("minPrice") BigDecimal minPrice,
            @Param("maxPrice") BigDecimal maxPrice,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );
}
