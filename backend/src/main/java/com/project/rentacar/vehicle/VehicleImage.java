package com.project.rentacar.vehicle;

import jakarta.persistence.*;

@Entity
@Table(name = "vehicle_images")
public class VehicleImage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vehicle_id", nullable = false)
    private Vehicle vehicle;

    @Column(nullable = false)
    private String url;

    @Column(nullable = false)
    private Boolean isPrimary = false;

    public VehicleImage() {}

    public Long getId() { return id; }
    public Vehicle getVehicle() { return vehicle; }
    public String getUrl() { return url; }
    public Boolean getIsPrimary() { return isPrimary; }

    public void setVehicle(Vehicle vehicle) { this.vehicle = vehicle; }
    public void setUrl(String url) { this.url = url; }
    public void setIsPrimary(Boolean isPrimary) { this.isPrimary = isPrimary; }
}
