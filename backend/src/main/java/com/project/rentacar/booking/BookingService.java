package com.project.rentacar.booking;

import com.project.rentacar.geo.GeocodingService;
import com.project.rentacar.user.User;
import com.project.rentacar.user.UserRepository;
import com.project.rentacar.vehicle.Vehicle;
import com.project.rentacar.vehicle.VehicleRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final VehicleRepository vehicleRepository;
    private final UserRepository userRepository;

    private final GeocodingService geocodingService;

    public BookingService(BookingRepository bookingRepository,
                          VehicleRepository vehicleRepository,
                          UserRepository userRepository,
                          GeocodingService geocodingService) {
        this.bookingRepository = bookingRepository;
        this.vehicleRepository = vehicleRepository;
        this.userRepository    = userRepository;
        this.geocodingService  = geocodingService;
    }


    public BookingDTO create(BookingRequest request, String renterEmail) {
        User renter = userRepository.findByEmail(renterEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Vehicle vehicle = vehicleRepository.findById(request.getVehicleId())
                .orElseThrow(() -> new RuntimeException("Vehicle not found"));

        if (!vehicle.getAvailable()) {
            throw new RuntimeException("Vehicle is not available");
        }

        if (request.getStartDate().isAfter(request.getEndDate())) {
            throw new RuntimeException("Start date must be before end date");
        }

        if (request.getStartDate().isBefore(java.time.LocalDate.now())) {
            throw new RuntimeException("Start date cannot be in the past");
        }

        List<Booking> conflicts = bookingRepository.findConflicting(
                vehicle.getId(), request.getStartDate(), request.getEndDate()
        );

        if (!conflicts.isEmpty()) {
            throw new RuntimeException("Vehicle is already booked for these dates");
        }

        java.time.LocalTime sTime = request.getStartTime() != null ? request.getStartTime() : java.time.LocalTime.of(10, 0);
        java.time.LocalTime eTime = request.getEndTime()   != null ? request.getEndTime()   : java.time.LocalTime.of(10, 0);

// validação básica de data/hora
        java.time.LocalDateTime startDT = java.time.LocalDateTime.of(request.getStartDate(), sTime);
        java.time.LocalDateTime endDT   = java.time.LocalDateTime.of(request.getEndDate(), eTime);

        if (!endDT.isAfter(startDT)) {
            throw new RuntimeException("A data/hora de fim tem de ser posterior ao início.");
        }

        long totalMinutes = ChronoUnit.MINUTES.between(startDT, endDT);
        long fullDays         = totalMinutes / (24 * 60);
        long remainingMinutes = totalMinutes % (24 * 60);

// regra Turo: horas restantes após os dias completos
        double extraFraction;
        if (remainingMinutes <= 30) {
            extraFraction = 0;        // até 30 min: sem custo extra
        } else if (remainingMinutes <= 120) {
            extraFraction = 0.5;      // 30 min a 2h: meio dia extra
        } else {
            extraFraction = 1.0;      // mais de 2h: dia completo extra
        }

        double effectiveDays = fullDays + extraFraction;

        if (effectiveDays < 1) {
            throw new RuntimeException("A duração mínima é de 1 dia.");
        }

        if (vehicle.getMinRentalDays() != null && effectiveDays < vehicle.getMinRentalDays()) {
            throw new RuntimeException("Este veículo requer um mínimo de " + vehicle.getMinRentalDays() + " dia(s) de aluguer.");
        }

        BigDecimal baseCost = vehicle.getPricePerDay()
                .multiply(BigDecimal.valueOf(effectiveDays))
                .setScale(2, java.math.RoundingMode.HALF_UP);

        BigDecimal deliveryFee = BigDecimal.ZERO;
        if (request.getDeliveryAddress() != null && !request.getDeliveryAddress().isBlank()) {
            if (!Boolean.TRUE.equals(vehicle.getDeliveryAvailable())) {
                throw new RuntimeException("Este veículo não oferece serviço de entrega.");
            }
            if (vehicle.getBaseLat() != null && vehicle.getDeliveryRadiusKm() != null) {
                double[] destCoords = geocodingService.geocode(request.getDeliveryAddress());
                if (destCoords == null) {
                    throw new RuntimeException("Não foi possível localizar a morada de entrega.");
                }
                double distKm = geocodingService.distanceKm(
                        vehicle.getBaseLat(), vehicle.getBaseLng(),
                        destCoords[0], destCoords[1]);
                if (distKm > vehicle.getDeliveryRadiusKm()) {
                    throw new RuntimeException(String.format(
                            "Entrega não disponível para esta morada. Distância: %.1f km (máximo: %d km).",
                            distKm, vehicle.getDeliveryRadiusKm()));
                }
            }
            deliveryFee = vehicle.getDeliveryFee() != null ? vehicle.getDeliveryFee() : BigDecimal.ZERO;
        }
        BigDecimal totalPrice = baseCost.add(deliveryFee);


        Booking booking = new Booking();
        booking.setVehicle(vehicle);
        booking.setRenter(renter);
        booking.setStartDate(request.getStartDate());
        booking.setEndDate(request.getEndDate());
        booking.setStartTime(sTime);
        booking.setEndTime(eTime);
        booking.setTotalPrice(totalPrice);
        booking.setDeliveryAddress(request.getDeliveryAddress() != null && !request.getDeliveryAddress().isBlank()
                ? request.getDeliveryAddress() : null);
        booking.setDeliveryFee(deliveryFee.compareTo(BigDecimal.ZERO) > 0 ? deliveryFee : null);
        booking.setStatus(BookingStatus.PENDING);


        return BookingDTO.from(bookingRepository.save(booking));
    }

    public List<BookingDTO> getMyBookings(String renterEmail) {
        User renter = userRepository.findByEmail(renterEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return bookingRepository.findByRenterId(renter.getId())
                .stream().map(BookingDTO::from).toList();
    }

    public List<BookingDTO> getBookingsForMyVehicles(String hostEmail) {
        User host = userRepository.findByEmail(hostEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return bookingRepository.findByVehicleHostId(host.getId())
                .stream().map(BookingDTO::from).toList();
    }

    public BookingDTO cancel(Long bookingId, String userEmail) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        boolean isRenter = booking.getRenter().getEmail().equals(userEmail);
        boolean isHost = booking.getVehicle().getHost().getEmail().equals(userEmail);

        if (!isRenter && !isHost) {
            throw new RuntimeException("Not authorized");
        }

        if (booking.getStatus() == BookingStatus.COMPLETED) {
            throw new RuntimeException("Cannot cancel a completed booking");
        }

        booking.setStatus(BookingStatus.CANCELLED);
        return BookingDTO.from(bookingRepository.save(booking));
    }

    public BookingDTO confirm(Long bookingId, String hostEmail) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (!booking.getVehicle().getHost().getEmail().equals(hostEmail)) {
            throw new RuntimeException("Not authorized");
        }

        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new RuntimeException("Only pending bookings can be confirmed");
        }

        booking.setStatus(BookingStatus.CONFIRMED);
        return BookingDTO.from(bookingRepository.save(booking));
    }

    public BookingDTO closeTrip(Long bookingId, String hostEmail) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        // só o host do veículo pode fechar
        if (!booking.getVehicle().getHost().getEmail().equals(hostEmail)) {
            throw new RuntimeException("Not authorized");
        }

        if (booking.getActualReturnAt() != null) {
            throw new RuntimeException("Trip already closed");
        }

        if (booking.getStatus() != BookingStatus.CONFIRMED) {
            throw new RuntimeException("Only confirmed bookings can be completed");
        }

        java.time.LocalDateTime plannedReturn = java.time.LocalDateTime.of(
                booking.getEndDate(),
                booking.getEndTime() != null ? booking.getEndTime() : java.time.LocalTime.of(10, 0)
        );

        java.time.LocalDateTime actualReturn = java.time.LocalDateTime.now();
        booking.setActualReturnAt(actualReturn);

        long minutesLate = java.time.temporal.ChronoUnit.MINUTES.between(plannedReturn, actualReturn);

        BigDecimal extraCharge = BigDecimal.ZERO;

        if (minutesLate <= 0) {
            // devolveu a horas ou mais cedo: sem extra
            extraCharge = BigDecimal.ZERO;
        } else if (minutesLate <= 30) {
            // até 30 min de atraso — tolerância
            extraCharge = BigDecimal.ZERO;
        } else if (minutesLate <= 120) {
            // entre 30 min e 2h — 1/2 dia extra
            extraCharge = booking.getVehicle().getPricePerDay()
                    .multiply(BigDecimal.valueOf(0.5));
        } else {
            // mais de 2h — 1 dia extra
            extraCharge = booking.getVehicle().getPricePerDay();
        }

        booking.setExtraCharge(extraCharge);
        booking.setStatus(BookingStatus.COMPLETED);

        return BookingDTO.from(bookingRepository.save(booking));
    }

    public List<BookingDTO> getAll() {
        return bookingRepository.findAll()
                .stream().map(BookingDTO::from).toList();
    }
}
