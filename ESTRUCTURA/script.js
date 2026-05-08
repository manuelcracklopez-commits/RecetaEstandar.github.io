// ==================== FUNCIONES PRINCIPALES ====================
// ==================== AGREGAR FILAS ====================

function agregarFila() {
  const tabla = document.getElementById("tablaIngredientes");
  const fila = document.createElement("tr");

  fila.innerHTML = `
    <td><input type="text" placeholder="Nombre del ingrediente"></td>
    <td><input type="number" class="bruto" step="0.01" min="0" placeholder="Bruto"></td>
    <td><input type="number" class="neto" step="0.01" min="0" placeholder="Neto"></td>
    <td><input type="number" class="costo" step="0.01" min="0" placeholder="Costo"></td>
    <td class="importe">0.00</td>
    <td style="width: 50px;">
      <button type="button" class="btn-eliminar" onclick="eliminarFila(this)">🗑</button>
    </td>
  `;

  tabla.appendChild(fila);

  // Agregar eventos a los inputs
  fila.querySelectorAll("input").forEach(input => {
    input.addEventListener("input", calcularTodo);
  });
}

function agregarGasto() {
  const tabla = document.getElementById("tablaGastos");
  const fila = document.createElement("tr");

  fila.innerHTML = `
    <td><input type="text" placeholder="Ej: Luz, Agua..."></td>
    <td><input type="number" class="gasto" step="0.01" min="0" placeholder="0.00"></td>
    <td style="width: 50px;">
      <button type="button" class="btn-eliminar" onclick="eliminarFila(this)">🗑</button>
    </td>
  `;

  tabla.appendChild(fila);

  fila.querySelectorAll("input").forEach(input => {
    input.addEventListener("input", calcularTodo);
  });
}

// ==================== ELIMINAR FILA ====================

function eliminarFila(boton) {
  if (confirm("¿Estás seguro de eliminar esta fila?")) {
    const fila = boton.closest("tr");
    fila.remove();
    calcularTodo();   // Recalcular totales después de eliminar
  }
}

// ==================== CÁLCULO PRINCIPAL ====================

function calcularTodo() {
  let totalInsumos = 0;

  // Calcular insumos
  document.querySelectorAll("#tablaIngredientes tr").forEach(fila => {
    const bruto = parseFloat(fila.querySelector(".bruto")?.value) || 0;
    const neto = parseFloat(fila.querySelector(".neto")?.value) || 0;
    const costo = parseFloat(fila.querySelector(".costo")?.value) || 0;

    // Fórmula correcta: Costo real del ingrediente usado
    const importe = bruto > 0 ? costo * (neto / bruto) : 0;

    const celdaImporte = fila.querySelector(".importe");
    if (celdaImporte) celdaImporte.innerText = importe.toFixed(2);

    totalInsumos += importe;
  });

  document.getElementById("totalInsumos").innerText = totalInsumos.toFixed(2);

  // ====================== GASTOS OPERATIVOS ======================
  let totalGastos = 0;
  document.querySelectorAll(".gasto").forEach(input => {
    totalGastos += parseFloat(input.value) || 0;
  });

  document.getElementById("totalGastos").innerText = totalGastos.toFixed(2);

  // Cálculo de costo operativo por platillo
  const dias = parseFloat(document.getElementById("dias").value) || 30;
  const platillosPorDia = parseFloat(document.getElementById("platillos").value) || 1;

  const costoDiario = totalGastos / dias;
  const costoOperacion = costoDiario / platillosPorDia;

  document.getElementById("costoDiario").innerText = costoDiario.toFixed(2);
  document.getElementById("costoOperacion").innerText = costoOperacion.toFixed(2);

  // ====================== COSTO TOTAL ======================
  const costoTotal = totalInsumos + costoOperacion;
  document.getElementById("costoTotal").innerText = costoTotal.toFixed(2);

  // ====================== PRECIO FINAL ======================
  const servicio = (parseFloat(document.getElementById("servicio").value) || 0) / 100;
  const ganancia = (parseFloat(document.getElementById("ganancia").value) || 0) / 100;
  const iva = (parseFloat(document.getElementById("iva").value) || 0) / 100;

  const extra = costoTotal * (servicio + ganancia);
  const subtotal = costoTotal + extra;
  const totalFinal = subtotal + (subtotal * iva);

  document.getElementById("precioFinal").innerText = totalFinal.toFixed(2);
}

// ==================== EVENTOS GLOBALES ====================

// Inicializar eventos en todos los inputs existentes
document.addEventListener("DOMContentLoaded", function() {
  // Agregar evento a todos los inputs que ya existen en el HTML
  document.querySelectorAll("input").forEach(input => {
    input.addEventListener("input", calcularTodo);
  });

  // Calcular al cargar la página
  calcularTodo();

  // Inicializar con algunas filas de ejemplo (opcional)
  inicializarEjemplo();
});

// Función para agregar datos de ejemplo (la receta de pasta)
function inicializarEjemplo() {
  // Limpiar tablas primero
  document.getElementById("tablaIngredientes").innerHTML = "";
  document.getElementById("tablaGastos").innerHTML = "";

  // Agregar ingredientes de ejemplo (Pasta Especiada)
  const ingredientesEjemplo = [

  ];

  ingredientesEjemplo.forEach(([nombre, bruto, neto, costo]) => {
    const tabla = document.getElementById("tablaIngredientes");
    const fila = document.createElement("tr");
    fila.innerHTML = `
      <td><input type="text" value="${nombre}"></td>
      <td><input type="number" class="bruto" value="${bruto}"></td>
      <td><input type="number" class="neto" value="${neto}"></td>
      <td><input type="number" class="costo" value="${costo}"></td>
      <td class="importe">0.00</td>
    `;
    tabla.appendChild(fila);

    fila.querySelectorAll("input").forEach(input => {
      input.addEventListener("input", calcularTodo);
    });
  });

  // Agregar gastos de ejemplo
  const gastosEjemplo = [
    
  ];

  gastosEjemplo.forEach(([descripcion, monto]) => {
    const tabla = document.getElementById("tablaGastos");
    const fila = document.createElement("tr");
    fila.innerHTML = `
      <td><input type="text" value="${descripcion}"></td>
      <td><input type="number" class="gasto" value="${monto}"></td>
    `;
    tabla.appendChild(fila);

    fila.querySelectorAll("input").forEach(input => {
      input.addEventListener("input", calcularTodo);
    });
  });

  // Calcular todo después de cargar los ejemplos
  setTimeout(calcularTodo, 100);
}

// ==================== DESCARGAR PDF ====================

async function descargarPDF() {
  const { jsPDF } = window.jspdf;
  const elemento = document.getElementById("pdfArea");

  try {
    const canvas = await html2canvas(elemento, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#ffffff"
    });

    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "letter"
    });

    const pageWidth = 216;
    const pageHeight = 279;
    const margin = 20;

    const usableWidth = pageWidth - (margin * 2);
    const imgWidth = usableWidth;
    const scale = imgWidth / canvas.width;
    const pageHeightPx = (pageHeight - (margin * 2)) / scale;

    let y = 0;
    let page = 0;

    while (y < canvas.height) {
      const pageCanvas = document.createElement("canvas");
      const ctx = pageCanvas.getContext("2d");

      pageCanvas.width = canvas.width;
      pageCanvas.height = Math.min(pageHeightPx, canvas.height - y);

      ctx.drawImage(
        canvas,
        0, y, canvas.width, pageCanvas.height,
        0, 0, canvas.width, pageCanvas.height
      );

      const imgData = pageCanvas.toDataURL("image/png");

      if (page > 0) pdf.addPage();

      pdf.addImage(imgData, "PNG", margin, margin, imgWidth, pageCanvas.height * scale);

      y += pageHeightPx;
      page++;
    }

    const nombreReceta = document.getElementById("nombreReceta").value.trim() || "ficha_tecnica";
    pdf.save(`${nombreReceta.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`);

  } catch (error) {
    console.error("Error al generar PDF:", error);
    alert("Hubo un error al generar el PDF. Inténtalo de nuevo.");
  }
}