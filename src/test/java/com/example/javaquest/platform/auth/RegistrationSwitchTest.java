package com.example.javaquest.platform.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.example.javaquest.platform.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;

class RegistrationSwitchTest {

    private final UserRepository users = mock(UserRepository.class);
    private final PasswordEncoder passwords = mock(PasswordEncoder.class);

    @Test
    void disabledRegistrationIsRejectedBeforeTouchingTheDatabase() {
        assertThatThrownBy(() -> service(false).register("Jan", "Test", "jan@example.invalid", "haslo-testowe"))
                .isInstanceOfSatisfying(AuthException.class,
                        e -> assertThat(e.status()).isEqualTo(HttpStatus.FORBIDDEN));
        verifyNoInteractions(users);
    }

    @Test
    void enabledRegistrationCreatesTheAccount() {
        when(passwords.encode(any())).thenReturn("hash");
        when(users.save(any())).thenAnswer(call -> call.getArgument(0));
        assertThat(service(true).register("Jan", "Test", "jan@example.invalid", "haslo-testowe")).isTrue();
    }

    private AuthService service(boolean registrationEnabled) {
        return new AuthService(users, null, null, passwords, null, null, null, "http://localhost", false,
                registrationEnabled);
    }
}
