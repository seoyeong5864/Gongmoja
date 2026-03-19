package com.ssafy.ipo.member.infrastructure;

import com.ssafy.ipo.member.domain.Badge;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BadgeRepository extends JpaRepository<Badge, Integer> {
}
