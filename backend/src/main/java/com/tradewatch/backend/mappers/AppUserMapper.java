package com.tradewatch.backend.mappers;

import com.tradewatch.backend.models.AppUser;
import org.apache.ibatis.annotations.*;
import org.springframework.aot.generate.Generated;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Generated
@Mapper
public interface AppUserMapper {

    
    // --- Insert user ---
    @Insert("INSERT INTO APP_USER " +
            "(CLIENTID, EMAIL, PASSWORDHASH, BALANCE, NETWORTH, OVERALLGAINS, NAME) " +
            "VALUES (#{clientId}, #{email}, #{passwordHash}, #{balance}, #{netWorth}, #{overallGains}, #{name})")
    void insertUser(AppUser user);

    // --- Get all users ---
    @Select("SELECT * FROM APP_USER")
    List<AppUser> findAll();

    // --- Find by clientId ---
    @Select("SELECT CLIENTID, EMAIL, PASSWORDHASH, BALANCE, NETWORTH, OVERALLGAINS, NAME " +
            "FROM APP_USER " +
            "WHERE TRIM(CLIENTID) = #{clientId}")
    @Results(id = "AppUserResult", value = {
            @Result(property = "clientId", column = "CLIENTID"),
            @Result(property = "email", column = "EMAIL"),
            @Result(property = "passwordHash", column = "PASSWORDHASH"),
            @Result(property = "balance", column = "BALANCE"),
            @Result(property = "netWorth", column = "NETWORTH"),
            @Result(property = "overallGains", column = "OVERALLGAINS"),
            @Result(property = "name", column = "NAME")
    })
    AppUser findByClientId(String clientId);

    // --- Find by email ---
    @Select("SELECT CLIENTID, EMAIL, PASSWORDHASH, BALANCE, NETWORTH, OVERALLGAINS, NAME " +
            "FROM APP_USER " +
            "WHERE EMAIL = #{email}")
    @ResultMap("AppUserResult")
    Optional<AppUser> findByEmail(String email);

    // --- Get balance by clientId ---
    @Select("SELECT BALANCE FROM APP_USER WHERE TRIM(CLIENTID) = #{clientId}")
    BigDecimal getBalance(String clientId);

    // --- Update balance by clientId ---
    @Update("UPDATE APP_USER SET BALANCE = #{balance} WHERE TRIM(CLIENTID) = #{clientId}")
    void updateBalance(@Param("clientId") String clientId, @Param("balance") BigDecimal balance);
}
