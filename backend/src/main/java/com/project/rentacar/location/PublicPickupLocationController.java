package com.project.rentacar.location;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/pickup-locations")
public class PublicPickupLocationController {

    private final PublicPickupLocationRepository repo;

    public PublicPickupLocationController(PublicPickupLocationRepository repo) {
        this.repo = repo;
    }

    @GetMapping
    public ResponseEntity<List<PublicPickupLocationDTO>> getByCity(
            @RequestParam(required = false) String city) {
        List<PublicPickupLocation> results = (city != null && !city.isBlank())
                ? repo.findByCityIgnoreCaseAndActiveTrue(city)
                : repo.findAll().stream().filter(PublicPickupLocation::isActive).toList();
        return ResponseEntity.ok(results.stream().map(PublicPickupLocationDTO::from).toList());
    }
    @GetMapping("/cities")
    public ResponseEntity<List<String>> getCities() {
        return ResponseEntity.ok(repo.findDistinctCitiesActive());
    }
}