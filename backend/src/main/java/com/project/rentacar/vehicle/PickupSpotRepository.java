package com.project.rentacar.vehicle;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PickupSpotRepository extends JpaRepository<PickupSpot, Long> {
    List<PickupSpot> findByVehicleId(Long vehicleId);
    void deleteByVehicleId(Long vehicleId);
}
