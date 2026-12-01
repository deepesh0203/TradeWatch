package com.tradewatch.backend.mappers;

import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.springframework.aot.generate.Generated;

import com.tradewatch.backend.models.Client;

@Generated
@Mapper
public interface ClientMapper {

    @Insert("INSERT INTO CLIENT " +
            "(CLIENTID, EMAIL, DATEOFBIRTH, COUNTRY, POSTALCODE, IDENTIFICATIONTYPE, IDENTIFICATIONVALUE) " +
            "VALUES (#{clientId}, #{email}, #{dateOfBirth}, #{country}, #{postalCode}, #{identificationType}, #{identificationValue})")
    void insertClient(Client client);
}
