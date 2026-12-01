package com.tradewatch.backend.mappers;

import com.tradewatch.backend.models.User;
import org.apache.ibatis.annotations.*;
import org.springframework.aot.generate.Generated;

@Generated
@Mapper
public interface LandingPageMapper {
    @Select("""
        SELECT clientId, netWorth, overallGains, balance
        FROM TRADEWATCH_USER.APP_USER
        WHERE clientId = #{clientId}
    """)
    User getProfileStats(@Param("clientId") String clientId);
}
