package com.project.rentacar.admin;

import com.project.rentacar.booking.BookingDTO;
import com.project.rentacar.user.User;
import com.project.rentacar.vehicle.VehicleDTO;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/stats")
    public Map<String, Long> getStats() {
        return adminService.getStats();
    }

    @GetMapping("/users")
    public List<User> getAllUsers() {
        return adminService.getAllUsers();
    }

    @GetMapping("/vehicles")
    public List<VehicleDTO> getAllVehicles() {
        return adminService.getAllVehicles();
    }

    @GetMapping("/bookings")
    public List<BookingDTO> getAllBookings() {
        return adminService.getAllBookings();
    }

    @DeleteMapping("/users/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteUser(@PathVariable Long id) {
        adminService.deleteUser(id);
    }

    @DeleteMapping("/vehicles/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteVehicle(@PathVariable Long id) {
        adminService.deleteVehicle(id);
    }
}
