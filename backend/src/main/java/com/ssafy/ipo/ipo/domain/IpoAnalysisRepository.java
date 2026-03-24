package com.ssafy.ipo.ipo.domain;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface IpoAnalysisRepository extends JpaRepository<IpoAnalysis, Integer> {

    Optional<IpoAnalysis> findByIpoId(Integer ipoId);
}
