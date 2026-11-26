package com.smartlogistics.shipment;

import jakarta.validation.constraints.NotBlank;

public record StatusRequest(@NotBlank String status) {}
