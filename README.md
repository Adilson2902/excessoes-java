# Reservas de quartos e exceções de domínio

**Java**

O programa lê o número do quarto e as datas de entrada e saída. A classe Reserva concentra as regras do intervalo e propaga os erros para o console.

## Detecção de conflitos entre reservas

O método `noitesEmComum` mede a interseção de duas estadias. O método `conflitaCom` exige o mesmo quarto e permite a troca de hóspedes no dia de saída.

Use `javac -encoding UTF-8 -d out -sourcepath src test/ReservaTeste.java && java -ea -cp out ReservaTeste` para executar a suíte local.

## Por onde começar

- [src/progam/Principal.java](./src/progam/Principal.java)
- [src/entities/Reserva.java](./src/entities/Reserva.java)
- [src/entities/exception/Excessao.java](./src/entities/exception/Excessao.java)

## Execução local

```bash
javac -d out -sourcepath src src/progam/Principal.java
java -cp out progam.Principal
```

## Como conferir

Experimente o quarto 12 com duas datas futuras no formato `dd/MM/aaaa`. Inverta as datas na segunda execução e observe a mensagem de validação.

## Agenda de quartos

Audite reservas por quarto, descubra choques de datas e estime a ocupação do período.

Baixe o repositório e abra [o painel local](agenda/index.html) no navegador. O exemplo já vem preenchido. Uma reserva por linha, como 12;2027-03-01;2027-03-04. A janela começa na data de referência. Use **Fixar referência**, altere os parâmetros e clique em **Analisar** para comparar os indicadores.

A saída libera o quarto no mesmo dia. A taxa considera apenas os quartos informados e conta dias coincidentes uma vez. A receita bruta inclui conflitos. Até 500 reservas. A análise roda localmente e não altera a aplicação. Use dados fictícios. O CSV respeita a busca e a ordenação. O JSON inclui toda a entrada e os parâmetros.

Para testar o cálculo com Node.js 18 ou superior, execute `node --test agenda/agenda.test.cjs`.
