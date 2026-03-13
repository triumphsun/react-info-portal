package com.suntri.portal.controller;

import com.suntri.portal.dto.UserDto;
import com.suntri.portal.model.Role;
import com.suntri.portal.model.User;
import com.suntri.portal.repository.RoleRepository;
import com.suntri.portal.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import com.suntri.portal.dto.RoleDto;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/admin")
public class UserManagementController {
    @Autowired
    UserService userService;

    @Autowired
    RoleRepository roleRepository;

    @Autowired
    PasswordEncoder encoder;

    @GetMapping("/roles")
    @PreAuthorize("hasRole('SYSADMIN')")
    public List<RoleDto> getAllRoles() {
        return roleRepository.findAll().stream()
                .map(role -> new RoleDto(role.getId(), role.getName(), role.getDescription(), role.isEnabled()))
                .collect(Collectors.toList());
    }

    @PostMapping("/roles")
    @PreAuthorize("hasRole('SYSADMIN')")
    public ResponseEntity<?> createRole(@RequestBody RoleDto roleDto) {
        if (roleRepository.findByName(roleDto.getName()).isPresent()) {
            return ResponseEntity.badRequest().body("Error: Role already exists!");
        }
        Role role = Role.builder()
                .name(roleDto.getName())
                .description(roleDto.getDescription())
                .enabled(true)
                .build();
        roleRepository.save(role);
        return ResponseEntity.ok("Role created successfully!");
    }

    @PutMapping("/roles/{id}")
    @PreAuthorize("hasRole('SYSADMIN')")
    public ResponseEntity<?> updateRole(@PathVariable Long id, @RequestBody RoleDto roleDto) {
        Role role = roleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Error: Role not found."));
        role.setDescription(roleDto.getDescription());
        role.setEnabled(roleDto.isEnabled());
        roleRepository.save(role);
        return ResponseEntity.ok("Role updated successfully!");
    }

    @GetMapping("/users")
    @PreAuthorize("hasRole('SYSADMIN')")
    public List<UserDto> getAllUsers() {
        return userService.getAllUsers().stream().map(this::convertToDto).collect(Collectors.toList());
    }

    @PostMapping("/users")
    @PreAuthorize("hasRole('SYSADMIN')")
    public ResponseEntity<?> createUser(@RequestBody UserDto userDto) {
        if (userService.findByEmail(userDto.getEmail()).isPresent()) {
            return ResponseEntity.badRequest().body("Error: Email is already in use!");
        }
        
        String password = userDto.getPassword();
        if (password == null || password.isEmpty()) {
            password = "welcome123"; // Fallback default
        }
        
        User user = User.builder()
                .username(userDto.getUsername())
                .email(userDto.getEmail())
                .password(encoder.encode(password))
                .description(userDto.getDescription())
                .enabled(true)
                .build();

        Set<Role> roles = new HashSet<>();
        if (userDto.getRoles() != null) {
            userDto.getRoles().forEach(roleName -> {
                Role role = roleRepository.findByName(roleName)
                        .orElseThrow(() -> new RuntimeException("Error: Role is not found."));
                roles.add(role);
            });
        }
        user.setRoles(roles);
        userService.save(user);
        return ResponseEntity.ok("User created successfully!");
    }

    @PutMapping("/users/{id}")
    @PreAuthorize("hasRole('SYSADMIN')")
    public ResponseEntity<?> updateUser(@PathVariable Long id, @RequestBody UserDto userDto) {
        User user = userService.findById(id)
                .orElseThrow(() -> new RuntimeException("Error: User not found."));

        if (userDto.getEmail() != null && !userDto.getEmail().equals(user.getEmail())) {
            if (userService.findByEmail(userDto.getEmail()).isPresent()) {
                return ResponseEntity.badRequest().body("Error: Email is already in use!");
            }
            user.setEmail(userDto.getEmail());
        }

        user.setDescription(userDto.getDescription());
        user.setEnabled(userDto.isEnabled());

        if (userDto.getRoles() != null) {
            Set<Role> roles = new HashSet<>();
            userDto.getRoles().forEach(roleName -> {
                Role role = roleRepository.findByName(roleName)
                        .orElseThrow(() -> new RuntimeException("Error: Role is not found."));
                roles.add(role);
            });
            user.setRoles(roles);
        }

        userService.save(user);
        return ResponseEntity.ok("User updated successfully!");
    }

    private UserDto convertToDto(User user) {
        UserDto dto = new UserDto();
        dto.setId(user.getId());
        dto.setUsername(user.getUsername());
        dto.setEmail(user.getEmail());
        dto.setDescription(user.getDescription());
        dto.setEnabled(user.isEnabled());
        dto.setRoles(user.getRoles().stream().map(Role::getName).collect(Collectors.toList()));
        return dto;
    }
}
