package com.tradewatch.backend.models;

import org.springframework.aot.generate.Generated;

@Generated
public class Price {
    private double askPrice;
    private double bidPrice;
    private String priceTimestamp;
    private Instruments instrument;

    public Price() {
    }
    public Price(double askPrice, double bidPrice, String priceTimestamp, Instruments instrument) {
        this.askPrice = askPrice;
        this.bidPrice = bidPrice;
        this.priceTimestamp = priceTimestamp;
        this.instrument = instrument;
    }

    public double getAskPrice() {
        return askPrice;
    }

    public void setAskPrice(double askPrice) {
        this.askPrice = askPrice;
    }

    public double getBidPrice() {
        return bidPrice;
    }

    public void setBidPrice(double bidPrice) {
        this.bidPrice = bidPrice;
    }

    public String getPriceTimestamp() {
        return priceTimestamp;
    }

    public void setPriceTimestamp(String priceTimestamp) {
        this.priceTimestamp = priceTimestamp;
    }

    public Instruments getInstrument() {
        return instrument;
    }

    public void setInstrument(Instruments instrument) {
        this.instrument = instrument;
    }
}