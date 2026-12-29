# Encabezados fijos del calificador — Uruguay

## Diagnóstico (29 de diciembre de 2026)

- Inspección autenticada de `/grade/report/grader/index.php?id=326` en testing:
  `.gradeparent` tiene `overflow: auto` y altura natural (1977 px en la sesión).
  La fila `.heading` tiene `position: sticky; top: 62px`, pero su contenedor no
  tiene desplazamiento vertical propio. El scroll del documento no activa ese sticky.
- Boost `MOODLE_503_STABLE`, `public/theme/boost/scss/moodle/grade.scss`, fija
  únicamente `tr.heading`. Conserva `th.header` fijo horizontalmente y la fila
  de promedios inferior. No apila las filas de categorías.
- Core construye las categorías como `heading_name_row` en
  `public/grade/report/grader/lib.php`. En el HTML de testing esas filas llegan
  con `class=""`; están antes de `.heading`, en el mismo `tbody`.
- Académico (`moodle-5.1-5.3`) y Cooperación (`moodle-5.3`) también tienen
  `.gradeparent { overflow: auto; }`. Esa regla sola no resuelve el problema.

## Implementación

- SCSS restringido a `.path-grade-report-grader .gradeparent.uy-grader-sticky`.
  La tabla mantiene scroll horizontal y pasa a tener scroll vertical interno
  cuando supera el espacio disponible de pantalla. Su altura se adapta al
  viewport, navbar, footer fijo y altura total de encabezados.
- Un módulo AMD mide las filas anteriores a `.heading` y la propia `.heading`.
  Publica sus offsets en variables CSS; no depende del ID del curso, número de
  estudiantes, número de columnas ni un límite de niveles de categorías.
- `ResizeObserver` vuelve a medir tras cambios de tamaño, zoom o edición.
  Un observador de hijos cubre reemplazos de filas/celdas. No se clonan filas,
  no se mueven inputs ni se sustituyen los manejadores de edición de core.
- Se mantienen las reglas nativas de la columna fija de estudiantes. La celda
  superior izquierda, que puede abarcar varias categorías, también queda fija.
- El renderer hereda Boost y carga el módulo sólo en `grade-report-grader-index`.
  Sin módulo/tabla, el comportamiento anterior permanece. Impresión sin recorte.
- No se modifica Moodle core, plugins, configuración Raw SCSS ni cajones.

Se usa SCSS para el layout y JavaScript sólo para medir: CSS por sí solo no
puede sumar alturas variables de un número arbitrario de filas hermanas del
`tbody`. Asignar `top: 0` a todas superpondría las categorías.

## Archivos

- `scss/post.scss`
- `classes/output/core_renderer.php`
- `amd/src/grader_sticky.js`
- `amd/build/grader_sticky.min.js` (AMD nombrado, sin dependencia de librerías)
- `tools/check_grader_sticky.cjs`

## Pruebas realizadas

`node tools/check_grader_sticky.cjs`: pasa para 0/1/2/5/20 niveles, alturas
fraccionarias, redimensionamiento, reemplazo de filas, inicialización repetida
y exclusión de otras páginas. Es una prueba de lógica con geometría simulada;
no sustituye la validación del navegador. Sintaxis JavaScript comprobada con Node.

## Pendiente antes de dar por cerrado

El parche no fue desplegado por el asistente. No se dispone de PHP/Moodle local
para compilar el SCSS con el compilador real. Después del despliegue autorizado
y purga de cachés:

1. Compilar mediante `php tools/check_compatibility.php /ruta/al/moodle /tmp/uruguay-css`.
2. Confirmar en CSSOM las reglas nuevas y que Raw SCSS no sobrescriba `max-height`,
   `overflow`, `position` ni `top` del calificador.
3. Probar curso 326 y cursos con una categoría, categorías anidadas, pocos y muchos
   estudiantes, y sin calificaciones. No limitar la aceptación al curso 326.
4. Escritorio, tablet y móvil: scroll dentro de la tabla, encabezados apilados,
   columna de estudiantes fija, scroll horizontal completo, teclado y zoom.
5. Activar/desactivar edición; abrir menús de categorías/actividades y de celdas;
   comprobar controles de calificación sin modificar notas reales.
6. Revisar promedios inferiores, paginación, búsqueda/filtros e impresión.

## Texto para Ana (cuando la validación visual esté completada)

“Se corrigieron los encabezados fijos del informe del calificador: las categorías
y actividades permanecen visibles al desplazarse dentro de la tabla. La solución
es general para todos los cursos y conserva el desplazamiento horizontal y la
columna de estudiantes. Se validó en [completar cursos y resoluciones].”

URL de referencia: https://virtual-dev.flacso.edu.uy/grade/report/grader/index.php?id=326

Hasta completar esa validación, registrar: “Corrección implementada en el theme;
pendiente de despliegue y validación visual en testing”.
