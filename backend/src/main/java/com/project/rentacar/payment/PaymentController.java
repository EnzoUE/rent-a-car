package com.project.rentacar.payment;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping("/checkout/{bookingId}")
    public Map<String, String> createCheckout(
            @PathVariable Long bookingId,
            HttpServletRequest request,
            Authentication auth) throws Exception {
        String baseUrl = "http://localhost:5173";
        return paymentService.createCheckoutSession(bookingId, baseUrl);
    }

    @PostMapping("/webhook")
    public ResponseEntity<String> webhook(
            HttpServletRequest request,
            @RequestHeader("Stripe-Signature") String sigHeader) {
        try {
            String payload = new String(request.getInputStream().readAllBytes());
            paymentService.handleWebhook(payload, sigHeader);
            return ResponseEntity.ok("ok");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
