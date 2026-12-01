package com.tradewatch.backend.services;

import com.tradewatch.backend.mappers.HistoryMapper;
import com.tradewatch.backend.models.OrderWithStatus;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class HistoryService {
    private static final Logger logger = LoggerFactory.getLogger(HistoryService.class);

    @Autowired
    private HistoryMapper historyMapper;

    public List<OrderWithStatus> getOrdersWithStatusByClientId(String clientId) {
        logger.info("Fetching orders with status from mapper for clientId: {}", clientId);
        List<OrderWithStatus> orders = historyMapper.findOrdersWithStatusByClientId(clientId);
        logger.info("Fetched {} orders with status from mapper for clientId: {}", orders.size(), clientId);
        return orders;
    }
}
