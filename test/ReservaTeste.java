// javac -encoding UTF-8 -d out -sourcepath src test/ReservaTeste.java && java -ea -cp out ReservaTeste
import entities.Reserva;
import entities.exception.Excessao;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Date;
import java.util.TimeZone;

public class ReservaTeste {
    static Date dia(LocalDate d) {
        return Date.from(d.atStartOfDay(ZoneId.systemDefault()).toInstant());
    }

    public static void main(String[] args) {
        TimeZone.setDefault(TimeZone.getTimeZone("America/New_York"));
        LocalDate inicio = LocalDate.of(2024, 3, 10);
        Date entrada = dia(inicio);
        Reserva r = new Reserva(12, entrada, dia(inicio.plusDays(1)));
        entrada.setTime(0);
        r.getSaida().setTime(0);
        assert r.duração() == 1; // Dia de 23 horas.
        LocalDate hoje = LocalDate.now();
        r.MudançaDeDatas(dia(hoje), dia(hoje.plusDays(3)));
        for (int dias : new int[]{-1, 0}) {
            try {
                r.MudançaDeDatas(dia(hoje), dia(hoje.plusDays(dias)));
                throw new AssertionError("Aceitou intervalo inválido");
            } catch (Excessao esperado) { assert r.duração() == 3; }
        }
        try {
            r.MudançaDeDatas(dia(hoje.minusDays(1)), dia(hoje.plusDays(3)));
            throw new AssertionError("Aceitou alteração retroativa");
        } catch (Excessao esperado) { assert r.duração() == 3; }
    }
}
