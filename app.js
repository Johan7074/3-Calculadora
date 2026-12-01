/**
 * Calculadora Básica - Taller ADSO SENA
 * Lógica de operaciones matemáticas y manejo de DOM
 * Comentarios en español informal tipo programador
 */

// ============================================
// FUNCIONES DE CÁLCULO PURA (sin dependencia del DOM)
// ============================================

/**
 * Realiza la operación matemática según el tipo
 * @param {number} n1 - Primer operando
 * @param {number} n2 - Segundo operando
 * @param {string} operacion - Tipo de operación: 'sumar', 'restar', 'multiplicar', 'dividir', 'potencia'
 * @returns {number|string} Resultado numérico o string de error
 */
function calcular(n1, n2, operacion) {
  // Switch es más limpio que if/else en cadena para esto
  switch (operacion) {
    case "sumar":
      return n1 + n2;
    case "restar":
      return n1 - n2;
    case "multiplicar":
      return n1 * n2;
    case "dividir":
      // Validamos división por cero ANTES de operar
      // NaN e Infinity rompen la UI, mejor mensaje claro
      return n2 !== 0 ? n1 / n2 : "Error: División por cero";
    case "potencia":
      // Math.pow o ** funcionan igual, ** es más legible
      return n1 ** n2;
    default:
      // Por si alguien mete una operación rara desde consola
      return "Operación no válida";
  }
}

// ============================================
// MANEJO DEL DOM Y EVENTOS
// ============================================

/**
 * Función principal: lee inputs, valida, calcula y muestra resultado
 * Se ejecuta al clickear el botón "Calcular"
 */
function procesarCalculo() {
  // Cacheamos referencias al DOM - mejor performance que buscar cada vez
  const inputNum1 = document.getElementById("num1");
  const inputNum2 = document.getElementById("num2");
  const selectOp = document.getElementById("operacion");
  const resultadoEl = document.getElementById("valorResultado");

  // Obtenemos valores crudos (strings)
  const v1 = inputNum1.value;
  const v2 = inputNum2.value;
  const op = selectOp.value;

  // Validación básica: campos vacíos
  // trim() quita espacios por si el usuario mete "  "
  if (v1.trim() === "" || v2.trim() === "") {
    resultadoEl.textContent = "Ingresa ambos números";
    // Añadimos clase visual de error (opcional, por si queremos estilo rojo)
    resultadoEl.style.color = "var(--neon-red)";
    return; // Salida temprana - no seguimos procesando
  }

  // Parseo a float - parseFloat ignora espacios y para en primer char inválido
  // Number() sería más estricto (devuelve NaN si hay basura), parseFloat es más permisivo
  const n1 = parseFloat(v1);
  const n2 = parseFloat(v2);

  // Validamos que sean números válidos (parseFloat devuelve NaN si falla)
  if (isNaN(n1) || isNaN(n2)) {
    resultadoEl.textContent = "Valores no válidos";
    resultadoEl.style.color = "var(--neon-red)";
    return;
  }

  // Llamamos a la función pura de cálculo
  // Separación de responsabilidades: lógica aparte de UI
  const res = calcular(n1, n2, op);

  // Mostramos resultado
  // Si es string (error), lo mostramos tal cual; si es number, JS lo convierte a string auto
  resultadoEl.textContent = res;

  // Restauramos color normal (variable CSS) por si había error antes
  resultadoEl.style.color = "var(--neon-red)";
}

/**
 * Limpia todos los inputs y resetea el resultado a 0
 * Se ejecuta al clickear el botón "Limpiar"
 */
function borrar() {
  // Referencias al DOM
  const inputNum1 = document.getElementById("num1");
  const inputNum2 = document.getElementById("num2");
  const resultadoEl = document.getElementById("valorResultado");

  // Vaciamos inputs - string vacío, no null ni undefined
  inputNum1.value = "";
  inputNum2.value = "";

  // Reseteamos display del resultado
  resultadoEl.textContent = "0";
  resultadoEl.style.color = "var(--neon-red)"; // Color por defecto

  // UX: focus en el primer input para seguir encadenando cálculos rápido
  inputNum1.focus();
}

// ============================================
// DROPDOWN CUSTOM - Lógica de interacción
// ============================================

/**
 * Inicializa el dropdown custom de operaciones
 * Maneja: click para abrir/cerrar, selección con click/teclado, click fuera para cerrar
 */
function initDropdownOperacion() {
  const dropdown = document.getElementById('dropdownOperacion');
  const btn = document.getElementById('dropdownBtn');
  const menu = document.getElementById('dropdownMenu');
  const textEl = document.getElementById('dropdownText');
  const hiddenInput = document.getElementById('operacion'); // El input hidden que usa el cálculo
  const items = menu.querySelectorAll('.dropdown-item');

  let isOpen = false;

  // Abre/cerrar al clickear el botón
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleDropdown();
  });

  // Selección con click en opción
  items.forEach(item => {
    item.addEventListener('click', () => selectItem(item));
    // Soporte teclado: Enter/Space
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectItem(item);
      }
    });
  });

  // Cerrar al clickear fuera
  document.addEventListener('click', (e) => {
    if (isOpen && !dropdown.contains(e.target)) {
      closeDropdown();
    }
  });

  // Cerrar con Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) {
      closeDropdown();
      btn.focus(); // Devuelve foco al botón
    }
  });

  function toggleDropdown() {
    isOpen ? closeDropdown() : openDropdown();
  }

  function openDropdown() {
    isOpen = true;
    menu.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    // Focus en la opción seleccionada actualmente
    const selected = menu.querySelector('[aria-selected="true"]');
    if (selected) selected.focus();
  }

  function closeDropdown() {
    isOpen = false;
    menu.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
  }

  function selectItem(item) {
    const value = item.dataset.value;
    const label = item.textContent;

    // Actualizar UI
    textEl.textContent = label;
    items.forEach(i => i.setAttribute('aria-selected', 'false'));
    item.setAttribute('aria-selected', 'true');

    // Actualizar input hidden (lo que lee procesarCalculo())
    hiddenInput.value = value;

    closeDropdown();
  }
}

// Inicializar al cargar
document.addEventListener('DOMContentLoaded', initDropdownOperacion);

// ============================================
// INICIALIZACIÓN (opcional, para futuras mejoras)
// ============================================

// Si quisieramos agregar eventos de teclado (Enter para calcular, Escape para limpiar):
// document.addEventListener('keydown', (e) => {
//   if (e.key === 'Enter') procesarCalculo();
//   if (e.key === 'Escape') borrar();
// });

// Exportar para tests si se usara módulos (no necesario en script clásico)
// export { calcular, procesarCalculo, borrar };