package com.project.rentacar.booking;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    // Renter cria reserva
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BookingDTO create(@Valid @RequestBody BookingRequest request,
                             Authentication auth) {
        return bookingService.create(request, auth.getName());
    }

    // Renter vê as suas reservas
    @GetMapping("/my")
    public List<BookingDTO> getMyBookings(Authentication auth) {
        return bookingService.getMyBookings(auth.getName());
    }

    // Host vê reservas dos seus veículos
    @GetMapping("/host")
    public List<BookingDTO> getHostBookings(Authentication auth) {
        return bookingService.getBookingsForMyVehicles(auth.getName());
    }

    // Cancelar reserva (renter ou host)
    @PatchMapping("/{id}/cancel")
    public BookingDTO cancel(@PathVariable Long id, Authentication auth) {
        return bookingService.cancel(id, auth.getName());
    }
    // Host confirma reserva
    @PatchMapping("/{id}/confirm")
    public BookingDTO confirm(@PathVariable Long id, Authentication auth) {
        return bookingService.confirm(id, auth.getName());
    }
    // Host fecha viagem (marca devolução e calcula extra usage)
    @PatchMapping("/{id}/close")
    public BookingDTO close(@PathVariable Long id, Authentication auth) {
        return bookingService.closeTrip(id, auth.getName());
    }

    // Admin — ver todas as reservas
    @GetMapping("/admin/all")
    public List<BookingDTO> getAll() {
        return bookingService.getAll();
    }
}
