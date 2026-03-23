package com.ssafy.ipo.ipo.domain;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CompanyFinanceRepository extends JpaRepository<CompanyFinance, Integer> {

    @Query("SELECT cf FROM CompanyFinance cf WHERE cf.company.companyId = :companyId ORDER BY cf.baseYear DESC LIMIT 4")
    List<CompanyFinance> findTop4ByCompanyIdOrderByBaseYearDesc(@Param("companyId") Integer companyId);
}
