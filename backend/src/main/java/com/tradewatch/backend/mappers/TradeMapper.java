package com.tradewatch.backend.mappers;

import java.util.List;

import org.apache.ibatis.annotations.Delete;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.springframework.aot.generate.Generated;

import com.tradewatch.backend.models.Trade;

@Generated
@Mapper
public interface TradeMapper {
        @Insert("INSERT INTO TRADE " +
                        "(TRADEID, INSTRUMENTID, QUANTITY, EXECUTIONPRICE, DIRECTION, CLIENTID, ORDERID, CASHVALUE, TRADEDATETIME) "
                        +
                        "VALUES " +
                        "(#{tradeId}, #{instrumentId}, #{quantity}, #{executionPrice}, #{direction}, #{clientId}, #{orderId}, #{cashValue}, SYSTIMESTAMP)")
        public void insertTrade(Trade trade);

        @Select("SELECT TRADEID, INSTRUMENTID, QUANTITY, EXECUTIONPRICE, DIRECTION, CLIENTID, ORDERID, CASHVALUE, TRADEDATETIME "
                        +
                        "FROM trade " +
                        "WHERE clientid = #{clientId}")
        List<Trade> findTradesByClientId(String clientId);

        @Insert("INSERT INTO CLIENT_WATCHLIST (CLIENTID, INSTRUMENTID) VALUES (#{clientId}, #{instrumentId})")
        void insertWatchlist(@Param("clientId") String clientId, @Param("instrumentId") String instrumentId);

        @Select("SELECT INSTRUMENTID FROM CLIENT_WATCHLIST WHERE CLIENTID = #{clientId}")
        List<String> getWatchlist(String clientId);

        @Select("SELECT COUNT(*) FROM CLIENT_WATCHLIST WHERE CLIENTID = #{clientId} AND INSTRUMENTID = #{instrumentId}")
        int existsInWatchlist(@Param("clientId") String clientId, @Param("instrumentId") String instrumentId);

        @Delete("DELETE FROM CLIENT_WATCHLIST WHERE CLIENTID = #{clientId} AND INSTRUMENTID = #{instrumentId}")
        void deleteFromWatchlist(@Param("clientId") String clientId, @Param("instrumentId") String instrumentId);

}
