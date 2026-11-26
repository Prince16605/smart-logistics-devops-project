package com.smartlogistics.shipment;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "shipments")
public class Shipment {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, unique = true) private String trackingNumber;
    @Column(nullable = false) private String customer;
    @Column(nullable = false) private String origin;
    @Column(nullable = false) private String destination;
    @Column(nullable = false) private String status = "CREATED";
    @Column(nullable = false) private Instant createdAt = Instant.now();

    protected Shipment() {}
    public Shipment(String customer, String origin, String destination, String status) {
        this.customer = customer == null || customer.isBlank() ? "Customer" : customer;
        this.origin = origin; this.destination = destination;
        this.status = status == null || status.isBlank() ? "CREATED" : status;
        this.trackingNumber = "SL" + (1000 + (int)(Math.random()*8999));
        this.createdAt = Instant.now();
    }
    public Long getId(){return id;}
    public String getTrackingNumber(){return trackingNumber;}
    public String getCustomer(){return customer;}
    public String getOrigin(){return origin;}
    public String getDestination(){return destination;}
    public String getStatus(){return status;}
    public Instant getCreatedAt(){return createdAt;}
    public void setStatus(String status){this.status=status;}
}
