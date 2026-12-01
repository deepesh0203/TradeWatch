package com.tradewatch.backend.mappers;

import com.tradewatch.backend.dtos.ClientActivityDto;
import com.tradewatch.backend.models.ClientActivity;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.springframework.aot.generate.Generated;

import java.util.List;

/**
 * MyBatis mapper for ClientActivity.
 */
@Generated
@Mapper
public interface ClientActivityMapper {

    @Insert("INSERT INTO CLIENTACTIVITY (CLIENTID, ACTIVITY, DESCRIPTION, ACTIVITYDATE) " +
            "VALUES (#{clientId}, #{activity}, #{description}, #{activityDate})")
    void insertActivity(ClientActivity activity);

    @Select("SELECT CLIENTID as clientId, ACTIVITY as activity, DESCRIPTION as description, ACTIVITYDATE as activityDate " +
            "FROM CLIENTACTIVITY " +
            "WHERE CLIENTID = #{clientId}"+
            "ORDER BY ACTIVITYDATE DESC")
    List<ClientActivityDto> findClientActivities(@Param("clientId") String clientId);

    @Select("SELECT CLIENTID as clientId, " +
            "CASE WHEN DIRECTION = 'B' THEN 'BUY' ELSE 'SELL' END as activity, " +
            "'Trade ' || CASE WHEN DIRECTION = 'B' THEN 'Buy ' ELSE 'Sell ' END || 'Order ID: ' || ORDERID as description, " +
            "ORDERDATETIME as activityDate " +
            "FROM ORDERS " +
            "WHERE CLIENTID = #{clientId}")
    List<ClientActivityDto> findTradeActivities(@Param("clientId") String clientId);
}