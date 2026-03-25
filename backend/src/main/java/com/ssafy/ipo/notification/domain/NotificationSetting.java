package com.ssafy.ipo.notification.domain;

import com.ssafy.ipo.member.domain.Member;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.MapsId;
import jakarta.persistence.OneToOne;
import java.time.LocalDateTime;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

/**
 * 사용자의 알림 수신 설정 정보를 관리하는 엔티티입니다.
 */
@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
@EntityListeners(AuditingEntityListener.class)
public class NotificationSetting {

    @Id
    private Integer memberId;

    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "member_id")
    private Member member;

    @Column(nullable = false)
    @Builder.Default
    private Boolean ipoAll = true;

    @Column(nullable = false)
    @Builder.Default
    private Boolean ipoWatchlist = true;

    @Column(nullable = false)
    @Builder.Default
    private Boolean ipoSubscriptionDay = true;

    @Column(nullable = false)
    @Builder.Default
    private Boolean ipoListingDayBefore = true;

    @Column(nullable = false)
    @Builder.Default
    private Boolean ipoListing30minBefore = true;

    @Column(nullable = false)
    @Builder.Default
    private Boolean comment = true;

    @Column(nullable = false)
    @Builder.Default
    private Boolean mention = true;

    @LastModifiedDate
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    public void update(Boolean ipoAll, Boolean ipoWatchlist, Boolean ipoSubscriptionDay,
                       Boolean ipoListingDayBefore, Boolean ipoListing30minBefore,
                       Boolean comment, Boolean mention) {
        if (ipoAll != null) this.ipoAll = ipoAll;
        if (ipoWatchlist != null) this.ipoWatchlist = ipoWatchlist;
        if (ipoSubscriptionDay != null) this.ipoSubscriptionDay = ipoSubscriptionDay;
        if (ipoListingDayBefore != null) this.ipoListingDayBefore = ipoListingDayBefore;
        if (ipoListing30minBefore != null) this.ipoListing30minBefore = ipoListing30minBefore;
        if (comment != null) this.comment = comment;
        if (mention != null) this.mention = mention;
    }
}
