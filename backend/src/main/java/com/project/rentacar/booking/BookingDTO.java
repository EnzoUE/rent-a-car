package com.project.rentacar.booking;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

public class BookingDTO {

    private Long id;
    private Long vehicleId;
    private String vehicleMake;
    private String vehicleModel;
    private String vehicleImage;
    private Long renterId;
    private String renterName;
    private LocalDate startDate;
    private LocalDate endDate;
    private LocalTime startTime;
    private LocalTime endTime;
    private BigDecimal totalPrice;
    private String deliveryAddress;
    private BigDecimal deliveryFee;
    private BigDecimal extraCharge;
    private BookingStatus status;
    private LocalDateTime actualReturnAt;
    private LocalDateTime createdAt;

    public static BookingDTO from(Booking b) {
        BookingDTO dto = new BookingDTO();
        dto.setId(b.getId());
        dto.setVehicleId(b.getVehicle().getId());
        dto.setVehicleMake(b.getVehicle().getMake());
        dto.setVehicleModel(b.getVehicle().getModel());
        dto.setVehicleImage(
                b.getVehicle().getImages().isEmpty() ? null
                        : b.getVehicle().getImages().get(0).getUrl()
        );
        dto.setRenterId(b.getRenter().getId());
        dto.setRenterName(b.getRenter().getName());
        dto.setStartDate(b.getStartDate());
        dto.setEndDate(b.getEndDate());
        dto.setStartTime(b.getStartTime());
        dto.setEndTime(b.getEndTime());
        dto.setTotalPrice(b.getTotalPrice());
        dto.setDeliveryAddress(b.getDeliveryAddress());
        dto.setDeliveryFee(b.getDeliveryFee());
        dto.setExtraCharge(b.getExtraCharge());
        dto.setStatus(b.getStatus());
        dto.setActualReturnAt(b.getActualReturnAt());
        dto.setCreatedAt(b.getCreatedAt());
        return dto;
    }

    public Long getId()                 { return id; }
    public Long getVehicleId()          { return vehicleId; }
    public String getVehicleMake()      { return vehicleMake; }
    public String getVehicleModel()     { return vehicleModel; }
    public String getVehicleImage()     { return vehicleImage; }
    public Long getRenterId()           { return renterId; }
    public String getRenterName()       { return renterName; }
    public LocalDate getStartDate()     { return startDate; }
    public LocalDate getEndDate()       { return endDate; }
    public LocalTime getStartTime()     { return startTime; }
    public LocalTime getEndTime()       { return endTime; }
    public BigDecimal getTotalPrice()   { return totalPrice; }
    public String getDeliveryAddress()  { return deliveryAddress; }
    public BigDecimal getDeliveryFee()  { return deliveryFee; }
    public BigDecimal getExtraCharge()  { return extraCharge; }
    public BookingStatus getStatus()    { return status; }
    public LocalDateTime getActualReturnAt() { return actualReturnAt; }
    public LocalDateTime getCreatedAt() { return createdAt; }

    public void setId(Long id)                         { this.id = id; }
    public void setVehicleId(Long vehicleId)           { this.vehicleId = vehicleId; }
    public void setVehicleMake(String vehicleMake)     { this.vehicleMake = vehicleMake; }
    public void setVehicleModel(String vehicleModel)   { this.vehicleModel = vehicleModel; }
    public void setVehicleImage(String vehicleImage)   { this.vehicleImage = vehicleImage; }
    public void setRenterId(Long renterId)             { this.renterId = renterId; }
    public void setRenterName(String renterName)       { this.renterName = renterName; }
    public void setStartDate(LocalDate startDate)      { this.startDate = startDate; }
    public void setEndDate(LocalDate endDate)          { this.endDate = endDate; }
    public void setStartTime(LocalTime startTime)      { this.startTime = startTime; }
    public void setEndTime(LocalTime endTime)          { this.endTime = endTime; }
    public void setTotalPrice(BigDecimal totalPrice)   { this.totalPrice = totalPrice; }
    public void setDeliveryAddress(String d)           { this.deliveryAddress = d; }
    public void setDeliveryFee(BigDecimal p)           { this.deliveryFee = p; }
    public void setExtraCharge(BigDecimal extraCharge) { this.extraCharge = extraCharge; }
    public void setStatus(BookingStatus status)        { this.status = status; }
    public void setActualReturnAt(LocalDateTime actualReturnAt) { this.actualReturnAt = actualReturnAt; }
    public void setCreatedAt(LocalDateTime createdAt)  { this.createdAt = createdAt; }
}
