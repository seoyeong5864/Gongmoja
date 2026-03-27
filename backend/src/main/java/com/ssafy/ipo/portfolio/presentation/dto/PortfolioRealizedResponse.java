package com.ssafy.ipo.portfolio.presentation.dto;

import com.ssafy.ipo.portfolio.domain.SubscriptionLedger;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

public record PortfolioRealizedResponse(
        List<RealizedSubscription> realizedSubscriptions
) {

    public record RealizedSubscription(
            Integer ipoId,
            String companyName,
            int realizedProfit,
            BigDecimal profitRate,
            int offeringPrice,
            int sellingPrice,
            int allocationQuantity
    ) {

        public static RealizedSubscription from(SubscriptionLedger ledger) {
            int sellPrice = ledger.getSellingPrice() != null ? ledger.getSellingPrice() : ledger.getOfferingPrice();
            int profit = (sellPrice - ledger.getOfferingPrice()) * ledger.getAllocationQuantity();
            BigDecimal rate = ledger.getOfferingPrice() != 0
                    ? BigDecimal.valueOf(sellPrice - ledger.getOfferingPrice())
                    .multiply(BigDecimal.valueOf(100))
                    .divide(BigDecimal.valueOf(ledger.getOfferingPrice()), 1, RoundingMode.HALF_UP)
                    : BigDecimal.ZERO;

            Integer ipoId = ledger.getIpo() != null ? ledger.getIpo().getIpoId() : null;

            return new RealizedSubscription(
                    ipoId,
                    ledger.getCompanyName(),
                    profit,
                    rate,
                    ledger.getOfferingPrice(),
                    sellPrice,
                    ledger.getAllocationQuantity()
            );
        }
    }

    public static PortfolioRealizedResponse from(List<SubscriptionLedger> ledgers) {
        List<RealizedSubscription> list = ledgers.stream()
                .map(RealizedSubscription::from)
                .toList();
        return new PortfolioRealizedResponse(list);
    }
}
