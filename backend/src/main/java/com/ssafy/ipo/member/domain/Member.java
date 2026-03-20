package com.ssafy.ipo.member.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
@EntityListeners(AuditingEntityListener.class)
public class Member {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(nullable = false)
    private Integer memberId;

    @Column(unique = true)
    private Long kakaoId;

    @Column(length = 20)
    private String name;

    @Column(length = 15, unique = true)
    private String nickname;

    @Column(length = 128)
    private String profile;

    @CreatedDate
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    private LocalDateTime deletedAt;

    @OneToMany(mappedBy = "member")
    @Builder.Default
    private List<MemberBadge> memberBadges = new ArrayList<>();

    public void changeNickname(String nickname) {
        this.nickname = nickname;
    }

    public Optional<Badge> getActiveBadge() {
        return memberBadges.stream()
                .filter(MemberBadge::getIsActive)
                .map(MemberBadge::getBadge)
                .findFirst();
    }
}