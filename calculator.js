// Capturamos las referencias de las teclas y de la pantalla.
const teclas = document.getElementsByClassName("tecla");
const pantalla = document.getElementById("pantalla");

// Variables que almacenan el estado de la calculadora.
let reinicio = false;
let operando1 = 0;
let operando2 = 0;
let operador = "";

// Añadimos un evento a cada tecla de la calculadora.
for (let t of teclas) {
  t.addEventListener("click", () => {
    procesarTecla(t.textContent);
  });
}

// Reinicia completamente la calculadora.
function limpiar() {
  pantalla.textContent = "0";
  operando1 = 0;
  operando2 = 0;
  operador = "";
  reinicio = false;
}

// Introduce un número o una coma decimal.
function escribirDigito(valor) {
  if (pantalla.textContent === "Error" || reinicio) {
    pantalla.textContent = "0";
    reinicio = false;
  }

  // Evitamos introducir más de una coma decimal.
  if (valor === "," && pantalla.textContent.includes(",")) {
    return;
  }

  if (pantalla.textContent === "0" && valor !== ",") {
    pantalla.textContent = valor;
  } else {
    pantalla.textContent += valor;
  }
}

// Guarda el primer operando y selecciona la operación.
function seleccionarOperador(valor) {
  if (pantalla.textContent === "Error") {
    return;
  }

  // Si hay una operación pendiente, la resolvemos primero.
  if (operador !== "" && !reinicio) {
    calcular();

    if (pantalla.textContent === "Error") {
      return;
    }
  }

  operando1 = Number(pantalla.textContent.replace(",", "."));
  operador = valor;
  reinicio = true;
}

// Realiza la operación matemática.
function calcular() {
  if (operador === "" || reinicio) {
    return;
  }

  try {
    operando2 = Number(pantalla.textContent.replace(",", "."));

    if (isNaN(operando1) || isNaN(operando2)) {
      throw new Error("Número inválido");
    }

    let resultado;

    switch (operador) {
      case "+":
        resultado = operando1 + operando2;
        break;

      case "-":
        resultado = operando1 - operando2;
        break;

      case "*":
        resultado = operando1 * operando2;
        break;

      case "/":
        if (operando2 === 0) {
          throw new Error("División entre cero");
        }

        resultado = operando1 / operando2;
        break;

      default:
        throw new Error("Operador inválido");
    }

    if (!Number.isFinite(resultado)) {
      throw new Error("Resultado inválido");
    }

    // Reducimos los errores habituales de precisión decimal.
    resultado = Number(resultado.toPrecision(12));

    // Mostramos el resultado utilizando una coma decimal.
    pantalla.textContent = String(resultado).replace(".", ",");

    operando1 = 0;
    operando2 = 0;
    operador = "";
    reinicio = true;
  } catch (error) {
    limpiar();
    pantalla.textContent = "Error";
  }
}

// Elimina el último carácter de la pantalla.
function borrarCaracter() {
  if (pantalla.textContent === "Error") {
    limpiar();
    return;
  }

  if (reinicio) {
    return;
  }

  pantalla.textContent = pantalla.textContent.slice(0, -1);

  if (pantalla.textContent === "" || pantalla.textContent === "-") {
    pantalla.textContent = "0";
  }
}

// Determina qué acción debemos realizar según la tecla pulsada.
function procesarTecla(valor) {
  let esOperador =
    valor === "+" || valor === "-" || valor === "*" || valor === "/";

  let esDigito =
    (valor >= "0" && valor <= "9" && valor.length === 1) || valor === ",";

  if (valor === "C") {
    limpiar();
  } else if (valor === "CE") {
    borrarCaracter();
  } else if (valor === "=") {
    calcular();
  } else if (esOperador) {
    seleccionarOperador(valor);
  } else if (esDigito) {
    escribirDigito(valor);
  }
}

// Permitimos utilizar también el teclado físico.
document.addEventListener("keydown", (evento) => {
  let tecla = evento.key;

  switch (tecla) {
    case "Enter":
      tecla = "=";
      break;

    case "Escape":
    case "Delete":
      tecla = "C";
      break;

    case "Backspace":
      tecla = "CE";
      break;

    case ".":
      tecla = ",";
      break;
  }

  if (
    /^[0-9]$/.test(tecla) ||
    ["+", "-", "*", "/", "=", ",", "C", "CE"].includes(tecla)
  ) {
    evento.preventDefault();
    procesarTecla(tecla);
  }
});
