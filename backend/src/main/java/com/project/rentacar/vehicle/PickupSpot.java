package com.project.rentacar.vehicle;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "vehicle_pickup_spots")
public class PickupSpot {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vehicle_id", nullable = false)
    private Vehicle vehicle;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String address;

    @Column
    private Double lat;

    @Column
    private Double lng;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal fee = BigDecimal.ZERO;

    public PickupSpot() {}

    public Long getId()        { return id; }
    public Vehicle getVehicle(){ return vehicle; }
    public String getName()    { return name; }
    public String getAddress() { return address; }
    public Double getLat()     { return lat; }
    public Double getLng()     { return lng; }
    public BigDecimal getFee() { return fee; }

    public void setVehicle(Vehicle vehicle) { this.vehicle = vehicle; }
    public void setName(String name)        { this.name = name; }
    public void setAddress(String address)  { this.address = address; }
    public void setLat(Double lat)          { this.lat = lat; }
    public void setLng(Double lng)          { this.lng = lng; }
    public void setFee(BigDecimal fee)      { this.fee = fee; }
}
