# Entrenador de la tabla periódica

Entrenador de **SimulaCiencia** para aprender la tabla periódica: símbolos, nombres, dónde está cada elemento (grupo y periodo) y sus familias. Sin cuentas ni anuncios; instalable como aplicación y usable sin conexión.

- **La tabla es el tablero y el progreso:** cada elemento que aciertas tres veces se colorea con el color de su familia y enseña su símbolo. Un fallo no borra la casilla: la baja un escalón y el elemento vuelve a salir más adelante.
- **Seis tipos de ejercicio:** escribe el símbolo · escribe el nombre · ¿dónde está? (tocar la casilla) · ¿qué elemento es? (casilla iluminada) · ¿de qué familia es? · ¿quién soy? (adivinanzas, apagado por defecto).
- **Corrección:** verde sin tilde (enseña la grafía) y con nombres admitidos (cinc/zinc, yodo/iodo, wolframio/tungsteno, kriptón/criptón); ámbar si la mayúscula del símbolo está mal (co, CO por Co) o hay una letra cambiada; rojo con diagnóstico (en «¿dónde está?», flecha y cuántas filas y columnas te has desviado).
- **Por qué:** en el hueco de la tabla, de dónde viene el símbolo, con qué no confundirlo y por qué está ahí (periodo = capas, grupo = electrones de la última capa; o filas, columnas y vecinos si se desmarca en Ajustes). Textos de familias tomados de la Tabla de SimulaCiencia.
- **Modos:** Practicar, Reto (10 con cronómetro), Clase (proyector, 2-6 equipos, cuenta atrás, destapar) y Hoja imprimible (tabla muda con casillas numeradas y listas; modelos A y B; soluciones; código de 4 letras).
- **Elementos:** el profe elige con una tabla (Los básicos, Para formular, Grupos 1, 2 y 13-18, Todos, o uno a uno, por grupo o por periodo).

## Enlace para clase

`?tipos=simbolo,nombre,donde,cual,familia,quien` · `?el=basicos|formular|principales|todos` o `?el=H,He,Li` · `?capas=0` · `?modo=reto|clase|hoja` · Hoja: `&codigo=ABCD&n=24` · `?tema=claro|simulaciencia|contraste`.

## Archivos

- `js/elementos.js`: datos de los 118 elementos (generado con `node herramientas/generar-elementos.js RUTA/simulacion-tabla-periodica/js/datos.js`).
- `js/tabla.js`: posiciones, familias, textos de grupo y dibujo de la tabla. `js/motor.js`: corrector. `js/app.js`: la aplicación. `js/hoja.js`: hoja imprimible.
- `js/simulaciencia.js` y `css/simulaciencia.css`: iguales que en los entrenadores de formulación (temas, ayuda, enlace, sello, instalar).
- `sw.js` y `app/`: aplicación instalable. Al cambiar archivos, actualizar `ARCHIVOS` y subir la versión de `CACHE`.

## Pruebas

- `node herramientas/probar-motor.js`: corrector (393 comprobaciones).
- `node herramientas/alumnos.mjs`: alumnos simulados en escritorio y móvil (sirviendo la carpeta en `http://localhost:8766/`).

Autor: Juan Ramón Grijota · [simulaciencia.es](https://simulaciencia.es) · Código MIT, contenido CC BY-SA 4.0 (ver `LICENSE-CONTENT.md`).
