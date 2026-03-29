package com.ssafy.ipo.community.infrastructure;

import com.ssafy.ipo.community.domain.Post;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface PostRepository extends JpaRepository<Post, Integer> {

    @Query("SELECT p FROM Post p "
            + "JOIN FETCH p.company "
            + "JOIN FETCH p.member "
            + "WHERE p.isDeleted = false ORDER BY p.createdAt DESC")
    List<Post> findAllActive();

    @Query("SELECT p FROM Post p "
            + "JOIN FETCH p.company "
            + "JOIN FETCH p.member "
            + "WHERE p.company.companyId = :companyId AND p.isDeleted = false "
            + "ORDER BY p.createdAt DESC")
    List<Post> findAllActiveByCompanyId(@Param("companyId") Integer companyId);

    @Query("SELECT p FROM Post p "
            + "JOIN FETCH p.company "
            + "JOIN FETCH p.member "
            + "WHERE p.postId = :postId AND p.isDeleted = false")
    Optional<Post> findByPostIdAndIsDeletedFalse(@Param("postId") Integer postId);
}
