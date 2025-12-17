package com.example.demo;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.context.annotation.Bean;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class MainController {

    @Autowired private TaskRepository taskRepo;
    @Autowired private UserRepository userRepo;
    @Autowired private PasswordEncoder passwordEncoder;

    // --- AUTH RÉSZ ---
    
    @PostMapping("/auth/register")
    public User register(@RequestBody User user) {
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setRole("USER");
        return userRepo.save(user);
    }

    @GetMapping("/auth/me")
    public String me() {
        return "Sikeres belépés!";
    }

    // ÚJ: Jelszó módosítása
    @PutMapping("/auth/change-password")
    public ResponseEntity<?> changePassword(@RequestBody Map<String, String> request) {
        // 1. Megkeressük a jelenleg bejelentkezett felhasználót
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String currentUsername = auth.getName();
        
        User user = userRepo.findByUsername(currentUsername)
                .orElseThrow(() -> new RuntimeException("Felhasználó nem található"));

        String oldPassword = request.get("oldPassword");
        String newPassword = request.get("newPassword");

        // 2. Ellenőrizzük, hogy a régi jelszó helyes-e
        if (!passwordEncoder.matches(oldPassword, user.getPassword())) {
            return ResponseEntity.badRequest().body("A régi jelszó hibás!");
        }

        // 3. Ha jó, beállítjuk az újat (titkosítva)
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepo.save(user);

        return ResponseEntity.ok("Sikeres jelszócsere!");
    }
    
    @Bean
    public UserDetailsService userDetailsService() {
        return username -> {
            User user = userRepo.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("Nincs ilyen user"));
            return org.springframework.security.core.userdetails.User
                .withUsername(user.getUsername())
                .password(user.getPassword())
                .roles(user.getRole())
                .build();
        };
    }

    // --- KANBAN RÉSZ ---

    @GetMapping("/tasks")
    public List<Task> getTasks() {
        return taskRepo.findAll();
    }

    @PostMapping("/tasks")
    public Task createTask(@RequestBody Task task) {
        task.setStatus("TODO");
        return taskRepo.save(task);
    }

    @PutMapping("/tasks/{id}")
    public Task updateTask(@PathVariable String id, @RequestBody Task task) {
        Task t = taskRepo.findById(id).orElseThrow();
        t.setStatus(task.getStatus());
        return taskRepo.save(t);
    }

    @DeleteMapping("/tasks/{id}")
    public void deleteTask(@PathVariable String id) {
        taskRepo.deleteById(id);
    }
}