package entities;

import entities.exception.Excessao;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.Date;

public class Reserva {
    private static final DateTimeFormatter FORMATO = DateTimeFormatter.ofPattern("dd/MM/uuuu");
    private final ZoneId zona = ZoneId.systemDefault();
    private Integer numeroDoQuarto;
    private LocalDate entrada;
    private LocalDate saida;

    public Reserva(Integer numeroDoQuarto, Date entrada, Date saida) {
        this.numeroDoQuarto = validarQuarto(numeroDoQuarto);
        atualizar(entrada, saida, false);
    }

    public Integer getNumerodoQuarto() { return numeroDoQuarto; }

    public void setNumerodoQuarto(Integer numero) { numeroDoQuarto = validarQuarto(numero); }

    private static int validarQuarto(Integer numero) {
        if (numero == null || numero <= 0) throw new Excessao("Número do quarto inválido.");
        return numero;
    }

    // A API mantém Date por compatibilidade. A estadia é medida em noites do calendário.
    public Date getEntrada() { return Date.from(entrada.atStartOfDay(zona).toInstant()); }
    public Date getSaida() { return Date.from(saida.atStartOfDay(zona).toInstant()); }
    public long duração() { return ChronoUnit.DAYS.between(entrada, saida); }

    // Dias de saída estão livres para outra entrada no mesmo quarto.
    public long noitesEmComum(Reserva outra) {
        if (outra == null) throw new Excessao("Informe uma reserva.");
        LocalDate inicio = entrada.isAfter(outra.entrada) ? entrada : outra.entrada;
        LocalDate fim = saida.isBefore(outra.saida) ? saida : outra.saida;
        return Math.max(0L, ChronoUnit.DAYS.between(inicio, fim));
    }

    public boolean conflitaCom(Reserva outra) {
        return noitesEmComum(outra) > 0 && numeroDoQuarto.equals(outra.numeroDoQuarto);
    }

    public void MudançaDeDatas(Date novaEntrada, Date novaSaida) {
        atualizar(novaEntrada, novaSaida, true);
    }

    private void atualizar(Date inicio, Date fim, boolean alteracao) {
        if (inicio == null || fim == null) throw new Excessao("Informe as duas datas.");
        LocalDate de = inicio.toInstant().atZone(zona).toLocalDate();
        LocalDate ate = fim.toInstant().atZone(zona).toLocalDate();
        if (!ate.isAfter(de)) throw new Excessao("A saída precisa ser posterior à entrada.");
        if (alteracao && de.isBefore(LocalDate.now(zona))) {
            throw new Excessao("A nova entrada não pode estar no passado.");
        }
        entrada = de;
        saida = ate;
    }

    @Override public String toString() {
        return "Quarto " + numeroDoQuarto + " | " + FORMATO.format(entrada) + " a "
                + FORMATO.format(saida) + " | Noites: " + duração();
    }
}
