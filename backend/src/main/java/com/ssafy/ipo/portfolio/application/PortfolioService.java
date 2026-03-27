package com.ssafy.ipo.portfolio.application;

import com.ssafy.ipo.common.presentation.response.exception.GeneralException;
import com.ssafy.ipo.common.presentation.response.status.ErrorStatus;
import com.ssafy.ipo.ipo.domain.Ipo;
import com.ssafy.ipo.ipo.domain.IpoRepository;
import com.ssafy.ipo.ipo.domain.IpoStatus;
import com.ssafy.ipo.member.domain.Member;
import com.ssafy.ipo.member.domain.MemberRepository;
import com.ssafy.ipo.portfolio.domain.SubscriptionLedger;
import com.ssafy.ipo.portfolio.infrastructure.SubscriptionLedgerRepository;
import com.ssafy.ipo.portfolio.presentation.dto.PortfolioHistoryResponse;
import com.ssafy.ipo.portfolio.presentation.dto.PortfolioHistoryResponse.MonthlyHistory;
import com.ssafy.ipo.portfolio.presentation.dto.PortfolioOwnedResponse;
import com.ssafy.ipo.portfolio.presentation.dto.PortfolioRealizedResponse;
import com.ssafy.ipo.portfolio.presentation.dto.PortfolioSummaryResponse;
import org.springframework.data.domain.PageRequest;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ThreadLocalRandom;
import java.util.stream.Collectors;
import com.ssafy.ipo.member.application.BadgeService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PortfolioService {

    private final SubscriptionLedgerRepository ledgerRepository;
    private final IpoRepository ipoRepository;
    private final MemberRepository memberRepository;
    private final BadgeService badgeService;

    public PortfolioSummaryResponse getSummary(Integer memberId) {
        List<SubscriptionLedger> all = ledgerRepository.findByMemberMemberId(memberId);

        if (all.isEmpty()) {
            return new PortfolioSummaryResponse(0, BigDecimal.ZERO, 0, BigDecimal.ZERO);
        }

        long totalProfit = 0;
        long totalInvestment = 0;
        int winCount = 0;

        for (SubscriptionLedger ledger : all) {
            int qty = ledger.getAllocationQuantity();
            int offeringPrice = ledger.getOfferingPrice();
            int profit;

            if (ledger.getIsSold()) {
                int sellPrice = ledger.getSellingPrice() != null ? ledger.getSellingPrice() : offeringPrice;
                profit = (sellPrice - offeringPrice) * qty;
            } else {
                int curPrice = ledger.getCurrentPrice() != null ? ledger.getCurrentPrice() : offeringPrice;
                profit = (curPrice - offeringPrice) * qty;
            }

            totalProfit += profit;
            totalInvestment += (long) offeringPrice * qty;
            if (profit > 0) {
                winCount++;
            }
        }

        BigDecimal profitRate = totalInvestment != 0
                ? BigDecimal.valueOf(totalProfit)
                .multiply(BigDecimal.valueOf(100))
                .divide(BigDecimal.valueOf(totalInvestment), 1, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;

        BigDecimal winRate = BigDecimal.valueOf(winCount)
                .multiply(BigDecimal.valueOf(100))
                .divide(BigDecimal.valueOf(all.size()), 1, RoundingMode.HALF_UP);

        return new PortfolioSummaryResponse(
                (int) totalProfit,
                profitRate,
                all.size(),
                winRate
        );
    }

    public PortfolioOwnedResponse getOwned(Integer memberId) {
        List<SubscriptionLedger> owned = ledgerRepository.findByMemberMemberIdAndIsSoldFalse(memberId);
        return PortfolioOwnedResponse.from(owned);
    }

    public PortfolioRealizedResponse getRealized(Integer memberId) {
        List<SubscriptionLedger> realized = ledgerRepository.findByMemberMemberIdAndIsSoldTrue(memberId);
        return PortfolioRealizedResponse.from(realized);
    }

    public PortfolioHistoryResponse getHistory(Integer memberId) {
        List<SubscriptionLedger> all = ledgerRepository.findByMemberMemberId(memberId);
        int currentYear = LocalDate.now(ZoneId.of("Asia/Seoul")).getYear();

        Map<Integer, List<SubscriptionLedger>> byMonth = all.stream()
                .filter(l -> l.getIpo() != null && l.getIpo().getListingDt() != null
                        && l.getIpo().getListingDt().getYear() == currentYear)
                .collect(Collectors.groupingBy(l -> l.getIpo().getListingDt().getMonthValue()));

        List<MonthlyHistory> monthlyHistory = new ArrayList<>();
        for (int month = 1; month <= 12; month++) {
            List<SubscriptionLedger> monthLedgers = byMonth.getOrDefault(month, List.of());

            if (monthLedgers.isEmpty()) {
                monthlyHistory.add(new MonthlyHistory(month, BigDecimal.ZERO, 0));
                continue;
            }

            BigDecimal totalRate = BigDecimal.ZERO;
            for (SubscriptionLedger ledger : monthLedgers) {
                int offeringPrice = ledger.getOfferingPrice();
                if (offeringPrice == 0) continue;

                int comparePrice;
                if (ledger.getIsSold()) {
                    comparePrice = ledger.getSellingPrice() != null ? ledger.getSellingPrice() : offeringPrice;
                } else {
                    comparePrice = ledger.getCurrentPrice() != null ? ledger.getCurrentPrice() : offeringPrice;
                }

                BigDecimal rate = BigDecimal.valueOf(comparePrice - offeringPrice)
                        .multiply(BigDecimal.valueOf(100))
                        .divide(BigDecimal.valueOf(offeringPrice), 1, RoundingMode.HALF_UP);
                totalRate = totalRate.add(rate);
            }

            BigDecimal avgRate = totalRate.divide(
                    BigDecimal.valueOf(monthLedgers.size()), 1, RoundingMode.HALF_UP);

            monthlyHistory.add(new MonthlyHistory(month, avgRate, monthLedgers.size()));
        }

        return new PortfolioHistoryResponse(monthlyHistory);
    }

    @Transactional
    public void connectPortfolio(Integer memberId) {
        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new GeneralException(ErrorStatus.MEMBER_NOT_FOUND));

        Set<String> existingNames = ledgerRepository.findCompanyNamesByMemberId(memberId);

        List<Ipo> completedIpos = ipoRepository.findByStatusOrderByListingDtDesc(IpoStatus.COMPLETED, PageRequest.of(0, 5));

        List<SubscriptionLedger> newLedgers = new ArrayList<>();
        for (Ipo ipo : completedIpos) {
            String companyName = ipo.getCompany().getCompanyName();
            if (existingNames.contains(companyName)) {
                continue;
            }
            if (ipo.getFinalPrice() == null) {
                continue;
            }

            int offeringPrice = ipo.getFinalPrice();
            Integer closePrice = ipo.getInitialClosePrice();
            int currentPrice = closePrice != null ? closePrice : offeringPrice;
            int qty = ThreadLocalRandom.current().nextInt(1, 6);

            boolean shouldSell = currentPrice <= offeringPrice;

            SubscriptionLedger ledger = SubscriptionLedger.builder()
                    .member(member)
                    .ipo(ipo)
                    .companyName(companyName)
                    .allocationQuantity(qty)
                    .offeringPrice(offeringPrice)
                    .currentPrice(shouldSell ? null : currentPrice)
                    .sellingPrice(shouldSell ? currentPrice : null)
                    .isSold(shouldSell)
                    .soldAt(shouldSell ? LocalDateTime.now(ZoneId.of("Asia/Seoul")) : null)
                    .build();

            newLedgers.add(ledger);
        }

        if (!newLedgers.isEmpty()) {
            ledgerRepository.saveAll(newLedgers);
        }

        badgeService.grantMyDataConnectedBadge(memberId);
    }
}
