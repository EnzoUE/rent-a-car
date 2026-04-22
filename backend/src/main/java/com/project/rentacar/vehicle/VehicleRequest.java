package com.project.rentacar.vehicle;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.util.List;

public class VehicleRequest {

    @NotBlank
    private String make;

    @NotBlank
    private String model;

    @NotNull
    private Integer year;

    @NotNull
    private BigDecimal pricePerDay;

    @NotBlank
    private String location;

    private String description;

    @NotNull
    private VehicleCategory category;

    @NotNull
    private Integer seats;

    @NotBlank
    private String fuel;

    private Integer minRentalDays;

    private Boolean childSeatAvailable = false;
    private BigDecimal childSeatPrice;
    private String baseAddress;
    private Boolean deliveryAvailable = false;
    private BigDecimal deliveryFee;
    private Integer deliveryRadiusKm;


    private List<String> imageUrls;

    public String getMake()                    { return make; }
    public String getModel()                   { return model; }
    public Integer getYear()                   { return year; }
    public BigDecimal getPricePerDay()         { return pricePerDay; }
    public String getLocation()                { return location; }
    public String getDescription()             { return description; }
    public VehicleCategory getCategory()       { return category; }
    public Integer getSeats()                  { return seats; }
    public String getFuel()                    { return fuel; }
    public Integer getMinRentalDays()          { return minRentalDays; }
    public Boolean getChildSeatAvailable()     { return childSeatAvailable; }
    public BigDecimal getChildSeatPrice()      { return childSeatPrice; }
    public String getBaseAddress()             { return baseAddress; }
    public Boolean getDeliveryAvailable()      { return deliveryAvailable; }
    public BigDecimal getDeliveryFee()         { return deliveryFee; }
    public Integer getDeliveryRadiusKm()       { return deliveryRadiusKm; }
    public List<String> getImageUrls()         { return imageUrls; }

    public void setMake(String make)                       { this.make = make; }
    public void setModel(String model)                     { this.model = model; }
    public void setYear(Integer year)                      { this.year = year; }
    public void setPricePerDay(BigDecimal p)               { this.pricePerDay = p; }
    public void setLocation(String location)               { this.location = location; }
    public void setDescription(String description)         { this.description = description; }
    public void setCategory(VehicleCategory category)      { this.category = category; }
    public void setSeats(Integer seats)                    { this.seats = seats; }
    public void setFuel(String fuel)                       { this.fuel = fuel; }
    public void setMinRentalDays(Integer minRentalDays)    { this.minRentalDays = minRentalDays; }
    public void setChildSeatAvailable(Boolean b)           { this.childSeatAvailable = b; }
    public void setChildSeatPrice(BigDecimal p)            { this.childSeatPrice = p; }
    public void setBaseAddress(String baseAddress)         { this.baseAddress = baseAddress; }
    public void setDeliveryAvailable(Boolean b)            { this.deliveryAvailable = b; }
    public void setDeliveryFee(BigDecimal p)               { this.deliveryFee = p; }
    public void setDeliveryRadiusKm(Integer km)            { this.deliveryRadiusKm = km; }
    public void setImageUrls(List<String> imageUrls)       { this.imageUrls = imageUrls; }
    public List<PickupSpotRequest> getPickupSpots() { return pickupSpots; }
    public void setPickupSpots(List<PickupSpotRequest> s) { this.pickupSpots = s; }

    private List<PickupSpotRequest> pickupSpots;

    public static class PickupSpotRequest {
        private String name;
        private String address;
        private java.math.BigDecimal fee;

        public String getName()              { return name; }
        public String getAddress()           { return address; }
        public java.math.BigDecimal getFee() { return fee; }

        public void setName(String name)                       { this.name = name; }
        public void setAddress(String address)                 { this.address = address; }
        public void setFee(java.math.BigDecimal fee)           { this.fee = fee; }
    }
}
