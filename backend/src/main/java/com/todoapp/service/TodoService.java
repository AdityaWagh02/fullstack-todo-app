package com.todoapp.service;

import com.todoapp.dto.TodoRequest;
import com.todoapp.dto.TodoResponse;
import com.todoapp.model.Todo;
import com.todoapp.model.Todo.Priority;
import com.todoapp.model.User;
import com.todoapp.repository.TodoRepository;
import com.todoapp.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TodoService {

    private final TodoRepository todoRepo;
    private final UserRepository userRepo;

    private User currentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepo.findByEmail(email).orElseThrow();
    }

    public List<TodoResponse> getAll(Boolean completed, Priority priority) {
        Long userId = currentUser().getId();
        List<Todo> todos;
        if (completed != null) {
            todos = todoRepo.findByUserIdAndCompletedOrderByCreatedAtDesc(userId, completed);
        } else if (priority != null) {
            todos = todoRepo.findByUserIdAndPriorityOrderByCreatedAtDesc(userId, priority);
        } else {
            todos = todoRepo.findByUserIdOrderByCreatedAtDesc(userId);
        }
        return todos.stream().map(TodoResponse::from).collect(Collectors.toList());
    }

    public TodoResponse create(TodoRequest req) {
        User user = currentUser();
        Todo todo = Todo.builder()
                .title(req.getTitle())
                .description(req.getDescription())
                .completed(req.isCompleted())
                .priority(req.getPriority())
                .user(user)
                .build();
        return TodoResponse.from(todoRepo.save(todo));
    }

    public TodoResponse update(Long id, TodoRequest req) {
        Long userId = currentUser().getId();
        Todo todo = todoRepo.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new RuntimeException("Todo not found"));
        todo.setTitle(req.getTitle());
        todo.setDescription(req.getDescription());
        todo.setCompleted(req.isCompleted());
        todo.setPriority(req.getPriority());
        return TodoResponse.from(todoRepo.save(todo));
    }

    public void delete(Long id) {
        Long userId = currentUser().getId();
        Todo todo = todoRepo.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new RuntimeException("Todo not found"));
        todoRepo.delete(todo);
    }

    public Map<String, Long> getStats() {
        Long userId = currentUser().getId();
        long total = todoRepo.countByUserIdAndCompleted(userId, true) + todoRepo.countByUserIdAndCompleted(userId, false);
        long done = todoRepo.countByUserIdAndCompleted(userId, true);
        return Map.of("total", total, "completed", done, "pending", total - done);
    }
}
