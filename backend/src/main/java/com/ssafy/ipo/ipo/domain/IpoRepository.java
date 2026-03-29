package com.ssafy.ipo.ipo.domain;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface IpoRepository extends JpaRepository<Ipo, Integer> {

    @Query("SELECT i FROM Ipo i JOIN FETCH i.company WHERE i.ipoId = :ipoId")
    Optional<Ipo> findByIdWithCompany(@Param("ipoId") Integer ipoId);

    @Query("""
        SELECT i FROM Ipo i
        LEFT JOIN FETCH i.ipoBrokers ib
        LEFT JOIN FETCH ib.broker
        WHERE i.ipoId = :ipoId
    """)
    Optional<Ipo> findByIdWithBrokers(@Param("ipoId") Integer ipoId);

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

    @Query("SELECT i FROM Ipo i JOIN FETCH i.company WHERE i.status = :status")
    List<Ipo> findByStatus(@Param("status") IpoStatus status);

    @Query("SELECT i FROM Ipo i JOIN FETCH i.company WHERE i.status = :status ORDER BY i.listingDt DESC")
    List<Ipo> findByStatusOrderByListingDtDesc(@Param("status") IpoStatus status, Pageable pageable);
}
