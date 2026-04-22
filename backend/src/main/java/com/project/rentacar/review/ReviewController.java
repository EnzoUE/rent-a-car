package com.project.rentacar.review;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ReviewDTO create(@Valid @RequestBody ReviewRequest request,
                            Authentication auth) {
        return reviewService.create(request, auth.getName());
    }

    @GetMapping("/vehicle/{vehicleId}")
    public List<ReviewDTO> getByVehicle(@PathVariable Long vehicleId) {
        return reviewService.getByVehicle(vehicleId);
    }

    @GetMapping("/vehicle/{vehicleId}/rating")
    public Map<String, Double> getAverageRating(@PathVariable Long vehicleId) {
        return Map.of("average", reviewService.getAverageRating(vehicleId));
    }
}
