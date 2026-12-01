package com.tradewatch.backend.mappers;

import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.springframework.aot.generate.Generated;

import com.tradewatch.backend.models.Order;

@Generated
@Mapper
public interface OrderMapper {

    @Insert("INSERT INTO ORDERS " +
            "(ORDERID, INSTRUMENTID, QUANTITY, TARGETPRICE, DIRECTION, CLIENTID, ORDERDATETIME) " +
            "VALUES " +
            "(#{orderId}, #{instrumentId}, #{quantity}, #{targetPrice}, #{direction}, #{clientId}, SYSTIMESTAMP)")
    void insertOrder(Order order);
    @org.apache.ibatis.annotations.Select("SELECT * FROM ORDERS WHERE ORDERID = #{orderId}")
    Order findByOrderId(String orderId);
}
