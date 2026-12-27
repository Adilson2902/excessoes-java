# Reservas de quartos e exceções de domínio

**Java**

O programa lê o número do quarto e as datas de entrada e saída. A classe Reserva concentra as regras do intervalo e propaga os erros para o console.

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
