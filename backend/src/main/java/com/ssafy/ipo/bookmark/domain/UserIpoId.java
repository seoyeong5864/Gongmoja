package com.ssafy.ipo.bookmark.domain;

import java.io.Serializable;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

// user_ipo 복합키 (member_id, ipo_id)
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@EqualsAndHashCode
public class UserIpoId implements Serializable {

    private Integer member;
    private Integer ipo;
}
