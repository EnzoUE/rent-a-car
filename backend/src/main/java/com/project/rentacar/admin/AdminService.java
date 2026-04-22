package com.project.rentacar.admin;

import com.project.rentacar.booking.BookingDTO;
import com.project.rentacar.booking.BookingRepository;
import com.project.rentacar.user.User;
import com.project.rentacar.user.UserRepository;
import com.project.rentacar.vehicle.VehicleDTO;
import com.project.rentacar.vehicle.VehicleRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final VehicleRepository vehicleRepository;
    private final BookingRepository bookingRepository;

    public AdminService(UserRepository userRepository,
                        VehicleRepository vehicleRepository,
                        BookingRepository bookingRepository) {
        this.userRepository = userRepository;
        this.vehicleRepository = vehicleRepository;
        this.bookingRepository = bookingRepository;
    }

    public Map<String, Long> getStats() {
        return Map.of(
                "totalUsers", userRepository.count(),
                "totalVehicles", vehicleRepository.count(),
                "totalBookings", bookingRepository.count()
        );
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public List<VehicleDTO> getAllVehicles() {
        return vehicleRepository.findAll()
                .stream().map(VehicleDTO::from).toList();
    }

    public List<BookingDTO> getAllBookings() {
        return bookingRepository.findAll()
                .stream().map(BookingDTO::from).toList();
    }

    public void deleteUser(Long userId) {
        userRepository.deleteById(userId);
    }

    public void deleteVehicle(Long vehicleId) {
        vehicleRepository.deleteById(vehicleId);
    }
}
