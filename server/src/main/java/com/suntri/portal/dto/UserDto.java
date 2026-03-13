package com.suntri.portal.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.util.List;

@Data
public class UserDto {
    private Long id;
    private String username;
    private String email;
    private String password;
    private String description;
    private boolean enabled;
    private List<String> roles;
}
