package com.tradewatch.backend.dtos;

import org.springframework.aot.generate.Generated;

@Generated
public class WatchlistRequest {
    private String clientId;
    private String instrumentId;
 
    public String getClientId() { return clientId; }
    public void setClientId(String clientId) { this.clientId = clientId; }
    public String getInstrumentId() { return instrumentId; }
    public void setInstrumentId(String instrumentId) { this.instrumentId = instrumentId; }
}