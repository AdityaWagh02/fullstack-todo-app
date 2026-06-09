package com.todoapp.repository;

import com.todoapp.model.Todo;
import com.todoapp.model.Todo.Priority;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface TodoRepository extends JpaRepository<Todo, Long> {
    List<Todo> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<Todo> findByUserIdAndCompletedOrderByCreatedAtDesc(Long userId, boolean completed);
    List<Todo> findByUserIdAndPriorityOrderByCreatedAtDesc(Long userId, Priority priority);
    Optional<Todo> findByIdAndUserId(Long id, Long userId);
    long countByUserIdAndCompleted(Long userId, boolean completed);
}
