package com.ecommerce.orderservice.service;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.sql.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final JdbcTemplate jdbcTemplate;

    public Map<String, Object> getSellerOverview(Long sellerId, java.time.LocalDate from, java.time.LocalDate to) {
        String sql = "SELECT IFNULL(SUM(gmv),0), IFNULL(SUM(net_sales),0), IFNULL(SUM(orders_count),0), IFNULL(SUM(items_sold),0), IFNULL(SUM(discounts_total),0), IFNULL(SUM(refunds_total),0) " +
                "FROM sales_daily_agg WHERE seller_id = ? AND agg_date BETWEEN ? AND ?";
        return jdbcTemplate.query(sql, ps -> {
            ps.setLong(1, sellerId);
            ps.setDate(2, Date.valueOf(from));
            ps.setDate(3, Date.valueOf(to));
        }, rs -> {
            Map<String, Object> map = new HashMap<>();
            if (rs.next()) {
                BigDecimal gmv = rs.getBigDecimal(1);
                BigDecimal net = rs.getBigDecimal(2);
                int orders = rs.getInt(3);
                int items = rs.getInt(4);
                BigDecimal discounts = rs.getBigDecimal(5);
                BigDecimal refunds = rs.getBigDecimal(6);
                map.put("gmv", gmv);
                map.put("netSales", net);
                map.put("ordersCount", orders);
                map.put("itemsSold", items);
                map.put("discountsTotal", discounts);
                map.put("refundsTotal", refunds);
                map.put("aov", orders == 0 ? BigDecimal.ZERO : net.divide(BigDecimal.valueOf(orders), 2, java.math.RoundingMode.HALF_UP));
            }
            return map;
        });
    }

    public Map<String, Object> getAdminOverview(java.time.LocalDate from, java.time.LocalDate to, Long sellerId, Long categoryId) {
        StringBuilder sql = new StringBuilder("SELECT IFNULL(SUM(gmv),0), IFNULL(SUM(net_sales),0), IFNULL(SUM(orders_count),0), IFNULL(SUM(items_sold),0), IFNULL(SUM(discounts_total),0), IFNULL(SUM(refunds_total),0) FROM sales_daily_agg WHERE agg_date BETWEEN ? AND ?");
        java.util.List<Object> params = new java.util.ArrayList<>();
        params.add(Date.valueOf(from));
        params.add(Date.valueOf(to));
        if (sellerId != null) { sql.append(" AND seller_id = ?"); params.add(sellerId); }
        if (categoryId != null) { sql.append(" AND category_id = ?"); params.add(categoryId); }
        return jdbcTemplate.query(sql.toString(), params.toArray(), rs -> {
            Map<String, Object> map = new HashMap<>();
            if (rs.next()) {
                BigDecimal gmv = rs.getBigDecimal(1);
                BigDecimal net = rs.getBigDecimal(2);
                int orders = rs.getInt(3);
                int items = rs.getInt(4);
                BigDecimal discounts = rs.getBigDecimal(5);
                BigDecimal refunds = rs.getBigDecimal(6);
                map.put("gmv", gmv);
                map.put("netSales", net);
                map.put("ordersCount", orders);
                map.put("itemsSold", items);
                map.put("discountsTotal", discounts);
                map.put("refundsTotal", refunds);
                map.put("aov", orders == 0 ? BigDecimal.ZERO : net.divide(BigDecimal.valueOf(orders), 2, java.math.RoundingMode.HALF_UP));
            }
            return map;
        });
    }

    public List<Map<String, Object>> getTimeseriesForSeller(Long sellerId, java.time.LocalDate from, java.time.LocalDate to) {
        String sql = "SELECT agg_date, SUM(net_sales) AS net_sales, SUM(orders_count) AS orders_count, SUM(items_sold) AS items_sold FROM sales_daily_agg WHERE seller_id = ? AND agg_date BETWEEN ? AND ? GROUP BY agg_date ORDER BY agg_date";
        return jdbcTemplate.query(sql, ps -> {
            ps.setLong(1, sellerId);
            ps.setDate(2, Date.valueOf(from));
            ps.setDate(3, Date.valueOf(to));
        }, (rs, rowNum) -> {
            Map<String, Object> row = new HashMap<>();
            row.put("date", rs.getDate("agg_date").toLocalDate());
            row.put("netSales", rs.getBigDecimal("net_sales"));
            row.put("ordersCount", rs.getInt("orders_count"));
            row.put("itemsSold", rs.getInt("items_sold"));
            return row;
        });
    }

    public List<Map<String, Object>> getTopProducts(java.time.LocalDate from, java.time.LocalDate to, int limit, Long sellerId) {
        StringBuilder sql = new StringBuilder("SELECT product_id, SUM(net_sales) AS revenue, SUM(items_sold) AS items FROM sales_daily_agg WHERE agg_date BETWEEN ? AND ?");
        java.util.List<Object> params = new java.util.ArrayList<>();
        params.add(Date.valueOf(from));
        params.add(Date.valueOf(to));
        if (sellerId != null) { sql.append(" AND seller_id = ?"); params.add(sellerId); }
        sql.append(" GROUP BY product_id ORDER BY revenue DESC LIMIT ").append(limit);
        return jdbcTemplate.query(sql.toString(), params.toArray(), (rs, rowNum) -> {
            Map<String, Object> row = new HashMap<>();
            row.put("productId", rs.getLong("product_id"));
            row.put("revenue", rs.getBigDecimal("revenue"));
            row.put("itemsSold", rs.getInt("items"));
            return row;
        });
    }

    public List<Map<String, Object>> getCategoryBreakdown(java.time.LocalDate from, java.time.LocalDate to, Long sellerId) {
        StringBuilder sql = new StringBuilder("SELECT category_id, SUM(net_sales) AS revenue, SUM(items_sold) AS items FROM sales_daily_agg WHERE agg_date BETWEEN ? AND ?");
        java.util.List<Object> params = new java.util.ArrayList<>();
        params.add(Date.valueOf(from));
        params.add(Date.valueOf(to));
        if (sellerId != null) { sql.append(" AND seller_id = ?"); params.add(sellerId); }
        sql.append(" GROUP BY category_id ORDER BY revenue DESC");
        return jdbcTemplate.query(sql.toString(), params.toArray(), (rs, rowNum) -> {
            Map<String, Object> row = new HashMap<>();
            row.put("categoryId", rs.getLong("category_id"));
            row.put("revenue", rs.getBigDecimal("revenue"));
            row.put("itemsSold", rs.getInt("items"));
            return row;
        });
    }
}


