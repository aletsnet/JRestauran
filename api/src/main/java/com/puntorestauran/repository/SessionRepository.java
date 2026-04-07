package com.puntorestauran.repository;

import com.puntorestauran.model.Session;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface SessionRepository extends JpaRepository<Session, String> {
    Optional<Session> findByToken(String token);
    Optional<Session> findByTokenAndActiveTrue(String token);
    List<Session> findByUserIdAndActiveTrue(String userId);
    
    @Modifying
    @Query("UPDATE Session s SET s.active = false WHERE s.lastActivity < :threshold")
    void deactivateInactiveSessions(LocalDateTime threshold);
    
    @Modifying
    @Query("UPDATE Session s SET s.active = false WHERE s.userId = :userId")
    void deactivateUserSessions(String userId);
}
