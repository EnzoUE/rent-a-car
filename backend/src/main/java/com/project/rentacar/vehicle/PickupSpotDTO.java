package com.project.rentacar.vehicle;

import java.math.BigDecimal;

public class PickupSpotDTO {
    private Long id;
    private String name;
    private String address;
    private Double lat;
    private Double lng;
    private BigDecimal fee;

    public static PickupSpotDTO from(PickupSpot s) {
        PickupSpotDTO dto = new PickupSpotDTO();
        dto.id      = s.getId();
        dto.name    = s.getName();
        dto.address = s.getAddress();
        dto.lat     = s.getLat();
        dto.lng     = s.getLng();
        dto.fee     = s.getFee();
        return dto;
    }

    public Long getId()        { return id; }
    public String getName()    { return name; }
    public String getAddress() { return address; }
    public Double getLat()     { return lat; }
    public Double getLng()     { return lng; }
    public BigDecimal getFee() { return fee; }

    public void setId(Long id)             { this.id = id; }
    public void setName(String name)       { this.name = name; }
    public void setAddress(String address) { this.address = address; }
    public void setLat(Double lat)         { this.lat = lat; }
    public void setLng(Double lng)         { this.lng = lng; }
    public void setFee(BigDecimal fee)     { this.fee = fee; }
}
