package com.project.rentacar.location;

import com.project.rentacar.model.PickupType;
import jakarta.persistence.*;

@Entity
@Table(name = "public_pickup_locations")
public class PublicPickupLocation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String city;
    private String name;
    private String address;

    @Enumerated(EnumType.STRING)
    @Column(columnDefinition = "pickup_type")
    private PickupType type;

    private boolean active = true;

    public Long getId()          { return id; }
    public String getCity()      { return city; }
    public String getName()      { return name; }
    public String getAddress()   { return address; }
    public PickupType getType()  { return type; }
    public String getIcon()      { return type != null ? type.icon() : null; }
    public boolean isActive()    { return active; }

    public void setId(Long id)            { this.id = id; }
    public void setCity(String city)      { this.city = city; }
    public void setName(String name)      { this.name = name; }
    public void setAddress(String a)      { this.address = a; }
    public void setType(PickupType type)  { this.type = type; }
    public void setActive(boolean a)      { this.active = a; }
}