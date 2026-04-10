package com.ecommerce.productservice.service;

import com.ecommerce.productservice.dto.CouponDto;
import com.ecommerce.productservice.dto.DiscountDto;
import com.ecommerce.productservice.entity.Coupon;
import com.ecommerce.productservice.entity.Discount;
import com.ecommerce.productservice.exception.ResourceNotFoundException;
import com.ecommerce.productservice.repository.CouponRepository;
import com.ecommerce.productservice.repository.CouponUsageRepository;
import com.ecommerce.productservice.repository.DiscountRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.jdbc.core.JdbcTemplate;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class DiscountServiceTest {

    @Mock
    private DiscountRepository discountRepository;
    @Mock
    private CouponRepository couponRepository;
    @Mock
    private CouponUsageRepository couponUsageRepository;
    @Mock
    private JdbcTemplate jdbcTemplate;

    @InjectMocks
    private DiscountServiceImpl discountService;

    private DiscountDto discountDto;
    private Discount discount;
    private Coupon coupon;
    private CouponDto couponDto;

//    @BeforeEach
//    void setUp() {
//        discount = Discount.builder()
//                .id(1L)
//                .code("SUMMER10")
//                .description("10% off for summer")
//                .type(Discount.DiscountType.PERCENTAGE)
//                .value(new BigDecimal("10.00"))
//                .startDate(LocalDateTime.now().minusDays(1))
//                .endDate(LocalDateTime.now().plusDays(10))
//                .isActive(true)
//                .build();
//
//        discountDto = DiscountDto.builder()
//                .id(1L)
//                .code("SUMMER10")
//                .description("10% off for summer")
//                .type(Discount.DiscountType.PERCENTAGE)
//                .value(new BigDecimal("10.00"))
//                .startDate(LocalDateTime.now().minusDays(1))
//                .endDate(LocalDateTime.now().plusDays(10))
//                .isActive(true)
//                .build();
//
//        coupon = Coupon.builder()
//                .id(1L)
//                .code("COUPON123")
//                .discount(discount)
//                .isActive(true)
//                .build();
//
//        couponDto = CouponDto.builder()
//                .id(1L)
//                .code("COUPON123")
//                .discount(discountDto)
//                .isActive(true)
//                .build();
//    }

    @Test
    void createDiscount_ShouldReturnCreatedDiscount() {
        when(discountRepository.save(any(Discount.class))).thenReturn(discount);
        DiscountDto result = discountService.createDiscount(discountDto);
        assertNotNull(result);
        assertEquals("SUMMER10", result.getCode());
        verify(discountRepository, times(1)).save(any(Discount.class));
    }

    @Test
    void getAllDiscounts_ShouldReturnListOfDiscounts() {
        when(discountRepository.findAll()).thenReturn(Collections.singletonList(discount));
        var result = discountService.getAllDiscounts();
        assertFalse(result.isEmpty());
        assertEquals(1, result.size());
        verify(discountRepository, times(1)).findAll();
    }

    @Test
    void getDiscountById_WhenFound_ShouldReturnDiscount() {
        when(discountRepository.findById(1L)).thenReturn(Optional.of(discount));
        var result = discountService.getDiscountById(1L);
        assertNotNull(result);
        assertEquals(discount.getId(), result.getId());
    }

    @Test
    void getDiscountById_WhenNotFound_ShouldThrowException() {
        when(discountRepository.findById(1L)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> discountService.getDiscountById(1L));
    }

    @Test
    void updateDiscount_ShouldReturnUpdatedDiscount() {
        when(discountRepository.findById(1L)).thenReturn(Optional.of(discount));
        when(discountRepository.save(any(Discount.class))).thenReturn(discount);
        var result = discountService.updateDiscount(1L, discountDto);
        assertNotNull(result);
        assertEquals(discountDto.getCode(), result.getCode());
    }

    @Test
    void deleteDiscount_ShouldDeleteDiscount() {
        when(discountRepository.existsById(1L)).thenReturn(true);
        doNothing().when(discountRepository).deleteById(1L);
        discountService.deleteDiscount(1L);
        verify(discountRepository, times(1)).deleteById(1L);
    }

    @Test
    void createCoupon_ShouldReturnCreatedCoupon() {
        when(discountRepository.findById(anyLong())).thenReturn(Optional.of(discount));
        when(couponRepository.save(any(Coupon.class))).thenReturn(coupon);
        var result = discountService.createCoupon(couponDto);
        assertNotNull(result);
        assertEquals(couponDto.getCode(), result.getCode());
    }

//    @Test
//    void getCouponByCode_WhenFound_ShouldReturnCoupon() {
//        when(couponRepository.findByCodeAndIsActiveTrue(anyString())).thenReturn(Optional.of(coupon));
//        var result = discountService.getCouponByCode("COUPON123");
//        assertNotNull(result);
//        assertEquals(coupon.getCode(), result.getCode());
//    }
//
//    @Test
//    void applyCoupon_WhenValid_ShouldReturnDiscountAmount() {
//        when(couponRepository.findByCodeAndIsActiveTrue("COUPON123")).thenReturn(Optional.of(coupon));
//        BigDecimal cartTotal = new BigDecimal("100.00");
//        BigDecimal discountAmount = discountService.applyCoupon("COUPON123", 1L, cartTotal);
//        assertTrue(new BigDecimal("10.00").compareTo(discountAmount) == 0);
//    }
//
//    @Test
//    void applyCoupon_WhenMinPurchaseNotMet_ShouldThrowException() {
//        discount.setMinPurchaseAmount(new BigDecimal("200.00"));
//        when(couponRepository.findByCodeAndIsActiveTrue("COUPON123")).thenReturn(Optional.of(coupon));
//        BigDecimal cartTotal = new BigDecimal("100.00");
//        assertThrows(IllegalStateException.class, () -> discountService.applyCoupon("COUPON123", 1L, cartTotal));
//    }
}
