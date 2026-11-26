package com.smartlogistics.shipment;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@RestController
@RequestMapping("/api/shipments")
@CrossOrigin(origins = "*")
public class ShipmentController {
    private final ShipmentRepository repository;
    public ShipmentController(ShipmentRepository repository){this.repository=repository;}
    @GetMapping public List<Shipment> list(){return repository.findAll();}
    @GetMapping("/{trackingNumber}") public Shipment track(@PathVariable String trackingNumber){
        return repository.findByTrackingNumber(trackingNumber).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Shipment not found"));
    }
    @PostMapping @ResponseStatus(HttpStatus.CREATED) public Shipment create(@Valid @RequestBody ShipmentRequest request){
        return repository.save(new Shipment(request.customer(),request.origin(),request.destination(),request.status()));
    }
    @PatchMapping("/{trackingNumber}/status") public Shipment updateStatus(@PathVariable String trackingNumber,@Valid @RequestBody StatusRequest request){
        Shipment s=repository.findByTrackingNumber(trackingNumber).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Shipment not found"));
        s.setStatus(request.status());return repository.save(s);
    }
}
