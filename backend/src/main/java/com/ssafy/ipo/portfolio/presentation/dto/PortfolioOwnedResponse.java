package com.ssafy.ipo.portfolio.presentation.dto;

import com.ssafy.ipo.portfolio.domain.SubscriptionLedger;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

public record PortfolioOwnedResponse(
        List<OwnedSubscription> ownedSubscriptions
) {

    public record OwnedSubscription(
            Integer ipoId,
            String companyName,
            int expectedProfit,
            BigDecimal profitRate,
            int offeringPrice,
            int currentPrice,
            int allocationQuantity
    ) {

        public static OwnedSubscription from(SubscriptionLedger ledger) {
            int curPrice = ledger.getCurrentPrice() != null ? ledger.getCurrentPrice() : ledger.getOfferingPrice();
            int profit = (curPrice - ledger.getOfferingPrice()) * ledger.getAllocationQuantity();
            BigDecimal rate = ledger.getOfferingPrice() != 0
                    ? BigDecimal.valueOf(curPrice - ledger.getOfferingPrice())
                    .multiply(BigDecimal.valueOf(100))
                    .divide(BigDecimal.valueOf(ledger.getOfferingPrice()), 1, RoundingMode.HALF_UP)
                    : BigDecimal.ZERO;

            Integer ipoId = ledger.getIpo() != null ? ledger.getIpo().getIpoId() : null;

            return new OwnedSubscription(
                    ipoId,
                    ledger.getCompanyName(),
                    profit,
                    rate,
                    ledger.getOfferingPrice(),
                    curPrice,
                    ledger.getAllocationQuantity()
            );
        }
    }

    public static PortfolioOwnedResponse from(List<SubscriptionLedger> ledgers) {
        List<OwnedSubscription> list = ledgers.stream()
                .map(OwnedSubscription::from)
                .toList();
        return new PortfolioOwnedResponse(list);
    }
}
