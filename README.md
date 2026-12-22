# Entrenador de la tabla periódica

Entrenador de **SimulaCiencia** para aprender la tabla periódica: símbolos, nombres, dónde está cada elemento (grupo y periodo) y sus familias. Sin cuentas ni anuncios; instalable como aplicación y usable sin conexión.

- **La tabla es el tablero y el progreso:** la casilla se colorea con el color de su familia cuando aciertas tres veces su símbolo o su nombre, y gana un borde blanco cuando sabes dónde está (posición, familia, metal). Un fallo no borra nada: baja un escalón y el elemento vuelve a salir más adelante.
- **Siete tipos de ejercicio:** escribe el símbolo · escribe el nombre · ¿dónde está? (tocar la casilla; en el móvil, con lupa) · ¿qué elemento es? (casilla iluminada) · ¿de qué familia es? · ¿metal o no metal? (con la escalera dibujada; semimetales B, Si, Ge, As, Sb, Te) · ¿quién soy? (adivinanzas, apagado por defecto). Botón «No lo sé»: enseña la solución y cuenta como fallo.
- **Corrección:** verde sin tilde (enseña la grafía) y con nombres admitidos (cinc/zinc, yodo/iodo, wolframio/tungsteno, kriptón/criptón); ámbar si la mayúscula del símbolo está mal (co, CO por Co) o hay una letra cambiada; rojo con diagnóstico (en «¿dónde está?», flecha y cuántas filas y columnas te has desviado; si inventas el símbolo con el nombre en castellano, So, Po, Hi…, explica que viene del latín o del griego).
- **Por qué:** en el hueco de la tabla, de dónde viene el símbolo, con qué no confundirlo y por qué está ahí (periodo = capas, grupo = electrones de la última capa; o filas, columnas y vecinos si se desmarca en Ajustes). Textos de familias tomados de la Tabla de SimulaCiencia.
- **Idiomas:** es, en, ca, va, eu, gl y pt (`?lang=`); textos en `js/i18n-xx.js`, nombres de los elementos y artículos en `js/lengua.js`. Pruebas: `node herramientas/probar-motor.js <idioma>`.
- **Modos:** Practicar, Reto (10 con cronómetro; guarda el mejor: aciertos y, a igualdad, tiempo), Clase (proyector, 2-6 equipos, cuenta atrás, destapar) y Hoja imprimible (tabla muda con casillas numeradas y listas; modelos A y B; soluciones; código de 4 letras; todo, solo tabla muda o solo listas; siempre cabe en un A4). Si no sale ningún lantánido ni actínido, sus filas se pliegan y las casillas crecen.
- **Elementos:** el profe elige con una tabla (Los básicos, Para formular, Grupos 1, 2 y 13-18, Todos, o uno a uno, por grupo o por periodo).

## Enlace para clase

`?tipos=simbolo,nombre,donde,cual,familia,metal,quien` · `?el=basicos|formular|principales|todos` o `?el=H,He,Li` · `?capas=0` · `?modo=reto|clase|hoja` · Hoja: `&codigo=ABCD&n=24&sec=todo|tabla|listas` · `?tema=claro|simulaciencia|contraste`.

## Archivos

- `js/elementos.js`: datos de los 118 elementos (generado con `node herramientas/generar-elementos.js RUTA/simulacion-tabla-periodica/js/datos.js`).
- `js/tabla.js`: posiciones, familias, textos de grupo y dibujo de la tabla. `js/motor.js`: corrector. `js/app.js`: la aplicación. `js/hoja.js`: hoja imprimible.
- `js/simulaciencia.js` y `css/simulaciencia.css`: iguales que en los entrenadores de formulación (temas, ayuda, enlace, sello, instalar).
- `sw.js` y `app/`: aplicación instalable. Al cambiar archivos, actualizar `ARCHIVOS` y subir la versión de `CACHE`.

## Pruebas

- `node herramientas/probar-motor.js`: corrector (415 comprobaciones).
- `node herramientas/alumnos.mjs`: alumnos simulados en escritorio y móvil (sirviendo la carpeta en `http://localhost:8766/`).

Autor: Juan Ramón Grijota · [simulaciencia.es](https://simulaciencia.es) · Código MIT, contenido CC BY-SA 4.0 (ver `LICENSE-CONTENT.md`).
