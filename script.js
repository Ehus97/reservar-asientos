const backendURL = "https://script.google.com/macros/s/AKfycbzZL_0Fg30ru9ALobwSP2MQX2TuG8IAQFWLshrgrEGDMO47qSUz-TyF6NXfr2kphKfuQA/exec"; // <- pega aquí la URL de tu script

let userId = null;
let selectedSeat = null;

// Paso 1: Registro
document.getElementById("registroForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const formData = new FormData(e.target);
  const data = {
    action: "register",
    nombre: formData.get("nombre"),
    correo: formData.get("correo"),
    telefono: formData.get("telefono")
  };

  const res = await fetch(backendURL, {
    method: "POST",
    body: new URLSearchParams(data)
  });
  const result = await res.json();

  if (result.status === "ok") {
    userId = result.id;
    document.getElementById("page1").classList.add("hidden");
    document.getElementById("page2").classList.remove("hidden");
    loadSeats();
  }
});

// Paso 2: Cargar asientos en formato filas (A-D, 1-5)
async function loadSeats() {
  const res = await fetch(backendURL, {
    method: "POST",
    body: new URLSearchParams({ action: "getSeats" })
  });
  const occupiedSeats = await res.json();

  const seatingDiv = document.getElementById("seating");
  seatingDiv.innerHTML = "";

  const filas = ["A", "B", "C", "D"];
  const columnas = [1, 2, 3, 4, 5];

  filas.forEach(fila => {
    // Etiqueta de la fila
    const label = document.createElement("div");
    label.classList.add("row-label");
    label.textContent = fila;
    seatingDiv.appendChild(label);

    // Asientos de la fila
    columnas.forEach(col => {
      const seatId = fila + col;
      const seat = document.createElement("div");
      seat.classList.add("seat");
      seat.dataset.seat = seatId;
      seat.textContent = col; // muestra solo el número dentro del cuadro

      if (occupiedSeats.includes(seatId)) {
        seat.classList.add("occupied");
      }

      seat.addEventListener("click", () => {
        if (!seat.classList.contains("occupied")) {
          document.querySelectorAll(".seat").forEach(s => s.classList.remove("selected"));
          seat.classList.add("selected");
          selectedSeat = seatId;
        }
      });

      seatingDiv.appendChild(seat);
    });
  });
}


// Paso 3: Confirmar asiento
document.getElementById("confirmSeat").addEventListener("click", async () => {
  if (!selectedSeat) {
    alert("Selecciona un asiento");
    return;
  }
  const res = await fetch(backendURL, {
    method: "POST",
    body: new URLSearchParams({
      action: "reserveSeat",
      id: userId,
      asiento: selectedSeat
    })
  });
  const result = await res.json();

  if (result.status === "ok") {
    document.getElementById("page2").classList.add("hidden");
    document.getElementById("page3").classList.remove("hidden");
    document.getElementById("payBtn").href = "https://www.paypal.com";
  } else {
    alert("Ese asiento ya fue ocupado, elige otro.");
    loadSeats(); // recarga para que se vea actualizado
  }
});
