package com.tradewatch.backend.models;

import java.math.BigDecimal;

import org.springframework.aot.generate.Generated;
@Generated
public class Instruments {
    private String instrumentId;
    private String externalIdType;
    private String externalId;
    private String categoryId;
    private String instrumentDescription;
    private BigDecimal maxQuantity;
    private BigDecimal minQuantity;

    public Instruments() {
    }

    public Instruments(String instrumentId, String externalIdType, String externalId,
                       String categoryId, String instrumentDescription,
                       BigDecimal maxQuantity, BigDecimal minQuantity) {
        this.instrumentId = instrumentId;
        this.externalIdType = externalIdType;
        this.externalId = externalId;
        this.categoryId = categoryId;
        this.instrumentDescription = instrumentDescription;
        this.maxQuantity = maxQuantity;
        this.minQuantity = minQuantity;
    }

    public String getInstrumentId() {
        return instrumentId;
    }

    public void setInstrumentId(String instrumentId) {
        this.instrumentId = instrumentId;
    }

    public String getExternalIdType() {
        return externalIdType;
    }

    public void setExternalIdType(String externalIdType) {
        this.externalIdType = externalIdType;
    }

    public String getExternalId() {
        return externalId;
    }

    public void setExternalId(String externalId) {
        this.externalId = externalId;
    }

    public String getCategoryId() {
        return categoryId;
    }

    public void setCategoryId(String categoryId) {
        this.categoryId = categoryId;
    }

    public String getInstrumentDescription() {
        return instrumentDescription;
    }

    public void setInstrumentDescription(String instrumentDescription) {
        this.instrumentDescription = instrumentDescription;
    }

    public BigDecimal getMaxQuantity() {
        return maxQuantity;
    }

    public void setMaxQuantity(BigDecimal maxQuantity) {
        this.maxQuantity = maxQuantity;
    }

    public BigDecimal getMinQuantity() {
        return minQuantity;
    }

    public void setMinQuantity(BigDecimal minQuantity) {
        this.minQuantity = minQuantity;
    }
}
