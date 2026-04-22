package com.project.rentacar.vehicle;

import java.math.BigDecimal;
import java.util.List;

public class VehicleDTO {

    private Long id;
    private String hostName;
    private Long hostId;
    private String make;
    private String model;
    private Integer year;
    private BigDecimal pricePerDay;
    private String location;
    private String description;
    private VehicleCategory category;
    private Integer seats;
    private String fuel;
    private Boolean available;
    private Integer minRentalDays;
    private Boolean childSeatAvailable;
    private BigDecimal childSeatPrice;
    private String baseAddress;
    private Double baseLat;
    private Double baseLng;
    private Boolean deliveryAvailable;
    private BigDecimal deliveryFee;
    private Integer deliveryRadiusKm;
    private java.util.List<PickupSpotDTO> pickupSpots;

    private List<String> imageUrls;

    public VehicleDTO() {}

    public static VehicleDTO from(Vehicle v) {
        VehicleDTO dto = new VehicleDTO();
        dto.setId(v.getId());
        dto.setHostId(v.getHost().getId());
        dto.setHostName(v.getHost().getName());
        dto.setMake(v.getMake());
        dto.setModel(v.getModel());
        dto.setYear(v.getYear());
        dto.setPricePerDay(v.getPricePerDay());
        dto.setLocation(v.getLocation());
        dto.setDescription(v.getDescription());
        dto.setCategory(v.getCategory());
        dto.setSeats(v.getSeats());
        dto.setFuel(v.getFuel());
        dto.setAvailable(v.getAvailable());
        dto.setMinRentalDays(v.getMinRentalDays());
        dto.setChildSeatAvailable(v.getChildSeatAvailable() != null && v.getChildSeatAvailable());
        dto.setChildSeatPrice(v.getChildSeatPrice());
        dto.setBaseAddress(v.getBaseAddress());
        dto.setBaseLat(v.getBaseLat());
        dto.setBaseLng(v.getBaseLng());
        dto.setDeliveryAvailable(v.getDeliveryAvailable() != null && v.getDeliveryAvailable());
        dto.setDeliveryFee(v.getDeliveryFee());
        dto.setDeliveryRadiusKm(v.getDeliveryRadiusKm());
        dto.setPickupSpots(new java.util.ArrayList<>());

        dto.setImageUrls(v.getImages().stream().map(VehicleImage::getUrl).toList());
        return dto;
    }

    public Long getId()                        { return id; }
    public Long getHostId()                    { return hostId; }
    public String getHostName()                { return hostName; }
    public String getMake()                    { return make; }
    public String getModel()                   { return model; }
    public Integer getYear()                   { return year; }
    public BigDecimal getPricePerDay()         { return pricePerDay; }
    public String getLocation()                { return location; }
    public String getDescription()             { return description; }
    public VehicleCategory getCategory()       { return category; }
    public Integer getSeats()                  { return seats; }
    public String getFuel()                    { return fuel; }
    public Boolean getAvailable()              { return available; }
    public Integer getMinRentalDays()          { return minRentalDays; }
    public Boolean getChildSeatAvailable()     { return childSeatAvailable; }
    public BigDecimal getChildSeatPrice()      { return childSeatPrice; }
    public String getBaseAddress()         { return baseAddress; }
    public Double getBaseLat()             { return baseLat; }
    public Double getBaseLng()             { return baseLng; }
    public Boolean getDeliveryAvailable()  { return deliveryAvailable; }
    public BigDecimal getDeliveryFee()     { return deliveryFee; }
    public Integer getDeliveryRadiusKm()   { return deliveryRadiusKm; }
    public java.util.List<PickupSpotDTO> getPickupSpots() { return pickupSpots; }
    public List<String> getImageUrls()         { return imageUrls; }

    public void setId(Long id)                             { this.id = id; }
    public void setHostId(Long hostId)                     { this.hostId = hostId; }
    public void setHostName(String hostName)               { this.hostName = hostName; }
    public void setMake(String make)                       { this.make = make; }
    public void setModel(String model)                     { this.model = model; }
    public void setYear(Integer year)                      { this.year = year; }
    public void setPricePerDay(BigDecimal p)               { this.pricePerDay = p; }
    public void setLocation(String location)               { this.location = location; }
    public void setDescription(String description)         { this.description = description; }
    public void setCategory(VehicleCategory category)      { this.category = category; }
    public void setSeats(Integer seats)                    { this.seats = seats; }
    public void setFuel(String fuel)                       { this.fuel = fuel; }
    public void setAvailable(Boolean available)            { this.available = available; }
    public void setMinRentalDays(Integer minRentalDays)    { this.minRentalDays = minRentalDays; }
    public void setChildSeatAvailable(Boolean b)           { this.childSeatAvailable = b; }
    public void setChildSeatPrice(BigDecimal p)            { this.childSeatPrice = p; }
    public void setBaseAddress(String baseAddress)         { this.baseAddress = baseAddress; }
    public void setBaseLat(Double baseLat)                 { this.baseLat = baseLat; }
    public void setBaseLng(Double baseLng)                 { this.baseLng = baseLng; }
    public void setDeliveryAvailable(Boolean b)            { this.deliveryAvailable = b; }
    public void setDeliveryFee(BigDecimal p)               { this.deliveryFee = p; }
    public void setDeliveryRadiusKm(Integer km)            { this.deliveryRadiusKm = km; }
    public void setPickupSpots(java.util.List<PickupSpotDTO> s) { this.pickupSpots = s; }
    public void setImageUrls(List<String> imageUrls)       { this.imageUrls = imageUrls; }
}
