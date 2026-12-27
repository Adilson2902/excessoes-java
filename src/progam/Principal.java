package progam;

import entities.Reserva;
import entities.exception.Excessao;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.time.format.ResolverStyle;
import java.util.Date;
import java.util.NoSuchElementException;
import java.util.Scanner;

public class Principal {
    private static final DateTimeFormatter FORMATO = DateTimeFormatter.ofPattern("dd/MM/uuuu")
            .withResolverStyle(ResolverStyle.STRICT);

    private static Date data(String texto) {
        return Date.from(LocalDate.parse(texto, FORMATO).atStartOfDay(ZoneId.systemDefault()).toInstant());
    }

    public static void main(String[] args) {
        try (Scanner sc = new Scanner(System.in)) {
            System.out.println("Quarto, entrada e saída (dd/mm/aaaa):");
            Reserva reserva = new Reserva(Integer.parseInt(sc.next()), data(sc.next()), data(sc.next()));
            System.out.println(reserva);
            System.out.println("Para alterar, informe nova entrada e saída. Use 0 para sair.");
            if (!sc.hasNext()) return;
            String inicio = sc.next();
            if ("0".equals(inicio)) return;
            reserva.MudançaDeDatas(data(inicio), data(sc.next()));
            System.out.println(reserva);
        } catch (DateTimeParseException e) {
            System.err.println("Data inválida. Use dd/mm/aaaa.");
        } catch (NumberFormatException | NoSuchElementException e) {
            System.err.println("Informe um quarto inteiro e as duas datas.");
        } catch (Excessao e) {
            System.err.println(e.getMessage());
        }
    }
}
