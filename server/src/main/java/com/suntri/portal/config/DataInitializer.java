package com.suntri.portal.config;

import com.suntri.portal.model.Role;
import com.suntri.portal.model.User;
import com.suntri.portal.repository.RoleRepository;
import com.suntri.portal.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.HashSet;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // 1. Ensure ROLE_SYSADMIN exists
        Role sysAdminRole = roleRepository.findByName("ROLE_SYSADMIN").orElseGet(() -> {
            Role newRole = Role.builder()
                    .name("ROLE_SYSADMIN")
                    .description("System Administrator Role")
                    .enabled(true)
                    .build();
            System.out.println("Initializing ROLE_SYSADMIN...");
            return roleRepository.save(newRole);
        });

        // 2. Initialize default user if no users exist
        if (userRepository.count() == 0) {
            User admin = User.builder()
                    .username("admin")
                    .password(passwordEncoder.encode("admin"))
                    .email("admin@example.com")
                    .description("System Default Admin")
                    .enabled(true)
                    .roles(new HashSet<>(Collections.singletonList(sysAdminRole)))
                    .build();

            userRepository.save(admin);
            System.out.println("No users found in database. Initialized default admin/admin user.");
        }
    }
}
