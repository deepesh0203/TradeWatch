package com.tradewatch.backend.mappers;

import com.tradewatch.backend.models.OrderWithStatus;
import org.apache.ibatis.annotations.*;
import org.springframework.aot.generate.Generated;

import java.util.List;

@Generated
@Mapper
public interface HistoryMapper {
    @Select("""
        SELECT o.ORDERID,
               o.INSTRUMENTID,
               o.QUANTITY,
               o.TARGETPRICE,
               o.DIRECTION,
               o.CLIENTID,
               CASE
                   WHEN EXISTS (
                       SELECT 1 FROM TRADEWATCH_USER.TRADE t
                       WHERE t.ORDERID = o.ORDERID
                   ) THEN 'SUCCESS'
                   ELSE 'FAILED'
               END AS STATUS
        FROM TRADEWATCH_USER.ORDERS o
        WHERE o.CLIENTID = #{clientId}
        ORDER BY o.ORDERDATETIME DESC
    """)
    @Results({
        @Result(column = "ORDERID", property = "orderId"),
        @Result(column = "INSTRUMENTID", property = "instrumentId"),
        @Result(column = "QUANTITY", property = "quantity"),
        @Result(column = "TARGETPRICE", property = "targetPrice"),
        @Result(column = "DIRECTION", property = "direction"),
        @Result(column = "CLIENTID", property = "clientId"),
        @Result(column = "STATUS", property = "status")
    })
    List<OrderWithStatus> findOrdersWithStatusByClientId(@Param("clientId") String clientId);
}
