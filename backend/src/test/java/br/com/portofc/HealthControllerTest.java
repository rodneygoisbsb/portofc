package br.com.portofc;

import br.com.portofc.controller.HealthController;
import br.com.portofc.service.HealthService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.datasource.AbstractDataSource;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class HealthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    @DisplayName("GET /api/health retorna 200 UP quando aplicação e banco estão disponíveis")
    void deveRetornar200QuandoBancoDisponivel() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(header().string("Cache-Control", containsString("no-store")))
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.database").value("UP"))
                .andExpect(jsonPath("$.timestamp").isNotEmpty())
                .andExpect(content().string(not(containsString("jdbc"))))
                .andExpect(content().string(not(containsString("password"))));
    }

    @Test
    @DisplayName("GET /api/health retorna 503 DOWN quando banco está indisponível sem expor detalhes internos")
    void deveRetornar503QuandoBancoIndisponivel() throws Exception {
        DataSource failingDataSource = new AbstractDataSource() {
            @Override
            public Connection getConnection() throws SQLException {
                throw new SQLException("credencial_secreta_banco_indisponivel");
            }

            @Override
            public Connection getConnection(String username, String password) throws SQLException {
                throw new SQLException("credencial_secreta_banco_indisponivel");
            }
        };

        HealthService failingService = new HealthService(failingDataSource);
        assertThat(failingService.isDatabaseAvailable()).isFalse();

        MockMvc standaloneMvc = MockMvcBuilders
                .standaloneSetup(new HealthController(failingService))
                .build();

        standaloneMvc.perform(get("/api/health"))
                .andExpect(status().isServiceUnavailable())
                .andExpect(header().string("Cache-Control", containsString("no-store")))
                .andExpect(jsonPath("$.status").value("DOWN"))
                .andExpect(jsonPath("$.database").value("DOWN"))
                .andExpect(jsonPath("$.timestamp").isNotEmpty())
                .andExpect(content().string(not(containsString("credencial_secreta"))))
                .andExpect(content().string(not(containsString("SQLException"))))
                .andExpect(content().string(not(containsString("jdbc"))));
    }

    @Test
    @DisplayName("HealthService interrompe dentro do timeout quando DataSource trava na obtenção de conexão")
    void deveRespeitarTimeoutQuandoConexaoTrava() {
        DataSource hangingDataSource = new AbstractDataSource() {
            @Override
            public Connection getConnection() throws SQLException {
                try {
                    Thread.sleep(5_000);
                } catch (InterruptedException ignored) {
                    Thread.currentThread().interrupt();
                }
                throw new SQLException("timeout");
            }

            @Override
            public Connection getConnection(String username, String password) throws SQLException {
                return getConnection();
            }
        };

        HealthService shortTimeoutService = new HealthService(hangingDataSource, 150L);
        long start = System.currentTimeMillis();
        boolean available = shortTimeoutService.isDatabaseAvailable();
        long elapsed = System.currentTimeMillis() - start;

        assertThat(available).isFalse();
        assertThat(elapsed).isLessThan(1_500L);
    }

    @Test
    @DisplayName("Chamadas concorrentes com banco travado são deduplicadas e retornam indisponibilidade sem saturação")
    void deveDeduplicarChamadasConcorrentesQuandoBancoIndisponivel() throws Exception {
        AtomicInteger connectionAttempts = new AtomicInteger(0);

        DataSource hangingDataSource = new AbstractDataSource() {
            @Override
            public Connection getConnection() throws SQLException {
                connectionAttempts.incrementAndGet();
                try {
                    Thread.sleep(1_500);
                } catch (InterruptedException ignored) {
                    Thread.currentThread().interrupt();
                }
                throw new SQLException("banco_indisponivel");
            }

            @Override
            public Connection getConnection(String username, String password) throws SQLException {
                return getConnection();
            }
        };

        HealthService service = new HealthService(hangingDataSource, 150L);
        int threads = 10;
        ExecutorService pool = Executors.newFixedThreadPool(threads);
        CountDownLatch startGate = new CountDownLatch(1);
        List<Future<Boolean>> futures = new ArrayList<>();

        for (int i = 0; i < threads; i++) {
            futures.add(pool.submit(() -> {
                startGate.await(5, TimeUnit.SECONDS);
                return service.isDatabaseAvailable();
            }));
        }

        long start = System.currentTimeMillis();
        startGate.countDown();

        List<Boolean> results = new ArrayList<>();
        for (Future<Boolean> future : futures) {
            results.add(future.get(5, TimeUnit.SECONDS));
        }
        long elapsed = System.currentTimeMillis() - start;
        pool.shutdownNow();

        assertThat(results).hasSize(threads).containsOnly(false);
        assertThat(connectionAttempts.get()).isEqualTo(1);
        assertThat(elapsed).isLessThan(1_500L);
    }
}
