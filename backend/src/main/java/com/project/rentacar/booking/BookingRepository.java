package com.project.rentacar.booking;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByRenterId(Long renterId);

    List<Booking> findByVehicleHostId(Long hostId);

    List<com.project.rentacar.booking.Booking> findByVehicleId(Long vehicleId);


    @Query("SELECT b FROM Booking b WHERE b.vehicle.id = :vehicleId " +
            "AND b.status != 'CANCELLED' " +
            "AND b.startDate <= :endDate AND b.endDate >= :startDate")
    List<Booking> findConflicting(
            @Param("vehicleId") Long vehicleId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );
}
