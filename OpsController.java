package com.smartlogistics.ops;

import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class OpsController {
    @GetMapping("/fleet")
    public List<Map<String,Object>> fleet() {
        return List.of(
          Map.of("vehicleNo","GJ01AB1234","type","Truck","driver","Rakesh Patel","status","Active","location","Ahmedabad"),
          Map.of("vehicleNo","GJ01CD5678","type","Container","driver","Manish Parmar","status","In Service","location","Rajkot"),
          Map.of("vehicleNo","GJ01EF9012","type","Truck","driver","Kiran Solanki","status","Active","location","Surat"),
          Map.of("vehicleNo","GJ01GH3456","type","Mini Truck","driver","Amit Vora","status","Active","location","Vadodara")
        );
    }
    @GetMapping("/inventory")
    public List<Map<String,Object>> inventory() {
        return List.of(
          Map.of("itemId","IT1001","name","Packaging Box","category","Packaging","quantity",1200,"location","WH-A01","status","In Stock"),
          Map.of("itemId","IT1002","name","Pallet","category","Material","quantity",350,"location","WH-A02","status","In Stock"),
          Map.of("itemId","IT1003","name","Stretch Film","category","Packaging","quantity",500,"location","WH-B01","status","Low Stock"),
          Map.of("itemId","IT1004","name","Label Roll","category","Consumable","quantity",2000,"location","WH-B02","status","In Stock")
        );
    }
}
