package com.project.rentacar.model;

public enum PickupType {
    AIRPORT, TRAIN, BUS;

    public String icon() {
        return switch (this) {
            case AIRPORT -> "✈️";
            case TRAIN   -> "🚆";
            case BUS     -> "🚌";
        };
    }
}