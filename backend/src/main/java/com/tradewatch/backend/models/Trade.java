package com.tradewatch.backend.models;

import java.math.BigDecimal;

import org.springframework.aot.generate.Generated;

@Generated
public class Trade {
    private String instrumentId;
    private BigDecimal quantity;
    private BigDecimal executionPrice;
    private String direction;
    private String clientId;
    private String orderId;
    private String tradeId;
    private BigDecimal cashValue;

    public Trade() {
    }
    
    public Trade(String instrumentId, BigDecimal quantity, BigDecimal executionPrice, String direction, String clientId, String orderId, String tradeId, BigDecimal cashValue) {
        this.instrumentId = instrumentId;
        this.quantity = quantity;
        this.executionPrice = executionPrice;
        this.direction = direction;
        this.clientId = clientId;
        this.tradeId = tradeId;
        this.cashValue = cashValue;
        this.orderId = orderId;
    }

    public String getInstrumentId() {
        return instrumentId;
    }

    public void setInstrumentId(String instrumentId) {
        this.instrumentId = instrumentId;
    }

    public BigDecimal getQuantity() {
        return quantity;
    }

    public void setQuantity(BigDecimal quantity) {
        this.quantity = quantity;
    }

    public BigDecimal getExecutionPrice() {
        return executionPrice;
    }

    public void setExecutionPrice(BigDecimal executionPrice) {
        this.executionPrice = executionPrice;
    }

    public String getDirection() {
        return direction;
    }

    public void setDirection(String direction) {
        this.direction = direction;
    }

    public String getClientId() {
        return clientId;
    }

    public void setClientId(String clientId) {
        this.clientId = clientId;
    }
    public String getOrderId() {
        return orderId;
    }   
    public void setOrderId(String orderId) {
        this.orderId = orderId;
    }

    public String getTradeId() {
        return tradeId;
    }

    public void setTradeId(String tradeId) {
        this.tradeId = tradeId;
    }

    public BigDecimal getCashValue() {
        return cashValue;
    }

    public void setCashValue(BigDecimal cashValue) {
        this.cashValue = cashValue;
    }
}
