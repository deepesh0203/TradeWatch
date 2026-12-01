package com.tradewatch.backend.mappers;

import com.tradewatch.backend.models.AppUser;
import com.tradewatch.backend.models.Trade;
import org.apache.ibatis.annotations.*;
import org.springframework.aot.generate.Generated;

import java.util.List;

@Generated
@Mapper
public interface PortfolioMapper {

    // Fetch all trades for a client (for holdings)
    @Select("""
        SELECT * FROM TRADEWATCH_USER.TRADE WHERE clientId = #{clientId}
    """)
    List<Trade> getTradesByClientId(@Param("clientId") String clientId);

    // Fetch summary from APP_USER
    @Select("""
        SELECT clientId, balance, netWorth, overallGains
        FROM TRADEWATCH_USER.APP_USER
        WHERE clientId = #{clientId}
    """)
    AppUser getSummaryByClientId(@Param("clientId") String clientId);

    // Update summary in APP_USER
    @Update("""
        UPDATE TRADEWATCH_USER.APP_USER
        SET balance = #{balance}, netWorth = #{netWorth}, overallGains = #{overallGains}
        WHERE clientId = #{clientId}
    """)
    void updateSummary(AppUser user);

    // Insert summary in APP_USER (if needed)
    @Insert("""
        INSERT INTO TRADEWATCH_USER.APP_USER (clientId, balance, netWorth, overallGains)
        VALUES (#{clientId}, #{balance}, #{netWorth}, #{overallGains})
    """)
    void insertSummary(AppUser user);
}
