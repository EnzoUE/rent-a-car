package com.project.rentacar.payment;

import com.stripe.Stripe;
import com.stripe.model.checkout.Session;
import com.stripe.param.checkout.SessionCreateParams;
import com.project.rentacar.booking.Booking;
import com.project.rentacar.booking.BookingRepository;
import com.project.rentacar.booking.BookingStatus;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class PaymentService {

    private final BookingRepository bookingRepository;

    @Value("${stripe.secret-key}")
    private String stripeSecretKey;

    @Value("${stripe.webhook-secret}")
    private String webhookSecret;

    public PaymentService(BookingRepository bookingRepository) {
        this.bookingRepository = bookingRepository;
    }

    public Map<String, String> createCheckoutSession(Long bookingId, String baseUrl) throws Exception {
        Stripe.apiKey = stripeSecretKey;

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new RuntimeException("Booking is not in PENDING state");
        }

        long amountInCents = booking.getTotalPrice()
                .multiply(java.math.BigDecimal.valueOf(100))
                .longValue();

        String productName = booking.getVehicle().getMake() + " "
                + booking.getVehicle().getModel()
                + " (" + booking.getStartDate() + " → " + booking.getEndDate() + ")";

        SessionCreateParams params = SessionCreateParams.builder()
                .setMode(SessionCreateParams.Mode.PAYMENT)
                .setSuccessUrl(baseUrl + "/payment/success?bookingId=" + bookingId)
                .setCancelUrl(baseUrl + "/payment/cancel?bookingId=" + bookingId)
                .addLineItem(
                        SessionCreateParams.LineItem.builder()
                                .setQuantity(1L)
                                .setPriceData(
                                        SessionCreateParams.LineItem.PriceData.builder()
                                                .setCurrency("eur")
                                                .setUnitAmount(amountInCents)
                                                .setProductData(
                                                        SessionCreateParams.LineItem.PriceData.ProductData.builder()
                                                                .setName(productName)
                                                                .build()
                                                )
                                                .build()
                                )
                                .build()
                )
                .putMetadata("bookingId", bookingId.toString())
                .build();

        Session session = Session.create(params);

        return Map.of(
                "checkoutUrl", session.getUrl(),
                "sessionId", session.getId()
        );
    }

    public void confirmPayment(Long bookingId, String stripeSessionId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        booking.setStatus(BookingStatus.CONFIRMED);
        booking.setStripePaymentId(stripeSessionId);
        bookingRepository.save(booking);
    }

    public void handleWebhook(String payload, String sigHeader) throws Exception {
        Stripe.apiKey = stripeSecretKey;

        com.stripe.model.Event event;
        try {
            event = com.stripe.net.Webhook.constructEvent(payload, sigHeader, webhookSecret);
        } catch (Exception e) {
            throw new RuntimeException("Invalid webhook signature: " + e.getMessage());
        }

        if ("checkout.session.completed".equals(event.getType())) {
            // Extrair bookingId e sessionId diretamente do payload JSON com Jackson
            com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();
            com.fasterxml.jackson.databind.JsonNode root = mapper.readTree(payload);
            com.fasterxml.jackson.databind.JsonNode sessionNode = root.path("data").path("object");

            String sessionId = sessionNode.path("id").asText();
            String bookingIdStr = sessionNode.path("metadata").path("bookingId").asText();

            if (bookingIdStr.isEmpty()) {
                throw new RuntimeException("bookingId not found in session metadata");
            }

            Long bookingId = Long.parseLong(bookingIdStr);
            confirmPayment(bookingId, sessionId);
        }
    }

}
