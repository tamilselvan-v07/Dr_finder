package com.medpulse.drfinder.config;

import com.medpulse.drfinder.security.JwtAuthFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;

    public SecurityConfig(JwtAuthFilter jwtAuthFilter) {
        this.jwtAuthFilter = jwtAuthFilter;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable)
            .cors(Customizer.withDefaults())
            .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                // Public health, docs & auth endpoints
                .requestMatchers(HttpMethod.GET, "/api/v1/health", "/swagger-ui.html", "/swagger-ui/**", "/v3/api-docs/**").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/v1/auth/register", "/api/v1/auth/login", "/api/v1/auth/logout").permitAll()

                // Public directory & facility read endpoints
                .requestMatchers(HttpMethod.GET, "/api/v1/doctors/**", "/api/v1/facilities/**").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/v1/doctors/applications").permitAll()

                // Authenticated user profile
                .requestMatchers(HttpMethod.GET, "/api/v1/auth/me").authenticated()

                // Clinical updates (Doctor / Nurse / Admin)
                .requestMatchers(HttpMethod.PATCH, "/api/v1/doctors/*/status").hasAnyRole("DOCTOR", "NURSE", "ADMIN")
                .requestMatchers(HttpMethod.GET, "/api/v1/appointments/queue").hasAnyRole("DOCTOR", "NURSE", "ADMIN")
                .requestMatchers(HttpMethod.PATCH, "/api/v1/appointments/*/status").hasAnyRole("DOCTOR", "NURSE", "ADMIN")

                // Blood bank stock management (Nurse / Admin)
                .requestMatchers(HttpMethod.PATCH, "/api/v1/facilities/blood-banks/*/units").hasAnyRole("NURSE", "ADMIN")

                // Telemedicine APIs
                .requestMatchers(HttpMethod.POST, "/api/v1/telemedicine/prescriptions").hasAnyRole("DOCTOR", "ADMIN")
                .requestMatchers("/api/v1/telemedicine/**").authenticated()

                // Patient / authenticated appointment operations
                .requestMatchers("/api/v1/appointments/**").hasAnyRole("PATIENT", "DOCTOR", "NURSE", "ADMIN")

                // Admin-only management APIs
                .requestMatchers("/api/v1/admin/**").hasRole("ADMIN")

                .anyRequest().authenticated()
            )
            .exceptionHandling(ex -> ex
                .authenticationEntryPoint((req, res, authEx) -> {
                    res.setStatus(401);
                    res.setContentType("application/json");
                    res.getWriter().write("{\"success\":false,\"error\":\"UNAUTHORIZED\",\"message\":\"Authentication required.\"}");
                })
                .accessDeniedHandler((req, res, deniedEx) -> {
                    res.setStatus(403);
                    res.setContentType("application/json");
                    res.getWriter().write("{\"success\":false,\"error\":\"FORBIDDEN\",\"message\":\"You do not have permission to perform this action.\"}");
                })
            )
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
