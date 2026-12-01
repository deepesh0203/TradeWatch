package com.tradewatch.backend.dtos;

import java.math.BigDecimal;

import org.springframework.aot.generate.Generated;

import com.fasterxml.jackson.annotation.JsonProperty;

@Generated
public class HoldingDTO {
    private String instrumentId;
    private String instrumentDescription;
    private BigDecimal quantity;
    private BigDecimal executionPrice;
    @JsonProperty("gainLossPercent")
    private BigDecimal gainLossPercent;

    // getters and setters
    public String getInstrumentId() { return instrumentId; }
    public void setInstrumentId(String instrumentId) { this.instrumentId = instrumentId; }
    public String getInstrumentDescription() { return instrumentDescription; }
    public void setInstrumentDescription(String instrumentDescription) { this.instrumentDescription = instrumentDescription; }
    public BigDecimal getQuantity() { return quantity; }
    public void setQuantity(BigDecimal quantity) { this.quantity = quantity; }
    public BigDecimal getExecutionPrice() { return executionPrice; }
    public void setExecutionPrice(BigDecimal executionPrice) { this.executionPrice = executionPrice; }

    public BigDecimal getGainLossPercent() { return gainLossPercent; }
    public void setGainLossPercent(BigDecimal gainLossPercent) { this.gainLossPercent = gainLossPercent; }
}