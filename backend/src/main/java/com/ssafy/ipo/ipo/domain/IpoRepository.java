package com.ssafy.ipo.ipo.domain;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface IpoRepository extends JpaRepository<Ipo, Integer> {

    @Query("""
        SELECT DISTINCT i FROM Ipo i
        JOIN FETCH i.company c
        LEFT JOIN FETCH i.ipoBrokers ib
        LEFT JOIN FETCH ib.broker
        WHERE (i.subStartDt BETWEEN :startDate AND :endDate)
           OR (i.subEndDt BETWEEN :startDate AND :endDate)
           OR (i.refundDt BETWEEN :startDate AND :endDate)
           OR (i.listingDt BETWEEN :startDate AND :endDate)
        ORDER BY i.subStartDt ASC
    """)
    List<Ipo> findIposScheduledBetween(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);
}
