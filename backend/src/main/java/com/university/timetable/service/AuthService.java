package com.university.timetable.service;

import com.university.timetable.dto.AuthRequest;
import com.university.timetable.dto.AuthResponse;
import com.university.timetable.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

/**
 * Service layer for authentication operations.
 * Handles admin login and JWT token generation.
 */
@Service
public class AuthService {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JwtUtil jwtUtil;

    /**
     * Authenticate admin credentials and return a JWT token.
     *
     * @param request Login credentials (username + password)
     * @return AuthResponse containing JWT token and user info
     */
    public AuthResponse login(AuthRequest request) {
        // Authenticate using Spring Security's AuthenticationManager
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getUsername(),
                        request.getPassword()
                )
        );

        // Generate JWT token for the authenticated user
        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        String token = jwtUtil.generateToken(userDetails);

        // Extract role (remove "ROLE_" prefix)
        String role = userDetails.getAuthorities().stream()
                .findFirst()
                .map(a -> a.getAuthority().replace("ROLE_", ""))
                .orElse("ADMIN");

        return new AuthResponse(token, userDetails.getUsername(), role);
    }
}
