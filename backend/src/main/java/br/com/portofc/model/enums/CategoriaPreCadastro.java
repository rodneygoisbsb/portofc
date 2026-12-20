package br.com.portofc.model.enums;

public enum CategoriaPreCadastro {
    SUB_15_17("Sub-15/17", 14, 17, "Segunda-feira, 20h às 22h", "Escola São José", true),
    ADULTO("Adulto", 18, null, "Quinta-feira, 21h às 22h30", "Escola Centrão", false);

    private final String label;
    private final int idadeMinima;
    private final Integer idadeMaxima;
    private final String horarioTreino;
    private final String localTreino;
    private final boolean exigeResponsavel;

    CategoriaPreCadastro(
            String label,
            int idadeMinima,
            Integer idadeMaxima,
            String horarioTreino,
            String localTreino,
            boolean exigeResponsavel
    ) {
        this.label = label;
        this.idadeMinima = idadeMinima;
        this.idadeMaxima = idadeMaxima;
        this.horarioTreino = horarioTreino;
        this.localTreino = localTreino;
        this.exigeResponsavel = exigeResponsavel;
    }

    public String getLabel() {
        return label;
    }

    public int getIdadeMinima() {
        return idadeMinima;
    }

    public Integer getIdadeMaxima() {
        return idadeMaxima;
    }

    public String getHorarioTreino() {
        return horarioTreino;
    }

    public String getLocalTreino() {
        return localTreino;
    }

    public boolean isExigeResponsavel() {
        return exigeResponsavel;
    }
}
