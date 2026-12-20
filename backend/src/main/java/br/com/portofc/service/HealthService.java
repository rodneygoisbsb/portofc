package br.com.portofc.service;

import jakarta.annotation.PreDestroy;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.RejectedExecutionException;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;
import java.util.concurrent.atomic.AtomicReference;

@Service
public class HealthService {

    private static final Logger log = LoggerFactory.getLogger(HealthService.class);
    private static final int QUERY_TIMEOUT_SECONDS = 3;
    private static final long OVERALL_TIMEOUT_MS = 4_000L;

    private final DataSource dataSource;
    private final long overallTimeoutMs;
    private final AtomicReference<CompletableFuture<Boolean>> inFlightCheck = new AtomicReference<>();
    private final ExecutorService healthExecutor = new ThreadPoolExecutor(
            1,
            2,
            30L,
            TimeUnit.SECONDS,
            new ArrayBlockingQueue<>(1),
            runnable -> {
                Thread thread = new Thread(runnable, "portofc-health-check");
                thread.setDaemon(true);
                return thread;
            },
            new ThreadPoolExecutor.AbortPolicy()
    );

    @Autowired
    public HealthService(DataSource dataSource) {
        this(dataSource, OVERALL_TIMEOUT_MS);
    }

    public HealthService(DataSource dataSource, long overallTimeoutMs) {
        this.dataSource = dataSource;
        this.overallTimeoutMs = overallTimeoutMs;
    }

    /**
     * Verifica a conectividade ativa com o banco de dados usando deduplicacao single-flight
     * e executor com fila limitada, evitando acumulo ilimitado de tarefas quando o banco trava.
     * Em caso de timeout ou saturacao, retorna false imediatamente sem bloquear novas requisicoes.
     */
    public boolean isDatabaseAvailable() {
        CompletableFuture<Boolean> activeFuture = obterOuIniciarVerificacao();
        if (activeFuture == null) {
            return false;
        }

        try {
            return Boolean.TRUE.equals(activeFuture.get(overallTimeoutMs, TimeUnit.MILLISECONDS));
        } catch (TimeoutException ex) {
            // Nao assumimos que cancel(true) interrompa JDBC bloqueante; retornamos indisponibilidade
            // imediatamente enquanto a verificacao em curso conclui e libera inFlightCheck.
            log.warn("Verificacao de saude do banco excedeu o limite de {} ms", overallTimeoutMs);
            return false;
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            log.warn("Verificacao de saude do banco interrompida");
            return false;
        } catch (Exception ex) {
            log.warn("Verificacao de saude do banco falhou: {}", ex.getClass().getSimpleName());
            return false;
        }
    }

    private CompletableFuture<Boolean> obterOuIniciarVerificacao() {
        CompletableFuture<Boolean> existing = inFlightCheck.get();
        if (existing != null && !existing.isDone()) {
            return existing;
        }

        CompletableFuture<Boolean> created = new CompletableFuture<>();
        if (!inFlightCheck.compareAndSet(existing, created)) {
            CompletableFuture<Boolean> winner = inFlightCheck.get();
            return winner != null ? winner : created;
        }

        try {
            healthExecutor.execute(() -> {
                try {
                    created.complete(executeValidationQuery());
                } catch (Throwable t) {
                    created.complete(false);
                } finally {
                    inFlightCheck.compareAndSet(created, null);
                }
            });
            return created;
        } catch (RejectedExecutionException ex) {
            inFlightCheck.compareAndSet(created, null);
            created.complete(false);
            log.warn("Executor de health check saturado; retornando indisponibilidade");
            return null;
        }
    }

    private boolean executeValidationQuery() {
        try (Connection connection = dataSource.getConnection();
             PreparedStatement statement = connection.prepareStatement("SELECT 1")) {
            statement.setQueryTimeout(QUERY_TIMEOUT_SECONDS);
            try (ResultSet resultSet = statement.executeQuery()) {
                return resultSet.next();
            }
        } catch (Exception ex) {
            log.warn("Falha ao validar conexao com o banco: {}", ex.getClass().getSimpleName());
            return false;
        }
    }

    @PreDestroy
    void shutdownExecutor() {
        healthExecutor.shutdownNow();
    }
}
