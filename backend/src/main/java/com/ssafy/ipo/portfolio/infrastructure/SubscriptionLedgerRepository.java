package com.ssafy.ipo.portfolio.infrastructure;

import com.ssafy.ipo.portfolio.domain.SubscriptionLedger;
import java.util.List;
import java.util.Set;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface SubscriptionLedgerRepository extends JpaRepository<SubscriptionLedger, Integer> {

    List<SubscriptionLedger> findByMemberMemberId(Integer memberId);

    List<SubscriptionLedger> findByMemberMemberIdAndIsSoldFalse(Integer memberId);

    List<SubscriptionLedger> findByMemberMemberIdAndIsSoldTrue(Integer memberId);

    @Query("SELECT sl.companyName FROM SubscriptionLedger sl WHERE sl.member.memberId = :memberId")
    Set<String> findCompanyNamesByMemberId(@Param("memberId") Integer memberId);
}
