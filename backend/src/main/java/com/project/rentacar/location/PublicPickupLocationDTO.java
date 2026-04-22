package com.project.rentacar.location;

public class PublicPickupLocationDTO {
    public Long id;
    public String city;
    public String name;
    public String address;
    public String type;
    public String icon;

    public static PublicPickupLocationDTO from(PublicPickupLocation l) {
        PublicPickupLocationDTO dto = new PublicPickupLocationDTO();
        dto.id      = l.getId();
        dto.city    = l.getCity();
        dto.name    = l.getName();
        dto.address = l.getAddress();
        dto.type    = l.getType() != null ? l.getType().name() : null;  // ← única alteração
        dto.icon    = l.getIcon();  // calculado via enum, sem mudanças
        return dto;
    }
}