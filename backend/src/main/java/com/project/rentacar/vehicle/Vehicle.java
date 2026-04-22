package com.project.rentacar.vehicle;

import com.project.rentacar.user.User;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "vehicles")
public class Vehicle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "host_id", nullable = false)
    private User host;

    @Column(nullable = false)
    private String make;

    @Column(nullable = false)
    private String model;

    @Column(nullable = false)
    private Integer year;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal pricePerDay;

    @Column(nullable = false)
    private String location;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private VehicleCategory category;

    @Column(nullable = false)
    private Integer seats;

    @Column(nullable = false)
    private String fuel;

    @Column(nullable = false)
    private Boolean available = true;

    @Column
    private Integer minRentalDays;

    @Column(nullable = false)
    private Boolean childSeatAvailable = false;

    @Column(precision = 10, scale = 2)
    private BigDecimal childSeatPrice;

    @Column(columnDefinition = "TEXT")
    private String baseAddress;

    @Column
    private Double baseLat;

    @Column
    private Double baseLng;

    @Column(nullable = false)
    private Boolean deliveryAvailable = false;

    @Column(precision = 10, scale = 2)
    private BigDecimal deliveryFee;

    @Column
    private Integer deliveryRadiusKm;


    @OneToMany(mappedBy = "vehicle", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<VehicleImage> images = new ArrayList<>();

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public Vehicle() {}

    public Long getId()                    { return id; }
    public User getHost()                  { return host; }
    public String getMake()                { return make; }
    public String getModel()               { return model; }
    public Integer getYear()               { return year; }
    public BigDecimal getPricePerDay()     { return pricePerDay; }
    public String getLocation()            { return location; }
    public String getDescription()         { return description; }
    public VehicleCategory getCategory()   { return category; }
    public Integer getSeats()              { return seats; }
    public String getFuel()                { return fuel; }
    public Boolean getAvailable()          { return available; }
    public Integer getMinRentalDays()      { return minRentalDays; }
    public Boolean getChildSeatAvailable() { return childSeatAvailable; }
    public BigDecimal getChildSeatPrice()  { return childSeatPrice; }
    public String getBaseAddress()         { return baseAddress; }
    public Double getBaseLat()             { return baseLat; }
    public Double getBaseLng()             { return baseLng; }
    public Boolean getDeliveryAvailable()  { return deliveryAvailable; }
    public BigDecimal getDeliveryFee()     { return deliveryFee; }
    public Integer getDeliveryRadiusKm()   { return deliveryRadiusKm; }

    public List<VehicleImage> getImages()  { return images; }
    public LocalDateTime getCreatedAt()    { return createdAt; }

    public void setHost(User host)                      { this.host = host; }
    public void setMake(String make)                    { this.make = make; }
    public void setModel(String model)                  { this.model = model; }
    public void setYear(Integer year)                   { this.year = year; }
    public void setPricePerDay(BigDecimal p)            { this.pricePerDay = p; }
    public void setLocation(String location)            { this.location = location; }
    public void setDescription(String d)                { this.description = d; }
    public void setCategory(VehicleCategory category)   { this.category = category; }
    public void setSeats(Integer seats)                 { this.seats = seats; }
    public void setFuel(String fuel)                    { this.fuel = fuel; }
    public void setAvailable(Boolean available)         { this.available = available; }
    public void setMinRentalDays(Integer m)             { this.minRentalDays = m; }
    public void setChildSeatAvailable(Boolean b)        { this.childSeatAvailable = b; }
    public void setChildSeatPrice(BigDecimal p)         { this.childSeatPrice = p; }
    public void setBaseAddress(String baseAddress)      { this.baseAddress = baseAddress; }
    public void setBaseLat(Double baseLat)              { this.baseLat = baseLat; }
    public void setBaseLng(Double baseLng)              { this.baseLng = baseLng; }
    public void setDeliveryAvailable(Boolean b)         { this.deliveryAvailable = b; }
    public void setDeliveryFee(BigDecimal p)            { this.deliveryFee = p; }
    public void setDeliveryRadiusKm(Integer km)         { this.deliveryRadiusKm = km; }

}
