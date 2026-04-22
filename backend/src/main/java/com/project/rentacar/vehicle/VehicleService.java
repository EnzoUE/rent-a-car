package com.project.rentacar.vehicle;

import com.project.rentacar.booking.BookingRepository;
import com.project.rentacar.geo.GeocodingService;
import com.project.rentacar.user.User;
import com.project.rentacar.user.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;
import java.util.Map;
import java.util.HashMap;

import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.*;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
public class VehicleService {

    private final VehicleRepository vehicleRepository;
    private final UserRepository userRepository;
    private final BookingRepository bookingRepository;
    private final PickupSpotRepository pickupSpotRepository;
    private final GeocodingService geocodingService;

    @Value("${app.upload-dir:uploads}")
    private String uploadDir;

    public VehicleService(VehicleRepository vehicleRepository,
                          UserRepository userRepository,
                          BookingRepository bookingRepository,
                          PickupSpotRepository pickupSpotRepository,
                          GeocodingService geocodingService) {
        this.vehicleRepository    = vehicleRepository;
        this.userRepository       = userRepository;
        this.bookingRepository    = bookingRepository;
        this.pickupSpotRepository = pickupSpotRepository;
        this.geocodingService     = geocodingService;
    }

    public List<VehicleDTO> getAll() {
        return vehicleRepository.findByAvailableTrue().stream().map(this::toDTO).toList();
    }

    public VehicleDTO getById(Long id) {
        return toDTO(vehicleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Vehicle not found")));
    }

    public List<VehicleDTO> getByHostEmail(String email) {
        User host = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return vehicleRepository.findByHostId(host.getId()).stream().map(this::toDTO).toList();
    }

    public List<VehicleDTO> search(String location, VehicleCategory category,
                                   BigDecimal minPrice, BigDecimal maxPrice,
                                   LocalDate startDate, LocalDate endDate) {
        return vehicleRepository.search(location, category, minPrice, maxPrice, startDate, endDate)
                .stream().map(this::toDTO).toList();
    }

    public String saveImage(MultipartFile file) throws IOException {
        Path uploadPath = Paths.get(uploadDir);
        if (!Files.exists(uploadPath)) Files.createDirectories(uploadPath);
        String ext      = StringUtils.getFilenameExtension(file.getOriginalFilename());
        String filename = UUID.randomUUID() + (ext != null ? "." + ext : "");
        Files.copy(file.getInputStream(), uploadPath.resolve(filename), StandardCopyOption.REPLACE_EXISTING);
        return "/uploads/" + filename;
    }

    public VehicleDTO create(VehicleRequest request, String hostEmail) {
        User host = userRepository.findByEmail(hostEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Vehicle vehicle = new Vehicle();
        applyRequest(vehicle, request);
        vehicle.setHost(host);
        vehicle.setAvailable(true);
        applyImages(vehicle, request.getImageUrls());

        Vehicle saved = vehicleRepository.save(vehicle);
        applyPickupSpots(saved, request.getPickupSpots());
        return toDTO(saved);
    }

    public VehicleDTO update(Long id, VehicleRequest request, String hostEmail) {
        Vehicle vehicle = vehicleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Vehicle not found"));
        if (!vehicle.getHost().getEmail().equals(hostEmail))
            throw new RuntimeException("Not authorized");

        applyRequest(vehicle, request);
        vehicle.getImages().clear();
        applyImages(vehicle, request.getImageUrls());

        Vehicle saved = vehicleRepository.save(vehicle);
        pickupSpotRepository.deleteByVehicleId(saved.getId());
        applyPickupSpots(saved, request.getPickupSpots());
        return toDTO(saved);
    }

    public void delete(Long id, String hostEmail) {
        Vehicle vehicle = vehicleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Vehicle not found"));
        if (!vehicle.getHost().getEmail().equals(hostEmail))
            throw new RuntimeException("Not authorized");

        bookingRepository.deleteAll(bookingRepository.findByVehicleId(id));
        pickupSpotRepository.deleteAll(pickupSpotRepository.findByVehicleId(id));
        vehicleRepository.delete(vehicle);
    }

    // ── helpers ──────────────────────────────────────────────────────────────

    private VehicleDTO toDTO(Vehicle v) {
        VehicleDTO dto = VehicleDTO.from(v);
        List<PickupSpotDTO> spots = pickupSpotRepository.findByVehicleId(v.getId())
                .stream().map(PickupSpotDTO::from).toList();
        dto.setPickupSpots(spots);
        return dto;
    }

    private void applyRequest(Vehicle vehicle, VehicleRequest request) {
        vehicle.setMake(request.getMake());
        vehicle.setModel(request.getModel());
        vehicle.setYear(request.getYear());
        vehicle.setPricePerDay(request.getPricePerDay());
        vehicle.setLocation(request.getLocation());
        vehicle.setDescription(request.getDescription());
        vehicle.setCategory(request.getCategory());
        vehicle.setSeats(request.getSeats());
        vehicle.setFuel(request.getFuel());
        vehicle.setMinRentalDays(request.getMinRentalDays());

        // morada base + geocoding com validação de cidade
        if (request.getBaseAddress() != null && !request.getBaseAddress().isBlank()
                && Boolean.TRUE.equals(request.getDeliveryAvailable())) {

            double[] baseCoords = geocodingService.geocode(request.getBaseAddress());
            if (baseCoords == null) {
                throw new IllegalArgumentException(
                        "Não foi possível localizar a morada base. Verifica o endereço.");
            }

            double[] cityCoords = geocodingService.geocode(request.getLocation() + ", Portugal");
            if (cityCoords != null) {
                double distToCity = geocodingService.distanceKm(
                        baseCoords[0], baseCoords[1],
                        cityCoords[0], cityCoords[1]);
                if (distToCity > 40) {
                    throw new IllegalArgumentException(
                            "A morada base está a " + String.format("%.0f", distToCity)
                                    + " km de " + request.getLocation()
                                    + ". Tem de ser na mesma zona do veículo.");
                }
            }

            vehicle.setBaseAddress(request.getBaseAddress());
            vehicle.setBaseLat(baseCoords[0]);
            vehicle.setBaseLng(baseCoords[1]);
        }

        boolean hasChildSeat = Boolean.TRUE.equals(request.getChildSeatAvailable());
        vehicle.setChildSeatAvailable(hasChildSeat);
        vehicle.setChildSeatPrice(hasChildSeat ? request.getChildSeatPrice() : null);

        boolean hasDelivery = Boolean.TRUE.equals(request.getDeliveryAvailable());
        vehicle.setDeliveryAvailable(hasDelivery);
        vehicle.setDeliveryFee(hasDelivery ? request.getDeliveryFee() : null);
        vehicle.setDeliveryRadiusKm(hasDelivery ? request.getDeliveryRadiusKm() : null);
    }

    private void applyImages(Vehicle vehicle, List<String> urls) {
        if (urls == null) return;
        for (int i = 0; i < urls.size(); i++) {
            VehicleImage img = new VehicleImage();
            img.setVehicle(vehicle);
            img.setUrl(urls.get(i));
            img.setIsPrimary(i == 0);
            vehicle.getImages().add(img);
        }
    }

    private void applyPickupSpots(Vehicle vehicle, List<VehicleRequest.PickupSpotRequest> spots) {
        if (spots == null || spots.isEmpty()) return;
        for (VehicleRequest.PickupSpotRequest s : spots) {
            PickupSpot spot = new PickupSpot();
            spot.setVehicle(vehicle);
            spot.setName(s.getName());
            spot.setAddress(s.getAddress());
            spot.setFee(s.getFee() != null ? s.getFee() : BigDecimal.ZERO);
            double[] coords = geocodingService.geocode(s.getAddress());
            if (coords != null) {
                spot.setLat(coords[0]);
                spot.setLng(coords[1]);
            }
            pickupSpotRepository.save(spot);
        }
    }
    public Map<String, Object> checkDelivery(Long id, String address) {
        Vehicle vehicle = vehicleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Vehicle not found"));

        if (!Boolean.TRUE.equals(vehicle.getDeliveryAvailable())) {
            return Map.of("available", false, "message", "Este veículo não oferece entrega.");
        }

        if (vehicle.getBaseLat() == null) {
            return Map.of(
                    "available", false,
                    "message",   "O proprietário ainda não definiu a morada base do veículo."
            );
        }
        if (vehicle.getDeliveryRadiusKm() == null) {
            return Map.of(
                    "available", false,
                    "message",   "O proprietário ainda não definiu o raio de entrega."
            );
        }

        double[] destCoords = geocodingService.geocode(address);
        if (destCoords == null) {
            return Map.of("available", false, "message", "Não foi possível localizar a morada.");
        }

        double distKm = geocodingService.distanceKm(
                vehicle.getBaseLat(), vehicle.getBaseLng(),
                destCoords[0], destCoords[1]);
        boolean inRange = distKm <= vehicle.getDeliveryRadiusKm();

        java.util.Map<String, Object> result = new java.util.HashMap<>();
        result.put("available", inRange);
        result.put("distanceKm", Math.round(distKm * 10.0) / 10.0);
        result.put("fee", inRange && vehicle.getDeliveryFee() != null ? vehicle.getDeliveryFee() : null);
        result.put("message", inRange
                ? String.format("Entrega disponível — %.1f km · €%.2f", distKm, vehicle.getDeliveryFee())
                : String.format("Fora do raio de entrega (%.1f km, máximo %d km)", distKm, vehicle.getDeliveryRadiusKm()));
        return result;
    }
}
