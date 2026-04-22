package com.project.rentacar.vehicle;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/vehicles")
public class VehicleController {

    private final VehicleService vehicleService;

    public VehicleController(VehicleService vehicleService) {
        this.vehicleService = vehicleService;
    }

    @GetMapping
    public List<VehicleDTO> getAll() {
        return vehicleService.getAll();
    }

    @GetMapping("/{id}")
    public VehicleDTO getById(@PathVariable Long id) {
        return vehicleService.getById(id);
    }

    @GetMapping("/my")
    public List<VehicleDTO> getMine(Authentication auth) {
        return vehicleService.getByHostEmail(auth.getName());
    }

    @GetMapping("/search")
    public List<VehicleDTO> search(
            @RequestParam(required = false) String location,
            @RequestParam(required = false) VehicleCategory category,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) LocalDate startDate,
            @RequestParam(required = false) LocalDate endDate
    ) {
        return vehicleService.search(location, category, minPrice, maxPrice, startDate, endDate);
    }

    @PostMapping("/upload-image")
    public ResponseEntity<Map<String, String>> uploadImage(
            @RequestParam("file") MultipartFile file) throws IOException {
        String url = vehicleService.saveImage(file);
        return ResponseEntity.ok(Map.of("url", url));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public VehicleDTO create(@Valid @RequestBody VehicleRequest request, Authentication auth) {
        return vehicleService.create(request, auth.getName());
    }

    @PutMapping("/{id}")
    public VehicleDTO update(@PathVariable Long id,
                             @Valid @RequestBody VehicleRequest request,
                             Authentication auth) {
        return vehicleService.update(id, request, auth.getName());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id, Authentication auth) {
        vehicleService.delete(id, auth.getName());
    }
    @GetMapping("/{id}/delivery-check")
    public ResponseEntity<Map<String, Object>> checkDelivery(
            @PathVariable Long id,
            @RequestParam String address) {
        return ResponseEntity.ok(vehicleService.checkDelivery(id, address));
    }
}
