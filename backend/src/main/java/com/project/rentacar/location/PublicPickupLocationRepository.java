package com.project.rentacar.location;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface PublicPickupLocationRepository extends JpaRepository<PublicPickupLocation, Long> {
    List<PublicPickupLocation> findByCityIgnoreCaseAndActiveTrue(String city);

    @Query("SELECT DISTINCT p.city FROM PublicPickupLocation p WHERE p.active = true ORDER BY p.city")
    List<String> findDistinctCitiesActive();
}
