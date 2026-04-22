package com.project.rentacar.geo;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.net.URI;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

@Service
public class GeocodingService {

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper mapper       = new ObjectMapper();

    public double[] geocode(String address) {
        try {
            String encoded = URLEncoder.encode(address, StandardCharsets.UTF_8);
            String url     = "https://nominatim.openstreetmap.org/search?q="
                    + encoded + "&format=json&limit=1";

            HttpHeaders headers = new HttpHeaders();
            headers.set("User-Agent", "RentACarApp/1.0");
            headers.set("Accept-Language", "pt");

            ResponseEntity<String> response = restTemplate.exchange(
                    URI.create(url), HttpMethod.GET,
                    new HttpEntity<>(headers), String.class);

            JsonNode root = mapper.readTree(response.getBody());
            if (root == null || root.isEmpty()) return null;

            double lat = root.get(0).path("lat").asDouble();
            double lng = root.get(0).path("lon").asDouble();

            if (lat == 0 && lng == 0) return null;
            return new double[]{lat, lng};

        } catch (Exception e) {
            System.err.println("Geocoding failed for: " + address + " — " + e.getMessage());
            return null;
        }
    }

    public double distanceKm(double lat1, double lng1, double lat2, double lng2) {
        final int R = 6371;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLng = Math.toRadians(lng2 - lng1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLng / 2) * Math.sin(dLng / 2);
        return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }
}
