# Malla de puesta a tierra — cálculo según IEEE Std 80-2013

**En línea:** https://caguga01.github.io/Elpoderdelamente12/
(repositorio: https://github.com/CAGUGA01/Elpoderdelamente12)

Aplicación web autocontenida (un solo archivo `index.html`) para el diseño y la
verificación de mallas de puesta a tierra de subestaciones según **IEEE Std 80-2013**
(*IEEE Guide for Safety in AC Substation Grounding*, con la corrigenda Cor 1-2015
incorporada, que es la edición publicada vigente; la revisión P80 está en desarrollo,
PAR aprobado en 2025).

## Cómo usarla

- Abre `index.html` en cualquier navegador moderno (Chrome, Edge, Firefox, Safari).
  No requiere servidor, instalación ni conexión a internet.
- Los datos introducidos se guardan en el navegador (`localStorage`).
- **Generar informe PDF** abre el diálogo de impresión; elige «Guardar como PDF».
  El informe (por proyecto) lleva: encabezado con proyecto, diseñador, matrícula,
  fecha y norma; veredicto; indicadores; esquema; verificaciones; notas; factores;
  memoria de cálculo completa y, al final, la tarjeta **Responsable del informe**
  con los datos del diseñador y el espacio de firma (ver `ejemplo_reporte_B2.pdf`).
  El nombre sugerido del archivo es `Informe malla - <proyecto> (<fecha>)`.
- **Diseñador y firma** (tarjeta «Diseñador» del formulario): nombre *Carlos Gustavo
  García Atencia*, título *Ingeniero Electricista* y matrícula profesional
  *AT205-41637* (valores por defecto; editables). La firma se puede poner de tres
  formas y queda impresa sobre la línea de firma del informe:
  1. **Dibujarla** en el recuadro con el ratón, lápiz o dedo;
  2. **Cargar un archivo** de imagen (PNG, JPG, WebP, GIF o BMP) con «Cargar archivo…»
     —la imagen se recorta (márgenes blancos) y se escala sola al recuadro;
  3. **Pegar (Ctrl+V)** una imagen copiada o un archivo de firma copiado del
     explorador, o **arrastrarlo** al recuadro.
  «Borrar firma» la elimina. Si no se firma, el informe muestra la línea en blanco.
- Idiomas: español / English (selector ES · EN).
- Ejemplos precargados: Anexo B.1, B.2 y B.3 de la propia norma, y un caso 60×40 m.

## Qué calcula

Procedimiento de diseño de §16.4 con las ecuaciones de IEEE Std 80-2013:

| Concepto | Ecuación / cláusula |
|---|---|
| Factor de derrateo de la capa superficial | Cs — Ec. (27), §7.4 |
| Tensiones tolerables de paso y toque (50 kg / 70 kg) | Ec. (29)–(33), §8.4 |
| Factor de decremento Df (X/R, tf) | Ec. (84), §15.10 (Df = 1 si tf ≥ 30 ciclos) |
| Corriente de malla IG | Ec. (69) y (78): IG = Df·Sf·3I0 |
| Resistencia de malla Rg | Sverak, Ec. (57); contraste con Ec. (56) y (55) |
| GPR y prueba del paso 7 | GPR = IG·Rg frente a Etouch |
| Nº efectivo de conductores n | Ec. (89)–(93) (na, nb, nc, nd) |
| Ki, Kii, Kh | Ec. (94), (87), (88) |
| Km, Ks | Ec. (86), (99) |
| LM (con o sin jabalinas en esquinas/perímetro), LS | Ec. (96)/(95), (98) |
| Tensión de malla Em y de paso Es | Ec. (85), (97) |
| Sección mínima del conductor | Ec. (37)/(45)/(48), §11.3; Tabla 1 de materiales |
| Asistente de rediseño (paso 11) | busca malla más densa, más jabalinas o reubicarlas |

Salidas: veredicto (CUMPLE / NO CUMPLE), KPIs con barras de utilización, esquema SVG
de la malla, tabla de verificaciones, notas y advertencias, factores intermedios,
memoria de cálculo paso a paso con sustitución numérica y referencia de ecuación.

## Alcance y limitaciones

- Las ecuaciones aproximadas de §16.5 suponen **suelo uniforme**, malla rectangular
  con espaciamiento uniforme y conductor de sección circular. Para suelos bicapa o
  multicapa, formas irregulares (L, T, etc.) u hormigón/grava no homogénea, la propia
  norma remite a análisis computacional (§16.8).
- `Sf` (división de corriente) e `Icon` (corriente de dimensionamiento del conductor)
  los aporta el usuario: proceden del estudio de falla y de la configuración de la red
  (Anexo C de la norma). Si `Icon` se deja vacío se usa 3I0.
- La calculadora Wenner (`ρ = 2π·a·R`) es una ayuda de campo según IEEE 81.
- Herramienta de apoyo; no sustituye la revisión de un ingeniero responsable.

## Validación

```bash
node validacion.mjs
```

Contrasta el motor (`src/engine.js`) con:

- **IEEE Std 80-2013, Anexo B** — ejemplos B.1 (70×70 m sin jabalinas, no cumple),
  B.2 (+20 jabalinas de 7,5 m, cumple) y B.3 (63×84 m, 38 jabalinas de 10 m, cumple).
- Ejemplo resuelto publicado de ieccalc.com (malla 60×40 m, D = 10 m, ρ = 80 Ω·m).
- Casos de referencia de fast.engineer (mallas 6×6 y 9×9 con d = 12,8 mm).

Resultado actual: **70 comprobaciones OK, 0 fallas** (desviación máxima 0,56 % frente a los
valores redondeados publicados; la diferencia proviene del redondeo de la propia norma,
p. ej. Km = 0,89). Salida completa en `validacion.log`.

## Desarrollo

```
index.html            aplicación final, autocontenida (generada)
src/engine.js         motor de cálculo (sin DOM; se prueba en Node)
src/app.js            interfaz: i18n, render, SVG, memoria de cálculo
src/styles.css        estilos (+ print)
src/template.html     plantilla HTML
build.mjs             ensambla index.html a partir de src/
validacion.mjs        pruebas contra valores publicados
ejemplo_reporte_B2.pdf  informe de ejemplo (Ej. B.2) generado con «Imprimir / PDF»
```

Tras editar `src/`: `node build.mjs && node validacion.mjs`.
