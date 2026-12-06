/* Capa de escritorio para la app de predimensionamiento (v2).
   No toca los cálculos: solo guarda/abre el proyecto en disco.
   - El estado de la app vive en localStorage["predim-nec-v1"] (igual que en la web).
   - Aquí se copia automáticamente a un almacén de Neutralino (carpeta .storage junto al programa)
     para que no se pierda al cerrar, y se agregan botones Abrir / Guardar / Guardar como / Imprimir. */
(function () {
  "use strict";
  var KEY = "predim-nec-v1";
  var STORE = "proyecto_actual";
  var STORE_FILE = "archivo_actual";
  var listo = false;          // no escribir al disco hasta haber restaurado
  var archivo = "";           // ruta del archivo .predim abierto/guardado
  var origSet = Storage.prototype.setItem;

  function mostrar() { document.documentElement.style.visibility = ""; }
  setTimeout(mostrar, 4000);  // respaldo: nunca dejar la ventana en blanco

  function persistir(valor) {
    if (!listo) return;
    Neutralino.storage.setData(STORE, valor).catch(function () {});
  }

  Storage.prototype.setItem = function (k, v) {
    origSet.call(this, k, v);
    if (this === window.localStorage && k === KEY) persistir(String(v));
  };

  function nombreArchivo(ruta) { return ruta ? ruta.split(/[\\/]/).pop() : ""; }
  function actualizarTitulo() {
    var t = "Predimensionamiento NEC" + (archivo ? " — " + nombreArchivo(archivo) : "");
    Neutralino.window.setTitle(t).catch(function () {});
  }

  async function guardarEn(ruta) {
    var datos = localStorage.getItem(KEY) || "{}";
    await Neutralino.filesystem.writeFile(ruta, datos);
    archivo = ruta;
    await Neutralino.storage.setData(STORE_FILE, ruta);
    actualizarTitulo();
    aviso("Guardado en " + nombreArchivo(ruta));
  }

  async function guardarComo() {
    try {
      var ruta = await Neutralino.os.showSaveDialog("Guardar proyecto", {
        defaultPath: archivo || "proyecto.predim",
        filters: [{ name: "Proyecto de predimensionamiento", extensions: ["predim"] },
                  { name: "Todos los archivos", extensions: ["*"] }]
      });
      if (!ruta) return;
      if (!/\.[^\\/.]+$/.test(ruta)) ruta += ".predim";
      await guardarEn(ruta);
    } catch (e) { aviso("No se pudo guardar: " + (e && e.message || e), true); }
  }

  async function guardar() {
    if (!archivo) return guardarComo();
    try { await guardarEn(archivo); }
    catch (e) { aviso("No se pudo guardar: " + (e && e.message || e), true); }
  }

  async function abrir() {
    try {
      var rutas = await Neutralino.os.showOpenDialog("Abrir proyecto", {
        filters: [{ name: "Proyecto de predimensionamiento", extensions: ["predim", "json"] },
                  { name: "Todos los archivos", extensions: ["*"] }]
      });
      if (!rutas || !rutas.length) return;
      var texto = await Neutralino.filesystem.readFile(rutas[0]);
      var obj = JSON.parse(texto);
      if (!obj || typeof obj !== "object") throw new Error("el archivo no contiene un proyecto");
      await Neutralino.storage.setData(STORE, texto);
      await Neutralino.storage.setData(STORE_FILE, rutas[0]);
      origSet.call(localStorage, KEY, texto);
      location.reload();
    } catch (e) { aviso("No se pudo abrir: " + (e && e.message || e), true); }
  }

  function aviso(txt, error) {
    var d = document.getElementById("esc-aviso");
    if (!d) {
      d = document.createElement("div");
      d.id = "esc-aviso";
      d.style.cssText = "position:fixed;right:16px;bottom:16px;z-index:9999;padding:8px 12px;border-radius:6px;" +
        "font:500 13px var(--f-body,system-ui);box-shadow:0 2px 8px rgba(0,0,0,.2)";
      document.body.appendChild(d);
    }
    d.style.background = error ? "var(--no-bg,#fbe2df)" : "var(--ok-bg,#dcf1e4)";
    d.style.color = error ? "var(--no,#b42318)" : "var(--ok,#1f7a4a)";
    d.textContent = txt;
    d.style.display = "block";
    clearTimeout(aviso._t);
    aviso._t = setTimeout(function () { d.style.display = "none"; }, error ? 6000 : 2500);
  }

  function botones() {
    var bar = document.querySelector("header.top .toolbar");
    if (!bar || document.getElementById("esc-abrir")) return;
    var defs = [["esc-abrir", "Abrir…", abrir, "Ctrl+O"], ["esc-guardar", "Guardar", guardar, "Ctrl+S"],
                ["esc-guardar-como", "Guardar como…", guardarComo, "Ctrl+Mayús+S"],
                ["esc-imprimir", "Imprimir / PDF", function () { window.print(); }, "Ctrl+P"]];
    defs.forEach(function (d, i) {
      var b = document.createElement("button");
      b.className = "btn ghost"; b.id = d[0]; b.textContent = d[1]; b.title = d[3];
      b.addEventListener("click", d[2]);
      bar.insertBefore(b, bar.children[i] || null);
    });
    document.addEventListener("keydown", function (e) {
      if (!e.ctrlKey) return;
      var k = e.key.toLowerCase();
      if (k === "s") { e.preventDefault(); e.shiftKey ? guardarComo() : guardar(); }
      else if (k === "o") { e.preventDefault(); abrir(); }
    });
  }

  async function iniciar() {
    try {
      var guardado = null;
      try { guardado = await Neutralino.storage.getData(STORE); } catch (e) { /* primera vez */ }
      try { archivo = await Neutralino.storage.getData(STORE_FILE); } catch (e) { archivo = ""; }
      var actual = localStorage.getItem(KEY);
      if (guardado && guardado !== actual) {
        origSet.call(localStorage, KEY, guardado);
        location.reload();
        return;
      }
      listo = true;
      if (actual && !guardado) persistir(actual);
      botones();
      actualizarTitulo();
    } catch (e) {
      console.error(e);
    }
    mostrar();
  }

  if (window.Neutralino) {
    Neutralino.init();
    var domListo = new Promise(function (r) {
      if (document.readyState !== "loading") r(); else document.addEventListener("DOMContentLoaded", r);
    });
    Neutralino.events.on("ready", function () { domListo.then(iniciar); });
  } else {
    mostrar(); // abierto como página normal: no hace nada
  }
})();
