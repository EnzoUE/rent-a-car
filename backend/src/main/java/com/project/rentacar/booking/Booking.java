package com.project.rentacar.booking;

import com.project.rentacar.user.User;
import com.project.rentacar.vehicle.Vehicle;
import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "bookings")
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vehicle_id", nullable = false)
    private Vehicle vehicle;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "renter_id", nullable = false)
    private User renter;

    @Column(nullable = false)
    private LocalDate startDate;

    @Column(nullable = false)
    private LocalDate endDate;

    @Column
    private java.time.LocalTime startTime;

    @Column
    private java.time.LocalTime endTime;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal totalPrice;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private BookingStatus status = BookingStatus.PENDING;

    private String stripePaymentId;

    @Column(columnDefinition = "TEXT")
    private String deliveryAddress;

    @Column(precision = 10, scale = 2)
    private BigDecimal deliveryFee;

    @Column
    private java.time.LocalDateTime actualReturnAt;

    @Column(precision = 10, scale = 2)
    private BigDecimal extraCharge;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public Booking() {}

    public Long getId()                              { return id; }
    public Vehicle getVehicle()                      { return vehicle; }
    public User getRenter()                          { return renter; }
    public LocalDate getStartDate()                  { return startDate; }
    public LocalDate getEndDate()                    { return endDate; }
    public java.time.LocalTime getStartTime()        { return startTime; }
    public java.time.LocalTime getEndTime()          { return endTime; }
    public BigDecimal getTotalPrice()                { return totalPrice; }
    public BookingStatus getStatus()                 { return status; }
    public String getStripePaymentId()               { return stripePaymentId; }
    public String getDeliveryAddress()               { return deliveryAddress; }
    public BigDecimal getDeliveryFee()               { return deliveryFee; }
    public java.time.LocalDateTime getActualReturnAt() { return actualReturnAt; }
    public BigDecimal getExtraCharge()               { return extraCharge; }
    public LocalDateTime getCreatedAt()              { return createdAt; }

    public void setVehicle(Vehicle vehicle)                   { this.vehicle = vehicle; }
    public void setRenter(User renter)                        { this.renter = renter; }
    public void setStartDate(LocalDate startDate)             { this.startDate = startDate; }
    public void setEndDate(LocalDate endDate)                 { this.endDate = endDate; }
    public void setStartTime(java.time.LocalTime startTime)   { this.startTime = startTime; }
    public void setEndTime(java.time.LocalTime endTime)       { this.endTime = endTime; }
    public void setTotalPrice(BigDecimal totalPrice)          { this.totalPrice = totalPrice; }
    public void setStatus(BookingStatus status)               { this.status = status; }
    public void setStripePaymentId(String s)                  { this.stripePaymentId = s; }
    public void setDeliveryAddress(String deliveryAddress)    { this.deliveryAddress = deliveryAddress; }
    public void setDeliveryFee(BigDecimal deliveryFee)        { this.deliveryFee = deliveryFee; }
    public void setActualReturnAt(java.time.LocalDateTime ts) { this.actualReturnAt = ts; }
    public void setExtraCharge(BigDecimal extraCharge)        { this.extraCharge = extraCharge; }
}
