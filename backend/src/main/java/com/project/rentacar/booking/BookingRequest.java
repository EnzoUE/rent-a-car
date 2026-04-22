package com.project.rentacar.booking;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.time.LocalTime;

public class BookingRequest {

    @NotNull
    private Long vehicleId;

    @NotNull
    private LocalDate startDate;

    @NotNull
    private LocalDate endDate;

    private LocalTime startTime;
    private LocalTime endTime;
    private String deliveryAddress;
    private String pickupType;   // BASE | SPOT | DELIVERY
    private Long   pickupSpotId;

    public Long getVehicleId()           { return vehicleId; }
    public LocalDate getStartDate()      { return startDate; }
    public LocalDate getEndDate()        { return endDate; }
    public LocalTime getStartTime()      { return startTime; }
    public LocalTime getEndTime()        { return endTime; }
    public String getDeliveryAddress()   { return deliveryAddress; }
    public String getPickupType()        { return pickupType; }
    public Long getPickupSpotId()        { return pickupSpotId; }

    public void setVehicleId(Long v)               { this.vehicleId = v; }
    public void setStartDate(LocalDate d)          { this.startDate = d; }
    public void setEndDate(LocalDate d)            { this.endDate = d; }
    public void setStartTime(LocalTime t)          { this.startTime = t; }
    public void setEndTime(LocalTime t)            { this.endTime = t; }
    public void setDeliveryAddress(String a)       { this.deliveryAddress = a; }
    public void setPickupType(String p)            { this.pickupType = p; }
    public void setPickupSpotId(Long id)           { this.pickupSpotId = id; }
}
