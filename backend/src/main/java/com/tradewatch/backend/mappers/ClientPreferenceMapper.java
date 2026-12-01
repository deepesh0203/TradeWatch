package com.tradewatch.backend.mappers;

import com.tradewatch.backend.models.InvestmentPreferences;
import org.apache.ibatis.annotations.*;
import org.springframework.aot.generate.Generated;

import java.util.Optional;

/**
 * MyBatis mapper for CRUD operations on InvestmentPreferences table.
 */
@Generated
@Mapper
public interface ClientPreferenceMapper {

    @Select("""
        SELECT CLIENTID, INVESTMENTPURPOSE, RISKTOLERANCE, INCOMECATEGORY,
               INVESTMENTLENGTH, ACCEPTEDTERMS
        FROM TRADEWATCH_USER.INVESTMENTPREFERENCES
        WHERE CLIENTID = #{clientId}
    """)
    @Results(id = "ClientPrefMap", value = {
        @Result(column = "CLIENTID",          property = "clientId"),
        @Result(column = "INVESTMENTPURPOSE", property = "investmentPurpose"),
        @Result(column = "RISKTOLERANCE",     property = "riskTolerance"),
        @Result(column = "INCOMECATEGORY",    property = "incomeCategory"),
        @Result(column = "INVESTMENTLENGTH",  property = "investmentLength"),
        @Result(column = "ACCEPTEDTERMS",     property = "acceptedTerms")
    })
    Optional<InvestmentPreferences> findByClientId(@Param("clientId") String clientId);

    @Insert("""
        INSERT INTO TRADEWATCH_USER.INVESTMENTPREFERENCES
        (CLIENTID, INVESTMENTPURPOSE, RISKTOLERANCE, INCOMECATEGORY, INVESTMENTLENGTH, ACCEPTEDTERMS)
        VALUES
        (#{clientId}, #{investmentPurpose}, #{riskTolerance}, #{incomeCategory}, #{investmentLength}, #{acceptedTerms})
    """)
    void insert(InvestmentPreferences preference);

    @Update("""
        UPDATE TRADEWATCH_USER.INVESTMENTPREFERENCES SET
          INVESTMENTPURPOSE = #{investmentPurpose},
          RISKTOLERANCE     = #{riskTolerance},
          INCOMECATEGORY    = #{incomeCategory},
          INVESTMENTLENGTH  = #{investmentLength},
          ACCEPTEDTERMS     = #{acceptedTerms}
        WHERE CLIENTID = #{clientId}
    """)
    void update(InvestmentPreferences preference);
}
