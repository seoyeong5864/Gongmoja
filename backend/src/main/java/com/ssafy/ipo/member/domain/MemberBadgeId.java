package com.ssafy.ipo.member.domain;

import java.io.Serializable;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

// member_badge 복합키 (member_id, badge_id)
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@EqualsAndHashCode
public class MemberBadgeId implements Serializable {

    private Integer member;
    private Integer badge;
}
