package com.smartlogistics.shipment;
import jakarta.validation.constraints.NotBlank;
public record ShipmentRequest(String customer, @NotBlank String origin, @NotBlank String destination, String status) {}
