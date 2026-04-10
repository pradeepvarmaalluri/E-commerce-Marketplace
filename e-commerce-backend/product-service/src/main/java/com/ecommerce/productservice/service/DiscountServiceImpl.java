package com.ecommerce.productservice.service;

import com.ecommerce.productservice.dto.CouponDto;
import com.ecommerce.productservice.dto.DiscountDto;
import com.ecommerce.productservice.dto.CouponUsageRequestDto;
import com.ecommerce.productservice.dto.DiscountAnalyticsFilterDto;
import com.ecommerce.productservice.dto.DtoMapper;
import com.ecommerce.productservice.entity.Coupon;
import com.ecommerce.productservice.entity.Discount;
import com.ecommerce.productservice.exception.ResourceNotFoundException;
import com.ecommerce.productservice.repository.CouponRepository;
import com.ecommerce.productservice.repository.CouponUsageRepository;
import com.ecommerce.productservice.repository.DiscountRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class DiscountServiceImpl implements DiscountService {

    private final DiscountRepository discountRepository;
    private final CouponRepository couponRepository;
    private final CouponUsageRepository couponUsageRepository;
    private final org.springframework.jdbc.core.JdbcTemplate jdbcTemplate;

    @Override
    public DiscountDto createDiscount(DiscountDto discountDto) {
        Discount discount = DtoMapper.toDiscount(discountDto);
        discount = discountRepository.save(discount);
        return DtoMapper.toDiscountDto(discount);
    }

    @Override
    public List<DiscountDto> getAllDiscounts() {
        return discountRepository.findAll().stream()
                .map(DtoMapper::toDiscountDto)
                .collect(Collectors.toList());
    }

    @Override
    public DiscountDto getDiscountById(Long id) {
        Discount discount = discountRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Discount not found with id: " + id));
        return DtoMapper.toDiscountDto(discount);
    }

    @Override
    public DiscountDto updateDiscount(Long id, DiscountDto discountDto) {
        Discount existingDiscount = discountRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Discount not found with id: " + id));

        existingDiscount.setCode(discountDto.getCode());
        existingDiscount.setDescription(discountDto.getDescription());
        existingDiscount.setType(discountDto.getType());
        existingDiscount.setValue(discountDto.getValue());
        existingDiscount.setMinPurchaseAmount(discountDto.getMinPurchaseAmount());
        existingDiscount.setStartDate(discountDto.getStartDate());
        existingDiscount.setEndDate(discountDto.getEndDate());
        existingDiscount.setActive(discountDto.isActive());

        existingDiscount = discountRepository.save(existingDiscount);
        return DtoMapper.toDiscountDto(existingDiscount);
    }

    @Override
    public void deleteDiscount(Long id) {
        if (!discountRepository.existsById(id)) {
            throw new ResourceNotFoundException("Discount not found with id: " + id);
        }
        discountRepository.deleteById(id);
    }

    @Override
    public CouponDto createCoupon(CouponDto couponDto) {
        Discount discount = discountRepository.findById(couponDto.getDiscount().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Discount not found with id: " + couponDto.getDiscount().getId()));
        Coupon coupon = DtoMapper.toCoupon(couponDto);
        coupon.setDiscount(discount);
        coupon = couponRepository.save(coupon);
        return DtoMapper.toCouponDto(coupon);
    }

    @Override
    public List<CouponDto> getAllCoupons() {
        List<Coupon> coupons = couponRepository.findAll();
        return coupons.stream()
                .map(DtoMapper::toCouponDto)
                .collect(java.util.stream.Collectors.toList());
    }

    @Override
    public CouponDto getCouponById(Long id) {
        Coupon coupon = couponRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Coupon not found with id: " + id));
        return DtoMapper.toCouponDto(coupon);
    }

    @Override
    public CouponDto getCouponByCode(String code) {
        Coupon coupon = couponRepository.findByCodeAndActiveTrue(code)
                .orElseThrow(() -> new ResourceNotFoundException("Coupon not found with code: " + code));
        return DtoMapper.toCouponDto(coupon);
    }

    @Override
    public CouponDto updateCoupon(Long id, CouponDto couponDto) {
        Coupon existingCoupon = couponRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Coupon not found with id: " + id));

        existingCoupon.setCode(couponDto.getCode());
        existingCoupon.setMaxUsageTotal(couponDto.getMaxUsageTotal());
        existingCoupon.setMaxUsagePerUser(couponDto.getMaxUsagePerUser());
        existingCoupon.setActive(couponDto.isActive());

        if (couponDto.getDiscount() != null && couponDto.getDiscount().getId() != null) {
            Discount discount = discountRepository.findById(couponDto.getDiscount().getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Discount not found with id: " + couponDto.getDiscount().getId()));
            existingCoupon.setDiscount(discount);
        }

        existingCoupon = couponRepository.save(existingCoupon);
        return DtoMapper.toCouponDto(existingCoupon);
    }

    @Override
    public void deleteCoupon(Long id) {
        if (!couponRepository.existsById(id)) {
            throw new ResourceNotFoundException("Coupon not found with id: " + id);
        }
        couponRepository.deleteById(id);
    }

    @Override
    public CouponDto activateCoupon(Long id) {
        Coupon coupon = couponRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Coupon not found with id: " + id));
        coupon.setActive(true);
        return DtoMapper.toCouponDto(couponRepository.save(coupon));
    }

    @Override
    public CouponDto deactivateCoupon(Long id) {
        Coupon coupon = couponRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Coupon not found with id: " + id));
        coupon.setActive(false);
        return DtoMapper.toCouponDto(couponRepository.save(coupon));
    }

    @Override
    public BigDecimal applyCoupon(String couponCode, Long userId, BigDecimal cartTotal) {
        if (couponCode == null || couponCode.isBlank()) {
            throw new IllegalArgumentException("Coupon code is required");
        }
        if (userId == null) {
            throw new IllegalArgumentException("User id is required");
        }
        if (cartTotal == null || cartTotal.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Cart total must be greater than zero");
        }

        Coupon coupon = couponRepository.findByCodeAndActiveTrue(couponCode)
                .orElseThrow(() -> new ResourceNotFoundException("Invalid or inactive coupon code: " + couponCode));

        Discount discount = coupon.getDiscount();

        // Validate discount
        LocalDateTime now = LocalDateTime.now();
        if (!discount.isActive() || discount.getStartDate().isAfter(now) || discount.getEndDate().isBefore(now)) {
            throw new IllegalStateException("This coupon is not currently active.");
        }

        if (discount.getMinPurchaseAmount() != null && cartTotal.compareTo(discount.getMinPurchaseAmount()) < 0) {
            throw new IllegalStateException("Cart total does not meet the minimum purchase amount for this coupon.");
        }

        // Validate usage limits
        if (coupon.getMaxUsageTotal() != null && coupon.getUsageCount() >= coupon.getMaxUsageTotal()) {
            throw new IllegalStateException("This coupon has reached its maximum usage limit.");
        }

        if (coupon.getMaxUsagePerUser() != null) {
            int userUsage = couponUsageRepository.countByCouponIdAndUserId(coupon.getId(), userId);
            if (userUsage >= coupon.getMaxUsagePerUser()) {
                throw new IllegalStateException("You have already used this coupon the maximum number of times.");
            }
        }

        // Calculate discount
        BigDecimal discountAmount;
        if (discount.getType() == Discount.DiscountType.PERCENTAGE) {
            discountAmount = cartTotal.multiply(discount.getValue().divide(new BigDecimal("100"))).setScale(2, java.math.RoundingMode.HALF_UP);
        } else {
            discountAmount = discount.getValue();
        }

        // Ensure discount doesn't exceed cart total
        BigDecimal capped = discountAmount.min(cartTotal);
        if (capped.compareTo(BigDecimal.ZERO) < 0) capped = BigDecimal.ZERO;
        return capped;
    }

    @Override
    public com.ecommerce.productservice.dto.DiscountAnalyticsDto getDiscountAnalytics(Long discountId) {
        Discount discount = discountRepository.findById(discountId)
                .orElseThrow(() -> new ResourceNotFoundException("Discount not found with id: " + discountId));

        String sql = "SELECT " +
                     "    COUNT(cu.id) as totalUsage, " +
                     "    SUM(d.value) as totalDiscountAmount " +
                     "FROM coupon_usage cu " +
                     "JOIN coupons c ON cu.coupon_id = c.id " +
                     "JOIN discounts d ON c.discount_id = d.id " +
                     "WHERE d.id = ?";

        return jdbcTemplate.queryForObject(sql, (rs, rowNum) ->
                new com.ecommerce.productservice.dto.DiscountAnalyticsDto(
                        discountId,
                        discount.getCode(),
                        rs.getLong("totalUsage"),
                        rs.getBigDecimal("totalDiscountAmount")
                ), discountId);
    }

    @Override
    public com.ecommerce.productservice.dto.DiscountAnalyticsDto getDiscountAnalytics(Long discountId, DiscountAnalyticsFilterDto filter) {
        Discount discount = discountRepository.findById(discountId)
                .orElseThrow(() -> new ResourceNotFoundException("Discount not found with id: " + discountId));

        StringBuilder sql = new StringBuilder(
                "SELECT COUNT(cu.id) as totalUsage, SUM(d.value) as totalDiscountAmount " +
                "FROM coupon_usage cu " +
                "JOIN coupons c ON cu.coupon_id = c.id " +
                "JOIN discounts d ON c.discount_id = d.id " +
                "WHERE d.id = ?"
        );
        java.util.List<Object> params = new java.util.ArrayList<>();
        params.add(discountId);
        if (filter != null && filter.getFrom() != null) {
            sql.append(" AND cu.used_at >= ?");
            params.add(java.sql.Timestamp.valueOf(filter.getFrom()));
        }
        if (filter != null && filter.getTo() != null) {
            sql.append(" AND cu.used_at <= ?");
            params.add(java.sql.Timestamp.valueOf(filter.getTo()));
        }

        return jdbcTemplate.queryForObject(sql.toString(), (rs, rowNum) ->
                new com.ecommerce.productservice.dto.DiscountAnalyticsDto(
                        discountId,
                        discount.getCode(),
                        rs.getLong("totalUsage"),
                        rs.getBigDecimal("totalDiscountAmount")
                ), params.toArray());
    }

    @Override
    public DiscountDto activateDiscount(Long id) {
        Discount discount = discountRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Discount not found with id: " + id));
        discount.setActive(true);
        return DtoMapper.toDiscountDto(discountRepository.save(discount));
    }

    @Override
    public DiscountDto deactivateDiscount(Long id) {
        Discount discount = discountRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Discount not found with id: " + id));
        discount.setActive(false);
        return DtoMapper.toDiscountDto(discountRepository.save(discount));
    }

    @Override
    public void recordCouponUsage(String couponCode, CouponUsageRequestDto request) {
        Coupon coupon = couponRepository.findByCodeAndActiveTrue(couponCode)
                .orElseThrow(() -> new ResourceNotFoundException("Invalid or inactive coupon code: " + couponCode));

        // Persist usage record
        com.ecommerce.productservice.entity.CouponUsage usage = new com.ecommerce.productservice.entity.CouponUsage();
        usage.setCoupon(coupon);
        usage.setUserId(request.getUserId());
        usage.setOrderId(request.getOrderId());
        couponUsageRepository.save(usage);

        // Increment usage count with optimistic locking
        coupon.setUsageCount(coupon.getUsageCount() + 1);
        couponRepository.save(coupon);
    }
}
