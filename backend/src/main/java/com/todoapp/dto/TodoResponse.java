package com.todoapp.dto;

import com.todoapp.model.Todo;
import com.todoapp.model.Todo.Priority;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class TodoResponse {
    private Long id;
    private String title;
    private String description;
    private boolean completed;
    private Priority priority;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static TodoResponse from(Todo todo) {
        TodoResponse r = new TodoResponse();
        r.setId(todo.getId());
        r.setTitle(todo.getTitle());
        r.setDescription(todo.getDescription());
        r.setCompleted(todo.isCompleted());
        r.setPriority(todo.getPriority());
        r.setCreatedAt(todo.getCreatedAt());
        r.setUpdatedAt(todo.getUpdatedAt());
        return r;
    }
}
