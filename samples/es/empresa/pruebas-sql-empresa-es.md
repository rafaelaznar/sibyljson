# Pruebas SQL · Gestión empresarial (23 tablas, 577 consultas, 47 scripts)

Documento generado a partir de `pruebas-sql-empresa-es.json`.

**Contenido:** 23 tablas · 577 consultas · 47 scripts.

> Carga `pruebas-sql-empresa-es.json` con el botón **Datos** de sibylmarkdown para que las incrustaciones de este documento ejecuten cada consulta y script y muestren su resultado.

## Consultas

### A · Fundamentos y filtros

#### A01 · Todos los productos

SELECT * sobre productos, ordenado por identificador y recortado a ocho filas.

Palabras clave: `enterprise`, `basics`, `products`, `select-star`, `limit`

```sql
SELECT * FROM productos ORDER BY id_producto LIMIT 8
```

{{query:A01 · Todos los productos}}

#### A02 · Todos los proveedores

SELECT * sobre proveedores, ordenado por identificador.

Palabras clave: `enterprise`, `basics`, `suppliers`, `select-star`, `limit`

```sql
SELECT * FROM proveedores ORDER BY id_proveedor LIMIT 6
```

{{query:A02 · Todos los proveedores}}

#### A03 · Todos los clientes

SELECT * sobre clientes, ordenado por identificador.

Palabras clave: `enterprise`, `basics`, `customers`, `select-star`, `limit`

```sql
SELECT * FROM clientes ORDER BY id_cliente LIMIT 6
```

{{query:A03 · Todos los clientes}}

#### A04 · Almacenes y su capacidad

Lee los ocho almacenes en orden de identificador.

Palabras clave: `enterprise`, `basics`, `warehouses`, `select-star`

```sql
SELECT * FROM almacenes ORDER BY id_almacen
```

{{query:A04 · Almacenes y su capacidad}}

#### A05 · Líneas de producto

Lee las familias de producto con su indicador de actividad.

Palabras clave: `enterprise`, `basics`, `product_lines`, `select-star`

```sql
SELECT * FROM lineas_producto ORDER BY id_linea
```

{{query:A05 · Líneas de producto}}

#### A06 · Países y ciudades (primera página)

Lee los países y después las doce primeras ciudades; no se permiten dos sentencias, así que esta consulta es solo de países y el recuento de ciudades es otra.

Palabras clave: `enterprise`, `basics`, `countries`, `select-star`

```sql
SELECT * FROM paises ORDER BY id_pais
```

{{query:A06 · Países y ciudades (primera página)}}

#### A07 · Primeras ciudades

Lee las doce primeras ciudades con el identificador de su país.

Palabras clave: `enterprise`, `basics`, `cities`, `select-star`, `limit`

```sql
SELECT * FROM ciudades ORDER BY id_ciudad LIMIT 12
```

{{query:A07 · Primeras ciudades}}

#### A08 · Personal

Lee todos los empleados, incluidos los comerciales.

Palabras clave: `enterprise`, `basics`, `employees`, `select-star`

```sql
SELECT * FROM empleados ORDER BY id_empleado
```

{{query:A08 · Personal}}

#### A09 · Catálogo de proveedores (primera página)

Lee los ocho primeros vínculos proveedor-producto.

Palabras clave: `enterprise`, `basics`, `supplier_products`, `select-star`, `limit`

```sql
SELECT * FROM productos_proveedor ORDER BY id_producto_proveedor LIMIT 8
```

{{query:A09 · Catálogo de proveedores (primera página)}}

#### A10 · Existencias (primera página)

Lee las diez primeras filas de existencias.

Palabras clave: `enterprise`, `basics`, `inventory`, `select-star`, `limit`

```sql
SELECT * FROM existencias ORDER BY id_existencia LIMIT 10
```

{{query:A10 · Existencias (primera página)}}

#### A11 · Margen del producto en euros

Proyecta el precio de tarifa, el coste estándar y la diferencia.

Palabras clave: `enterprise`, `basics`, `products`, `arithmetic`, `alias`

```sql
SELECT id_producto, nombre, precio_unitario, coste_unitario, precio_unitario - coste_unitario AS margen FROM productos ORDER BY id_producto LIMIT 10
```

{{query:A11 · Margen del producto en euros}}

#### A12 · Porcentaje de margen del producto

Divide el margen entre el precio de tarifa y lo redondea a dos decimales.

Palabras clave: `enterprise`, `basics`, `products`, `arithmetic`, `round`

```sql
SELECT id_producto, nombre, ROUND((precio_unitario - coste_unitario) * 100.0 / precio_unitario, 2) AS margen_pct FROM productos ORDER BY margen_pct DESC, id_producto LIMIT 12
```

{{query:A12 · Porcentaje de margen del producto}}

#### A13 · Valor del stock por fila

Multiplica las unidades disponibles por el precio de tarifa del producto.

Palabras clave: `enterprise`, `basics`, `inventory`, `products`, `join`, `arithmetic`

```sql
SELECT i.id_existencia, p.nombre AS producto, i.cantidad, p.precio_unitario, ROUND(i.cantidad * p.precio_unitario, 2) AS valor_stock FROM existencias AS i INNER JOIN productos AS p ON p.id_producto = i.id_producto ORDER BY valor_stock DESC LIMIT 10
```

{{query:A13 · Valor del stock por fila}}

#### A14 · Importe de la línea de venta

Aplica el descuento de la línea y redondea el importe.

Palabras clave: `enterprise`, `basics`, `sale_lines`, `arithmetic`, `discount`

```sql
SELECT id_linea_venta, id_producto, cantidad, precio_unitario, descuento_pct, ROUND(cantidad * precio_unitario * (1 - descuento_pct / 100.0), 2) AS importe FROM lineas_venta ORDER BY id_linea_venta LIMIT 12
```

{{query:A14 · Importe de la línea de venta}}

#### A15 · Importe de la línea de compra

Aplica el descuento de compra y el tipo de IVA.

Palabras clave: `enterprise`, `basics`, `purchase_lines`, `arithmetic`, `tax`

```sql
SELECT id_linea_compra, id_producto, cantidad, coste_unitario, descuento_pct, tipo_iva, ROUND(cantidad * coste_unitario * (1 - descuento_pct / 100.0) * (1 + tipo_iva / 100.0), 2) AS importe FROM lineas_compra ORDER BY id_linea_compra LIMIT 12
```

{{query:A15 · Importe de la línea de compra}}

#### A16 · Ficha de contacto del proveedor

Concatena empresa, contacto y ciudad en una columna de texto.

Palabras clave: `enterprise`, `basics`, `suppliers`, `concat`, `join`

```sql
SELECT s.id_proveedor, s.nombre || ' · ' || s.persona_contacto AS contacto, c.nombre AS ciudad FROM proveedores AS s INNER JOIN ciudades AS c ON c.id_ciudad = s.id_ciudad ORDER BY s.id_proveedor LIMIT 8
```

{{query:A16 · Ficha de contacto del proveedor}}

#### A17 · Productos caros

Filtro numérico con una condición mayor o igual.

Palabras clave: `enterprise`, `basics`, `products`, `filter`, `comparison`

```sql
SELECT id_producto, nombre, precio_unitario FROM productos WHERE precio_unitario >= 200 ORDER BY precio_unitario DESC, nombre
```

{{query:A17 · Productos caros}}

#### A18 · Productos activos

Filtro booleano sobre is_active.

Palabras clave: `enterprise`, `basics`, `products`, `boolean`, `filter`

```sql
SELECT id_producto, nombre, precio_unitario FROM productos WHERE es_activo = true ORDER BY id_producto LIMIT 12
```

{{query:A18 · Productos activos}}

#### A19 · Productos o proveedores inactivos

Filtro booleano con OR sobre dos tablas; el resultado conjunto está en otra carpeta, así que esta consulta solo lista productos inactivos.

Palabras clave: `enterprise`, `basics`, `products`, `boolean`, `filter`

```sql
SELECT id_producto, nombre, es_activo FROM productos WHERE es_activo = false
```

{{query:A19 · Productos o proveedores inactivos}}

#### A20 · Proveedores sin teléfono

Prueba valores ausentes con IS NULL.

Palabras clave: `enterprise`, `basics`, `suppliers`, `null`

```sql
SELECT id_proveedor, nombre, correo, telefono FROM proveedores WHERE telefono IS NULL ORDER BY id_proveedor
```

{{query:A20 · Proveedores sin teléfono}}

#### A21 · Clientes con correo

Prueba IS NOT NULL en la columna de correo.

Palabras clave: `enterprise`, `basics`, `customers`, `null`

```sql
SELECT id_cliente, nombre, correo FROM clientes WHERE correo IS NOT NULL ORDER BY id_cliente LIMIT 10
```

{{query:A21 · Clientes con correo}}

#### A22 · Clientes cuyo nombre empieza por A

LIKE con comodín al final.

Palabras clave: `enterprise`, `basics`, `customers`, `like`

```sql
SELECT id_cliente, nombre FROM clientes WHERE nombre LIKE 'A%' ORDER BY nombre
```

{{query:A22 · Clientes cuyo nombre empieza por A}}

#### A23 · Proveedores con Ltd en el nombre

LIKE con comodín en ambos extremos.

Palabras clave: `enterprise`, `basics`, `suppliers`, `like`

```sql
SELECT id_proveedor, nombre FROM proveedores WHERE nombre LIKE '%Ltd%' ORDER BY nombre
```

{{query:A23 · Proveedores con Ltd en el nombre}}

#### A24 · Productos con el signo por ciento

LIKE con carácter de escape encuentra un signo por ciento literal.

Palabras clave: `enterprise`, `basics`, `products`, `like`, `escape`

```sql
SELECT id_producto, nombre FROM productos WHERE nombre LIKE '%!%%' ESCAPE '!' ORDER BY id_producto
```

{{query:A24 · Productos con el signo por ciento}}

#### A25 · Productos que no son alimentación

NOT LIKE sobre el prefijo de la referencia.

Palabras clave: `enterprise`, `basics`, `products`, `like`, `not`

```sql
SELECT id_producto, sku, nombre FROM productos WHERE sku NOT LIKE 'FOO%' ORDER BY id_producto LIMIT 12
```

{{query:A25 · Productos que no son alimentación}}

#### A26 · Dos segmentos de cliente dados

IN con dos valores literales.

Palabras clave: `enterprise`, `basics`, `customers`, `in`

```sql
SELECT id_cliente, nombre, segmento FROM clientes WHERE segmento IN ('Minorista', 'Mayorista') ORDER BY id_cliente LIMIT 12
```

{{query:A26 · Dos segmentos de cliente dados}}

#### A27 · Clientes fuera de dos segmentos

NOT IN con dos valores literales.

Palabras clave: `enterprise`, `basics`, `customers`, `in`, `not`

```sql
SELECT id_cliente, nombre, segmento FROM clientes WHERE segmento NOT IN ('Minorista', 'Mayorista') ORDER BY id_cliente LIMIT 12
```

{{query:A27 · Clientes fuera de dos segmentos}}

#### A28 · Productos entre 100 y 250 euros

BETWEEN incluye ambos extremos.

Palabras clave: `enterprise`, `basics`, `products`, `between`

```sql
SELECT id_producto, nombre, precio_unitario FROM productos WHERE precio_unitario BETWEEN 100 AND 250 ORDER BY precio_unitario, id_producto
```

{{query:A28 · Productos entre 100 y 250 euros}}

#### A29 · Productos fuera de una banda de precio

NOT BETWEEN sobre el precio de tarifa.

Palabras clave: `enterprise`, `basics`, `products`, `between`, `not`

```sql
SELECT id_producto, nombre, precio_unitario FROM productos WHERE precio_unitario NOT BETWEEN 100 AND 250 ORDER BY precio_unitario, id_producto LIMIT 12
```

{{query:A29 · Productos fuera de una banda de precio}}

#### A30 · Filtros combinados con paréntesis

AND, OR y paréntesis cambian la selección.

Palabras clave: `enterprise`, `basics`, `products`, `boolean`, `parentheses`

```sql
SELECT id_producto, nombre, precio_unitario, es_activo FROM productos WHERE (precio_unitario >= 100 AND es_activo = true) OR precio_unitario < 20 ORDER BY precio_unitario DESC, id_producto LIMIT 12
```

{{query:A30 · Filtros combinados con paréntesis}}

#### A31 · NOT sobre una expresión booleana

El operador NOT niega una condición compuesta.

Palabras clave: `enterprise`, `basics`, `suppliers`, `boolean`, `not`

```sql
SELECT id_proveedor, nombre, es_activo FROM proveedores WHERE NOT (es_activo = true AND telefono IS NULL) ORDER BY id_proveedor LIMIT 12
```

{{query:A31 · NOT sobre una expresión booleana}}

#### A32 · Segmentos de cliente (DISTINCT)

Valores distintos de una columna.

Palabras clave: `enterprise`, `basics`, `customers`, `distinct`

```sql
SELECT DISTINCT segmento FROM clientes ORDER BY segmento
```

{{query:A32 · Segmentos de cliente (DISTINCT)}}

#### A33 · Combinaciones de segmento y actividad

DISTINCT sobre dos columnas.

Palabras clave: `enterprise`, `basics`, `customers`, `distinct`

```sql
SELECT DISTINCT segmento, es_activo FROM clientes ORDER BY segmento, es_activo
```

{{query:A33 · Combinaciones de segmento y actividad}}

#### A34 · Productos ordenados por precio y nombre

Dos claves de orden con direcciones opuestas.

Palabras clave: `enterprise`, `basics`, `products`, `order`

```sql
SELECT id_producto, nombre, precio_unitario FROM productos ORDER BY precio_unitario DESC, nombre LIMIT 10
```

{{query:A34 · Productos ordenados por precio y nombre}}

#### A35 · Ordenar por un alias de salida

ORDER BY puede usar el alias de una columna calculada.

Palabras clave: `enterprise`, `basics`, `products`, `order`, `alias`

```sql
SELECT nombre, ROUND(precio_unitario - coste_unitario, 2) AS margen FROM productos ORDER BY margen DESC, nombre LIMIT 10
```

{{query:A35 · Ordenar por un alias de salida}}

#### A36 · Ordenar por posición del resultado

ORDER BY 3 ordena por la tercera columna del resultado.

Palabras clave: `enterprise`, `basics`, `products`, `order`, `position`

```sql
SELECT nombre, sku, precio_unitario FROM productos ORDER BY 3 DESC LIMIT 8
```

{{query:A36 · Ordenar por posición del resultado}}

#### A37 · Nulos primero al ordenar teléfonos

NULLS FIRST coloca los teléfonos ausentes al principio.

Palabras clave: `enterprise`, `basics`, `suppliers`, `order`, `null`

```sql
SELECT id_proveedor, nombre, telefono FROM proveedores ORDER BY telefono ASC NULLS FIRST, id_proveedor LIMIT 10
```

{{query:A37 · Nulos primero al ordenar teléfonos}}

#### A38 · Nulos al final al ordenar teléfonos

NULLS LAST coloca los teléfonos ausentes al final.

Palabras clave: `enterprise`, `basics`, `suppliers`, `order`, `null`

```sql
SELECT id_proveedor, nombre, telefono FROM proveedores ORDER BY telefono ASC NULLS LAST, id_proveedor LIMIT 10
```

{{query:A38 · Nulos al final al ordenar teléfonos}}

#### A39 · Cinco primeros productos

LIMIT sin OFFSET.

Palabras clave: `enterprise`, `basics`, `products`, `limit`

```sql
SELECT id_producto, nombre FROM productos ORDER BY id_producto LIMIT 5
```

{{query:A39 · Cinco primeros productos}}

#### A40 · Segunda página de productos

LIMIT con OFFSET salta las cinco primeras filas.

Palabras clave: `enterprise`, `basics`, `products`, `limit`, `offset`

```sql
SELECT id_producto, nombre FROM productos ORDER BY id_producto LIMIT 5 OFFSET 5
```

{{query:A40 · Segunda página de productos}}

#### A41 · Límite al estilo MySQL

LIMIT 5, 4 salta cinco filas y devuelve cuatro.

Palabras clave: `enterprise`, `basics`, `products`, `limit`, `offset`

```sql
SELECT id_producto, nombre FROM productos ORDER BY id_producto LIMIT 5, 4
```

{{query:A41 · Límite al estilo MySQL}}

#### A42 · Página vacía con límite cero

LIMIT 0 no devuelve filas.

Palabras clave: `enterprise`, `basics`, `products`, `limit`, `empty`

```sql
SELECT id_producto, nombre FROM productos ORDER BY id_producto LIMIT 0
```

{{query:A42 · Página vacía con límite cero}}

#### A43 · Ningún producto es tan caro

Un filtro que no coincide con ninguna fila; la prueba comprueba el número de filas.

Palabras clave: `enterprise`, `basics`, `products`, `empty`, `row-count`

```sql
SELECT id_producto, nombre FROM productos WHERE precio_unitario > 100000 ORDER BY id_producto
```

{{query:A43 · Ningún producto es tan caro}}

#### A44 · Comentario de línea antes de la consulta

Un comentario -- es ignorado por el analizador léxico.

Palabras clave: `enterprise`, `basics`, `lexer`, `comment`

```sql
-- Products with a known weight
SELECT id_producto, nombre, peso_kg FROM productos WHERE peso_kg IS NOT NULL ORDER BY id_producto LIMIT 8
```

{{query:A44 · Comentario de línea antes de la consulta}}

#### A45 · Comentario de bloque antes de la consulta

Un comentario /* … */ es ignorado por el analizador léxico.

Palabras clave: `enterprise`, `basics`, `lexer`, `comment`

```sql
/* Products that are active and have a price */
SELECT id_producto, nombre, precio_unitario FROM productos WHERE es_activo = true AND precio_unitario > 0 ORDER BY id_producto LIMIT 8
```

{{query:A45 · Comentario de bloque antes de la consulta}}

#### A46 · Punto y coma final

El punto y coma final se acepta.

Palabras clave: `enterprise`, `basics`, `lexer`, `semicolon`

```sql
SELECT id_pais, codigo_iso, nombre FROM paises ORDER BY id_pais;
```

{{query:A46 · Punto y coma final}}

#### A47 · Identificadores entre corchetes

Los nombres entre corchetes pueden usarse para columnas y alias.

Palabras clave: `enterprise`, `basics`, `lexer`, `brackets`

```sql
SELECT [id_producto] AS [id producto], [nombre] AS [nombre producto] FROM [productos] ORDER BY [id_producto] LIMIT 6
```

{{query:A47 · Identificadores entre corchetes}}

#### A48 · Palabra reservada como alias

Una palabra reservada es válida entre corchetes como alias de salida.

Palabras clave: `enterprise`, `basics`, `lexer`, `brackets`, `alias`

```sql
SELECT id_proveedor AS [pedido], nombre AS [grupo] FROM proveedores ORDER BY id_proveedor LIMIT 6
```

{{query:A48 · Palabra reservada como alias}}

#### A49 · Texto entre comillas dobles

Las comillas dobles también delimitan texto en este dialecto.

Palabras clave: `enterprise`, `basics`, `lexer`, `string`

```sql
SELECT id_pais, nombre FROM paises WHERE nombre = "España" ORDER BY id_pais
```

{{query:A49 · Texto entre comillas dobles}}

#### A50 · Un proveedor con apóstrofo

Una comilla doble escapa un apóstrofo dentro de una cadena.

Palabras clave: `enterprise`, `basics`, `suppliers`, `string`, `like`

```sql
SELECT id_proveedor, nombre FROM proveedores WHERE nombre LIKE 'O''Brien%' ORDER BY nombre
```

{{query:A50 · Un proveedor con apóstrofo}}

#### A51 · Texto numérico igual a un número

Las reglas de comparación convierten el texto numérico en número.

Palabras clave: `enterprise`, `basics`, `expressions`, `comparison`, `no-from`

```sql
SELECT '010' = 10 AS texto_numerico, ' 10 ' >= 10 AS texto_con_espacios, '1e3' = 1000 AS texto_exponente
```

{{query:A51 · Texto numérico igual a un número}}

#### A52 · Un booleano no es un número

Un booleano solo coincide con otro booleano; 1 no es true.

Palabras clave: `enterprise`, `basics`, `expressions`, `boolean`, `comparison`

```sql
SELECT true = 1 AS booleano_igual_numero, true = true AS booleano_igual_booleano, false = 0 AS falso_igual_cero
```

{{query:A52 · Un booleano no es un número}}

#### A53 · División y módulo por cero

La división o el módulo por cero dan NULL en lugar de un error.

Palabras clave: `enterprise`, `basics`, `expressions`, `arithmetic`, `null`

```sql
SELECT 10 / 0 AS division, 10 % 0 AS modulo, 0 / 5 AS cero_dividido
```

{{query:A53 · División y módulo por cero}}

#### A54 · Signos unarios y módulo

Más y menos unarios y el operador de resto.

Palabras clave: `enterprise`, `basics`, `expressions`, `arithmetic`

```sql
SELECT -precio_unitario AS negativo, +precio_unitario AS positivo, cantidad % 7 AS resto FROM productos AS p INNER JOIN existencias AS i ON i.id_producto = p.id_producto WHERE p.id_producto <= 5 ORDER BY p.id_producto, i.id_existencia LIMIT 8
```

{{query:A54 · Signos unarios y módulo}}

#### A55 · Comparación encadenada

Las comparaciones asocian de izquierda a derecha: 1 < 2 = true.

Palabras clave: `enterprise`, `basics`, `expressions`, `comparison`, `no-from`

```sql
SELECT 1 < 2 = true AS encadenada, 2 > 3 = false AS encadenada_falsa
```

{{query:A55 · Comparación encadenada}}

#### A56 · Precedencia de la concatenación

La concatenación se une antes que la multiplicación: 2 || 3 * 4 es (2 || 3) * 4.

Palabras clave: `enterprise`, `basics`, `expressions`, `precedence`, `no-from`

```sql
SELECT 2 || 3 * 4 AS precedencia, 2 || 3 + 4 AS suma_texto
```

{{query:A56 · Precedencia de la concatenación}}

#### A57 · Una fila de cálculos

SELECT sin FROM devuelve una fila y ninguna columna de tabla.

Palabras clave: `enterprise`, `basics`, `no-from`, `expressions`

```sql
SELECT 1 AS uno, 1 + 1 AS dos, COALESCE(NULL, 'x') AS valor, TRUE AS indicador, NULL AS ausente
```

{{query:A57 · Una fila de cálculos}}

#### A58 · VALUES como consulta

VALUES construye filas a mano.

Palabras clave: `enterprise`, `basics`, `values`

```sql
VALUES (1, 'one'), (2, 'two'), (3, 'three') ORDER BY 1
```

{{query:A58 · VALUES como consulta}}

#### A59 · VALUES con expresiones

Los valores de VALUES pueden ser expresiones.

Palabras clave: `enterprise`, `basics`, `values`, `expressions`

```sql
VALUES (1 + 1, UPPER('a')), (2 * 2, LOWER('B')) ORDER BY 1
```

{{query:A59 · VALUES con expresiones}}

#### A60 · Productos con descripción

IS NOT NULL sobre una columna de texto opcional.

Palabras clave: `enterprise`, `basics`, `products`, `null`

```sql
SELECT id_producto, nombre, descripcion FROM productos WHERE descripcion IS NOT NULL ORDER BY id_producto LIMIT 8
```

{{query:A60 · Productos con descripción}}

### B · Agregación y agrupación

#### B01 · Recuento de los catálogos principales

Una agregación global sobre productos, proveedores y clientes con subconsultas.

Palabras clave: `enterprise`, `aggregation`, `count`, `subquery`

```sql
SELECT (SELECT COUNT(*) FROM productos) AS productos, (SELECT COUNT(*) FROM proveedores) AS proveedores, (SELECT COUNT(*) FROM clientes) AS clientes, (SELECT COUNT(*) FROM almacenes) AS almacenes
```

{{query:B01 · Recuento de los catálogos principales}}

#### B02 · Número de filas de cada tabla

COUNT(*) sobre las tablas de transacciones, una subconsulta escalar cada una.

Palabras clave: `enterprise`, `aggregation`, `count`, `subquery`

```sql
SELECT (SELECT COUNT(*) FROM pedidos_proveedores) AS pedidos_proveedores, (SELECT COUNT(*) FROM compras) AS compras, (SELECT COUNT(*) FROM pedidos_clientes) AS pedidos_clientes, (SELECT COUNT(*) FROM ventas) AS ventas, (SELECT COUNT(*) FROM facturas) AS facturas, (SELECT COUNT(*) FROM albaranes) AS albaranes
```

{{query:B02 · Número de filas de cada tabla}}

#### B03 · Proveedores con y sin teléfono

COUNT(*) y COUNT(phone) muestran la diferencia entre filas y valores no nulos.

Palabras clave: `enterprise`, `aggregation`, `count`, `null`

```sql
SELECT COUNT(*) AS total, COUNT(telefono) AS con_telefono, COUNT(*) - COUNT(telefono) AS sin_telefono FROM proveedores
```

{{query:B03 · Proveedores con y sin teléfono}}

#### B04 · Ciudades distintas de los clientes

COUNT(DISTINCT columna) cuenta valores diferentes.

Palabras clave: `enterprise`, `aggregation`, `count`, `distinct`

```sql
SELECT COUNT(*) AS clientes, COUNT(DISTINCT id_ciudad) AS ciudades, COUNT(DISTINCT segmento) AS segmentos FROM clientes
```

{{query:B04 · Ciudades distintas de los clientes}}

#### B05 · Unidades totales en stock

SUM sobre la cantidad en existencias.

Palabras clave: `enterprise`, `aggregation`, `sum`, `inventory`

```sql
SELECT COUNT(*) AS numero_filas, SUM(cantidad) AS unidades, MIN(cantidad) AS unidades_minimas, MAX(cantidad) AS unidades_maximas, ROUND(AVG(cantidad), 2) AS unidades_medias FROM existencias
```

{{query:B05 · Unidades totales en stock}}

#### B06 · Estadísticas de precios de producto

SUM, AVG, MIN y MAX sobre el precio de tarifa.

Palabras clave: `enterprise`, `aggregation`, `sum`, `avg`, `min`, `max`

```sql
SELECT COUNT(*) AS productos, SUM(precio_unitario) AS suma_precios, ROUND(AVG(precio_unitario), 2) AS media_precios, MIN(precio_unitario) AS precio_minimo, MAX(precio_unitario) AS precio_maximo FROM productos
```

{{query:B06 · Estadísticas de precios de producto}}

#### B07 · Suma de precios distintos

SUM(DISTINCT columna) suma cada valor diferente una vez.

Palabras clave: `enterprise`, `aggregation`, `sum`, `distinct`

```sql
SELECT SUM(precio_unitario) AS todos_los_precios, SUM(DISTINCT precio_unitario) AS precios_distintos, COUNT(DISTINCT precio_unitario) AS valores_de_precio FROM productos
```

{{query:B07 · Suma de precios distintos}}

#### B08 · Productos por línea

GROUP BY de la línea de producto con COUNT y AVG.

Palabras clave: `enterprise`, `aggregation`, `group-by`, `products`

```sql
SELECT id_linea, COUNT(*) AS productos, ROUND(AVG(precio_unitario), 2) AS precio_medio, MIN(precio_unitario) AS precio_minimo, MAX(precio_unitario) AS precio_maximo FROM productos GROUP BY id_linea ORDER BY id_linea
```

{{query:B08 · Productos por línea}}

#### B09 · Clientes por segmento

GROUP BY del segmento con COUNT y AVG del límite de crédito.

Palabras clave: `enterprise`, `aggregation`, `group-by`, `customers`

```sql
SELECT segmento, COUNT(*) AS clientes, ROUND(AVG(limite_credito), 2) AS credito_medio, MIN(limite_credito) AS credito_minimo, MAX(limite_credito) AS credito_maximo FROM clientes GROUP BY segmento ORDER BY segmento
```

{{query:B09 · Clientes por segmento}}

#### B10 · Ventas por estado

GROUP BY del estado de la venta.

Palabras clave: `enterprise`, `aggregation`, `group-by`, `sales`

```sql
SELECT estado, COUNT(*) AS ventas FROM ventas GROUP BY estado ORDER BY ventas DESC, estado
```

{{query:B10 · Ventas por estado}}

#### B11 · Ventas por estado y método de pago

GROUP BY de dos columnas.

Palabras clave: `enterprise`, `aggregation`, `group-by`, `sales`

```sql
SELECT estado, metodo_pago, COUNT(*) AS ventas FROM ventas GROUP BY estado, metodo_pago ORDER BY estado, metodo_pago
```

{{query:B11 · Ventas por estado y método de pago}}

#### B12 · Proveedores por prefijo fiscal

GROUP BY de una expresión: las dos primeras letras del identificador fiscal.

Palabras clave: `enterprise`, `aggregation`, `group-by`, `expression`, `suppliers`

```sql
SELECT SUBSTR(cif, 1, 2) AS prefijo, COUNT(*) AS proveedores FROM proveedores GROUP BY SUBSTR(cif, 1, 2) ORDER BY prefijo
```

{{query:B12 · Proveedores por prefijo fiscal}}

#### B13 · Productos por tramo de precio

GROUP BY de una expresión CASE y HAVING con un recuento mínimo.

Palabras clave: `enterprise`, `aggregation`, `group-by`, `case`, `having`

```sql
SELECT CASE WHEN precio_unitario < 50 THEN 'Bajo' WHEN precio_unitario < 150 THEN 'Medio' ELSE 'Alto' END AS tramo, COUNT(*) AS productos FROM productos GROUP BY CASE WHEN precio_unitario < 50 THEN 'Bajo' WHEN precio_unitario < 150 THEN 'Medio' ELSE 'Alto' END HAVING COUNT(*) >= 2 ORDER BY tramo
```

{{query:B13 · Productos por tramo de precio}}

#### B14 · Líneas con al menos cuatro productos

HAVING sobre una agregación.

Palabras clave: `enterprise`, `aggregation`, `having`, `products`

```sql
SELECT id_linea, COUNT(*) AS productos FROM productos GROUP BY id_linea HAVING COUNT(*) >= 4 ORDER BY id_linea
```

{{query:B14 · Líneas con al menos cuatro productos}}

#### B15 · Almacenes con más de 5000 unidades

HAVING SUM sobre el stock.

Palabras clave: `enterprise`, `aggregation`, `having`, `sum`, `inventory`

```sql
SELECT id_almacen, SUM(cantidad) AS unidades FROM existencias GROUP BY id_almacen HAVING SUM(cantidad) > 5000 ORDER BY unidades DESC
```

{{query:B15 · Almacenes con más de 5000 unidades}}

#### B16 · Segmentos con crédito medio alto

HAVING con una agregación que no está en la lista SELECT.

Palabras clave: `enterprise`, `aggregation`, `having`, `customers`

```sql
SELECT segmento FROM clientes GROUP BY segmento HAVING AVG(limite_credito) >= 15000 ORDER BY segmento
```

{{query:B16 · Segmentos con crédito medio alto}}

#### B17 · Estados con al menos veinte ventas

HAVING a través del alias de un COUNT.

Palabras clave: `enterprise`, `aggregation`, `having`, `alias`

```sql
SELECT estado, COUNT(*) AS ventas FROM ventas GROUP BY estado HAVING ventas >= 20 ORDER BY ventas DESC, estado
```

{{query:B17 · Estados con al menos veinte ventas}}

#### B18 · Ventas mensuales

GROUP BY de los siete primeros caracteres de la fecha de venta.

Palabras clave: `enterprise`, `aggregation`, `group-by`, `date`, `sales`

```sql
SELECT SUBSTR(fecha_venta, 1, 7) AS mes, COUNT(*) AS ventas FROM ventas GROUP BY SUBSTR(fecha_venta, 1, 7) ORDER BY mes
```

{{query:B18 · Ventas mensuales}}

#### B19 · Ventas anuales

GROUP BY del año de la venta.

Palabras clave: `enterprise`, `aggregation`, `group-by`, `date`, `sales`

```sql
SELECT SUBSTR(fecha_venta, 1, 4) AS anio, COUNT(*) AS ventas FROM ventas GROUP BY SUBSTR(fecha_venta, 1, 4) ORDER BY anio
```

{{query:B19 · Ventas anuales}}

#### B20 · Ingresos por mes

SUM del importe de línea agrupado por mes.

Palabras clave: `enterprise`, `aggregation`, `sum`, `revenue`, `date`

```sql
SELECT SUBSTR(s.fecha_venta, 1, 7) AS mes, ROUND(SUM(sl.cantidad * sl.precio_unitario * (1 - sl.descuento_pct / 100.0)), 2) AS ingresos FROM ventas AS s INNER JOIN lineas_venta AS sl ON sl.id_venta = s.id_venta GROUP BY SUBSTR(s.fecha_venta, 1, 7) ORDER BY mes
```

{{query:B20 · Ingresos por mes}}

#### B21 · Coste por mes

SUM del importe de línea de compra agrupado por mes.

Palabras clave: `enterprise`, `aggregation`, `sum`, `cost`, `date`

```sql
SELECT SUBSTR(p.fecha_compra, 1, 7) AS mes, ROUND(SUM(pl.cantidad * pl.coste_unitario * (1 - pl.descuento_pct / 100.0)), 2) AS coste FROM compras AS p INNER JOIN lineas_compra AS pl ON pl.id_compra = p.id_compra GROUP BY SUBSTR(p.fecha_compra, 1, 7) ORDER BY mes
```

{{query:B21 · Coste por mes}}

#### B22 · Ingresos y coste por línea

Dos agregaciones sobre dos tablas de hechos unidas.

Palabras clave: `enterprise`, `aggregation`, `sum`, `join`, `revenue`, `cost`

```sql
SELECT l.nombre AS linea, ROUND(SUM(sl.cantidad * sl.precio_unitario * (1 - sl.descuento_pct / 100.0)), 2) AS ingresos, ROUND(SUM(pl.cantidad * pl.coste_unitario * (1 - pl.descuento_pct / 100.0)), 2) AS coste FROM lineas_producto AS l LEFT JOIN productos AS p ON p.id_linea = l.id_linea LEFT JOIN lineas_venta AS sl ON sl.id_producto = p.id_producto LEFT JOIN lineas_compra AS pl ON pl.id_producto = p.id_producto GROUP BY l.nombre ORDER BY l.nombre
```

{{query:B22 · Ingresos y coste por línea}}

#### B23 · Ingresos e IVA por almacén

SUM del importe de línea de venta y del IVA incluido.

Palabras clave: `enterprise`, `aggregation`, `sum`, `tax`, `warehouse`

```sql
SELECT w.nombre AS almacen, ROUND(SUM(sl.cantidad * sl.precio_unitario * (1 - sl.descuento_pct / 100.0)), 2) AS ingresos, ROUND(SUM(sl.cantidad * sl.precio_unitario * (1 - sl.descuento_pct / 100.0) * sl.tipo_iva / 100.0), 2) AS iva FROM almacenes AS w LEFT JOIN ventas AS s ON s.id_almacen = w.id_almacen LEFT JOIN lineas_venta AS sl ON sl.id_venta = s.id_venta GROUP BY w.nombre ORDER BY ingresos DESC, almacen
```

{{query:B23 · Ingresos e IVA por almacén}}

#### B24 · Descuento medio por línea

AVG con ROUND sobre un porcentaje.

Palabras clave: `enterprise`, `aggregation`, `avg`, `discount`, `products`

```sql
SELECT l.nombre AS linea, ROUND(AVG(sl.descuento_pct), 2) AS descuento_medio, COUNT(*) AS lineas FROM lineas_producto AS l INNER JOIN productos AS p ON p.id_linea = l.id_linea INNER JOIN lineas_venta AS sl ON sl.id_producto = p.id_producto GROUP BY l.nombre ORDER BY descuento_medio DESC, linea
```

{{query:B24 · Descuento medio por línea}}

#### B25 · Importe máximo y mínimo de venta

MIN y MAX sobre una expresión calculada.

Palabras clave: `enterprise`, `aggregation`, `min`, `max`, `sale_lines`

```sql
SELECT MIN(cantidad * precio_unitario * (1 - descuento_pct / 100.0)) AS importe_minimo, MAX(cantidad * precio_unitario * (1 - descuento_pct / 100.0)) AS importe_maximo FROM lineas_venta
```

{{query:B25 · Importe máximo y mínimo de venta}}

#### B26 · Agregación global sin filas

Una agregación global sin GROUP BY devuelve una fila aunque la fuente esté vacía.

Palabras clave: `enterprise`, `aggregation`, `empty`, `count`, `sum`

```sql
SELECT COUNT(*) AS numero_filas, SUM(cantidad) AS unidades, AVG(cantidad) AS media, MIN(cantidad) AS minimo, MAX(cantidad) AS maximo FROM existencias WHERE cantidad < 0
```

{{query:B26 · Agregación global sin filas}}

#### B27 · Recuento de productos nunca vendidos

COUNT(*) sobre productos sin línea de venta.

Palabras clave: `enterprise`, `aggregation`, `count`, `anti-join`, `products`

```sql
SELECT COUNT(*) AS nunca_vendidos FROM productos AS p LEFT JOIN lineas_venta AS sl ON sl.id_producto = p.id_producto WHERE sl.id_linea_venta IS NULL
```

{{query:B27 · Recuento de productos nunca vendidos}}

#### B28 · Nombres de producto concatenados

GROUP_CONCAT con un separador personalizado.

Palabras clave: `enterprise`, `aggregation`, `group_concat`, `products`

```sql
SELECT GROUP_CONCAT(nombre SEPARATOR ', ') AS productos FROM productos WHERE id_producto <= 8
```

{{query:B28 · Nombres de producto concatenados}}

#### B29 · Líneas de producto distintas concatenadas

GROUP_CONCAT(DISTINCT …) elimina repeticiones.

Palabras clave: `enterprise`, `aggregation`, `group_concat`, `distinct`

```sql
SELECT GROUP_CONCAT(DISTINCT nombre ORDER BY nombre ASC SEPARATOR ' | ') AS lineas FROM lineas_producto
```

{{query:B29 · Líneas de producto distintas concatenadas}}

#### B30 · Cinco proveedores en una línea

GROUP_CONCAT con TOP limita los valores.

Palabras clave: `enterprise`, `aggregation`, `group_concat`, `top`

```sql
SELECT GROUP_CONCAT(nombre TOP 5 ORDER BY nombre ASC SEPARATOR '; ') AS proveedores FROM proveedores
```

{{query:B30 · Cinco proveedores en una línea}}

#### B31 · Nombres de cliente ordenados dentro del grupo

GROUP_CONCAT con ORDER BY y separador.

Palabras clave: `enterprise`, `aggregation`, `group_concat`, `order`

```sql
SELECT segmento, GROUP_CONCAT(nombre ORDER BY nombre ASC SEPARATOR ' · ') AS clientes FROM clientes GROUP BY segmento ORDER BY segmento
```

{{query:B31 · Nombres de cliente ordenados dentro del grupo}}

#### B32 · Precios de producto de mayor a menor

GROUP_CONCAT con orden DESC.

Palabras clave: `enterprise`, `aggregation`, `group_concat`, `order`

```sql
SELECT GROUP_CONCAT(precio_unitario ORDER BY precio_unitario DESC SEPARATOR '/') AS precios FROM productos WHERE id_producto <= 10
```

{{query:B32 · Precios de producto de mayor a menor}}

#### B33 · Los teléfonos ignoran los nulos

GROUP_CONCAT omite los valores nulos.

Palabras clave: `enterprise`, `aggregation`, `group_concat`, `null`

```sql
SELECT GROUP_CONCAT(telefono SEPARATOR ' | ') AS telefonos FROM proveedores
```

{{query:B33 · Los teléfonos ignoran los nulos}}

#### B34 · Dos clientes distintos por segmento

GROUP_CONCAT con DISTINCT y TOP a la vez.

Palabras clave: `enterprise`, `aggregation`, `group_concat`, `distinct`, `top`

```sql
SELECT segmento, GROUP_CONCAT(DISTINCT nombre TOP 2 ORDER BY nombre ASC SEPARATOR '; ') AS clientes FROM clientes GROUP BY segmento ORDER BY segmento
```

{{query:B34 · Dos clientes distintos por segmento}}

#### B35 · Peso medio ignorando nulos

AVG ignora los valores nulos y divide entre los no nulos.

Palabras clave: `enterprise`, `aggregation`, `avg`, `null`

```sql
SELECT COUNT(*) AS productos, COUNT(peso_kg) AS con_peso, ROUND(AVG(peso_kg), 3) AS peso_medio, ROUND(SUM(peso_kg), 3) AS peso_total FROM productos
```

{{query:B35 · Peso medio ignorando nulos}}

#### B36 · Primer y último proveedor alfabético

MIN y MAX sobre texto usan la colación binaria.

Palabras clave: `enterprise`, `aggregation`, `min`, `max`, `text`

```sql
SELECT MIN(nombre) AS primer_nombre, MAX(nombre) AS ultimo_nombre, COUNT(*) AS proveedores FROM proveedores
```

{{query:B36 · Primer y último proveedor alfabético}}

#### B37 · Ingresos mensuales con media redondeada

Varias agregaciones sobre la misma expresión agrupada.

Palabras clave: `enterprise`, `aggregation`, `avg`, `sum`, `round`

```sql
SELECT SUBSTR(s.fecha_venta, 1, 7) AS mes, COUNT(*) AS ventas, ROUND(SUM(sl.cantidad * sl.precio_unitario), 2) AS bruto, ROUND(AVG(sl.cantidad * sl.precio_unitario), 2) AS media FROM ventas AS s INNER JOIN lineas_venta AS sl ON sl.id_venta = s.id_venta GROUP BY SUBSTR(s.fecha_venta, 1, 7) ORDER BY mes
```

{{query:B37 · Ingresos mensuales con media redondeada}}

#### B38 · Líneas con ventas superiores a 10000

GROUP BY con HAVING sobre un SUM calculado.

Palabras clave: `enterprise`, `aggregation`, `having`, `revenue`, `products`

```sql
SELECT l.nombre AS linea, ROUND(SUM(sl.cantidad * sl.precio_unitario * (1 - sl.descuento_pct / 100.0)), 2) AS ingresos FROM lineas_producto AS l INNER JOIN productos AS p ON p.id_linea = l.id_linea INNER JOIN lineas_venta AS sl ON sl.id_producto = p.id_producto GROUP BY l.nombre HAVING SUM(sl.cantidad * sl.precio_unitario) > 10000 ORDER BY ingresos DESC
```

{{query:B38 · Líneas con ventas superiores a 10000}}

#### B39 · Pedidos por prioridad y estado

GROUP BY de dos columnas categóricas con HAVING.

Palabras clave: `enterprise`, `aggregation`, `group-by`, `having`, `customer_orders`

```sql
SELECT prioridad, estado, COUNT(*) AS pedidos FROM pedidos_clientes GROUP BY prioridad, estado HAVING COUNT(*) >= 2 ORDER BY prioridad, estado
```

{{query:B39 · Pedidos por prioridad y estado}}

#### B40 · Stock por almacén con COUNT y SUM

LEFT JOIN conserva los almacenes sin filas de stock.

Palabras clave: `enterprise`, `aggregation`, `left-join`, `inventory`, `count`

```sql
SELECT w.id_almacen, w.nombre AS almacen, COUNT(i.id_existencia) AS productos, SUM(i.cantidad) AS unidades FROM almacenes AS w LEFT JOIN existencias AS i ON i.id_almacen = w.id_almacen GROUP BY w.id_almacen, w.nombre ORDER BY w.id_almacen
```

{{query:B40 · Stock por almacén con COUNT y SUM}}

#### B41 · Clientes distintos por mes

COUNT(DISTINCT …) dentro de una consulta agrupada.

Palabras clave: `enterprise`, `aggregation`, `count`, `distinct`, `date`

```sql
SELECT SUBSTR(fecha_venta, 1, 7) AS mes, COUNT(*) AS ventas, COUNT(DISTINCT id_cliente) AS clientes FROM ventas GROUP BY SUBSTR(fecha_venta, 1, 7) ORDER BY mes
```

{{query:B41 · Clientes distintos por mes}}

#### B42 · Agregación de un CASE

SUM(CASE WHEN …) cuenta un subconjunto con una expresión condicional.

Palabras clave: `enterprise`, `aggregation`, `case`, `sum`, `sales`

```sql
SELECT COUNT(*) AS ventas, SUM(CASE WHEN estado = 'completado' THEN 1 ELSE 0 END) AS completado, SUM(CASE WHEN estado = 'cancelado' THEN 1 ELSE 0 END) AS cancelado FROM ventas
```

{{query:B42 · Agregación de un CASE}}

#### B43 · COUNT de una expresión condicional

COUNT(CASE WHEN … THEN 1 END) cuenta solo las filas que coinciden.

Palabras clave: `enterprise`, `aggregation`, `case`, `count`, `sales`

```sql
SELECT COUNT(*) AS ventas, COUNT(CASE WHEN metodo_pago = 'tarjeta' THEN 1 END) AS ventas_tarjeta, COUNT(CASE WHEN metodo_pago = 'transferencia' THEN 1 END) AS ventas_transferencia FROM ventas
```

{{query:B43 · COUNT de una expresión condicional}}

#### B44 · Valor medio del pedido

SUM dividido entre COUNT(DISTINCT …) da una media por pedido.

Palabras clave: `enterprise`, `aggregation`, `avg`, `sale_lines`, `orders`

```sql
SELECT COUNT(DISTINCT id_venta) AS ventas, COUNT(*) AS lineas, ROUND(SUM(cantidad * precio_unitario * (1 - descuento_pct / 100.0)), 2) AS ingresos, ROUND(SUM(cantidad * precio_unitario * (1 - descuento_pct / 100.0)) / COUNT(DISTINCT id_venta), 2) AS venta_media FROM lineas_venta
```

{{query:B44 · Valor medio del pedido}}

#### B45 · Productos por almacén

COUNT y COUNT(DISTINCT) sobre existencias.

Palabras clave: `enterprise`, `aggregation`, `inventory`, `count`, `distinct`

```sql
SELECT id_almacen, COUNT(*) AS numero_filas, COUNT(DISTINCT id_producto) AS productos, SUM(cantidad) AS unidades FROM existencias GROUP BY id_almacen ORDER BY id_almacen
```

{{query:B45 · Productos por almacén}}

### C · Reuniones

#### C01 · Productos con su línea

INNER JOIN entre productos y líneas de producto.

Palabras clave: `enterprise`, `joins`, `inner-join`, `products`

```sql
SELECT p.id_producto, p.nombre AS producto, l.nombre AS linea FROM productos AS p INNER JOIN lineas_producto AS l ON l.id_linea = p.id_linea ORDER BY p.id_producto LIMIT 10
```

{{query:C01 · Productos con su línea}}

#### C02 · Proveedores con ciudad y país

Reunión de tres tablas a través de ciudades y países.

Palabras clave: `enterprise`, `joins`, `inner-join`, `suppliers`, `cities`, `countries`

```sql
SELECT s.id_proveedor, s.nombre AS proveedor, c.nombre AS ciudad, co.nombre AS pais FROM proveedores AS s INNER JOIN ciudades AS c ON c.id_ciudad = s.id_ciudad INNER JOIN paises AS co ON co.id_pais = c.id_pais ORDER BY s.id_proveedor LIMIT 10
```

{{query:C02 · Proveedores con ciudad y país}}

#### C03 · Clientes con ciudad y país

Reunión de tres tablas para la dirección del cliente.

Palabras clave: `enterprise`, `joins`, `inner-join`, `customers`, `cities`, `countries`

```sql
SELECT cu.id_cliente, cu.nombre AS cliente, ci.nombre AS ciudad, co.nombre AS pais FROM clientes AS cu INNER JOIN ciudades AS ci ON ci.id_ciudad = cu.id_ciudad INNER JOIN paises AS co ON co.id_pais = ci.id_pais ORDER BY cu.id_cliente LIMIT 10
```

{{query:C03 · Clientes con ciudad y país}}

#### C04 · Almacenes con responsable y ciudad

Une almacenes con empleados y ciudades.

Palabras clave: `enterprise`, `joins`, `inner-join`, `warehouses`, `employees`

```sql
SELECT w.id_almacen, w.nombre AS almacen, e.nombre AS responsable, c.nombre AS ciudad FROM almacenes AS w INNER JOIN empleados AS e ON e.id_empleado = w.id_responsable INNER JOIN ciudades AS c ON c.id_ciudad = w.id_ciudad ORDER BY w.id_almacen
```

{{query:C04 · Almacenes con responsable y ciudad}}

#### C05 · Pedidos a proveedor con proveedor

Une pedidos a proveedor con su proveedor y almacén de destino.

Palabras clave: `enterprise`, `joins`, `inner-join`, `supplier_orders`

```sql
SELECT so.id_pedido_proveedor, so.numero_pedido, s.nombre AS proveedor, w.nombre AS almacen, so.estado FROM pedidos_proveedores AS so INNER JOIN proveedores AS s ON s.id_proveedor = so.id_proveedor INNER JOIN almacenes AS w ON w.id_almacen = so.id_almacen ORDER BY so.id_pedido_proveedor LIMIT 10
```

{{query:C05 · Pedidos a proveedor con proveedor}}

#### C06 · Líneas de pedido a proveedor con producto

Une las líneas del pedido al catálogo de productos.

Palabras clave: `enterprise`, `joins`, `inner-join`, `supplier_order_lines`, `products`

```sql
SELECT sol.id_linea_pedido_proveedor, so.numero_pedido, p.nombre AS producto, sol.cantidad, sol.coste_unitario FROM lineas_pedido_proveedor AS sol INNER JOIN pedidos_proveedores AS so ON so.id_pedido_proveedor = sol.id_pedido_proveedor INNER JOIN productos AS p ON p.id_producto = sol.id_producto ORDER BY sol.id_linea_pedido_proveedor LIMIT 10
```

{{query:C06 · Líneas de pedido a proveedor con producto}}

#### C07 · Compras con proveedor y almacén

Une compras con proveedores y almacenes.

Palabras clave: `enterprise`, `joins`, `inner-join`, `purchases`

```sql
SELECT pu.id_compra, pu.numero_compra, s.nombre AS proveedor, w.nombre AS almacen, pu.estado FROM compras AS pu INNER JOIN proveedores AS s ON s.id_proveedor = pu.id_proveedor INNER JOIN almacenes AS w ON w.id_almacen = pu.id_almacen ORDER BY pu.id_compra LIMIT 10
```

{{query:C07 · Compras con proveedor y almacén}}

#### C08 · Líneas de compra con producto y compra

Une líneas de compra con su cabecera y producto.

Palabras clave: `enterprise`, `joins`, `inner-join`, `purchase_lines`, `products`

```sql
SELECT pl.id_linea_compra, pu.numero_compra, p.nombre AS producto, pl.cantidad, pl.coste_unitario FROM lineas_compra AS pl INNER JOIN compras AS pu ON pu.id_compra = pl.id_compra INNER JOIN productos AS p ON p.id_producto = pl.id_producto ORDER BY pl.id_linea_compra LIMIT 10
```

{{query:C08 · Líneas de compra con producto y compra}}

#### C09 · Pedidos de cliente con cliente

Une pedidos de cliente con el cliente y el almacén.

Palabras clave: `enterprise`, `joins`, `inner-join`, `customer_orders`

```sql
SELECT co.id_pedido_cliente, co.numero_pedido, c.nombre AS cliente, w.nombre AS almacen, co.estado, co.prioridad FROM pedidos_clientes AS co INNER JOIN clientes AS c ON c.id_cliente = co.id_cliente INNER JOIN almacenes AS w ON w.id_almacen = co.id_almacen ORDER BY co.id_pedido_cliente LIMIT 10
```

{{query:C09 · Pedidos de cliente con cliente}}

#### C10 · Líneas de pedido de cliente con producto

Une líneas de pedido de cliente con productos.

Palabras clave: `enterprise`, `joins`, `inner-join`, `customer_order_lines`, `products`

```sql
SELECT col.id_linea_pedido_cliente, co.numero_pedido, p.nombre AS producto, col.cantidad, col.precio_unitario FROM lineas_pedido_cliente AS col INNER JOIN pedidos_clientes AS co ON co.id_pedido_cliente = col.id_pedido_cliente INNER JOIN productos AS p ON p.id_producto = col.id_producto ORDER BY col.id_linea_pedido_cliente LIMIT 10
```

{{query:C10 · Líneas de pedido de cliente con producto}}

#### C11 · Ventas con cliente

Une ventas con clientes y almacenes.

Palabras clave: `enterprise`, `joins`, `inner-join`, `sales`

```sql
SELECT s.id_venta, s.numero_venta, c.nombre AS cliente, w.nombre AS almacen, s.estado FROM ventas AS s INNER JOIN clientes AS c ON c.id_cliente = s.id_cliente INNER JOIN almacenes AS w ON w.id_almacen = s.id_almacen ORDER BY s.id_venta LIMIT 10
```

{{query:C11 · Ventas con cliente}}

#### C12 · Líneas de venta con producto y venta

Une líneas de venta con su cabecera y producto.

Palabras clave: `enterprise`, `joins`, `inner-join`, `sale_lines`, `products`

```sql
SELECT sl.id_linea_venta, s.numero_venta, p.nombre AS producto, sl.cantidad, sl.precio_unitario FROM lineas_venta AS sl INNER JOIN ventas AS s ON s.id_venta = sl.id_venta INNER JOIN productos AS p ON p.id_producto = sl.id_producto ORDER BY sl.id_linea_venta LIMIT 10
```

{{query:C12 · Líneas de venta con producto y venta}}

#### C13 · Facturas con venta y cliente

Une facturas con su venta y su cliente.

Palabras clave: `enterprise`, `joins`, `inner-join`, `invoices`

```sql
SELECT i.id_factura, i.numero_factura, s.numero_venta, c.nombre AS cliente, i.estado FROM facturas AS i INNER JOIN ventas AS s ON s.id_venta = i.id_venta INNER JOIN clientes AS c ON c.id_cliente = s.id_cliente ORDER BY i.id_factura LIMIT 10
```

{{query:C13 · Facturas con venta y cliente}}

#### C14 · Líneas de factura con producto

Une líneas de factura a través de la línea de venta facturada hasta el producto.

Palabras clave: `enterprise`, `joins`, `inner-join`, `invoice_lines`, `sale_lines`, `products`

```sql
SELECT il.id_linea_factura, i.numero_factura, p.nombre AS producto, sl.cantidad, sl.precio_unitario FROM lineas_factura AS il INNER JOIN facturas AS i ON i.id_factura = il.id_factura INNER JOIN lineas_venta AS sl ON sl.id_linea_venta = il.id_linea_venta INNER JOIN productos AS p ON p.id_producto = sl.id_producto ORDER BY il.id_linea_factura LIMIT 10
```

{{query:C14 · Líneas de factura con producto}}

#### C15 · Albaranes con venta y cliente

Une albaranes con su venta y su cliente.

Palabras clave: `enterprise`, `joins`, `inner-join`, `delivery_notes`

```sql
SELECT dn.id_albaran, dn.numero_albaran, s.numero_venta, c.nombre AS cliente, dn.estado FROM albaranes AS dn INNER JOIN ventas AS s ON s.id_venta = dn.id_venta INNER JOIN clientes AS c ON c.id_cliente = s.id_cliente ORDER BY dn.id_albaran LIMIT 10
```

{{query:C15 · Albaranes con venta y cliente}}

#### C16 · Productos entregados

Une líneas de albarán con productos y cabeceras de entrega.

Palabras clave: `enterprise`, `joins`, `inner-join`, `delivery_note_lines`, `products`

```sql
SELECT dnl.id_linea_albaran, dn.numero_albaran, p.nombre AS producto, dnl.cantidad_entregada FROM lineas_albaran AS dnl INNER JOIN albaranes AS dn ON dn.id_albaran = dnl.id_albaran INNER JOIN lineas_venta AS sl ON sl.id_linea_venta = dnl.id_linea_venta INNER JOIN productos AS p ON p.id_producto = sl.id_producto ORDER BY dnl.id_linea_albaran LIMIT 10
```

{{query:C16 · Productos entregados}}

#### C17 · Pagos con facturas

Une pagos con facturas y clientes.

Palabras clave: `enterprise`, `joins`, `inner-join`, `payments`, `invoices`

```sql
SELECT pa.id_pago, i.numero_factura, c.nombre AS cliente, pa.importe, pa.metodo FROM pagos AS pa INNER JOIN facturas AS i ON i.id_factura = pa.id_factura INNER JOIN ventas AS s ON s.id_venta = i.id_venta INNER JOIN clientes AS c ON c.id_cliente = s.id_cliente ORDER BY pa.id_pago LIMIT 10
```

{{query:C17 · Pagos con facturas}}

#### C18 · Existencias con almacén y producto

Une filas de existencias con ambas dimensiones.

Palabras clave: `enterprise`, `joins`, `inner-join`, `inventory`

```sql
SELECT i.id_existencia, w.nombre AS almacen, p.nombre AS producto, i.cantidad, i.nivel_reposicion FROM existencias AS i INNER JOIN almacenes AS w ON w.id_almacen = i.id_almacen INNER JOIN productos AS p ON p.id_producto = i.id_producto ORDER BY i.id_existencia LIMIT 10
```

{{query:C18 · Existencias con almacén y producto}}

#### C19 · Catálogo de proveedores con nombres

Une productos_proveedor con proveedores y productos.

Palabras clave: `enterprise`, `joins`, `inner-join`, `supplier_products`

```sql
SELECT sp.id_producto_proveedor, s.nombre AS proveedor, p.nombre AS producto, sp.ultimo_precio, sp.dias_entrega FROM productos_proveedor AS sp INNER JOIN proveedores AS s ON s.id_proveedor = sp.id_proveedor INNER JOIN productos AS p ON p.id_producto = sp.id_producto ORDER BY sp.id_producto_proveedor LIMIT 10
```

{{query:C19 · Catálogo de proveedores con nombres}}

#### C20 · Almacenes y responsables

Une almacenes con su responsable.

Palabras clave: `enterprise`, `joins`, `inner-join`, `warehouses`, `employees`

```sql
SELECT w.nombre AS almacen, e.nombre AS responsable, e.puesto FROM almacenes AS w INNER JOIN empleados AS e ON e.id_empleado = w.id_responsable ORDER BY w.id_almacen
```

{{query:C20 · Almacenes y responsables}}

#### C21 · Clientes sin pedidos

LEFT JOIN más IS NULL encuentra clientes sin pedido.

Palabras clave: `enterprise`, `joins`, `left-join`, `anti-join`, `customers`

```sql
SELECT c.id_cliente, c.nombre FROM clientes AS c LEFT JOIN pedidos_clientes AS co ON co.id_cliente = c.id_cliente WHERE co.id_pedido_cliente IS NULL ORDER BY c.id_cliente
```

{{query:C21 · Clientes sin pedidos}}

#### C22 · Proveedores sin compras

LEFT JOIN más IS NULL encuentra proveedores sin compra.

Palabras clave: `enterprise`, `joins`, `left-join`, `anti-join`, `suppliers`

```sql
SELECT s.id_proveedor, s.nombre FROM proveedores AS s LEFT JOIN compras AS pu ON pu.id_proveedor = s.id_proveedor WHERE pu.id_compra IS NULL ORDER BY s.id_proveedor
```

{{query:C22 · Proveedores sin compras}}

#### C23 · Productos nunca vendidos

LEFT JOIN más IS NULL encuentra productos sin línea de venta.

Palabras clave: `enterprise`, `joins`, `left-join`, `anti-join`, `products`

```sql
SELECT p.id_producto, p.nombre FROM productos AS p LEFT JOIN lineas_venta AS sl ON sl.id_producto = p.id_producto WHERE sl.id_linea_venta IS NULL ORDER BY p.id_producto
```

{{query:C23 · Productos nunca vendidos}}

#### C24 · Almacenes sin existencias

LEFT JOIN más IS NULL encuentra almacenes sin fila de existencias.

Palabras clave: `enterprise`, `joins`, `left-join`, `anti-join`, `warehouses`

```sql
SELECT w.id_almacen, w.nombre FROM almacenes AS w LEFT JOIN existencias AS i ON i.id_almacen = w.id_almacen WHERE i.id_existencia IS NULL ORDER BY w.id_almacen
```

{{query:C24 · Almacenes sin existencias}}

#### C25 · Reunión derecha: proveedores con compras

RIGHT JOIN conserva cada compra y empareja el proveedor.

Palabras clave: `enterprise`, `joins`, `right-join`, `suppliers`, `purchases`

```sql
SELECT s.nombre AS proveedor, pu.numero_compra FROM compras AS pu RIGHT JOIN proveedores AS s ON s.id_proveedor = pu.id_proveedor ORDER BY pu.id_compra LIMIT 10
```

{{query:C25 · Reunión derecha: proveedores con compras}}

#### C26 · Reunión externa izquierda: todos los productos con ventas

LEFT OUTER JOIN conserva productos sin línea de venta.

Palabras clave: `enterprise`, `joins`, `left-join`, `products`, `sale_lines`

```sql
SELECT p.id_producto, p.nombre, sl.id_linea_venta FROM productos AS p LEFT OUTER JOIN lineas_venta AS sl ON sl.id_producto = p.id_producto ORDER BY p.id_producto, sl.id_linea_venta LIMIT 12
```

{{query:C26 · Reunión externa izquierda: todos los productos con ventas}}

#### C27 · Reunión externa derecha: todos los proveedores con pedidos

RIGHT OUTER JOIN conserva proveedores sin pedido.

Palabras clave: `enterprise`, `joins`, `right-join`, `suppliers`, `supplier_orders`

```sql
SELECT so.numero_pedido, s.nombre AS proveedor FROM pedidos_proveedores AS so RIGHT OUTER JOIN proveedores AS s ON s.id_proveedor = so.id_proveedor ORDER BY s.id_proveedor, so.id_pedido_proveedor LIMIT 12
```

{{query:C27 · Reunión externa derecha: todos los proveedores con pedidos}}

#### C28 · Antijoin: productos sin proveedor

LEFT JOIN más IS NULL sobre el catálogo de proveedores.

Palabras clave: `enterprise`, `joins`, `anti-join`, `products`, `supplier_products`

```sql
SELECT p.id_producto, p.nombre FROM productos AS p LEFT JOIN productos_proveedor AS sp ON sp.id_producto = p.id_producto WHERE sp.id_producto_proveedor IS NULL ORDER BY p.id_producto
```

{{query:C28 · Antijoin: productos sin proveedor}}

#### C29 · Reunión implícita con comas

Varias tablas separadas por comas con la condición de reunión en WHERE.

Palabras clave: `enterprise`, `joins`, `comma-join`, `products`, `product_lines`

```sql
SELECT p.id_producto, p.nombre, l.nombre AS linea FROM productos AS p, lineas_producto AS l WHERE l.id_linea = p.id_linea ORDER BY p.id_producto LIMIT 10
```

{{query:C29 · Reunión implícita con comas}}

#### C30 · Reunión de tres tablas con filtro

Productos, líneas y ventas unidos y filtrados por línea.

Palabras clave: `enterprise`, `joins`, `inner-join`, `filter`

```sql
SELECT p.nombre AS producto, l.nombre AS linea, sl.cantidad, sl.precio_unitario FROM productos AS p INNER JOIN lineas_producto AS l ON l.id_linea = p.id_linea INNER JOIN lineas_venta AS sl ON sl.id_producto = p.id_producto WHERE l.id_linea = 1 ORDER BY p.id_producto, sl.id_linea_venta LIMIT 10
```

{{query:C30 · Reunión de tres tablas con filtro}}

#### C31 · Reunión de cuatro tablas

Ventas, clientes, almacenes y líneas de venta.

Palabras clave: `enterprise`, `joins`, `inner-join`, `four-tables`

```sql
SELECT s.id_venta, c.nombre AS cliente, w.nombre AS almacen, p.nombre AS producto, sl.cantidad FROM ventas AS s INNER JOIN clientes AS c ON c.id_cliente = s.id_cliente INNER JOIN almacenes AS w ON w.id_almacen = s.id_almacen INNER JOIN lineas_venta AS sl ON sl.id_venta = s.id_venta INNER JOIN productos AS p ON p.id_producto = sl.id_producto ORDER BY s.id_venta, sl.id_linea_venta LIMIT 10
```

{{query:C31 · Reunión de cuatro tablas}}

#### C32 · Reunión de cinco tablas

Añade la línea de producto a la reunión de cuatro tablas.

Palabras clave: `enterprise`, `joins`, `inner-join`, `five-tables`

```sql
SELECT l.nombre AS linea, p.nombre AS producto, s.numero_venta, c.nombre AS cliente, w.nombre AS almacen FROM lineas_venta AS sl INNER JOIN productos AS p ON p.id_producto = sl.id_producto INNER JOIN lineas_producto AS l ON l.id_linea = p.id_linea INNER JOIN ventas AS s ON s.id_venta = sl.id_venta INNER JOIN clientes AS c ON c.id_cliente = s.id_cliente INNER JOIN almacenes AS w ON w.id_almacen = s.id_almacen ORDER BY s.id_venta, sl.id_linea_venta LIMIT 10
```

{{query:C32 · Reunión de cinco tablas}}

#### C33 · Auto-reunión: productos de la misma línea

Una tabla unida consigo misma con una desigualdad para evitar duplicados.

Palabras clave: `enterprise`, `joins`, `self-join`, `products`

```sql
SELECT a.nombre AS producto_a, b.nombre AS producto_b, a.id_linea FROM productos AS a INNER JOIN productos AS b ON b.id_linea = a.id_linea AND b.id_producto > a.id_producto WHERE a.id_linea = 1 ORDER BY a.id_producto, b.id_producto LIMIT 10
```

{{query:C33 · Auto-reunión: productos de la misma línea}}

#### C34 · Auto-reunión: clientes en la misma ciudad

Parejas de clientes que comparten ciudad.

Palabras clave: `enterprise`, `joins`, `self-join`, `customers`

```sql
SELECT a.nombre AS cliente_a, b.nombre AS cliente_b, ci.nombre AS ciudad FROM clientes AS a INNER JOIN clientes AS b ON b.id_ciudad = a.id_ciudad AND b.id_cliente > a.id_cliente INNER JOIN ciudades AS ci ON ci.id_ciudad = a.id_ciudad ORDER BY a.id_cliente, b.id_cliente LIMIT 10
```

{{query:C34 · Auto-reunión: clientes en la misma ciudad}}

#### C35 · Auto-reunión: empleados con el mismo puesto

Parejas de empleados que comparten puesto.

Palabras clave: `enterprise`, `joins`, `self-join`, `employees`

```sql
SELECT a.nombre AS empleado_a, b.nombre AS empleado_b, a.puesto FROM empleados AS a INNER JOIN empleados AS b ON b.puesto = a.puesto AND b.id_empleado > a.id_empleado ORDER BY a.id_empleado, b.id_empleado LIMIT 10
```

{{query:C35 · Auto-reunión: empleados con el mismo puesto}}

#### C36 · Reunir una tabla derivada

Una subconsulta agrupada en FROM unida al catálogo de productos.

Palabras clave: `enterprise`, `joins`, `derived-table`, `subquery`, `aggregation`

```sql
SELECT l.nombre AS linea, t.productos, t.precio_medio FROM lineas_producto AS l INNER JOIN (SELECT id_linea, COUNT(*) AS productos, ROUND(AVG(precio_unitario), 2) AS precio_medio FROM productos GROUP BY id_linea) AS t ON t.id_linea = l.id_linea ORDER BY l.id_linea
```

{{query:C36 · Reunir una tabla derivada}}

#### C37 · Reunir una tabla VALUES

Una tabla derivada VALUES con rangos unida a productos.

Palabras clave: `enterprise`, `joins`, `values`, `derived-table`

```sql
SELECT b.etiqueta, COUNT(*) AS productos FROM (VALUES ('Bajo', 0, 50), ('Medio', 50, 150), ('Alto', 150, 1000)) AS b (etiqueta, lo, hi) INNER JOIN productos AS p ON p.precio_unitario >= b.lo AND p.precio_unitario < b.hi GROUP BY b.etiqueta ORDER BY b.etiqueta
```

{{query:C37 · Reunir una tabla VALUES}}

#### C38 · Reunir una vista

Una consulta guardada como vista se lee desde otra consulta.

Palabras clave: `enterprise`, `joins`, `view`, `query-as-table`

```sql
SELECT v.linea, v.productos FROM [G01 · Ingresos por línea de producto] AS v WHERE v.productos >= 4 ORDER BY v.linea
```

{{query:C38 · Reunir una vista}}

#### C39 · Reunir un script como tabla

Un script de JavaScript se lee como tabla y se une a las líneas de producto.

Palabras clave: `enterprise`, `joins`, `script`, `script-as-table`

```sql
SELECT l.nombre AS linea, s.productos FROM lineas_producto AS l INNER JOIN [Productos por línea (script)] AS s ON s.id_linea = l.id_linea ORDER BY l.id_linea
```

{{query:C39 · Reunir un script como tabla}}

#### C40 · La misma tabla dos veces

La misma vista dos veces con dos alias.

Palabras clave: `enterprise`, `joins`, `view`, `self-join`

```sql
SELECT a.linea AS linea_a, b.linea AS linea_b, a.productos FROM [G01 · Ingresos por línea de producto] AS a INNER JOIN [G01 · Ingresos por línea de producto] AS b ON b.productos = a.productos AND b.linea > a.linea ORDER BY a.linea, b.linea
```

{{query:C40 · La misma tabla dos veces}}

#### C41 · Reunión con dos condiciones ON

La cláusula ON combina dos igualdades.

Palabras clave: `enterprise`, `joins`, `inner-join`, `on`

```sql
SELECT so.numero_pedido, sol.id_producto, sol.cantidad FROM pedidos_proveedores AS so INNER JOIN lineas_pedido_proveedor AS sol ON sol.id_pedido_proveedor = so.id_pedido_proveedor AND sol.cantidad > 100 ORDER BY so.id_pedido_proveedor, sol.id_linea_pedido_proveedor LIMIT 10
```

{{query:C41 · Reunión con dos condiciones ON}}

#### C42 · Reunión con una desigualdad

La condición ON es una desigualdad entre precios.

Palabras clave: `enterprise`, `joins`, `inner-join`, `inequality`

```sql
SELECT a.nombre AS mas_barato, b.nombre AS mas_caro, a.precio_unitario, b.precio_unitario FROM productos AS a INNER JOIN productos AS b ON b.precio_unitario > a.precio_unitario * 4 WHERE a.id_producto <= 5 ORDER BY a.id_producto, b.id_producto LIMIT 10
```

{{query:C42 · Reunión con una desigualdad}}

#### C43 · Reunión con OR

La condición ON contiene OR.

Palabras clave: `enterprise`, `joins`, `inner-join`, `or`

```sql
SELECT p.nombre AS producto, w.nombre AS almacen FROM existencias AS i INNER JOIN productos AS p ON p.id_producto = i.id_producto INNER JOIN almacenes AS w ON w.id_almacen = i.id_almacen AND (w.id_almacen = 1 OR w.id_almacen = 2) WHERE i.cantidad > 0 ORDER BY p.id_producto, w.id_almacen LIMIT 10
```

{{query:C43 · Reunión con OR}}

#### C44 · Precedencia de coma y JOIN

El JOIN se resuelve antes que la referencia con coma.

Palabras clave: `enterprise`, `joins`, `comma-join`, `precedence`

```sql
SELECT l.nombre AS linea, p.nombre AS producto, sl.id_linea_venta FROM lineas_producto AS l, productos AS p LEFT JOIN lineas_venta AS sl ON sl.id_producto = p.id_producto WHERE l.id_linea = p.id_linea AND l.id_linea = 1 ORDER BY p.id_producto, sl.id_linea_venta LIMIT 12
```

{{query:C44 · Precedencia de coma y JOIN}}

#### C45 · Producto cartesiano

Dos tablas sin condición de reunión producen todas las combinaciones.

Palabras clave: `enterprise`, `joins`, `cross-join`, `cartesian`

```sql
SELECT l.nombre AS linea, w.nombre AS almacen FROM lineas_producto AS l, almacenes AS w ORDER BY l.id_linea, w.id_almacen LIMIT 8
```

{{query:C45 · Producto cartesiano}}

#### C46 · Compras sin pedido de origen

LEFT JOIN conserva la clave externa opcional y filtra el lado ausente.

Palabras clave: `enterprise`, `joins`, `left-join`, `null`, `purchases`

```sql
SELECT pu.id_compra, pu.numero_compra, so.numero_pedido FROM compras AS pu LEFT JOIN pedidos_proveedores AS so ON so.id_pedido_proveedor = pu.id_pedido_proveedor WHERE pu.id_pedido_proveedor IS NULL ORDER BY pu.id_compra LIMIT 8
```

{{query:C46 · Compras sin pedido de origen}}

#### C47 · Ventas por almacén con HAVING

LEFT JOIN, GROUP BY y HAVING en una consulta.

Palabras clave: `enterprise`, `joins`, `left-join`, `having`, `warehouses`

```sql
SELECT w.nombre AS almacen, COUNT(s.id_venta) AS ventas FROM almacenes AS w LEFT JOIN ventas AS s ON s.id_almacen = w.id_almacen GROUP BY w.nombre HAVING COUNT(s.id_venta) >= 10 ORDER BY ventas DESC, almacen
```

{{query:C47 · Ventas por almacén con HAVING}}

#### C48 · Alias de tabla entre corchetes

Se usa un alias entre corchetes para una palabra reservada.

Palabras clave: `enterprise`, `joins`, `lexer`, `alias`, `brackets`

```sql
SELECT [pedido].numero_pedido, [pedido].estado FROM pedidos_proveedores AS [pedido] ORDER BY [pedido].id_pedido_proveedor LIMIT 8
```

{{query:C48 · Alias de tabla entre corchetes}}

### D · Subconsultas

#### D01 · Precio máximo como subconsulta escalar

Una subconsulta escalar en la lista SELECT.

Palabras clave: `enterprise`, `subqueries`, `scalar`, `select`

```sql
SELECT id_producto, nombre, precio_unitario, (SELECT MAX(precio_unitario) FROM productos) AS precio_maximo FROM productos ORDER BY precio_unitario DESC LIMIT 8
```

{{query:D01 · Precio máximo como subconsulta escalar}}

#### D02 · Productos por encima del precio medio

Una subconsulta escalar en WHERE.

Palabras clave: `enterprise`, `subqueries`, `scalar`, `where`

```sql
SELECT id_producto, nombre, precio_unitario FROM productos WHERE precio_unitario > (SELECT AVG(precio_unitario) FROM productos) ORDER BY precio_unitario DESC
```

{{query:D02 · Productos por encima del precio medio}}

#### D03 · Pedidos por cliente (correlacionada)

Una subconsulta escalar correlacionada se ejecuta para cada cliente.

Palabras clave: `enterprise`, `subqueries`, `correlated`, `select`

```sql
SELECT c.id_cliente, c.nombre, (SELECT COUNT(*) FROM pedidos_clientes AS co WHERE co.id_cliente = c.id_cliente) AS pedidos FROM clientes AS c ORDER BY pedidos DESC, c.id_cliente LIMIT 10
```

{{query:D03 · Pedidos por cliente (correlacionada)}}

#### D04 · Clientes con pedidos (IN)

IN con una subconsulta.

Palabras clave: `enterprise`, `subqueries`, `in`

```sql
SELECT id_cliente, nombre FROM clientes WHERE id_cliente IN (SELECT id_cliente FROM pedidos_clientes) ORDER BY id_cliente
```

{{query:D04 · Clientes con pedidos (IN)}}

#### D05 · Clientes sin pedidos (NOT IN)

NOT IN con una subconsulta que no tiene nulos.

Palabras clave: `enterprise`, `subqueries`, `not-in`

```sql
SELECT id_cliente, nombre FROM clientes WHERE id_cliente NOT IN (SELECT id_cliente FROM pedidos_clientes) ORDER BY id_cliente
```

{{query:D05 · Clientes sin pedidos (NOT IN)}}

#### D06 · La trampa de nulos de NOT IN

Cuando la subconsulta contiene nulos, NOT IN no devuelve filas.

Palabras clave: `enterprise`, `subqueries`, `not-in`, `null`, `empty`

```sql
SELECT s.id_proveedor FROM proveedores AS s WHERE s.id_proveedor NOT IN (SELECT pu.id_pedido_proveedor FROM compras AS pu) ORDER BY s.id_proveedor
```

{{query:D06 · La trampa de nulos de NOT IN}}

#### D07 · Existe: productos con ventas

Un EXISTS correlacionado.

Palabras clave: `enterprise`, `subqueries`, `exists`, `correlated`

```sql
SELECT p.id_producto, p.nombre FROM productos AS p WHERE EXISTS (SELECT 1 FROM lineas_venta AS sl WHERE sl.id_producto = p.id_producto) ORDER BY p.id_producto LIMIT 10
```

{{query:D07 · Existe: productos con ventas}}

#### D08 · No existe: productos sin ventas

Un NOT EXISTS correlacionado.

Palabras clave: `enterprise`, `subqueries`, `not-exists`, `correlated`

```sql
SELECT p.id_producto, p.nombre FROM productos AS p WHERE NOT EXISTS (SELECT 1 FROM lineas_venta AS sl WHERE sl.id_producto = p.id_producto) ORDER BY p.id_producto
```

{{query:D08 · No existe: productos sin ventas}}

#### D09 · Alguno: productos por encima de algún precio de venta

Una comparación con ANY y una subconsulta.

Palabras clave: `enterprise`, `subqueries`, `any`

```sql
SELECT p.id_producto, p.nombre, p.precio_unitario FROM productos AS p WHERE p.precio_unitario > ANY (SELECT precio_unitario FROM lineas_venta) ORDER BY p.precio_unitario DESC LIMIT 8
```

{{query:D09 · Alguno: productos por encima de algún precio de venta}}

#### D10 · Alguno: productos por debajo de algún coste

SOME es sinónimo de ANY.

Palabras clave: `enterprise`, `subqueries`, `some`

```sql
SELECT p.id_producto, p.nombre, p.precio_unitario FROM productos AS p WHERE p.precio_unitario < SOME (SELECT coste_unitario FROM lineas_compra) ORDER BY p.precio_unitario LIMIT 8
```

{{query:D10 · Alguno: productos por debajo de algún coste}}

#### D11 · Todos: productos por encima de todos los costes

Una comparación con ALL.

Palabras clave: `enterprise`, `subqueries`, `all`

```sql
SELECT id_producto, nombre, precio_unitario FROM productos WHERE precio_unitario > ALL (SELECT coste_unitario FROM lineas_compra) ORDER BY precio_unitario
```

{{query:D11 · Todos: productos por encima de todos los costes}}

#### D12 · Mayor que todos los precios de venta

Mayor que el máximo a través de ALL.

Palabras clave: `enterprise`, `subqueries`, `all`

```sql
SELECT id_producto, nombre, precio_unitario FROM productos WHERE precio_unitario > ALL (SELECT precio_unitario FROM lineas_venta) ORDER BY precio_unitario LIMIT 8
```

{{query:D12 · Mayor que todos los precios de venta}}

#### D13 · Menor que algún crédito de cliente

Less than ANY compara con el mínimo.

Palabras clave: `enterprise`, `subqueries`, `any`

```sql
SELECT id_producto, nombre, precio_unitario FROM productos WHERE precio_unitario < ANY (SELECT limite_credito FROM clientes) ORDER BY precio_unitario DESC LIMIT 8
```

{{query:D13 · Menor que algún crédito de cliente}}

#### D14 · Tabla derivada con agregación

Un SELECT agrupado en FROM, filtrado fuera.

Palabras clave: `enterprise`, `subqueries`, `derived-table`, `aggregation`

```sql
SELECT t.id_linea, t.productos FROM (SELECT id_linea, COUNT(*) AS productos FROM productos GROUP BY id_linea) AS t WHERE t.productos >= 4 ORDER BY t.id_linea
```

{{query:D14 · Tabla derivada con agregación}}

#### D15 · Subconsulta en HAVING

HAVING compara una agregación con una subconsulta escalar.

Palabras clave: `enterprise`, `subqueries`, `having`, `scalar`

```sql
SELECT id_linea, COUNT(*) AS productos FROM productos GROUP BY id_linea HAVING COUNT(*) >= (SELECT AVG(productos) FROM (SELECT COUNT(*) AS productos FROM productos GROUP BY id_linea) AS t) ORDER BY id_linea
```

{{query:D15 · Subconsulta en HAVING}}

#### D16 · Subconsulta anidada

Una subconsulta dentro de otra subconsulta.

Palabras clave: `enterprise`, `subqueries`, `nested`

```sql
SELECT id_producto, nombre FROM productos WHERE id_linea IN (SELECT id_linea FROM productos WHERE precio_unitario > (SELECT AVG(precio_unitario) FROM productos)) ORDER BY id_producto LIMIT 10
```

{{query:D16 · Subconsulta anidada}}

#### D17 · Una subconsulta escalar sin filas

Una subconsulta escalar sin filas devuelve NULL.

Palabras clave: `enterprise`, `subqueries`, `scalar`, `null`

```sql
SELECT id_producto, nombre, (SELECT precio_unitario FROM productos WHERE id_producto = 999) AS precio_ausente FROM productos ORDER BY id_producto LIMIT 5
```

{{query:D17 · Una subconsulta escalar sin filas}}

#### D18 · Subconsulta en JOIN ON

Una subconsulta dentro de la condición ON.

Palabras clave: `enterprise`, `subqueries`, `join`, `on`

```sql
SELECT p.id_producto, p.nombre, s.id_venta FROM productos AS p INNER JOIN lineas_venta AS s ON s.id_producto = p.id_producto AND s.cantidad >= (SELECT AVG(cantidad) FROM lineas_venta) ORDER BY p.id_producto, s.id_venta LIMIT 10
```

{{query:D18 · Subconsulta en JOIN ON}}

#### D19 · Subconsulta en ORDER BY

Una subconsulta escalar usada como clave de orden.

Palabras clave: `enterprise`, `subqueries`, `order`

```sql
SELECT c.id_cliente, c.nombre FROM clientes AS c ORDER BY (SELECT COUNT(*) FROM pedidos_clientes AS co WHERE co.id_cliente = c.id_cliente) DESC, c.id_cliente LIMIT 10
```

{{query:D19 · Subconsulta en ORDER BY}}

#### D20 · Subconsulta en CASE

Una subconsulta escalar dentro de una rama CASE.

Palabras clave: `enterprise`, `subqueries`, `case`

```sql
SELECT p.id_producto, p.nombre, CASE WHEN p.precio_unitario > (SELECT AVG(precio_unitario) FROM productos) THEN 'alta' ELSE 'baja' END AS tramo_precio FROM productos AS p ORDER BY p.id_producto LIMIT 10
```

{{query:D20 · Subconsulta en CASE}}

#### D21 · IN con VALUES

IN acepta una consulta VALUES.

Palabras clave: `enterprise`, `subqueries`, `values`, `in`

```sql
SELECT id_producto, nombre FROM productos WHERE id_linea IN (VALUES (1), (3), (5)) ORDER BY id_producto LIMIT 10
```

{{query:D21 · IN con VALUES}}

#### D22 · EXISTS con VALUES

EXISTS acepta una consulta VALUES.

Palabras clave: `enterprise`, `subqueries`, `values`, `exists`

```sql
SELECT id_pais, nombre FROM paises WHERE EXISTS (VALUES (1)) ORDER BY id_pais LIMIT 5
```

{{query:D22 · EXISTS con VALUES}}

#### D23 · Subconsulta que lee una vista

Una subconsulta lee una consulta guardada como tabla.

Palabras clave: `enterprise`, `subqueries`, `view`, `query-as-table`

```sql
SELECT id_linea, productos FROM [G01 · Ingresos por línea de producto] WHERE productos >= 4 ORDER BY id_linea
```

{{query:D23 · Subconsulta que lee una vista}}

#### D24 · Agregación correlacionada

Una subconsulta correlacionada con SUM.

Palabras clave: `enterprise`, `subqueries`, `correlated`, `sum`

```sql
SELECT c.id_cliente, c.nombre, (SELECT ROUND(SUM(sl.cantidad * sl.precio_unitario), 2) FROM ventas AS s INNER JOIN lineas_venta AS sl ON sl.id_venta = s.id_venta WHERE s.id_cliente = c.id_cliente) AS ingresos FROM clientes AS c ORDER BY ingresos DESC, c.id_cliente LIMIT 10
```

{{query:D24 · Agregación correlacionada}}

#### D25 · Subconsulta con GROUP BY

La subconsulta agrupa antes de que la consulta externa filtre.

Palabras clave: `enterprise`, `subqueries`, `group-by`

```sql
SELECT * FROM (SELECT estado, COUNT(*) AS n FROM ventas GROUP BY estado) AS t WHERE n >= 10 ORDER BY n DESC, estado
```

{{query:D25 · Subconsulta con GROUP BY}}

#### D26 · Subconsulta con LIMIT

Una subconsulta limitada en FROM.

Palabras clave: `enterprise`, `subqueries`, `limit`

```sql
SELECT t.id_producto, t.nombre FROM (SELECT id_producto, nombre FROM productos ORDER BY precio_unitario DESC LIMIT 5) AS t ORDER BY t.id_producto
```

{{query:D26 · Subconsulta con LIMIT}}

#### D27 · Antijoin con NOT EXISTS

NOT EXISTS es un antijoin alternativo.

Palabras clave: `enterprise`, `subqueries`, `not-exists`, `anti-join`

```sql
SELECT s.id_proveedor, s.nombre FROM proveedores AS s WHERE NOT EXISTS (SELECT 1 FROM compras AS p WHERE p.id_proveedor = s.id_proveedor) ORDER BY s.id_proveedor
```

{{query:D27 · Antijoin con NOT EXISTS}}

#### D28 · Subconsulta agregada escalar

Una subconsulta escalar con AVG en la lista SELECT.

Palabras clave: `enterprise`, `subqueries`, `scalar`, `avg`

```sql
SELECT l.nombre AS linea, (SELECT ROUND(AVG(precio_unitario), 2) FROM productos AS p WHERE p.id_linea = l.id_linea) AS precio_medio FROM lineas_producto AS l ORDER BY l.id_linea
```

{{query:D28 · Subconsulta agregada escalar}}

#### D29 · IN con una subconsulta filtrada

La subconsulta aplica su propio WHERE.

Palabras clave: `enterprise`, `subqueries`, `in`, `filter`

```sql
SELECT id_producto, nombre FROM productos WHERE id_producto IN (SELECT id_producto FROM lineas_venta WHERE cantidad > 40) ORDER BY id_producto LIMIT 10
```

{{query:D29 · IN con una subconsulta filtrada}}

#### D30 · Tabla derivada reunida

Una tabla derivada unida a una tabla base.

Palabras clave: `enterprise`, `subqueries`, `derived-table`, `join`

```sql
SELECT c.nombre AS cliente, t.pedidos FROM clientes AS c INNER JOIN (SELECT id_cliente, COUNT(*) AS pedidos FROM pedidos_clientes GROUP BY id_cliente) AS t ON t.id_cliente = c.id_cliente WHERE t.pedidos >= 3 ORDER BY t.pedidos DESC, c.id_cliente LIMIT 10
```

{{query:D30 · Tabla derivada reunida}}

#### D31 · Subconsulta con UNION

Una operación de conjuntos dentro de una subconsulta.

Palabras clave: `enterprise`, `subqueries`, `union`

```sql
SELECT id_producto, nombre FROM productos WHERE id_linea IN (SELECT id_linea FROM productos WHERE precio_unitario > 300 UNION SELECT id_linea FROM productos WHERE es_activo = false) ORDER BY id_producto LIMIT 10
```

{{query:D31 · Subconsulta con UNION}}

#### D32 · EXISTS con SELECT 1

EXISTS solo comprueba si la subconsulta devuelve filas.

Palabras clave: `enterprise`, `subqueries`, `exists`

```sql
SELECT w.id_almacen, w.nombre FROM almacenes AS w WHERE EXISTS (SELECT 1 FROM existencias AS i WHERE i.id_almacen = w.id_almacen) ORDER BY w.id_almacen
```

{{query:D32 · EXISTS con SELECT 1}}

#### D33 · ANY con una subconsulta agrupada

ANY sobre el resultado de una subconsulta agrupada.

Palabras clave: `enterprise`, `subqueries`, `any`, `group-by`

```sql
SELECT id_linea, COUNT(*) AS productos FROM productos GROUP BY id_linea HAVING COUNT(*) > ANY (SELECT COUNT(*) FROM productos GROUP BY id_linea) ORDER BY id_linea
```

{{query:D33 · ANY con una subconsulta agrupada}}

#### D34 · ALL sobre una subconsulta vacía

ALL es verdadero cuando la subconsulta está vacía.

Palabras clave: `enterprise`, `subqueries`, `all`, `empty`

```sql
SELECT 1 AS todos_vacios FROM productos WHERE 1 > ALL (SELECT id_producto FROM productos WHERE 1 = 0) LIMIT 1
```

{{query:D34 · ALL sobre una subconsulta vacía}}

#### D35 · Subconsulta escalar correlacionada en SELECT

Una agregación correlacionada en la proyección.

Palabras clave: `enterprise`, `subqueries`, `correlated`, `select`

```sql
SELECT p.id_producto, p.nombre, (SELECT COUNT(*) FROM lineas_venta AS sl WHERE sl.id_producto = p.id_producto) AS ventas FROM productos AS p ORDER BY ventas DESC, p.id_producto LIMIT 10
```

{{query:D35 · Subconsulta escalar correlacionada en SELECT}}

### E · Operaciones de conjuntos

#### E01 · Todos los estados (UNION)

UNION elimina duplicados de dos columnas de estado.

Palabras clave: `enterprise`, `sets`, `union`, `distinct`

```sql
SELECT estado FROM ventas UNION SELECT estado FROM pedidos_clientes ORDER BY estado
```

{{query:E01 · Todos los estados (UNION)}}

#### E02 · Todos los estados con repeticiones (UNION ALL)

UNION ALL conserva los duplicados.

Palabras clave: `enterprise`, `sets`, `union-all`

```sql
SELECT estado FROM ventas UNION ALL SELECT estado FROM pedidos_clientes ORDER BY estado LIMIT 20
```

{{query:E02 · Todos los estados con repeticiones (UNION ALL)}}

#### E03 · Clientes con pedidos y facturas (INTERSECT)

INTERSECT conserva los identificadores de cliente presentes en ambos lados.

Palabras clave: `enterprise`, `sets`, `intersect`

```sql
SELECT id_cliente FROM pedidos_clientes INTERSECT SELECT s.id_cliente FROM facturas AS i INNER JOIN ventas AS s ON s.id_venta = i.id_venta ORDER BY id_cliente
```

{{query:E03 · Clientes con pedidos y facturas (INTERSECT)}}

#### E04 · INTERSECT ALL

INTERSECT ALL conserva el recuento mínimo de cada fila.

Palabras clave: `enterprise`, `sets`, `intersect-all`

```sql
SELECT estado FROM ventas INTERSECT ALL SELECT estado FROM pedidos_clientes ORDER BY estado LIMIT 20
```

{{query:E04 · INTERSECT ALL}}

#### E05 · Clientes con pedidos pero sin facturas (EXCEPT)

EXCEPT conserva las filas izquierdas que no están a la derecha.

Palabras clave: `enterprise`, `sets`, `except`

```sql
SELECT id_cliente FROM pedidos_clientes EXCEPT SELECT s.id_cliente FROM facturas AS i INNER JOIN ventas AS s ON s.id_venta = i.id_venta ORDER BY id_cliente
```

{{query:E05 · Clientes con pedidos pero sin facturas (EXCEPT)}}

#### E06 · EXCEPT ALL

EXCEPT ALL resta las repeticiones derechas de las izquierdas.

Palabras clave: `enterprise`, `sets`, `except-all`

```sql
SELECT estado FROM ventas EXCEPT ALL SELECT estado FROM pedidos_clientes ORDER BY estado LIMIT 20
```

{{query:E06 · EXCEPT ALL}}

#### E07 · Unión encadenada

Tres consultas combinadas con UNION.

Palabras clave: `enterprise`, `sets`, `union`, `chained`

```sql
SELECT id_pais AS id FROM paises UNION SELECT id_ciudad FROM ciudades UNION SELECT id_almacen FROM almacenes ORDER BY id LIMIT 15
```

{{query:E07 · Unión encadenada}}

#### E08 · INTERSECT se une más fuerte

INTERSECT se evalúa antes que UNION.

Palabras clave: `enterprise`, `sets`, `precedence`

```sql
SELECT id_linea FROM productos WHERE id_linea <= 5 UNION SELECT id_linea FROM productos WHERE id_linea >= 3 INTERSECT SELECT id_linea FROM productos WHERE id_linea <= 4 ORDER BY id_linea
```

{{query:E08 · INTERSECT se une más fuerte}}

#### E09 · Ordenar toda la unión

ORDER BY se aplica al resultado combinado.

Palabras clave: `enterprise`, `sets`, `union`, `order`

```sql
SELECT nombre, 'product' AS tipo FROM productos UNION SELECT nombre, 'line' AS tipo FROM lineas_producto ORDER BY nombre LIMIT 12
```

{{query:E09 · Ordenar toda la unión}}

#### E10 · Limitar toda la unión

LIMIT se aplica después de la operación de conjuntos.

Palabras clave: `enterprise`, `sets`, `union`, `limit`

```sql
SELECT nombre FROM proveedores UNION SELECT nombre FROM clientes ORDER BY nombre LIMIT 10
```

{{query:E10 · Limitar toda la unión}}

#### E11 · UNION con VALUES

Una consulta VALUES combinada con un SELECT.

Palabras clave: `enterprise`, `sets`, `union`, `values`

```sql
SELECT id_pais AS n, nombre FROM paises WHERE id_pais <= 3 UNION VALUES (99, 'Atlantis') ORDER BY n
```

{{query:E11 · UNION con VALUES}}

#### E12 · INTERSECT con VALUES

Una lista VALUES intersectada con una tabla.

Palabras clave: `enterprise`, `sets`, `intersect`, `values`

```sql
SELECT id_pais FROM paises INTERSECT VALUES (1), (3), (99) ORDER BY id_pais
```

{{query:E12 · INTERSECT con VALUES}}

#### E13 · EXCEPT con VALUES

Una tabla excepto una lista VALUES.

Palabras clave: `enterprise`, `sets`, `except`, `values`

```sql
SELECT id_pais FROM paises EXCEPT VALUES (1), (2) ORDER BY id_pais LIMIT 10
```

{{query:E13 · EXCEPT con VALUES}}

#### E14 · UNION DISTINCT

UNION DISTINCT es lo mismo que UNION.

Palabras clave: `enterprise`, `sets`, `union`, `distinct`

```sql
SELECT estado FROM ventas UNION DISTINCT SELECT estado FROM pedidos_clientes ORDER BY estado
```

{{query:E14 · UNION DISTINCT}}

#### E15 · Operación de conjuntos con nulos

Cuando se comparan filas completas, null es igual a null.

Palabras clave: `enterprise`, `sets`, `null`

```sql
SELECT id_pedido_proveedor FROM compras WHERE id_pedido_proveedor IS NULL INTERSECT SELECT id_pedido_proveedor FROM compras WHERE id_pedido_proveedor IS NULL ORDER BY id_pedido_proveedor LIMIT 5
```

{{query:E15 · Operación de conjuntos con nulos}}

#### E16 · Operación de conjuntos con texto numérico

Texto numérico y número cuentan como la misma fila en una operación de conjuntos.

Palabras clave: `enterprise`, `sets`, `numeric-text`

```sql
SELECT '010' AS n UNION SELECT 10 ORDER BY n
```

{{query:E16 · Operación de conjuntos con texto numérico}}

#### E17 · Unión de recuentos

Dos agregaciones escalares combinadas con UNION.

Palabras clave: `enterprise`, `sets`, `union`, `count`

```sql
SELECT 'products' AS tipo, COUNT(*) AS n FROM productos UNION SELECT 'customers', COUNT(*) FROM clientes UNION SELECT 'suppliers', COUNT(*) FROM proveedores ORDER BY tipo
```

{{query:E17 · Unión de recuentos}}

#### E18 · Productos nunca vendidos (EXCEPT)

EXCEPT encuentra productos fuera del conjunto de productos vendidos.

Palabras clave: `enterprise`, `sets`, `except`, `products`

```sql
SELECT id_producto FROM productos EXCEPT SELECT id_producto FROM lineas_venta ORDER BY id_producto
```

{{query:E18 · Productos nunca vendidos (EXCEPT)}}

#### E19 · Productos en dos almacenes (INTERSECT)

INTERSECT encuentra productos presentes en ambos almacenes.

Palabras clave: `enterprise`, `sets`, `intersect`, `inventory`

```sql
SELECT id_producto FROM existencias WHERE id_almacen = 1 INTERSECT SELECT id_producto FROM existencias WHERE id_almacen = 2 ORDER BY id_producto LIMIT 12
```

{{query:E19 · Productos en dos almacenes (INTERSECT)}}

#### E20 · Ciudades de proveedores y clientes

UNION combina dos columnas de ciudad.

Palabras clave: `enterprise`, `sets`, `union`, `cities`

```sql
SELECT id_ciudad FROM proveedores UNION SELECT id_ciudad FROM clientes ORDER BY id_ciudad
```

{{query:E20 · Ciudades de proveedores y clientes}}

#### E21 · Proveedores sin catálogo

EXCEPT encuentra proveedores sin vínculo producto-proveedor.

Palabras clave: `enterprise`, `sets`, `except`, `suppliers`

```sql
SELECT id_proveedor FROM proveedores EXCEPT SELECT id_proveedor FROM productos_proveedor ORDER BY id_proveedor
```

{{query:E21 · Proveedores sin catálogo}}

#### E22 · UNION ALL conserva duplicados

UNION ALL con dos filas constantes iguales.

Palabras clave: `enterprise`, `sets`, `union-all`

```sql
SELECT 'x' AS valor UNION ALL SELECT 'x' ORDER BY valor
```

{{query:E22 · UNION ALL conserva duplicados}}

#### E23 · INTERSECT ALL con duplicados

INTERSECT ALL conserva cada fila repetida el mínimo número de veces.

Palabras clave: `enterprise`, `sets`, `intersect-all`

```sql
SELECT 'x' AS valor UNION ALL SELECT 'x' UNION ALL SELECT 'x' INTERSECT ALL SELECT 'x' UNION ALL SELECT 'x' ORDER BY valor
```

{{query:E23 · INTERSECT ALL con duplicados}}

#### E24 · EXCEPT ALL con duplicados

EXCEPT ALL resta el recuento derecho.

Palabras clave: `enterprise`, `sets`, `except-all`

```sql
SELECT 'x' AS valor UNION ALL SELECT 'x' UNION ALL SELECT 'x' EXCEPT ALL SELECT 'x' ORDER BY valor
```

{{query:E24 · EXCEPT ALL con duplicados}}

#### E25 · Operación de conjuntos con tablas derivadas

Dos tablas derivadas combinadas con UNION.

Palabras clave: `enterprise`, `sets`, `union`, `derived-table`

```sql
SELECT t.id_linea FROM (SELECT id_linea, COUNT(*) AS n FROM productos GROUP BY id_linea) AS t WHERE t.n >= 4 UNION SELECT l.id_linea FROM lineas_producto AS l WHERE l.nombre LIKE 'E%' ORDER BY id_linea
```

{{query:E25 · Operación de conjuntos con tablas derivadas}}

### F · CASE, funciones y expresiones

#### F01 · Tramo de precio con CASE buscado

CASE WHEN elige la primera rama verdadera.

Palabras clave: `enterprise`, `functions`, `case`, `searched`

```sql
SELECT id_producto, precio_unitario, CASE WHEN precio_unitario < 50 THEN 'Bajo' WHEN precio_unitario BETWEEN 50 AND 150 THEN 'Medio' ELSE 'Alto' END AS tramo FROM productos ORDER BY precio_unitario LIMIT 12
```

{{query:F01 · Tramo de precio con CASE buscado}}

#### F02 · Etiqueta de estado con CASE simple

El CASE simple compara un valor con cada candidato.

Palabras clave: `enterprise`, `functions`, `case`, `simple`

```sql
SELECT DISTINCT estado, CASE estado WHEN 'completado' THEN 'Done' WHEN 'pendiente' THEN 'Waiting' ELSE 'Other' END AS etiqueta FROM ventas ORDER BY estado
```

{{query:F02 · Etiqueta de estado con CASE simple}}

#### F03 · CASE sin ELSE da NULL

Un CASE sin rama verdadera y sin ELSE devuelve NULL.

Palabras clave: `enterprise`, `functions`, `case`, `null`

```sql
SELECT id_producto, CASE WHEN precio_unitario > 1000 THEN 'expensive' END AS etiqueta FROM productos WHERE id_producto <= 8 ORDER BY id_producto
```

{{query:F03 · CASE sin ELSE da NULL}}

#### F04 · CASE anidado

Un CASE dentro de otro CASE.

Palabras clave: `enterprise`, `functions`, `case`, `nested`

```sql
SELECT id_producto, CASE WHEN es_activo = true THEN CASE WHEN precio_unitario >= 100 THEN 'active expensive' ELSE 'active cheap' END ELSE 'inactive' END AS etiqueta FROM productos ORDER BY id_producto LIMIT 10
```

{{query:F04 · CASE anidado}}

#### F05 · CASE en WHERE

Una expresión CASE usada como filtro.

Palabras clave: `enterprise`, `functions`, `case`, `where`

```sql
SELECT id_producto, nombre, precio_unitario FROM productos WHERE CASE WHEN es_activo = true THEN precio_unitario ELSE 0 END >= 100 ORDER BY precio_unitario DESC LIMIT 10
```

{{query:F05 · CASE en WHERE}}

#### F06 · CASE en GROUP BY

GROUP BY de una expresión CASE.

Palabras clave: `enterprise`, `functions`, `case`, `group-by`

```sql
SELECT CASE WHEN precio_unitario < 50 THEN 'Bajo' ELSE 'Alto' END AS tramo, COUNT(*) AS productos FROM productos GROUP BY CASE WHEN precio_unitario < 50 THEN 'Bajo' ELSE 'Alto' END ORDER BY tramo
```

{{query:F06 · CASE en GROUP BY}}

#### F07 · CASE en ORDER BY

Una expresión CASE decide el orden.

Palabras clave: `enterprise`, `functions`, `case`, `order`

```sql
SELECT id_producto, nombre, es_activo FROM productos ORDER BY CASE WHEN es_activo = true THEN 0 ELSE 1 END, id_producto LIMIT 8
```

{{query:F07 · CASE en ORDER BY}}

#### F08 · CASE en HAVING

HAVING usa una expresión CASE.

Palabras clave: `enterprise`, `functions`, `case`, `having`

```sql
SELECT id_almacen, SUM(cantidad) AS unidades FROM existencias GROUP BY id_almacen HAVING CASE WHEN SUM(cantidad) > 5000 THEN 1 ELSE 0 END = 1 ORDER BY id_almacen
```

{{query:F08 · CASE en HAVING}}

#### F09 · Función IF

IF(condición, x, y) es una forma abreviada de CASE.

Palabras clave: `enterprise`, `functions`, `if`

```sql
SELECT id_producto, IF(es_activo, 'active', 'inactive') AS etiqueta FROM productos ORDER BY id_producto LIMIT 10
```

{{query:F09 · Función IF}}

#### F10 · IF anidado

Un IF dentro de otro IF.

Palabras clave: `enterprise`, `functions`, `if`, `nested`

```sql
SELECT id_producto, IF(precio_unitario > 200, IF(es_activo, 'premium', 'retired'), 'standard') AS etiqueta FROM productos ORDER BY id_producto LIMIT 10
```

{{query:F10 · IF anidado}}

#### F11 · COALESCE

COALESCE devuelve el primer argumento no nulo.

Palabras clave: `enterprise`, `functions`, `coalesce`, `null`

```sql
SELECT id_proveedor, COALESCE(telefono, 'No phone') AS telefono, COALESCE(correo, 'No email') AS correo FROM proveedores ORDER BY id_proveedor LIMIT 10
```

{{query:F11 · COALESCE}}

#### F12 · IFNULL

IFNULL solo sustituye un primer argumento nulo.

Palabras clave: `enterprise`, `functions`, `ifnull`, `null`

```sql
SELECT id_producto, IFNULL(descripcion, 'No description') AS descripcion, IFNULL(peso_kg, 0) AS peso FROM productos ORDER BY id_producto LIMIT 8
```

{{query:F12 · IFNULL}}

#### F13 · NULLIF

NULLIF devuelve nulo cuando ambos argumentos son iguales.

Palabras clave: `enterprise`, `functions`, `nullif`, `null`

```sql
SELECT id_cliente, NULLIF(segmento, 'Minorista') AS no_minorista, NULLIF(telefono, '') AS telefono FROM clientes ORDER BY id_cliente LIMIT 8
```

{{query:F13 · NULLIF}}

#### F14 · NULLIF con texto numérico

NULLIF usa las mismas reglas de igualdad que =.

Palabras clave: `enterprise`, `functions`, `nullif`, `numeric-text`

```sql
SELECT NULLIF('010', 10) AS coincidencia_numerica, NULLIF('1e3', 1000) AS texto_no_numerico, NULLIF(3, 3) AS numeros_iguales
```

{{query:F14 · NULLIF con texto numérico}}

#### F15 · Mayúsculas y minúsculas

UPPER y LOWER transforman texto.

Palabras clave: `enterprise`, `functions`, `upper`, `lower`

```sql
SELECT id_producto, UPPER(nombre) AS nombre_mayusculas, LOWER(sku) AS sku_minusculas FROM productos ORDER BY id_producto LIMIT 8
```

{{query:F15 · Mayúsculas y minúsculas}}

#### F16 · Longitud y recorte

LENGTH cuenta caracteres y TRIM quita espacios exteriores.

Palabras clave: `enterprise`, `functions`, `length`, `trim`

```sql
SELECT id_cliente, LENGTH(nombre) AS letras, TRIM('  ' || nombre || '  ') AS recortado FROM clientes ORDER BY id_cliente LIMIT 8
```

{{query:F16 · Longitud y recorte}}

#### F17 · SUBSTR positivo y negativo

SUBSTR acepta un inicio negativo contado desde el final.

Palabras clave: `enterprise`, `functions`, `substr`

```sql
SELECT id_pais, nombre, SUBSTR(nombre, 1, 3) AS prefijo, SUBSTR(nombre, -2) AS sufijo FROM paises ORDER BY id_pais LIMIT 8
```

{{query:F17 · SUBSTR positivo y negativo}}

#### F18 · CONCAT

CONCAT une textos y convierte números.

Palabras clave: `enterprise`, `functions`, `concat`

```sql
SELECT id_producto, CONCAT(nombre, ' [', sku, '] ', precio_unitario) AS etiqueta FROM productos ORDER BY id_producto LIMIT 8
```

{{query:F18 · CONCAT}}

#### F19 · Operador de concatenación

El operador || concatena texto.

Palabras clave: `enterprise`, `functions`, `concat`

```sql
SELECT id_empleado, nombre || ' · ' || puesto AS etiqueta FROM empleados ORDER BY id_empleado
```

{{query:F19 · Operador de concatenación}}

#### F20 · REGEXPR_REPLACE

Sustituye dígitos y reordena grupos.

Palabras clave: `enterprise`, `functions`, `regex`, `replace`

```sql
SELECT id_producto, REGEXPR_REPLACE(sku, '[0-9]', '#') AS enmascarado, REGEXPR_REPLACE(nombre, '([^ ]+) ([^ ]+)', '$2 $1') AS intercambiado FROM productos WHERE id_producto <= 6 ORDER BY id_producto
```

{{query:F20 · REGEXPR_REPLACE}}

#### F21 · Alias REGEXP_REPLACE

Se acepta el alias corto REGEXP_REPLACE.

Palabras clave: `enterprise`, `functions`, `regex`, `replace`

```sql
SELECT REGEXP_REPLACE('A-01', '([A-Z])-([0-9]+)', '$2/$1') AS codigo, REGEXP_REPLACE('abc', 'B', 'x', 'i') AS sin_mayusculas
```

{{query:F21 · Alias REGEXP_REPLACE}}

#### F22 · REGEXPR_INSTR

Devuelve la posición de la primera coincidencia o cero.

Palabras clave: `enterprise`, `functions`, `regex`, `instr`

```sql
SELECT id_proveedor, correo, REGEXPR_INSTR(correo, '@') AS posicion_arroba FROM proveedores WHERE correo IS NOT NULL ORDER BY id_proveedor LIMIT 8
```

{{query:F22 · REGEXPR_INSTR}}

#### F23 · Alias REGEXP_INSTR con banderas

Se aceptan el alias y la bandera i.

Palabras clave: `enterprise`, `functions`, `regex`, `instr`

```sql
SELECT REGEXP_INSTR('abc123def', '[0-9]+') AS digitos, REGEXP_INSTR('xxABCyy', 'abc', 'i') AS con_bandera, REGEXP_INSTR('hola', '[0-9]+') AS sin_coincidencia
```

{{query:F23 · Alias REGEXP_INSTR con banderas}}

#### F24 · Sustitución regex sobre correos

Enmascara el dominio de los correos no nulos.

Palabras clave: `enterprise`, `functions`, `regex`, `customers`

```sql
SELECT id_cliente, correo, REGEXPR_REPLACE(correo, '@.*$', '@hidden') AS enmascarado FROM clientes WHERE correo IS NOT NULL ORDER BY id_cliente LIMIT 8
```

{{query:F24 · Sustitución regex sobre correos}}

#### F25 · ABS

ABS quita el signo.

Palabras clave: `enterprise`, `functions`, `abs`

```sql
SELECT id_producto, precio_unitario - coste_unitario AS margen, ABS(precio_unitario - coste_unitario) AS margen_absoluto FROM productos ORDER BY id_producto LIMIT 8
```

{{query:F25 · ABS}}

#### F26 · ROUND con decimales

ROUND redondea al número de decimales indicado.

Palabras clave: `enterprise`, `functions`, `round`

```sql
SELECT id_producto, precio_unitario / 3.0 AS sin_redondear, ROUND(precio_unitario / 3.0, 2) AS redondeado FROM productos ORDER BY id_producto LIMIT 8
```

{{query:F26 · ROUND con decimales}}

#### F27 · ROUND en el punto medio y negativo

Los valores intermedios se alejan de cero.

Palabras clave: `enterprise`, `functions`, `round`

```sql
SELECT ROUND(2.5) AS mitad_positiva, ROUND(-2.5) AS mitad_negativa, ROUND(3.1416, 2) AS dos_decimales
```

{{query:F27 · ROUND en el punto medio y negativo}}

#### F28 · Aritmética con módulo

El operador de resto y la aritmética ordinaria.

Palabras clave: `enterprise`, `functions`, `arithmetic`, `modulo`

```sql
SELECT id_existencia, cantidad, cantidad % 10 AS resto, cantidad * 2 + 1 AS transformado FROM existencias ORDER BY id_existencia LIMIT 8
```

{{query:F28 · Aritmética con módulo}}

#### F29 · La división por cero devuelve nulo

Un divisor cero no falla.

Palabras clave: `enterprise`, `functions`, `arithmetic`, `null`

```sql
SELECT 10 / 0 AS division, 10 % 0 AS modulo, 0 / 5 AS cero_dividido
```

{{query:F29 · La división por cero devuelve nulo}}

#### F30 · El nulo se propaga en la aritmética

Cualquier aritmética con nulo da nulo.

Palabras clave: `enterprise`, `functions`, `null`, `arithmetic`

```sql
SELECT NULL + 1 AS suma_nula, NULL * 0 AS por_cero, NULL || 'x' AS concatenacion_nula
```

{{query:F30 · El nulo se propaga en la aritmética}}

#### F31 · Apóstrofo escapado en texto

Dos comillas simples representan un apóstrofo.

Palabras clave: `enterprise`, `functions`, `string`, `escape`

```sql
SELECT 'O''Brien' AS nombre, 'It''s fine' AS frase
```

{{query:F31 · Apóstrofo escapado en texto}}

#### F32 · LIKE con escape

ESCAPE cambia el carácter de escape de los comodines.

Palabras clave: `enterprise`, `functions`, `like`, `escape`

```sql
SELECT id_producto, nombre FROM productos WHERE nombre LIKE '%!%%' ESCAPE '!' ORDER BY id_producto
```

{{query:F32 · LIKE con escape}}

#### F33 · Lógica de tres valores

NULL se propaga por AND, OR y NOT.

Palabras clave: `enterprise`, `functions`, `null`, `logic`

```sql
SELECT TRUE AND NULL AS verdadero_y_nulo, FALSE AND NULL AS falso_y_nulo, TRUE OR NULL AS verdadero_o_nulo, NOT NULL AS no_nulo
```

{{query:F33 · Lógica de tres valores}}

#### F34 · Comparación de texto numérico

El texto numérico se compara por valor con números.

Palabras clave: `enterprise`, `functions`, `numeric-text`, `comparison`

```sql
SELECT '10' = 10 AS exacto, '010' = 10 AS con_ceros, ' 10 ' >= 10 AS con_espacios, '1e3' = 1000 AS exponente
```

{{query:F34 · Comparación de texto numérico}}

#### F35 · Expresiones booleanas

Los booleanos solo coinciden con booleanos.

Palabras clave: `enterprise`, `functions`, `boolean`

```sql
SELECT true = true AS igual, true = 1 AS booleano_numero, false = 0 AS falso_cero, NOT false AS negado
```

{{query:F35 · Expresiones booleanas}}

#### F36 · Funciones en JOIN ON

UPPER se usa dentro de la condición de reunión.

Palabras clave: `enterprise`, `functions`, `join`, `on`

```sql
SELECT p.nombre AS producto, l.nombre AS linea FROM productos AS p INNER JOIN lineas_producto AS l ON UPPER(p.sku) = UPPER(p.sku) AND l.id_linea = p.id_linea WHERE p.id_producto <= 5 ORDER BY p.id_producto
```

{{query:F36 · Funciones en JOIN ON}}

#### F37 · Funciones en ORDER BY

LENGTH decide el orden.

Palabras clave: `enterprise`, `functions`, `order`

```sql
SELECT id_cliente, nombre, LENGTH(nombre) AS letras FROM clientes ORDER BY LENGTH(nombre) DESC, id_cliente LIMIT 8
```

{{query:F37 · Funciones en ORDER BY}}

#### F38 · Funciones en GROUP BY

UPPER se usa para agrupar.

Palabras clave: `enterprise`, `functions`, `group-by`

```sql
SELECT UPPER(SUBSTR(nombre, 1, 1)) AS inicial, COUNT(*) AS clientes FROM clientes GROUP BY UPPER(SUBSTR(nombre, 1, 1)) ORDER BY inicial
```

{{query:F38 · Funciones en GROUP BY}}

#### F39 · CASE con una agregación

Un CASE elige entre resultados de agregación.

Palabras clave: `enterprise`, `functions`, `case`, `aggregation`

```sql
SELECT id_almacen, CASE WHEN SUM(cantidad) > 5000 THEN 'large' ELSE 'small' END AS tamano, SUM(cantidad) AS unidades FROM existencias GROUP BY id_almacen ORDER BY id_almacen
```

{{query:F39 · CASE con una agregación}}

#### F40 · CONCAT con nulo

CONCAT devuelve nulo cuando algún argumento es nulo.

Palabras clave: `enterprise`, `functions`, `concat`, `null`

```sql
SELECT CONCAT('a', 'b') AS ambos, CONCAT('a', NULL) AS con_nulo, 'a' || NULL AS operador_nulo
```

{{query:F40 · CONCAT con nulo}}

### Análisis de negocio

#### Indicadores

##### K · Indicadores de negocio

###### K01 · Productos principales por ingresos

Ordena productos por los ingresos de sus líneas de venta.

Palabras clave: `enterprise`, `business`, `top`, `products`, `revenue`

```sql
SELECT p.id_producto, p.nombre AS producto, ROUND(SUM(sl.cantidad * sl.precio_unitario * (1 - sl.descuento_pct / 100.0)), 2) AS ingresos FROM productos AS p INNER JOIN lineas_venta AS sl ON sl.id_producto = p.id_producto GROUP BY p.id_producto, p.nombre ORDER BY ingresos DESC, p.id_producto LIMIT 10
```

{{query:K01 · Productos principales por ingresos}}

###### K02 · Productos principales por unidades

Ordena productos por unidades vendidas.

Palabras clave: `enterprise`, `business`, `top`, `units`, `products`

```sql
SELECT p.id_producto, p.nombre AS producto, SUM(sl.cantidad) AS unidades FROM productos AS p INNER JOIN lineas_venta AS sl ON sl.id_producto = p.id_producto GROUP BY p.id_producto, p.nombre ORDER BY unidades DESC, p.id_producto LIMIT 10
```

{{query:K02 · Productos principales por unidades}}

###### K03 · Clientes principales por ingresos

Ordena clientes por los ingresos de sus ventas.

Palabras clave: `enterprise`, `business`, `top`, `customers`, `revenue`

```sql
SELECT c.id_cliente, c.nombre AS cliente, ROUND(SUM(sl.cantidad * sl.precio_unitario * (1 - sl.descuento_pct / 100.0)), 2) AS ingresos FROM clientes AS c INNER JOIN ventas AS s ON s.id_cliente = c.id_cliente INNER JOIN lineas_venta AS sl ON sl.id_venta = s.id_venta GROUP BY c.id_cliente, c.nombre ORDER BY ingresos DESC, c.id_cliente LIMIT 10
```

{{query:K03 · Clientes principales por ingresos}}

###### K04 · Clientes principales por pedidos

Ordena clientes por número de pedidos de cliente.

Palabras clave: `enterprise`, `business`, `top`, `customers`, `orders`

```sql
SELECT c.id_cliente, c.nombre AS cliente, COUNT(co.id_pedido_cliente) AS pedidos FROM clientes AS c LEFT JOIN pedidos_clientes AS co ON co.id_cliente = c.id_cliente GROUP BY c.id_cliente, c.nombre ORDER BY pedidos DESC, c.id_cliente LIMIT 10
```

{{query:K04 · Clientes principales por pedidos}}

###### K05 · Ingresos por línea de producto

Agrupa los ingresos por línea de producto.

Palabras clave: `enterprise`, `business`, `revenue`, `product_lines`

```sql
SELECT l.nombre AS linea, ROUND(SUM(sl.cantidad * sl.precio_unitario * (1 - sl.descuento_pct / 100.0)), 2) AS ingresos FROM lineas_producto AS l INNER JOIN productos AS p ON p.id_linea = l.id_linea INNER JOIN lineas_venta AS sl ON sl.id_producto = p.id_producto GROUP BY l.nombre ORDER BY ingresos DESC, linea
```

{{query:K05 · Ingresos por línea de producto}}

###### K06 · Ingresos por almacén

Agrupa los ingresos por el almacén de la venta.

Palabras clave: `enterprise`, `business`, `revenue`, `warehouses`

```sql
SELECT w.nombre AS almacen, ROUND(SUM(sl.cantidad * sl.precio_unitario * (1 - sl.descuento_pct / 100.0)), 2) AS ingresos FROM almacenes AS w INNER JOIN ventas AS s ON s.id_almacen = w.id_almacen INNER JOIN lineas_venta AS sl ON sl.id_venta = s.id_venta GROUP BY w.nombre ORDER BY ingresos DESC
```

{{query:K06 · Ingresos por almacén}}

###### K07 · Ingresos por ciudad

Agrupa los ingresos por la ciudad del cliente.

Palabras clave: `enterprise`, `business`, `revenue`, `cities`

```sql
SELECT ci.nombre AS ciudad, ROUND(SUM(sl.cantidad * sl.precio_unitario * (1 - sl.descuento_pct / 100.0)), 2) AS ingresos FROM ciudades AS ci INNER JOIN clientes AS c ON c.id_ciudad = ci.id_ciudad INNER JOIN ventas AS s ON s.id_cliente = c.id_cliente INNER JOIN lineas_venta AS sl ON sl.id_venta = s.id_venta GROUP BY ci.nombre ORDER BY ingresos DESC, ciudad LIMIT 15
```

{{query:K07 · Ingresos por ciudad}}

###### K08 · Ingresos por país

Agrupa los ingresos por el país del cliente.

Palabras clave: `enterprise`, `business`, `revenue`, `countries`

```sql
SELECT co.nombre AS pais, ROUND(SUM(sl.cantidad * sl.precio_unitario * (1 - sl.descuento_pct / 100.0)), 2) AS ingresos FROM paises AS co INNER JOIN ciudades AS ci ON ci.id_pais = co.id_pais INNER JOIN clientes AS c ON c.id_ciudad = ci.id_ciudad INNER JOIN ventas AS s ON s.id_cliente = c.id_cliente INNER JOIN lineas_venta AS sl ON sl.id_venta = s.id_venta GROUP BY co.nombre ORDER BY ingresos DESC, pais
```

{{query:K08 · Ingresos por país}}

###### K09 · Ingresos por mes

Agrupa los ingresos por mes de venta.

Palabras clave: `enterprise`, `business`, `revenue`, `date`

```sql
SELECT SUBSTR(s.fecha_venta, 1, 7) AS mes, ROUND(SUM(sl.cantidad * sl.precio_unitario * (1 - sl.descuento_pct / 100.0)), 2) AS ingresos FROM ventas AS s INNER JOIN lineas_venta AS sl ON sl.id_venta = s.id_venta GROUP BY SUBSTR(s.fecha_venta, 1, 7) ORDER BY mes
```

{{query:K09 · Ingresos por mes}}

###### K10 · Ingresos por año

Agrupa los ingresos por año de venta.

Palabras clave: `enterprise`, `business`, `revenue`, `date`

```sql
SELECT SUBSTR(s.fecha_venta, 1, 4) AS anio, ROUND(SUM(sl.cantidad * sl.precio_unitario * (1 - sl.descuento_pct / 100.0)), 2) AS ingresos FROM ventas AS s INNER JOIN lineas_venta AS sl ON sl.id_venta = s.id_venta GROUP BY SUBSTR(s.fecha_venta, 1, 4) ORDER BY anio
```

{{query:K10 · Ingresos por año}}

###### K11 · Ingresos por estado de venta

Agrupa los ingresos por estado de la venta.

Palabras clave: `enterprise`, `business`, `revenue`, `status`

```sql
SELECT s.estado, ROUND(SUM(sl.cantidad * sl.precio_unitario * (1 - sl.descuento_pct / 100.0)), 2) AS ingresos FROM ventas AS s INNER JOIN lineas_venta AS sl ON sl.id_venta = s.id_venta GROUP BY s.estado ORDER BY ingresos DESC, s.estado
```

{{query:K11 · Ingresos por estado de venta}}

###### K12 · Ingresos por método de pago

Agrupa los ingresos por método de pago.

Palabras clave: `enterprise`, `business`, `revenue`, `payment_method`

```sql
SELECT s.metodo_pago, COUNT(*) AS ventas, ROUND(SUM(sl.cantidad * sl.precio_unitario * (1 - sl.descuento_pct / 100.0)), 2) AS ingresos FROM ventas AS s INNER JOIN lineas_venta AS sl ON sl.id_venta = s.id_venta GROUP BY s.metodo_pago ORDER BY ingresos DESC, s.metodo_pago
```

{{query:K12 · Ingresos por método de pago}}

###### K13 · Valor medio del pedido

Ingresos divididos entre el número de ventas.

Palabras clave: `enterprise`, `business`, `average`, `sales`

```sql
SELECT COUNT(DISTINCT s.id_venta) AS ventas, ROUND(SUM(sl.cantidad * sl.precio_unitario * (1 - sl.descuento_pct / 100.0)), 2) AS ingresos, ROUND(SUM(sl.cantidad * sl.precio_unitario * (1 - sl.descuento_pct / 100.0)) / COUNT(DISTINCT s.id_venta), 2) AS venta_media FROM ventas AS s INNER JOIN lineas_venta AS sl ON sl.id_venta = s.id_venta
```

{{query:K13 · Valor medio del pedido}}

###### K14 · Valor de vida del cliente

Ingresos, pedidos y valor medio por cliente.

Palabras clave: `enterprise`, `business`, `customers`, `lifetime`

```sql
SELECT c.id_cliente, c.nombre AS cliente, COUNT(DISTINCT co.id_pedido_cliente) AS pedidos, ROUND(SUM(sl.cantidad * sl.precio_unitario * (1 - sl.descuento_pct / 100.0)), 2) AS ingresos FROM clientes AS c LEFT JOIN pedidos_clientes AS co ON co.id_cliente = c.id_cliente LEFT JOIN ventas AS s ON s.id_cliente = c.id_cliente LEFT JOIN lineas_venta AS sl ON sl.id_venta = s.id_venta GROUP BY c.id_cliente, c.nombre ORDER BY ingresos DESC, c.id_cliente LIMIT 12
```

{{query:K14 · Valor de vida del cliente}}

###### K15 · Margen unitario por producto

Diferencia entre precio de tarifa y coste estándar.

Palabras clave: `enterprise`, `business`, `margin`, `products`

```sql
SELECT id_producto, nombre AS producto, precio_unitario, coste_unitario, ROUND(precio_unitario - coste_unitario, 2) AS margen FROM productos ORDER BY margen DESC, id_producto LIMIT 12
```

{{query:K15 · Margen unitario por producto}}

###### K16 · Porcentaje de margen por producto

Margen como porcentaje del precio de tarifa.

Palabras clave: `enterprise`, `business`, `margin`, `percentage`

```sql
SELECT id_producto, nombre AS producto, ROUND((precio_unitario - coste_unitario) * 100.0 / precio_unitario, 2) AS margen_pct FROM productos ORDER BY margen_pct DESC, id_producto LIMIT 12
```

{{query:K16 · Porcentaje de margen por producto}}

###### K17 · Gasto por proveedor

Agrupa el gasto de compra por proveedor.

Palabras clave: `enterprise`, `business`, `suppliers`, `spend`

```sql
SELECT s.nombre AS proveedor, ROUND(SUM(pl.cantidad * pl.coste_unitario * (1 - pl.descuento_pct / 100.0)), 2) AS gasto FROM proveedores AS s INNER JOIN compras AS pu ON pu.id_proveedor = s.id_proveedor INNER JOIN lineas_compra AS pl ON pl.id_compra = pu.id_compra GROUP BY s.nombre ORDER BY gasto DESC, proveedor LIMIT 12
```

{{query:K17 · Gasto por proveedor}}

###### K18 · Proveedores principales por gasto

Cinco proveedores principales por gasto de compra.

Palabras clave: `enterprise`, `business`, `top`, `suppliers`

```sql
SELECT s.id_proveedor, s.nombre AS proveedor, ROUND(SUM(pl.cantidad * pl.coste_unitario * (1 - pl.descuento_pct / 100.0)), 2) AS gasto FROM proveedores AS s INNER JOIN compras AS pu ON pu.id_proveedor = s.id_proveedor INNER JOIN lineas_compra AS pl ON pl.id_compra = pu.id_compra GROUP BY s.id_proveedor, s.nombre ORDER BY gasto DESC, s.id_proveedor LIMIT 5
```

{{query:K18 · Proveedores principales por gasto}}

###### K19 · Plazo medio de proveedor

Plazo medio del catálogo de proveedores.

Palabras clave: `enterprise`, `business`, `suppliers`, `lead-time`

```sql
SELECT s.nombre AS proveedor, COUNT(*) AS productos, ROUND(AVG(sp.dias_entrega), 1) AS plazo_medio FROM proveedores AS s INNER JOIN productos_proveedor AS sp ON sp.id_proveedor = s.id_proveedor GROUP BY s.nombre ORDER BY plazo_medio, proveedor LIMIT 12
```

{{query:K19 · Plazo medio de proveedor}}

###### K20 · Valor del stock por almacén

Unidades disponibles multiplicadas por el precio de tarifa.

Palabras clave: `enterprise`, `business`, `inventory`, `value`

```sql
SELECT w.nombre AS almacen, SUM(i.cantidad) AS unidades, ROUND(SUM(i.cantidad * p.precio_unitario), 2) AS valor FROM almacenes AS w LEFT JOIN existencias AS i ON i.id_almacen = w.id_almacen LEFT JOIN productos AS p ON p.id_producto = i.id_producto GROUP BY w.nombre ORDER BY valor DESC, almacen
```

{{query:K20 · Valor del stock por almacén}}

###### K21 · Proporción de stock bajo

Porcentaje de filas de stock por debajo de su nivel de reposición.

Palabras clave: `enterprise`, `business`, `inventory`, `low-stock`

```sql
SELECT COUNT(*) AS rows, SUM(CASE WHEN cantidad < nivel_reposicion THEN 1 ELSE 0 END) AS filas_bajas, ROUND(100.0 * SUM(CASE WHEN cantidad < nivel_reposicion THEN 1 ELSE 0 END) / COUNT(*), 2) AS pct_bajo FROM existencias
```

{{query:K21 · Proporción de stock bajo}}

###### K22 · Productos sin existencias

Productos cuyo stock total es cero.

Palabras clave: `enterprise`, `business`, `inventory`, `out-of-stock`

```sql
SELECT p.id_producto, p.nombre AS producto, COALESCE(SUM(i.cantidad), 0) AS unidades FROM productos AS p LEFT JOIN existencias AS i ON i.id_producto = p.id_producto GROUP BY p.id_producto, p.nombre HAVING COALESCE(SUM(i.cantidad), 0) = 0 ORDER BY p.id_producto LIMIT 15
```

{{query:K22 · Productos sin existencias}}

###### K23 · Cobertura de stock

Unidades en stock divididas entre las unidades vendidas.

Palabras clave: `enterprise`, `business`, `inventory`, `coverage`

```sql
SELECT p.id_producto, p.nombre AS producto, COALESCE(SUM(DISTINCT i.cantidad), 0) AS stock, COALESCE(SUM(DISTINCT sl.cantidad), 0) AS sold FROM productos AS p LEFT JOIN existencias AS i ON i.id_producto = p.id_producto LEFT JOIN lineas_venta AS sl ON sl.id_producto = p.id_producto GROUP BY p.id_producto, p.nombre ORDER BY stock DESC, p.id_producto LIMIT 12
```

{{query:K23 · Cobertura de stock}}

###### K24 · Uso del crédito de clientes

Ingresos comparados con el límite de crédito.

Palabras clave: `enterprise`, `business`, `customers`, `credit`

```sql
SELECT c.id_cliente, c.nombre AS cliente, c.limite_credito, ROUND(COALESCE(SUM(sl.cantidad * sl.precio_unitario * (1 - sl.descuento_pct / 100.0)), 0), 2) AS ingresos, ROUND(100.0 * COALESCE(SUM(sl.cantidad * sl.precio_unitario * (1 - sl.descuento_pct / 100.0)), 0) / c.limite_credito, 2) AS uso FROM clientes AS c LEFT JOIN ventas AS s ON s.id_cliente = c.id_cliente LEFT JOIN lineas_venta AS sl ON sl.id_venta = s.id_venta GROUP BY c.id_cliente, c.nombre, c.limite_credito HAVING c.limite_credito > 0 ORDER BY uso DESC, c.id_cliente LIMIT 12
```

{{query:K24 · Uso del crédito de clientes}}

###### K25 · Facturas vencidas

Facturas con estado vencido, con su fecha de vencimiento.

Palabras clave: `enterprise`, `business`, `invoices`, `overdue`

```sql
SELECT i.id_factura, i.numero_factura, c.nombre AS cliente, i.fecha_vencimiento, i.estado FROM facturas AS i INNER JOIN ventas AS s ON s.id_venta = i.id_venta INNER JOIN clientes AS c ON c.id_cliente = s.id_cliente WHERE i.estado = 'vencido' ORDER BY i.fecha_vencimiento, i.id_factura LIMIT 15
```

{{query:K25 · Facturas vencidas}}

###### K26 · Antigüedad de facturas

Días entre la fecha de vencimiento y una fecha de referencia fija.

Palabras clave: `enterprise`, `business`, `invoices`, `aging`

```sql
SELECT i.id_factura, i.numero_factura, i.fecha_vencimiento, SUBSTR(i.fecha_vencimiento, 1, 4) AS anio, CASE WHEN i.fecha_vencimiento < '2026-07-01' THEN 'before July 2026' ELSE 'from July 2026' END AS bucket FROM facturas AS i ORDER BY i.fecha_vencimiento, i.id_factura LIMIT 15
```

{{query:K26 · Antigüedad de facturas}}

###### K27 · Pagos frente a totales de factura

Compara el importe facturado con los pagos recibidos.

Palabras clave: `enterprise`, `business`, `invoices`, `payments`

```sql
SELECT i.id_factura, i.numero_factura, ROUND(SUM(sl.cantidad * sl.precio_unitario * (1 - sl.descuento_pct / 100.0)), 2) AS total, ROUND(COALESCE(SUM(pa.importe), 0), 2) AS pagada FROM facturas AS i INNER JOIN lineas_factura AS il ON il.id_factura = i.id_factura INNER JOIN lineas_venta AS sl ON sl.id_linea_venta = il.id_linea_venta LEFT JOIN pagos AS pa ON pa.id_factura = i.id_factura GROUP BY i.id_factura, i.numero_factura ORDER BY total DESC, i.id_factura LIMIT 12
```

{{query:K27 · Pagos frente a totales de factura}}

###### K28 · Entregas tardías

Albaranes posteriores a la fecha requerida de su pedido.

Palabras clave: `enterprise`, `business`, `delivery`, `late`

```sql
SELECT dn.numero_albaran, dn.fecha_entrega, co.fecha_requerida FROM albaranes AS dn INNER JOIN ventas AS s ON s.id_venta = dn.id_venta INNER JOIN pedidos_clientes AS co ON co.id_pedido_cliente = s.id_pedido_cliente WHERE dn.fecha_entrega > co.fecha_requerida ORDER BY dn.fecha_entrega DESC, dn.numero_albaran LIMIT 15
```

{{query:K28 · Entregas tardías}}

###### K29 · Cumplimiento de pedidos

Unidades pedidas comparadas con unidades vendidas por pedido de cliente.

Palabras clave: `enterprise`, `business`, `orders`, `fulfillment`

```sql
SELECT co.id_pedido_cliente, co.numero_pedido, SUM(col.cantidad) AS ordered, COALESCE(SUM(sl.cantidad), 0) AS sold FROM pedidos_clientes AS co INNER JOIN lineas_pedido_cliente AS col ON col.id_pedido_cliente = co.id_pedido_cliente LEFT JOIN ventas AS s ON s.id_pedido_cliente = co.id_pedido_cliente LEFT JOIN lineas_venta AS sl ON sl.id_venta = s.id_venta AND sl.id_producto = col.id_producto GROUP BY co.id_pedido_cliente, co.numero_pedido ORDER BY co.id_pedido_cliente LIMIT 12
```

{{query:K29 · Cumplimiento de pedidos}}

###### K30 · Rendimiento de comerciales

Ingresos y ventas por comercial.

Palabras clave: `enterprise`, `business`, `employees`, `sales`

```sql
SELECT e.nombre AS empleado, COUNT(DISTINCT s.id_venta) AS ventas, ROUND(SUM(sl.cantidad * sl.precio_unitario * (1 - sl.descuento_pct / 100.0)), 2) AS ingresos FROM empleados AS e LEFT JOIN ventas AS s ON s.id_comercial = e.id_empleado LEFT JOIN lineas_venta AS sl ON sl.id_venta = s.id_venta GROUP BY e.nombre ORDER BY ingresos DESC, empleado
```

{{query:K30 · Rendimiento de comerciales}}

###### K31 · Parejas de cesta

Productos que aparecen juntos en la misma venta.

Palabras clave: `enterprise`, `business`, `basket`, `sales`

```sql
SELECT a.id_producto AS primer_producto, b.id_producto AS segundo_producto, COUNT(*) AS ventas FROM lineas_venta AS a INNER JOIN lineas_venta AS b ON b.id_venta = a.id_venta AND b.id_producto > a.id_producto GROUP BY a.id_producto, b.id_producto ORDER BY ventas DESC, primer_producto, segundo_producto LIMIT 10
```

{{query:K31 · Parejas de cesta}}

###### K32 · Crecimiento mensual

Compara cada mes con el anterior mediante una auto-reunión.

Palabras clave: `enterprise`, `business`, `growth`, `date`

```sql
SELECT mes, ventas, anterior, ROUND((ventas - anterior) * 100.0 / anterior, 2) AS crecimiento_pct FROM (SELECT t.mes, t.ventas, (SELECT p.ventas FROM (SELECT SUBSTR(fecha_venta, 1, 7) AS mes, COUNT(*) AS ventas FROM ventas GROUP BY SUBSTR(fecha_venta, 1, 7)) AS p WHERE p.mes < t.mes ORDER BY p.mes DESC LIMIT 1) AS anterior FROM (SELECT SUBSTR(fecha_venta, 1, 7) AS mes, COUNT(*) AS ventas FROM ventas GROUP BY SUBSTR(fecha_venta, 1, 7)) AS t) AS x ORDER BY mes
```

{{query:K32 · Crecimiento mensual}}

###### K33 · Ingresos por segmento

Ingresos agrupados por segmento de cliente.

Palabras clave: `enterprise`, `business`, `revenue`, `segments`

```sql
SELECT c.segmento, ROUND(SUM(sl.cantidad * sl.precio_unitario * (1 - sl.descuento_pct / 100.0)), 2) AS ingresos FROM clientes AS c INNER JOIN ventas AS s ON s.id_cliente = c.id_cliente INNER JOIN lineas_venta AS sl ON sl.id_venta = s.id_venta GROUP BY c.segmento ORDER BY ingresos DESC, segmento
```

{{query:K33 · Ingresos por segmento}}

###### K34 · Crédito por segmento

Límite de crédito medio y máximo por segmento.

Palabras clave: `enterprise`, `business`, `customers`, `segments`

```sql
SELECT segmento, COUNT(*) AS clientes, ROUND(AVG(limite_credito), 2) AS credito_medio, MAX(limite_credito) AS credito_maximo FROM clientes GROUP BY segmento ORDER BY credito_medio DESC, segmento
```

{{query:K34 · Crédito por segmento}}

###### K35 · Cuota por línea de producto

Ingresos de cada línea como porcentaje del total.

Palabras clave: `enterprise`, `business`, `share`, `product_lines`

```sql
SELECT l.nombre AS linea, ROUND(SUM(sl.cantidad * sl.precio_unitario * (1 - sl.descuento_pct / 100.0)), 2) AS ingresos, ROUND(100.0 * SUM(sl.cantidad * sl.precio_unitario * (1 - sl.descuento_pct / 100.0)) / (SELECT SUM(cantidad * precio_unitario * (1 - descuento_pct / 100.0)) FROM lineas_venta), 2) AS cuota_pct FROM lineas_producto AS l INNER JOIN productos AS p ON p.id_linea = l.id_linea INNER JOIN lineas_venta AS sl ON sl.id_producto = p.id_producto GROUP BY l.nombre ORDER BY ingresos DESC, linea
```

{{query:K35 · Cuota por línea de producto}}

###### K36 · Uso de almacenes

Unidades en stock comparadas con la capacidad del almacén.

Palabras clave: `enterprise`, `business`, `warehouses`, `utilization`

```sql
SELECT w.nombre AS almacen, w.capacidad, COALESCE(SUM(i.cantidad), 0) AS unidades, ROUND(100.0 * COALESCE(SUM(i.cantidad), 0) / w.capacidad, 2) AS uso_pct FROM almacenes AS w LEFT JOIN existencias AS i ON i.id_almacen = w.id_almacen GROUP BY w.nombre, w.capacidad ORDER BY uso_pct DESC, almacen
```

{{query:K36 · Uso de almacenes}}

###### K37 · Tasa de ventas canceladas

Porcentaje de ventas con estado cancelado.

Palabras clave: `enterprise`, `business`, `sales`, `cancelled`

```sql
SELECT COUNT(*) AS ventas, SUM(CASE WHEN estado = 'cancelado' THEN 1 ELSE 0 END) AS cancelado, ROUND(100.0 * SUM(CASE WHEN estado = 'cancelado' THEN 1 ELSE 0 END) / COUNT(*), 2) AS canceladas_pct FROM ventas
```

{{query:K37 · Tasa de ventas canceladas}}

###### K38 · Tasa de ventas reembolsadas

Porcentaje de ventas con estado reembolsado.

Palabras clave: `enterprise`, `business`, `sales`, `refunded`

```sql
SELECT COUNT(*) AS ventas, SUM(CASE WHEN estado = 'reembolsado' THEN 1 ELSE 0 END) AS reembolsada, ROUND(100.0 * SUM(CASE WHEN estado = 'reembolsado' THEN 1 ELSE 0 END) / COUNT(*), 2) AS reembolsadas_pct FROM ventas
```

{{query:K38 · Tasa de ventas reembolsadas}}

###### K39 · Tramos de descuento

Recuento e ingresos de líneas de venta por tramo de descuento.

Palabras clave: `enterprise`, `business`, `discount`, `bands`

```sql
SELECT CASE WHEN descuento_pct = 0 THEN 'none' WHEN descuento_pct <= 5 THEN 'baja' WHEN descuento_pct <= 10 THEN 'medium' ELSE 'alta' END AS tramo, COUNT(*) AS lineas, ROUND(SUM(cantidad * precio_unitario * (1 - descuento_pct / 100.0)), 2) AS ingresos FROM lineas_venta GROUP BY CASE WHEN descuento_pct = 0 THEN 'none' WHEN descuento_pct <= 5 THEN 'baja' WHEN descuento_pct <= 10 THEN 'medium' ELSE 'alta' END ORDER BY tramo
```

{{query:K39 · Tramos de descuento}}

###### K40 · IVA recaudado

Importe de IVA agrupado por tipo.

Palabras clave: `enterprise`, `business`, `tax`, `sales`

```sql
SELECT tipo_iva, COUNT(*) AS lineas, ROUND(SUM(cantidad * precio_unitario * (1 - descuento_pct / 100.0)), 2) AS base, ROUND(SUM(cantidad * precio_unitario * (1 - descuento_pct / 100.0) * tipo_iva / 100.0), 2) AS iva FROM lineas_venta GROUP BY tipo_iva ORDER BY tipo_iva
```

{{query:K40 · IVA recaudado}}

###### K41 · Descuento medio por línea

Descuento medio de venta por línea de producto.

Palabras clave: `enterprise`, `business`, `discount`, `product_lines`

```sql
SELECT l.nombre AS linea, ROUND(AVG(sl.descuento_pct), 2) AS descuento_medio, COUNT(*) AS lineas FROM lineas_producto AS l INNER JOIN productos AS p ON p.id_linea = l.id_linea INNER JOIN lineas_venta AS sl ON sl.id_producto = p.id_producto GROUP BY l.nombre ORDER BY descuento_medio DESC
```

{{query:K41 · Descuento medio por línea}}

###### K42 · Clientes por margen

Ingresos menos coste estándar por cliente.

Palabras clave: `enterprise`, `business`, `customers`, `margin`

```sql
SELECT c.nombre AS cliente, ROUND(SUM(sl.cantidad * (sl.precio_unitario * (1 - sl.descuento_pct / 100.0) - p.coste_unitario)), 2) AS margen FROM clientes AS c INNER JOIN ventas AS s ON s.id_cliente = c.id_cliente INNER JOIN lineas_venta AS sl ON sl.id_venta = s.id_venta INNER JOIN productos AS p ON p.id_producto = sl.id_producto GROUP BY c.nombre ORDER BY margen DESC, cliente LIMIT 10
```

{{query:K42 · Clientes por margen}}

###### K43 · Pedidos mensuales

Pedidos de cliente agrupados por mes.

Palabras clave: `enterprise`, `business`, `orders`, `date`

```sql
SELECT SUBSTR(fecha_pedido, 1, 7) AS mes, COUNT(*) AS pedidos, COUNT(DISTINCT id_cliente) AS clientes FROM pedidos_clientes GROUP BY SUBSTR(fecha_pedido, 1, 7) ORDER BY mes
```

{{query:K43 · Pedidos mensuales}}

###### K44 · Plazo y gasto por proveedor

Plazo medio comparado con el gasto de compra.

Palabras clave: `enterprise`, `business`, `suppliers`, `lead-time`

```sql
SELECT s.nombre AS proveedor, ROUND(AVG(sp.dias_entrega), 1) AS plazo_medio, ROUND(COALESCE(SUM(pl.cantidad * pl.coste_unitario * (1 - pl.descuento_pct / 100.0)), 0), 2) AS gasto FROM proveedores AS s LEFT JOIN productos_proveedor AS sp ON sp.id_proveedor = s.id_proveedor LEFT JOIN compras AS pu ON pu.id_proveedor = s.id_proveedor LEFT JOIN lineas_compra AS pl ON pl.id_compra = pu.id_compra GROUP BY s.nombre ORDER BY gasto DESC, proveedor LIMIT 12
```

{{query:K44 · Plazo y gasto por proveedor}}

###### K45 · Precio y ventas por producto

Compara el precio unitario con las unidades vendidas.

Palabras clave: `enterprise`, `business`, `products`, `price`

```sql
SELECT p.nombre AS producto, p.precio_unitario, COALESCE(SUM(sl.cantidad), 0) AS unidades FROM productos AS p LEFT JOIN lineas_venta AS sl ON sl.id_producto = p.id_producto GROUP BY p.nombre, p.precio_unitario ORDER BY unidades DESC, p.nombre LIMIT 12
```

{{query:K45 · Precio y ventas por producto}}

###### K46 · Ventas diarias

Recuento de ventas por día.

Palabras clave: `enterprise`, `business`, `sales`, `date`

```sql
SELECT fecha_venta, COUNT(*) AS ventas FROM ventas GROUP BY fecha_venta ORDER BY fecha_venta DESC LIMIT 15
```

{{query:K46 · Ventas diarias}}

###### K47 · Mejor mes

El mes con mayores ingresos.

Palabras clave: `enterprise`, `business`, `date`, `top`

```sql
SELECT SUBSTR(s.fecha_venta, 1, 7) AS mes, ROUND(SUM(sl.cantidad * sl.precio_unitario * (1 - sl.descuento_pct / 100.0)), 2) AS ingresos FROM ventas AS s INNER JOIN lineas_venta AS sl ON sl.id_venta = s.id_venta GROUP BY SUBSTR(s.fecha_venta, 1, 7) ORDER BY ingresos DESC, mes LIMIT 1
```

{{query:K47 · Mejor mes}}

###### K48 · Peor mes

El mes con menores ingresos.

Palabras clave: `enterprise`, `business`, `date`, `bottom`

```sql
SELECT SUBSTR(s.fecha_venta, 1, 7) AS mes, ROUND(SUM(sl.cantidad * sl.precio_unitario * (1 - sl.descuento_pct / 100.0)), 2) AS ingresos FROM ventas AS s INNER JOIN lineas_venta AS sl ON sl.id_venta = s.id_venta GROUP BY SUBSTR(s.fecha_venta, 1, 7) ORDER BY ingresos ASC, mes LIMIT 1
```

{{query:K48 · Peor mes}}

###### K49 · Clientes por ciudad

Recuento de clientes por ciudad.

Palabras clave: `enterprise`, `business`, `customers`, `cities`

```sql
SELECT ci.nombre AS ciudad, COUNT(*) AS clientes FROM clientes AS c INNER JOIN ciudades AS ci ON ci.id_ciudad = c.id_ciudad GROUP BY ci.nombre ORDER BY clientes DESC, ciudad LIMIT 15
```

{{query:K49 · Clientes por ciudad}}

###### K50 · Concentración de proveedores

Gasto de cada proveedor como porcentaje de las compras totales.

Palabras clave: `enterprise`, `business`, `suppliers`, `share`

```sql
SELECT s.nombre AS proveedor, ROUND(SUM(pl.cantidad * pl.coste_unitario * (1 - pl.descuento_pct / 100.0)), 2) AS gasto, ROUND(100.0 * SUM(pl.cantidad * pl.coste_unitario * (1 - pl.descuento_pct / 100.0)) / (SELECT SUM(cantidad * coste_unitario * (1 - descuento_pct / 100.0)) FROM lineas_compra), 2) AS cuota_pct FROM proveedores AS s INNER JOIN compras AS pu ON pu.id_proveedor = s.id_proveedor INNER JOIN lineas_compra AS pl ON pl.id_compra = pu.id_compra GROUP BY s.nombre ORDER BY gasto DESC, proveedor LIMIT 12
```

{{query:K50 · Concentración de proveedores}}

###### K51 · Ventas facturadas a otro cliente

Ventas cuyo cliente facturado difiere del cliente del pedido de origen.

Palabras clave: `enterprise`, `business`, `sales`, `customer`, `group-billing`

```sql
SELECT s.id_venta, s.numero_venta, co.numero_pedido, oc.nombre AS order_customer, sc.nombre AS sale_customer FROM ventas AS s INNER JOIN pedidos_clientes AS co ON co.id_pedido_cliente = s.id_pedido_cliente INNER JOIN clientes AS oc ON oc.id_cliente = co.id_cliente INNER JOIN clientes AS sc ON sc.id_cliente = s.id_cliente WHERE co.id_cliente <> s.id_cliente ORDER BY s.id_venta LIMIT 10
```

{{query:K51 · Ventas facturadas a otro cliente}}

###### K52 · Ventas servidas desde otro almacén

Ventas cuyo almacén de suministro difiere del almacén del pedido de origen.

Palabras clave: `enterprise`, `business`, `sales`, `warehouse`, `fulfillment`

```sql
SELECT s.id_venta, s.numero_venta, co.numero_pedido, ow.nombre AS order_warehouse, sw.nombre AS sale_warehouse FROM ventas AS s INNER JOIN pedidos_clientes AS co ON co.id_pedido_cliente = s.id_pedido_cliente INNER JOIN almacenes AS ow ON ow.id_almacen = co.id_almacen INNER JOIN almacenes AS sw ON sw.id_almacen = s.id_almacen WHERE co.id_almacen <> s.id_almacen ORDER BY s.id_venta LIMIT 10
```

{{query:K52 · Ventas servidas desde otro almacén}}

###### K53 · Compras recibidas en otro almacén

Compras cuyo almacén de recepción difiere del almacén del pedido de origen.

Palabras clave: `enterprise`, `business`, `purchases`, `warehouse`, `reception`

```sql
SELECT pu.id_compra, pu.numero_compra, so.numero_pedido, ow.nombre AS order_warehouse, pw.nombre AS purchase_warehouse FROM compras AS pu INNER JOIN pedidos_proveedores AS so ON so.id_pedido_proveedor = pu.id_pedido_proveedor INNER JOIN almacenes AS ow ON ow.id_almacen = so.id_almacen INNER JOIN almacenes AS pw ON pw.id_almacen = pu.id_almacen WHERE so.id_almacen <> pu.id_almacen ORDER BY pu.id_compra LIMIT 10
```

{{query:K53 · Compras recibidas en otro almacén}}

### Integridad y calidad

#### Controles

##### J · Comprobaciones de integridad

###### J01 · Ciudades con país desconocido

Cuenta ciudades cuyo país no existe.

Palabras clave: `enterprise`, `integrity`, `orphan`, `cities`

```sql
SELECT COUNT(*) AS orphans FROM ciudades AS c LEFT JOIN paises AS co ON co.id_pais = c.id_pais WHERE co.id_pais IS NULL
```

{{query:J01 · Ciudades con país desconocido}}

###### J02 · Productos con línea desconocida

Cuenta productos cuya línea no existe.

Palabras clave: `enterprise`, `integrity`, `orphan`, `products`

```sql
SELECT COUNT(*) AS orphans FROM productos AS p LEFT JOIN lineas_producto AS l ON l.id_linea = p.id_linea WHERE l.id_linea IS NULL
```

{{query:J02 · Productos con línea desconocida}}

###### J03 · Proveedores con ciudad desconocida

Cuenta proveedores cuya ciudad no existe.

Palabras clave: `enterprise`, `integrity`, `orphan`, `suppliers`

```sql
SELECT COUNT(*) AS orphans FROM proveedores AS s LEFT JOIN ciudades AS c ON c.id_ciudad = s.id_ciudad WHERE c.id_ciudad IS NULL
```

{{query:J03 · Proveedores con ciudad desconocida}}

###### J04 · Clientes con ciudad desconocida

Cuenta clientes cuya ciudad no existe.

Palabras clave: `enterprise`, `integrity`, `orphan`, `customers`

```sql
SELECT COUNT(*) AS orphans FROM clientes AS c LEFT JOIN ciudades AS ci ON ci.id_ciudad = c.id_ciudad WHERE ci.id_ciudad IS NULL
```

{{query:J04 · Clientes con ciudad desconocida}}

###### J05 · Almacenes con responsable desconocido

Cuenta almacenes cuyo responsable no existe.

Palabras clave: `enterprise`, `integrity`, `orphan`, `warehouses`

```sql
SELECT COUNT(*) AS orphans FROM almacenes AS w LEFT JOIN empleados AS e ON e.id_empleado = w.id_responsable WHERE e.id_empleado IS NULL
```

{{query:J05 · Almacenes con responsable desconocido}}

###### J06 · Vínculos de proveedor con lado desconocido

Cuenta filas de productos_proveedor cuyo proveedor o producto falta.

Palabras clave: `enterprise`, `integrity`, `orphan`, `supplier_products`

```sql
SELECT COUNT(*) AS orphans FROM productos_proveedor AS sp LEFT JOIN proveedores AS s ON s.id_proveedor = sp.id_proveedor LEFT JOIN productos AS p ON p.id_producto = sp.id_producto WHERE s.id_proveedor IS NULL OR p.id_producto IS NULL
```

{{query:J06 · Vínculos de proveedor con lado desconocido}}

###### J07 · Existencias con lado desconocido

Cuenta filas de existencias cuyo almacén o producto falta.

Palabras clave: `enterprise`, `integrity`, `orphan`, `inventory`

```sql
SELECT COUNT(*) AS orphans FROM existencias AS i LEFT JOIN almacenes AS w ON w.id_almacen = i.id_almacen LEFT JOIN productos AS p ON p.id_producto = i.id_producto WHERE w.id_almacen IS NULL OR p.id_producto IS NULL
```

{{query:J07 · Existencias con lado desconocido}}

###### J08 · Pedidos a proveedor con proveedor desconocido

Cuenta pedidos_proveedores cuyo proveedor o almacén falta.

Palabras clave: `enterprise`, `integrity`, `orphan`, `supplier_orders`

```sql
SELECT COUNT(*) AS orphans FROM pedidos_proveedores AS so LEFT JOIN proveedores AS s ON s.id_proveedor = so.id_proveedor LEFT JOIN almacenes AS w ON w.id_almacen = so.id_almacen WHERE s.id_proveedor IS NULL OR w.id_almacen IS NULL
```

{{query:J08 · Pedidos a proveedor con proveedor desconocido}}

###### J09 · Líneas de pedido a proveedor con lado desconocido

Cuenta líneas_pedido_proveedor cuya cabecera o producto falta.

Palabras clave: `enterprise`, `integrity`, `orphan`, `supplier_order_lines`

```sql
SELECT COUNT(*) AS orphans FROM lineas_pedido_proveedor AS sol LEFT JOIN pedidos_proveedores AS so ON so.id_pedido_proveedor = sol.id_pedido_proveedor LEFT JOIN productos AS p ON p.id_producto = sol.id_producto WHERE so.id_pedido_proveedor IS NULL OR p.id_producto IS NULL
```

{{query:J09 · Líneas de pedido a proveedor con lado desconocido}}

###### J10 · Compras con lado desconocido

Cuenta compras cuyo proveedor o almacén falta.

Palabras clave: `enterprise`, `integrity`, `orphan`, `purchases`

```sql
SELECT COUNT(*) AS orphans FROM compras AS pu LEFT JOIN proveedores AS s ON s.id_proveedor = pu.id_proveedor LEFT JOIN almacenes AS w ON w.id_almacen = pu.id_almacen WHERE s.id_proveedor IS NULL OR w.id_almacen IS NULL
```

{{query:J10 · Compras con lado desconocido}}

###### J11 · Líneas de compra con lado desconocido

Cuenta líneas_compra cuya cabecera o producto falta.

Palabras clave: `enterprise`, `integrity`, `orphan`, `purchase_lines`

```sql
SELECT COUNT(*) AS orphans FROM lineas_compra AS pl LEFT JOIN compras AS pu ON pu.id_compra = pl.id_compra LEFT JOIN productos AS p ON p.id_producto = pl.id_producto WHERE pu.id_compra IS NULL OR p.id_producto IS NULL
```

{{query:J11 · Líneas de compra con lado desconocido}}

###### J12 · Pedidos de cliente con lado desconocido

Cuenta pedidos_clientes cuyo cliente o almacén falta.

Palabras clave: `enterprise`, `integrity`, `orphan`, `customer_orders`

```sql
SELECT COUNT(*) AS orphans FROM pedidos_clientes AS co LEFT JOIN clientes AS c ON c.id_cliente = co.id_cliente LEFT JOIN almacenes AS w ON w.id_almacen = co.id_almacen WHERE c.id_cliente IS NULL OR w.id_almacen IS NULL
```

{{query:J12 · Pedidos de cliente con lado desconocido}}

###### J13 · Líneas de pedido de cliente con lado desconocido

Cuenta líneas_pedido_cliente cuya cabecera o producto falta.

Palabras clave: `enterprise`, `integrity`, `orphan`, `customer_order_lines`

```sql
SELECT COUNT(*) AS orphans FROM lineas_pedido_cliente AS col LEFT JOIN pedidos_clientes AS co ON co.id_pedido_cliente = col.id_pedido_cliente LEFT JOIN productos AS p ON p.id_producto = col.id_producto WHERE co.id_pedido_cliente IS NULL OR p.id_producto IS NULL
```

{{query:J13 · Líneas de pedido de cliente con lado desconocido}}

###### J14 · Ventas con lado desconocido

Cuenta ventas cuyo cliente o almacén falta.

Palabras clave: `enterprise`, `integrity`, `orphan`, `sales`

```sql
SELECT COUNT(*) AS orphans FROM ventas AS s LEFT JOIN clientes AS c ON c.id_cliente = s.id_cliente LEFT JOIN almacenes AS w ON w.id_almacen = s.id_almacen WHERE c.id_cliente IS NULL OR w.id_almacen IS NULL
```

{{query:J14 · Ventas con lado desconocido}}

###### J15 · Líneas de venta con lado desconocido

Cuenta líneas_venta cuya venta o producto falta.

Palabras clave: `enterprise`, `integrity`, `orphan`, `sale_lines`

```sql
SELECT COUNT(*) AS orphans FROM lineas_venta AS sl LEFT JOIN ventas AS s ON s.id_venta = sl.id_venta LEFT JOIN productos AS p ON p.id_producto = sl.id_producto WHERE s.id_venta IS NULL OR p.id_producto IS NULL
```

{{query:J15 · Líneas de venta con lado desconocido}}

###### J16 · Facturas con lado desconocido

Cuenta facturas cuya venta o cliente falta.

Palabras clave: `enterprise`, `integrity`, `orphan`, `invoices`

```sql
SELECT COUNT(*) AS orphans FROM facturas AS i LEFT JOIN ventas AS s ON s.id_venta = i.id_venta WHERE s.id_venta IS NULL
```

{{query:J16 · Facturas con lado desconocido}}

###### J17 · Líneas de factura con lado desconocido

Cuenta líneas_factura cuya factura o línea de venta falta.

Palabras clave: `enterprise`, `integrity`, `orphan`, `invoice_lines`

```sql
SELECT COUNT(*) AS orphans FROM lineas_factura AS il LEFT JOIN facturas AS i ON i.id_factura = il.id_factura LEFT JOIN lineas_venta AS sl ON sl.id_linea_venta = il.id_linea_venta WHERE i.id_factura IS NULL OR sl.id_linea_venta IS NULL
```

{{query:J17 · Líneas de factura con lado desconocido}}

###### J18 · Albaranes con lado desconocido

Cuenta albaranes cuya venta o cliente falta.

Palabras clave: `enterprise`, `integrity`, `orphan`, `delivery_notes`

```sql
SELECT COUNT(*) AS orphans FROM albaranes AS dn LEFT JOIN ventas AS s ON s.id_venta = dn.id_venta WHERE s.id_venta IS NULL
```

{{query:J18 · Albaranes con lado desconocido}}

###### J19 · Líneas de albarán con lado desconocido

Cuenta líneas_albarán cuyo albarán o línea de venta falta.

Palabras clave: `enterprise`, `integrity`, `orphan`, `delivery_note_lines`

```sql
SELECT COUNT(*) AS orphans FROM lineas_albaran AS dnl LEFT JOIN albaranes AS dn ON dn.id_albaran = dnl.id_albaran LEFT JOIN lineas_venta AS sl ON sl.id_linea_venta = dnl.id_linea_venta WHERE dn.id_albaran IS NULL OR sl.id_linea_venta IS NULL
```

{{query:J19 · Líneas de albarán con lado desconocido}}

###### J20 · Pagos con factura desconocida

Cuenta pagos cuya factura falta.

Palabras clave: `enterprise`, `integrity`, `orphan`, `payments`

```sql
SELECT COUNT(*) AS orphans FROM pagos AS p LEFT JOIN facturas AS i ON i.id_factura = p.id_factura WHERE i.id_factura IS NULL
```

{{query:J20 · Pagos con factura desconocida}}

###### J21 · SKU duplicados

Lista SKU de producto usados más de una vez.

Palabras clave: `enterprise`, `integrity`, `duplicates`, `products`

```sql
SELECT sku, COUNT(*) AS n FROM productos GROUP BY sku HAVING COUNT(*) > 1 ORDER BY sku
```

{{query:J21 · SKU duplicados}}

###### J22 · Identificadores fiscales de proveedor duplicados

Lista identificadores fiscales de proveedor usados más de una vez.

Palabras clave: `enterprise`, `integrity`, `duplicates`, `suppliers`

```sql
SELECT cif, COUNT(*) AS n FROM proveedores GROUP BY cif HAVING COUNT(*) > 1 ORDER BY cif
```

{{query:J22 · Identificadores fiscales de proveedor duplicados}}

###### J23 · Identificadores fiscales de cliente duplicados

Lista identificadores fiscales de cliente usados más de una vez.

Palabras clave: `enterprise`, `integrity`, `duplicates`, `customers`

```sql
SELECT cif, COUNT(*) AS n FROM clientes GROUP BY cif HAVING COUNT(*) > 1 ORDER BY cif
```

{{query:J23 · Identificadores fiscales de cliente duplicados}}

###### J24 · Números de pedido duplicados

Lista números de pedido de cliente usados más de una vez.

Palabras clave: `enterprise`, `integrity`, `duplicates`, `customer_orders`

```sql
SELECT numero_pedido, COUNT(*) AS n FROM pedidos_clientes GROUP BY numero_pedido HAVING COUNT(*) > 1 ORDER BY numero_pedido
```

{{query:J24 · Números de pedido duplicados}}

###### J25 · Stock negativo

Cuenta filas de existencias con cantidad negativa.

Palabras clave: `enterprise`, `integrity`, `inventory`, `negative`

```sql
SELECT COUNT(*) AS filas_malas FROM existencias WHERE cantidad < 0
```

{{query:J25 · Stock negativo}}

###### J26 · Los nombres obligatorios están presentes

Cuenta productos, proveedores y clientes con nombre vacío.

Palabras clave: `enterprise`, `integrity`, `null`, `required`

```sql
SELECT (SELECT COUNT(*) FROM productos WHERE nombre IS NULL OR TRIM(nombre) = '') + (SELECT COUNT(*) FROM proveedores WHERE nombre IS NULL OR TRIM(nombre) = '') + (SELECT COUNT(*) FROM clientes WHERE nombre IS NULL OR TRIM(nombre) = '') AS filas_malas
```

{{query:J26 · Los nombres obligatorios están presentes}}

###### J27 · Recepción anterior a la compra

Cuenta compras recibidas antes de su fecha de compra.

Palabras clave: `enterprise`, `integrity`, `dates`, `purchases`

```sql
SELECT COUNT(*) AS filas_malas FROM compras WHERE fecha_recepcion IS NOT NULL AND fecha_recepcion < fecha_compra
```

{{query:J27 · Recepción anterior a la compra}}

###### J28 · Vencimiento anterior a la emisión

Cuenta facturas cuya fecha de vencimiento es anterior a la de emisión.

Palabras clave: `enterprise`, `integrity`, `dates`, `invoices`

```sql
SELECT COUNT(*) AS filas_malas FROM facturas WHERE fecha_vencimiento < fecha_factura
```

{{query:J28 · Vencimiento anterior a la emisión}}

###### J29 · Entrega anterior a la venta

Cuenta entregas cuya fecha es anterior a la fecha de venta.

Palabras clave: `enterprise`, `integrity`, `dates`, `delivery`

```sql
SELECT COUNT(*) AS filas_malas FROM albaranes AS dn INNER JOIN ventas AS s ON s.id_venta = dn.id_venta WHERE dn.fecha_entrega < s.fecha_venta
```

{{query:J29 · Entrega anterior a la venta}}

###### J30 · Entregado más que vendido

Cuenta líneas de albarán con más unidades entregadas que vendidas.

Palabras clave: `enterprise`, `integrity`, `delivery`, `quantity`

```sql
SELECT COUNT(*) AS filas_malas FROM lineas_albaran AS dnl INNER JOIN lineas_venta AS sl ON sl.id_linea_venta = dnl.id_linea_venta WHERE dnl.cantidad_entregada > sl.cantidad
```

{{query:J30 · Entregado más que vendido}}

###### J31 · Pagos por encima del total de factura

Cuenta facturas cuyos pagos superan el importe facturado.

Palabras clave: `enterprise`, `integrity`, `payments`, `invoices`

```sql
SELECT COUNT(*) AS filas_malas FROM (SELECT i.id_factura, SUM(sl.cantidad * sl.precio_unitario * (1 - sl.descuento_pct / 100.0)) AS total, SUM(pa.importe) AS pagada FROM facturas AS i INNER JOIN lineas_factura AS il ON il.id_factura = i.id_factura INNER JOIN lineas_venta AS sl ON sl.id_linea_venta = il.id_linea_venta LEFT JOIN pagos AS pa ON pa.id_factura = i.id_factura GROUP BY i.id_factura) AS t WHERE pagada > total + 0.01
```

{{query:J31 · Pagos por encima del total de factura}}

###### J32 · Línea de factura de otra venta

Cuenta líneas de factura cuya línea de venta no pertenece a la venta de la factura.

Palabras clave: `enterprise`, `integrity`, `invoices`, `sale_lines`

```sql
SELECT COUNT(*) AS filas_malas FROM lineas_factura AS il INNER JOIN facturas AS i ON i.id_factura = il.id_factura INNER JOIN lineas_venta AS sl ON sl.id_linea_venta = il.id_linea_venta WHERE sl.id_venta <> i.id_venta
```

{{query:J32 · Línea de factura de otra venta}}

###### J33 · Productos inactivos vendidos

Lista productos inactivos que aparecen en una línea de venta.

Palabras clave: `enterprise`, `integrity`, `products`, `sales`

```sql
SELECT DISTINCT p.id_producto, p.nombre FROM productos AS p INNER JOIN lineas_venta AS sl ON sl.id_producto = p.id_producto WHERE p.es_activo = false ORDER BY p.id_producto
```

{{query:J33 · Productos inactivos vendidos}}

###### J34 · Proveedores inactivos con compras

Lista proveedores inactivos con compras.

Palabras clave: `enterprise`, `integrity`, `suppliers`, `purchases`

```sql
SELECT DISTINCT s.id_proveedor, s.nombre FROM proveedores AS s INNER JOIN compras AS p ON p.id_proveedor = s.id_proveedor WHERE s.es_activo = false ORDER BY s.id_proveedor
```

{{query:J34 · Proveedores inactivos con compras}}

###### J35 · Clientes inactivos con pedidos

Lista clientes inactivos con pedidos de cliente.

Palabras clave: `enterprise`, `integrity`, `customers`, `customer_orders`

```sql
SELECT DISTINCT c.id_cliente, c.nombre FROM clientes AS c INNER JOIN pedidos_clientes AS co ON co.id_cliente = c.id_cliente WHERE c.es_activo = false ORDER BY c.id_cliente
```

{{query:J35 · Clientes inactivos con pedidos}}

###### J36 · Ventas sin factura

Cuenta ventas que no tienen factura.

Palabras clave: `enterprise`, `integrity`, `sales`, `invoices`

```sql
SELECT COUNT(*) AS ventas_sin_factura FROM ventas AS s LEFT JOIN facturas AS i ON i.id_venta = s.id_venta WHERE i.id_factura IS NULL
```

{{query:J36 · Ventas sin factura}}

###### J37 · Facturas sin pagos

Cuenta facturas que no tienen ningún pago.

Palabras clave: `enterprise`, `integrity`, `invoices`, `payments`

```sql
SELECT COUNT(*) AS facturas_sin_pago FROM facturas AS i LEFT JOIN pagos AS p ON p.id_factura = i.id_factura WHERE p.id_pago IS NULL
```

{{query:J37 · Facturas sin pagos}}

###### J38 · Existencias sin fecha de recuento

Cuenta filas de existencias sin fecha de último recuento.

Palabras clave: `enterprise`, `integrity`, `inventory`, `null`

```sql
SELECT COUNT(*) AS sin_fecha FROM existencias WHERE fecha_ultimo_recuento IS NULL
```

{{query:J38 · Existencias sin fecha de recuento}}

###### J39 · Productos sin proveedor

Lista productos sin vínculo producto-proveedor.

Palabras clave: `enterprise`, `integrity`, `products`, `supplier_products`

```sql
SELECT p.id_producto, p.nombre FROM productos AS p LEFT JOIN productos_proveedor AS sp ON sp.id_producto = p.id_producto WHERE sp.id_producto_proveedor IS NULL ORDER BY p.id_producto
```

{{query:J39 · Productos sin proveedor}}

###### J40 · Proveedores sin catálogo

Lista proveedores sin vínculo producto-proveedor.

Palabras clave: `enterprise`, `integrity`, `suppliers`, `supplier_products`

```sql
SELECT s.id_proveedor, s.nombre FROM proveedores AS s LEFT JOIN productos_proveedor AS sp ON sp.id_proveedor = s.id_proveedor WHERE sp.id_producto_proveedor IS NULL ORDER BY s.id_proveedor
```

{{query:J40 · Proveedores sin catálogo}}

###### J41 · Fecha requerida anterior al pedido

Cuenta pedidos de cliente cuya fecha requerida es anterior a la del pedido.

Palabras clave: `enterprise`, `integrity`, `dates`, `customer_orders`

```sql
SELECT COUNT(*) AS filas_malas FROM pedidos_clientes WHERE fecha_requerida < fecha_pedido
```

{{query:J41 · Fecha requerida anterior al pedido}}

###### J42 · Fecha prevista anterior al pedido

Cuenta pedidos a proveedor cuya fecha prevista es anterior a la del pedido.

Palabras clave: `enterprise`, `integrity`, `dates`, `supplier_orders`

```sql
SELECT COUNT(*) AS filas_malas FROM pedidos_proveedores WHERE fecha_prevista < fecha_pedido
```

{{query:J42 · Fecha prevista anterior al pedido}}

###### J43 · Tipos de IVA fuera de 0 a 21

Cuenta líneas de compra y venta con tipo de IVA inválido.

Palabras clave: `enterprise`, `integrity`, `tax`, `range`

```sql
SELECT (SELECT COUNT(*) FROM lineas_compra WHERE tipo_iva < 0 OR tipo_iva > 21) + (SELECT COUNT(*) FROM lineas_venta WHERE tipo_iva < 0 OR tipo_iva > 21) AS filas_malas
```

{{query:J43 · Tipos de IVA fuera de 0 a 21}}

###### J44 · Descuentos fuera de 0 a 100

Cuenta líneas de pedido y venta con descuento inválido.

Palabras clave: `enterprise`, `integrity`, `discount`, `range`

```sql
SELECT (SELECT COUNT(*) FROM lineas_pedido_cliente WHERE descuento_pct < 0 OR descuento_pct > 100) + (SELECT COUNT(*) FROM lineas_venta WHERE descuento_pct < 0 OR descuento_pct > 100) AS filas_malas
```

{{query:J44 · Descuentos fuera de 0 a 100}}

###### J45 · Existencias por debajo del nivel de reposición

Lista filas de stock por debajo de su nivel de reposición.

Palabras clave: `enterprise`, `integrity`, `inventory`, `low-stock`

```sql
SELECT i.id_existencia, i.id_almacen, i.id_producto, i.cantidad, i.nivel_reposicion FROM existencias AS i WHERE i.cantidad < i.nivel_reposicion ORDER BY i.cantidad, i.id_existencia LIMIT 15
```

{{query:J45 · Existencias por debajo del nivel de reposición}}

###### J46 · Resumen de recuentos

Una fila con el número de filas de cada tabla, construida con subconsultas escalares.

Palabras clave: `enterprise`, `integrity`, `count`, `summary`

```sql
SELECT (SELECT COUNT(*) FROM paises) AS paises, (SELECT COUNT(*) FROM ciudades) AS ciudades, (SELECT COUNT(*) FROM lineas_producto) AS lineas_producto, (SELECT COUNT(*) FROM productos) AS productos, (SELECT COUNT(*) FROM proveedores) AS proveedores, (SELECT COUNT(*) FROM clientes) AS clientes, (SELECT COUNT(*) FROM almacenes) AS almacenes, (SELECT COUNT(*) FROM empleados) AS empleados, (SELECT COUNT(*) FROM productos_proveedor) AS productos_proveedor, (SELECT COUNT(*) FROM existencias) AS existencias, (SELECT COUNT(*) FROM pedidos_proveedores) AS pedidos_proveedores, (SELECT COUNT(*) FROM lineas_pedido_proveedor) AS lineas_pedido_proveedor, (SELECT COUNT(*) FROM compras) AS compras, (SELECT COUNT(*) FROM lineas_compra) AS lineas_compra, (SELECT COUNT(*) FROM pedidos_clientes) AS pedidos_clientes, (SELECT COUNT(*) FROM lineas_pedido_cliente) AS lineas_pedido_cliente, (SELECT COUNT(*) FROM ventas) AS ventas, (SELECT COUNT(*) FROM lineas_venta) AS lineas_venta, (SELECT COUNT(*) FROM facturas) AS facturas, (SELECT COUNT(*) FROM lineas_factura) AS lineas_factura, (SELECT COUNT(*) FROM albaranes) AS albaranes, (SELECT COUNT(*) FROM lineas_albaran) AS lineas_albaran, (SELECT COUNT(*) FROM pagos) AS pagos
```

{{query:J46 · Resumen de recuentos}}

### G · Vistas y consultas como tablas

#### G01 · Ingresos por línea de producto

Una consulta guardada que agrupa productos e ingresos por línea.

Palabras clave: `enterprise`, `views`, `query-as-table`, `aggregation`, `revenue`

```sql
SELECT l.id_linea, l.nombre AS linea, COUNT(DISTINCT p.id_producto) AS productos, ROUND(COALESCE(SUM(sl.cantidad * sl.precio_unitario * (1 - sl.descuento_pct / 100.0)), 0), 2) AS ingresos FROM lineas_producto AS l LEFT JOIN productos AS p ON p.id_linea = l.id_linea LEFT JOIN lineas_venta AS sl ON sl.id_producto = p.id_producto GROUP BY l.id_linea, l.nombre ORDER BY l.id_linea
```

{{query:G01 · Ingresos por línea de producto}}

#### G02 · Resumen de ventas por producto

Una vista por producto con unidades e ingresos.

Palabras clave: `enterprise`, `views`, `query-as-table`, `products`, `revenue`

```sql
SELECT p.id_producto, p.nombre AS producto, COALESCE(SUM(sl.cantidad), 0) AS unidades, ROUND(COALESCE(SUM(sl.cantidad * sl.precio_unitario * (1 - sl.descuento_pct / 100.0)), 0), 2) AS ingresos FROM productos AS p LEFT JOIN lineas_venta AS sl ON sl.id_producto = p.id_producto GROUP BY p.id_producto, p.nombre ORDER BY p.id_producto
```

{{query:G02 · Resumen de ventas por producto}}

#### G03 · Líneas principales por ingresos

Una consulta externa lee G01 y ordena por ingresos.

Palabras clave: `enterprise`, `views`, `query-as-table`, `order`

```sql
SELECT linea, productos, ingresos FROM [G01 · Ingresos por línea de producto] AS v ORDER BY ingresos DESC, linea LIMIT 6
```

{{query:G03 · Líneas principales por ingresos}}

#### G04 · Vista de una vista

Una consulta lee G03, que a su vez lee G01.

Palabras clave: `enterprise`, `views`, `view-of-view`

```sql
SELECT linea, ingresos FROM [G03 · Líneas principales por ingresos] AS t WHERE ingresos > 1000 ORDER BY ingresos DESC
```

{{query:G04 · Vista de una vista}}

#### G05 · Cinco productos principales por ingresos

Una vista limitada de ventas por producto.

Palabras clave: `enterprise`, `views`, `limit`, `products`

```sql
SELECT producto, unidades, ingresos FROM [G02 · Resumen de ventas por producto] AS p ORDER BY ingresos DESC, producto LIMIT 5
```

{{query:G05 · Cinco productos principales por ingresos}}

#### G06 · Leer una vista limitada

La consulta externa ve el LIMIT ya aplicado.

Palabras clave: `enterprise`, `views`, `limit`, `materialized`

```sql
SELECT * FROM [G05 · Cinco productos principales por ingresos] AS t ORDER BY ingresos DESC
```

{{query:G06 · Leer una vista limitada}}

#### G07 · Doble agregación sobre una vista

El resultado de G01 se agrega de nuevo.

Palabras clave: `enterprise`, `views`, `double-aggregation`, `sum`

```sql
SELECT COUNT(*) AS lineas, SUM(productos) AS productos, ROUND(SUM(ingresos), 2) AS ingresos FROM [G01 · Ingresos por línea de producto] AS v
```

{{query:G07 · Doble agregación sobre una vista}}

#### G08 · Vista en una subconsulta

Una vista se lee dentro de IN.

Palabras clave: `enterprise`, `views`, `subquery`

```sql
SELECT id_linea, COUNT(*) AS productos FROM productos WHERE id_linea IN (SELECT id_linea FROM [G01 · Ingresos por línea de producto] WHERE ingresos > 1000) GROUP BY id_linea ORDER BY id_linea
```

{{query:G08 · Vista en una subconsulta}}

#### G09 · Vista como tabla derivada

Una vista se usa en una tabla derivada con un filtro adicional.

Palabras clave: `enterprise`, `views`, `derived-table`

```sql
SELECT t.linea, t.ingresos FROM (SELECT linea, ingresos FROM [G01 · Ingresos por línea de producto]) AS t WHERE t.ingresos >= 500 ORDER BY t.ingresos DESC
```

{{query:G09 · Vista como tabla derivada}}

#### G10 · Vista reunida con una tabla

Una vista se une a líneas_producto.

Palabras clave: `enterprise`, `views`, `join`

```sql
SELECT l.id_linea, l.nombre AS linea, v.productos FROM lineas_producto AS l INNER JOIN [G01 · Ingresos por línea de producto] AS v ON v.id_linea = l.id_linea ORDER BY l.id_linea
```

{{query:G10 · Vista reunida con una tabla}}

#### G11 · Nombres de columna duplicados en una vista

Cuando una vista repite un nombre de columna, la consulta externa ve el último.

Palabras clave: `enterprise`, `views`, `duplicate-columns`

```sql
SELECT p.nombre, l.nombre FROM productos AS p INNER JOIN lineas_producto AS l ON l.id_linea = p.id_linea ORDER BY p.id_producto LIMIT 5
```

{{query:G11 · Nombres de columna duplicados en una vista}}

#### G12 · Leer una vista con nombres duplicados

El nombre duplicado conserva solo el último valor.

Palabras clave: `enterprise`, `views`, `duplicate-columns`

```sql
SELECT * FROM [G11 · Nombres de columna duplicados en una vista] AS d ORDER BY nombre LIMIT 5
```

{{query:G12 · Leer una vista con nombres duplicados}}

#### G13 · Vista vacía

Una vista que no devuelve filas.

Palabras clave: `enterprise`, `views`, `empty`

```sql
SELECT id_producto, nombre FROM productos WHERE id_producto < 0
```

{{query:G13 · Vista vacía}}

#### G14 · Leer una vista vacía

Una vista vacía es una tabla vacía, no un error.

Palabras clave: `enterprise`, `views`, `empty`, `count`

```sql
SELECT COUNT(*) AS n FROM [G13 · Vista vacía]
```

{{query:G14 · Leer una vista vacía}}

#### G15 · Vista parametrizada

Una vista que lleva un parámetro de rango.

Palabras clave: `enterprise`, `views`, `parameters`

```sql
SELECT id_producto, nombre, precio_unitario FROM productos WHERE precio_unitario >= {{0..500 | Precio mínimo}} ORDER BY id_producto LIMIT 8
```

{{query:G15 · Vista parametrizada}}

#### G16 · Leer una vista parametrizada

Se usa el valor por defecto del parámetro cuando se lee la vista.

Palabras clave: `enterprise`, `views`, `parameters`

```sql
SELECT * FROM [G15 · Vista parametrizada] AS v WHERE v.precio_unitario < 100 ORDER BY v.id_producto
```

{{query:G16 · Leer una vista parametrizada}}

#### G17 · Vista en una operación de conjuntos

Una vista se combina con una tabla mediante UNION.

Palabras clave: `enterprise`, `views`, `union`

```sql
SELECT linea FROM [G03 · Líneas principales por ingresos] UNION SELECT nombre FROM lineas_producto WHERE id_linea <= 2 ORDER BY linea
```

{{query:G17 · Vista en una operación de conjuntos}}

#### G18 · Vista con alias

Una vista toma un alias y columnas cualificadas.

Palabras clave: `enterprise`, `views`, `alias`

```sql
SELECT v.linea, v.productos FROM [G01 · Ingresos por línea de producto] AS v ORDER BY v.productos DESC, v.linea LIMIT 5
```

{{query:G18 · Vista con alias}}

#### G19 · Vista de una vista con LIMIT

Una vista limitada de otra vista.

Palabras clave: `enterprise`, `views`, `view-of-view`, `limit`

```sql
SELECT linea, ingresos FROM [G03 · Líneas principales por ingresos] AS t ORDER BY ingresos DESC LIMIT 3
```

{{query:G19 · Vista de una vista con LIMIT}}

#### G20 · Leer una vista de una vista con LIMIT

El límite de la vista interna llega ya aplicado.

Palabras clave: `enterprise`, `views`, `view-of-view`, `limit`

```sql
SELECT * FROM [G19 · Vista de una vista con LIMIT] AS t ORDER BY ingresos DESC
```

{{query:G20 · Leer una vista de una vista con LIMIT}}

### H · Parámetros

#### H01 · Rango en WHERE

Un parámetro de rango filtra el precio del producto.

Palabras clave: `enterprise`, `parameters`, `range`, `where`

```sql
SELECT id_producto, nombre, precio_unitario FROM productos WHERE precio_unitario >= {{0..500 | Precio mínimo}} ORDER BY id_producto LIMIT 10
```

{{query:H01 · Rango en WHERE}}

#### H02 · Dos rangos en BETWEEN

El precio mínimo y el máximo son dos parámetros independientes.

Palabras clave: `enterprise`, `parameters`, `range`, `between`

```sql
SELECT id_producto, nombre, precio_unitario FROM productos WHERE precio_unitario BETWEEN {{0..500 | Precio mínimo}} AND {{0..500 | Precio máximo}} ORDER BY precio_unitario, id_producto LIMIT 10
```

{{query:H02 · Dos rangos en BETWEEN}}

#### H03 · Parámetro de subconsulta en IN

Las opciones proceden de un SELECT.

Palabras clave: `enterprise`, `parameters`, `subquery`, `in`

```sql
SELECT id_cliente, nombre FROM clientes WHERE id_cliente IN {{SELECT id_cliente FROM pedidos_clientes WHERE estado = 'entregado'}} ORDER BY id_cliente LIMIT 10
```

{{query:H03 · Parámetro de subconsulta en IN}}

#### H04 · Parámetro de referencia a consulta

Las opciones proceden de una consulta guardada.

Palabras clave: `enterprise`, `parameters`, `reference`, `query`

```sql
SELECT id_producto, nombre FROM productos WHERE id_linea IN {{G01 · Ingresos por línea de producto | Línea}} ORDER BY id_producto LIMIT 10
```

{{query:H04 · Parámetro de referencia a consulta}}

#### H05 · Parámetro de referencia a tabla

Las opciones son los identificadores de ciudad de una tabla.

Palabras clave: `enterprise`, `parameters`, `reference`, `table`

```sql
SELECT id_cliente, nombre, id_ciudad FROM clientes WHERE id_ciudad IN {{ciudades | Ciudad}} ORDER BY id_cliente LIMIT 10
```

{{query:H05 · Parámetro de referencia a tabla}}

#### H06 · Etiqueta de parámetro

La etiqueta tras la barra da nombre al desplegable.

Palabras clave: `enterprise`, `parameters`, `label`

```sql
SELECT id_almacen, SUM(cantidad) AS unidades FROM existencias WHERE id_almacen = {{1..8 | Almacén}} GROUP BY id_almacen
```

{{query:H06 · Etiqueta de parámetro}}

#### H07 · Varios parámetros

Dos parámetros de subconsulta en el mismo WHERE.

Palabras clave: `enterprise`, `parameters`, `multiple`

```sql
SELECT id_pedido_cliente, numero_pedido, estado, prioridad FROM pedidos_clientes WHERE estado = {{SELECT estado FROM pedidos_clientes | Estado}} AND prioridad = {{SELECT prioridad FROM pedidos_clientes | Prioridad}} ORDER BY id_pedido_cliente LIMIT 10
```

{{query:H07 · Varios parámetros}}

#### H08 · Parámetro en HAVING

Un parámetro de rango filtra un recuento de grupo.

Palabras clave: `enterprise`, `parameters`, `having`, `range`

```sql
SELECT id_linea, COUNT(*) AS productos FROM productos GROUP BY id_linea HAVING COUNT(*) >= {{1..10 | Productos mínimos}} ORDER BY id_linea
```

{{query:H08 · Parámetro en HAVING}}

#### H09 · Parámetro en SELECT

Un parámetro puede ser una expresión proyectada.

Palabras clave: `enterprise`, `parameters`, `select`, `no-from`

```sql
SELECT {{1..5 | Número}} AS n, {{1..5 | Número}} + 1 AS siguiente_n
```

{{query:H09 · Parámetro en SELECT}}

#### H10 · Parámetro en ORDER BY

Un parámetro elige la posición de orden.

Palabras clave: `enterprise`, `parameters`, `order`

```sql
SELECT id_producto, nombre, precio_unitario FROM productos ORDER BY {{1..3 | Columna}} LIMIT 8
```

{{query:H10 · Parámetro en ORDER BY}}

#### H11 · Parámetro en NOT IN

IN y NOT IN expanden toda la lista de opciones.

Palabras clave: `enterprise`, `parameters`, `not-in`

```sql
SELECT id_producto, nombre FROM productos WHERE id_producto NOT IN {{0..100 | Producto}} ORDER BY id_producto LIMIT 8
```

{{query:H11 · Parámetro en NOT IN}}

#### H12 · Parámetro en LIKE

Un parámetro de subconsulta proporciona un patrón.

Palabras clave: `enterprise`, `parameters`, `like`, `subquery`

```sql
SELECT id_cliente, nombre FROM clientes WHERE nombre LIKE {{SELECT SUBSTR(nombre, 1, 1) || '%' FROM clientes WHERE id_cliente = 1}} ORDER BY id_cliente LIMIT 8
```

{{query:H12 · Parámetro en LIKE}}

#### H13 · Parámetro con concatenación

El || de SQL no se confunde con el separador de etiqueta del parámetro.

Palabras clave: `enterprise`, `parameters`, `concat`, `label`

```sql
SELECT {{1..3 | Número}} || 'x' AS valor, {{1..3}} || ' and ' || {{1..3}} AS pareja
```

{{query:H13 · Parámetro con concatenación}}

#### H14 · Parámetro en CASE

Un parámetro se usa dentro de una condición CASE.

Palabras clave: `enterprise`, `parameters`, `case`

```sql
SELECT id_producto, nombre, CASE WHEN precio_unitario >= {{0..500 | Precio mínimo}} THEN 'yes' ELSE 'no' END AS seleccionado FROM productos ORDER BY id_producto LIMIT 8
```

{{query:H14 · Parámetro en CASE}}

#### H15 · Parámetro en una subconsulta

El parámetro vive dentro de la subconsulta.

Palabras clave: `enterprise`, `parameters`, `subquery`

```sql
SELECT id_cliente, nombre FROM clientes WHERE id_cliente IN (SELECT id_cliente FROM pedidos_clientes WHERE id_almacen = {{1..8 | Almacén}}) ORDER BY id_cliente LIMIT 8
```

{{query:H15 · Parámetro en una subconsulta}}

#### H16 · Parámetro en JOIN ON

La condición de reunión usa un parámetro de rango.

Palabras clave: `enterprise`, `parameters`, `join`, `on`

```sql
SELECT p.nombre AS producto, sl.cantidad FROM productos AS p INNER JOIN lineas_venta AS sl ON sl.id_producto = p.id_producto AND sl.cantidad >= {{0..50 | Unidades mínimas}} ORDER BY p.id_producto, sl.id_linea_venta LIMIT 8
```

{{query:H16 · Parámetro en JOIN ON}}

#### H17 · Parámetro en VALUES

Un parámetro es un valor de una fila VALUES.

Palabras clave: `enterprise`, `parameters`, `values`

```sql
VALUES ({{1..5 | Número}}, 'row'), ({{1..5 | Número}}, 'other') ORDER BY 1
```

{{query:H17 · Parámetro en VALUES}}

#### H18 · Parámetro en el filtro base de PIVOT

Un parámetro de rango filtra la fuente del PIVOT.

Palabras clave: `enterprise`, `parameters`, `pivot`

```sql
PIVOT FROM ventas
WHERE (id_almacen = {{1..8 | Almacén}})
ROWS    estado
COLUMNS metodo_pago
VALUES  COUNT(*) AS ventas;
```

{{query:H18 · Parámetro en el filtro base de PIVOT}}

#### H19 · Parámetro en el eje de PIVOT

El parámetro elige los miembros de fila de un eje PIVOT.

Palabras clave: `enterprise`, `parameters`, `pivot`

```sql
PIVOT FROM pedidos_clientes
WHERE (id_almacen = {{1..8 | Almacén}})
ROWS    estado
COLUMNS prioridad
VALUES  COUNT(*) AS pedidos;
```

{{query:H19 · Parámetro en el eje de PIVOT}}

#### H20 · Script con un parámetro

El código JavaScript también acepta la notación de parámetros.

Palabras clave: `enterprise`, `parameters`, `script`

```sql
SELECT id_pago, importe FROM pagos WHERE importe >= {{1..1000 | Importe mínimo}} ORDER BY importe DESC LIMIT 8
```

{{query:H20 · Script con un parámetro}}

#### H21 · Script con dos parámetros

Dos parámetros independientes en un script.

Palabras clave: `enterprise`, `parameters`, `script`

```sql
SELECT id_venta, numero_venta FROM ventas WHERE id_cliente = {{SELECT id_cliente FROM clientes | Cliente}} AND estado = {{SELECT estado FROM ventas | Estado}} ORDER BY id_venta LIMIT 8
```

{{query:H21 · Script con dos parámetros}}

#### H22 · El valor por defecto es el primero

Un rango empieza en su primer valor.

Palabras clave: `enterprise`, `parameters`, `default`, `range`

```sql
SELECT {{5..9 | Número}} AS primer_valor, {{9..5 | Reverse range}} AS valor_inverso
```

{{query:H22 · El valor por defecto es el primero}}

### I · PIVOT

#### I01 · Ventas por estado y método de pago

Un PIVOT básico con un eje de filas, un eje de columnas y COUNT(*) como medida.

Palabras clave: `enterprise`, `pivot`, `count`, `sales`

```sql
PIVOT FROM ventas
ROWS    estado
COLUMNS metodo_pago
VALUES  COUNT(*) AS ventas;
```

{{query:I01 · Ventas por estado y método de pago}}

#### I02 · Ingresos por almacén y estado

PIVOT sobre una reunión de tres tablas; SUM es la medida.

Palabras clave: `enterprise`, `pivot`, `sum`, `join`, `revenue`

```sql
PIVOT FROM ventas AS s INNER JOIN lineas_venta AS sl ON sl.id_venta = s.id_venta INNER JOIN almacenes AS w ON w.id_almacen = s.id_almacen
ROWS    w.nombre AS almacen
COLUMNS s.estado
VALUES  SUM(sl.cantidad * sl.precio_unitario * (1 - sl.descuento_pct / 100.0)) AS ingresos;
```

{{query:I02 · Ingresos por almacén y estado}}

#### I03 · Unidades por almacén y estado

SUM de la cantidad vendida por almacén y estado.

Palabras clave: `enterprise`, `pivot`, `sum`, `units`, `warehouses`

```sql
PIVOT FROM ventas AS s INNER JOIN lineas_venta AS sl ON sl.id_venta = s.id_venta INNER JOIN almacenes AS w ON w.id_almacen = s.id_almacen
ROWS    w.nombre AS almacen
COLUMNS s.estado
VALUES  SUM(sl.cantidad) AS unidades;
```

{{query:I03 · Unidades por almacén y estado}}

#### I04 · Ventas por mes y estado

Una expresión SUBSTR como dimensión de fila.

Palabras clave: `enterprise`, `pivot`, `date`, `expression`

```sql
PIVOT FROM ventas
ROWS    SUBSTR(fecha_venta, 1, 7) AS mes
COLUMNS estado
VALUES  COUNT(*) AS ventas;
```

{{query:I04 · Ventas por mes y estado}}

#### I05 · Ventas por estado y meses principales

LIMIT limita la última dimensión de columna a seis meses.

Palabras clave: `enterprise`, `pivot`, `limit`, `date`

```sql
PIVOT FROM ventas
ROWS    estado
COLUMNS SUBSTR(fecha_venta, 1, 7) AS mes
        LIMIT 6 RANKED BY COUNT(*) DESC
VALUES  COUNT(*) AS ventas;
```

{{query:I05 · Ventas por estado y meses principales}}

#### I06 · Pedidos por prioridad y estado

PIVOT sobre pedidos_clientes con COUNT(*).

Palabras clave: `enterprise`, `pivot`, `customer_orders`

```sql
PIVOT FROM pedidos_clientes
ROWS    prioridad
COLUMNS estado
VALUES  COUNT(*) AS pedidos;
```

{{query:I06 · Pedidos por prioridad y estado}}

#### I07 · Pedidos por almacén y prioridad

Une almacenes para mostrar sus nombres en el eje de filas.

Palabras clave: `enterprise`, `pivot`, `join`, `warehouses`

```sql
PIVOT FROM pedidos_clientes AS co INNER JOIN almacenes AS w ON w.id_almacen = co.id_almacen
ROWS    w.nombre AS almacen
COLUMNS co.prioridad
VALUES  COUNT(*) AS pedidos;
```

{{query:I07 · Pedidos por almacén y prioridad}}

#### I08 · Compras por estado y método de pago

PIVOT sobre compras.

Palabras clave: `enterprise`, `pivot`, `purchases`

```sql
PIVOT FROM compras
ROWS    estado
COLUMNS metodo_pago
VALUES  COUNT(*) AS compras;
```

{{query:I08 · Compras por estado y método de pago}}

#### I09 · Gasto por proveedor y estado

Los cinco proveedores principales por gasto de compra.

Palabras clave: `enterprise`, `pivot`, `limit`, `suppliers`, `sum`

```sql
PIVOT FROM compras AS pu INNER JOIN lineas_compra AS pl ON pl.id_compra = pu.id_compra INNER JOIN proveedores AS s ON s.id_proveedor = pu.id_proveedor
ROWS    s.nombre AS proveedor
        LIMIT 5 RANKED BY SUM(pl.cantidad * pl.coste_unitario * (1 - pl.descuento_pct / 100.0)) DESC
COLUMNS pu.estado
VALUES  SUM(pl.cantidad * pl.coste_unitario * (1 - pl.descuento_pct / 100.0)) AS gasto;
```

{{query:I09 · Gasto por proveedor y estado}}

#### I10 · Unidades compradas por almacén y estado

SUM de las cantidades compradas.

Palabras clave: `enterprise`, `pivot`, `sum`, `purchases`

```sql
PIVOT FROM compras AS pu INNER JOIN lineas_compra AS pl ON pl.id_compra = pu.id_compra INNER JOIN almacenes AS w ON w.id_almacen = pu.id_almacen
ROWS    w.nombre AS almacen
COLUMNS pu.estado
VALUES  SUM(pl.cantidad) AS unidades;
```

{{query:I10 · Unidades compradas por almacén y estado}}

#### I11 · Productos por línea y actividad

COUNT y AVG sobre el catálogo de productos.

Palabras clave: `enterprise`, `pivot`, `products`, `avg`

```sql
PIVOT FROM productos AS p INNER JOIN lineas_producto AS l ON l.id_linea = p.id_linea
ROWS    l.nombre AS linea
COLUMNS p.es_activo
VALUES  COUNT(*) AS productos,
        AVG(p.precio_unitario) AS precio_medio;
```

{{query:I11 · Productos por línea y actividad}}

#### I12 · Precios de producto: todas las agregaciones

COUNT, SUM, AVG, MIN y MAX en el mismo PIVOT.

Palabras clave: `enterprise`, `pivot`, `aggregates`, `products`

```sql
PIVOT FROM productos AS p INNER JOIN lineas_producto AS l ON l.id_linea = p.id_linea
ROWS    l.nombre AS linea
COLUMNS p.es_activo
VALUES  COUNT(*) AS productos,
        SUM(p.precio_unitario) AS precio_total,
        AVG(p.precio_unitario) AS precio_medio,
        MIN(p.precio_unitario) AS precio_minimo,
        MAX(p.precio_unitario) AS precio_maximo;
```

{{query:I12 · Precios de producto: todas las agregaciones}}

#### I13 · Stock por almacén y línea

SUM de las cantidades de existencias por almacén y línea de producto.

Palabras clave: `enterprise`, `pivot`, `inventory`, `sum`

```sql
PIVOT FROM existencias AS i INNER JOIN almacenes AS w ON w.id_almacen = i.id_almacen INNER JOIN productos AS p ON p.id_producto = i.id_producto INNER JOIN lineas_producto AS l ON l.id_linea = p.id_linea
ROWS    w.nombre AS almacen
COLUMNS l.nombre AS linea
VALUES  SUM(i.cantidad) AS unidades;
```

{{query:I13 · Stock por almacén y línea}}

#### I14 · Stock por línea y almacén

Los mismos datos con los ejes intercambiados.

Palabras clave: `enterprise`, `pivot`, `inventory`, `axes`

```sql
PIVOT FROM existencias AS i INNER JOIN almacenes AS w ON w.id_almacen = i.id_almacen INNER JOIN productos AS p ON p.id_producto = i.id_producto INNER JOIN lineas_producto AS l ON l.id_linea = p.id_linea
ROWS    l.nombre AS linea
COLUMNS w.nombre AS almacen
VALUES  SUM(i.cantidad) AS unidades;
```

{{query:I14 · Stock por línea y almacén}}

#### I15 · Facturas por estado y método de pago

COUNT sobre facturas.

Palabras clave: `enterprise`, `pivot`, `invoices`

```sql
PIVOT FROM facturas
ROWS    estado
COLUMNS metodo_pago
VALUES  COUNT(*) AS facturas;
```

{{query:I15 · Facturas por estado y método de pago}}

#### I16 · Facturas por mes y estado

Una expresión de fecha en el eje de filas.

Palabras clave: `enterprise`, `pivot`, `date`, `invoices`

```sql
PIVOT FROM facturas
ROWS    SUBSTR(fecha_factura, 1, 7) AS mes
COLUMNS estado
VALUES  COUNT(*) AS facturas;
```

{{query:I16 · Facturas por mes y estado}}

#### I17 · Pagos por método y mes

SUM de los importes de pago.

Palabras clave: `enterprise`, `pivot`, `payments`, `sum`

```sql
PIVOT FROM pagos
ROWS    metodo
COLUMNS SUBSTR(fecha_pago, 1, 7) AS mes
        LIMIT 6 RANKED BY SUM(importe) DESC
VALUES  SUM(importe) AS importe;
```

{{query:I17 · Pagos por método y mes}}

#### I18 · Entregas por estado y transportista

COUNT sobre albaranes.

Palabras clave: `enterprise`, `pivot`, `delivery`

```sql
PIVOT FROM albaranes
ROWS    estado
COLUMNS transportista
VALUES  COUNT(*) AS deliveries;
```

{{query:I18 · Entregas por estado y transportista}}

#### I19 · Entregas por transportista y estados principales

Los tres estados principales como columnas.

Palabras clave: `enterprise`, `pivot`, `limit`, `delivery`

```sql
PIVOT FROM albaranes
ROWS    transportista
COLUMNS estado
        LIMIT 3 RANKED BY COUNT(*) DESC
VALUES  COUNT(*) AS deliveries;
```

{{query:I19 · Entregas por transportista y estados principales}}

#### I20 · Clientes por segmento y actividad

COUNT y AVG del límite de crédito.

Palabras clave: `enterprise`, `pivot`, `customers`, `avg`

```sql
PIVOT FROM clientes
ROWS    segmento
COLUMNS es_activo
VALUES  COUNT(*) AS clientes,
        AVG(limite_credito) AS credito_medio;
```

{{query:I20 · Clientes por segmento y actividad}}

#### I21 · Clientes por país y segmento

PIVOT sobre una reunión de tres tablas.

Palabras clave: `enterprise`, `pivot`, `join`, `customers`, `countries`

```sql
PIVOT FROM clientes AS cu INNER JOIN ciudades AS ci ON ci.id_ciudad = cu.id_ciudad INNER JOIN paises AS co ON co.id_pais = ci.id_pais
ROWS    co.nombre AS pais
COLUMNS cu.segmento
VALUES  COUNT(*) AS clientes;
```

{{query:I21 · Clientes por país y segmento}}

#### I22 · Proveedores por país y actividad

COUNT de proveedores por país y actividad.

Palabras clave: `enterprise`, `pivot`, `suppliers`, `countries`

```sql
PIVOT FROM proveedores AS s INNER JOIN ciudades AS ci ON ci.id_ciudad = s.id_ciudad INNER JOIN paises AS co ON co.id_pais = ci.id_pais
ROWS    co.nombre AS pais
COLUMNS s.es_activo
VALUES  COUNT(*) AS proveedores;
```

{{query:I22 · Proveedores por país y actividad}}

#### I23 · Empleados por puesto y antigüedad

Una expresión booleana como dimensión de columna.

Palabras clave: `enterprise`, `pivot`, `employees`, `expression`

```sql
PIVOT FROM empleados
ROWS    puesto
COLUMNS id_empleado <= 6
VALUES  COUNT(*) AS empleados;
```

{{query:I23 · Empleados por puesto y antigüedad}}

#### I24 · Ventas por comercial y estado

Une empleados para mostrar el nombre del comercial.

Palabras clave: `enterprise`, `pivot`, `employees`, `sales`

```sql
PIVOT FROM ventas AS s INNER JOIN empleados AS e ON e.id_empleado = s.id_comercial
ROWS    e.nombre AS representative
COLUMNS s.estado
VALUES  COUNT(*) AS ventas;
```

{{query:I24 · Ventas por comercial y estado}}

#### I25 · Filtros base y de columna

El WHERE del PIVOT filtra filas de origen; el WHERE del BY elige columnas visibles.

Palabras clave: `enterprise`, `pivot`, `where`, `filter`

```sql
PIVOT FROM ventas
WHERE (estado <> 'cancelado')
ROWS    estado
COLUMNS metodo_pago
        KEEP metodo_pago IN ('tarjeta', 'transferencia')
VALUES  COUNT(*) AS ventas;
```

{{query:I25 · Filtros base y de columna}}

#### I26 · Miembro nulo con etiqueta

NULLS AS etiqueta el miembro nulo del eje de filas.

Palabras clave: `enterprise`, `pivot`, `nulls`, `label`

```sql
PIVOT FROM ventas
ROWS    id_pedido_cliente NULLS AS '(sin pedido)'
        LIMIT 5 RANKED BY COUNT(*) DESC
COLUMNS estado
VALUES  COUNT(*) AS ventas;
```

{{query:I26 · Miembro nulo con etiqueta}}

#### I27 · Miembro nulo oculto

NULLS HIDE quita el miembro nulo de la presentación.

Palabras clave: `enterprise`, `pivot`, `nulls`, `hide`

```sql
PIVOT FROM ventas
ROWS    id_pedido_cliente NULLS HIDE
        LIMIT 5 RANKED BY COUNT(*) DESC
COLUMNS estado
VALUES  COUNT(*) AS ventas;
```

{{query:I27 · Miembro nulo oculto}}

#### I28 · Filas nulas excluidas

Las filas de origen con dimensión nula se quitan con WHERE expr IS NOT NULL.

Palabras clave: `enterprise`, `pivot`, `nulls`, `exclude`

```sql
PIVOT FROM ventas
WHERE (id_pedido_cliente) IS NOT NULL
ROWS    id_pedido_cliente
        LIMIT 5 RANKED BY COUNT(*) DESC
COLUMNS estado
VALUES  COUNT(*) AS ventas;
```

{{query:I28 · Filas nulas excluidas}}

#### I29 · Almacenes principales por ingresos

LIMIT n RANKED BY agregado en el eje de filas.

Palabras clave: `enterprise`, `pivot`, `limit`, `revenue`

```sql
PIVOT FROM ventas AS s INNER JOIN lineas_venta AS sl ON sl.id_venta = s.id_venta INNER JOIN almacenes AS w ON w.id_almacen = s.id_almacen
ROWS    w.nombre AS almacen
        LIMIT 5 RANKED BY SUM(sl.cantidad * sl.precio_unitario) DESC
COLUMNS s.estado
VALUES  SUM(sl.cantidad * sl.precio_unitario) AS ingresos;
```

{{query:I29 · Almacenes principales por ingresos}}

#### I30 · Almacenes con menos ingresos

LIMIT n RANKED BY agregado ASC en el eje de filas.

Palabras clave: `enterprise`, `pivot`, `limit`, `revenue`

```sql
PIVOT FROM ventas AS s INNER JOIN lineas_venta AS sl ON sl.id_venta = s.id_venta INNER JOIN almacenes AS w ON w.id_almacen = s.id_almacen
ROWS    w.nombre AS almacen
        LIMIT 5 RANKED BY SUM(sl.cantidad * sl.precio_unitario) ASC
COLUMNS s.estado
VALUES  SUM(sl.cantidad * sl.precio_unitario) AS ingresos;
```

{{query:I30 · Almacenes con menos ingresos}}

#### I31 · Estados principales dentro de cada almacén

WITHIN PARENT clasifica la segunda dimensión de fila dentro de cada almacén.

Palabras clave: `enterprise`, `pivot`, `within-parent`, `limit`

```sql
PIVOT FROM ventas AS s INNER JOIN almacenes AS w ON w.id_almacen = s.id_almacen
ROWS    w.nombre AS almacen,
        s.estado
        LIMIT 2 RANKED BY COUNT(*) DESC WITHIN PARENT
COLUMNS s.metodo_pago
VALUES  COUNT(*) AS ventas;
```

{{query:I31 · Estados principales dentro de cada almacén}}

#### I32 · Otros almacenes agrupados

OTHERS AS agrupa en una fila los miembros fuera del LIMIT.

Palabras clave: `enterprise`, `pivot`, `others`, `limit`

```sql
PIVOT FROM ventas AS s INNER JOIN lineas_venta AS sl ON sl.id_venta = s.id_venta INNER JOIN almacenes AS w ON w.id_almacen = s.id_almacen
ROWS    w.nombre AS almacen
        LIMIT 3 RANKED BY SUM(sl.cantidad * sl.precio_unitario) DESC OTHERS AS 'Otros almacenes'
COLUMNS s.estado
VALUES  SUM(sl.cantidad * sl.precio_unitario) AS ingresos;
```

{{query:I32 · Otros almacenes agrupados}}

#### I33 · Otros almacenes ocultos

OTHERS HIDE elimina los miembros restantes.

Palabras clave: `enterprise`, `pivot`, `others`, `hide`

```sql
PIVOT FROM ventas AS s INNER JOIN lineas_venta AS sl ON sl.id_venta = s.id_venta INNER JOIN almacenes AS w ON w.id_almacen = s.id_almacen
ROWS    w.nombre AS almacen
        LIMIT 3 RANKED BY SUM(sl.cantidad * sl.precio_unitario) DESC
COLUMNS s.estado
VALUES  SUM(sl.cantidad * sl.precio_unitario) AS ingresos;
```

{{query:I33 · Otros almacenes ocultos}}

#### I34 · Ordenar filas por una medida

El ORDER BY del eje usa la medida.

Palabras clave: `enterprise`, `pivot`, `order`

```sql
PIVOT FROM ventas
ROWS    estado
        ORDER BY COUNT(*) DESC
COLUMNS metodo_pago
VALUES  COUNT(*) AS ventas;
```

{{query:I34 · Ordenar filas por una medida}}

#### I35 · KEEP sobre una medida

KEEP filtra miembros del eje después de agregar.

Palabras clave: `enterprise`, `pivot`, `having`

```sql
PIVOT FROM ventas
ROWS    estado
        KEEP COUNT(*) > 10
COLUMNS metodo_pago
VALUES  COUNT(*) AS ventas;
```

{{query:I35 · KEEP sobre una medida}}

#### I36 · Sin totales

Para no tener totales se omite TOTALS.

Palabras clave: `enterprise`, `pivot`, `totals`

```sql
PIVOT FROM ventas
ROWS    estado
COLUMNS metodo_pago
VALUES  COUNT(*) AS ventas;
```

{{query:I36 · Sin totales}}

#### I37 · Totales en ambos ejes

TOTALS ALL añade un total general a filas y columnas.

Palabras clave: `enterprise`, `pivot`, `totals`

```sql
PIVOT FROM ventas
ROWS    estado
COLUMNS metodo_pago
VALUES  COUNT(*) AS ventas
TOTALS ALL COMPUTE FROM SOURCE;
```

{{query:I37 · Totales en ambos ejes}}

#### I38 · Total de filas antes de las filas

Un total general de filas con etiqueta y POSITION BEFORE.

Palabras clave: `enterprise`, `pivot`, `totals`, `position`

```sql
PIVOT FROM ventas
ROWS    estado
COLUMNS metodo_pago
VALUES  COUNT(*) AS ventas
TOTALS ON ROWS GRAND POSITION BEFORE AS 'Total filas' COMPUTE FROM SOURCE;
```

{{query:I38 · Total de filas antes de las filas}}

#### I39 · Total de columnas después de las columnas

Un total general de columnas con etiqueta y POSITION AFTER.

Palabras clave: `enterprise`, `pivot`, `totals`, `position`

```sql
PIVOT FROM ventas
ROWS    estado
COLUMNS metodo_pago
VALUES  COUNT(*) AS ventas
TOTALS ON COLUMNS GRAND AS 'Total columnas' COMPUTE FROM SOURCE;
```

{{query:I39 · Total de columnas después de las columnas}}

#### I40 · Subtotal por almacén

SUBTOTAL BY añade un total parcial para cada almacén.

Palabras clave: `enterprise`, `pivot`, `subtotal`

```sql
PIVOT FROM ventas AS s INNER JOIN almacenes AS w ON w.id_almacen = s.id_almacen
ROWS    w.nombre AS almacen,
        s.estado
COLUMNS s.metodo_pago
VALUES  COUNT(*) AS ventas
TOTALS ON ROWS SUBTOTAL BY almacen COMPUTE FROM SOURCE;
```

{{query:I40 · Subtotal por almacén}}

#### I41 · Totales calculados desde las filas visibles

COMPUTE FROM VISIBLE recalcula el total desde las filas de origen visibles.

Palabras clave: `enterprise`, `pivot`, `totals`, `compute`

```sql
PIVOT FROM ventas
ROWS    estado
COLUMNS metodo_pago
VALUES  COUNT(*) AS ventas
TOTALS ON ROWS GRAND COMPUTE FROM VISIBLE;
```

{{query:I41 · Totales calculados desde las filas visibles}}

#### I42 · Solo una medida en los totales

ONLY limita el total a una medida.

Palabras clave: `enterprise`, `pivot`, `totals`, `only`

```sql
PIVOT FROM ventas
ROWS    estado
COLUMNS metodo_pago
VALUES  COUNT(*) AS ventas,
        SUM(1) AS total
TOTALS ON ROWS GRAND ONLY ventas COMPUTE FROM SOURCE;
```

{{query:I42 · Solo una medida en los totales}}

#### I43 · Excluir miembros ocultos de los totales

COMPUTE FROM VISIBLE calcula los totales solo con los miembros visibles.

Palabras clave: `enterprise`, `pivot`, `totals`, `hidden`

```sql
PIVOT FROM ventas
ROWS    estado
COLUMNS metodo_pago
VALUES  COUNT(*) AS ventas
TOTALS ON ROWS GRAND COMPUTE FROM VISIBLE;
```

{{query:I43 · Excluir miembros ocultos de los totales}}

#### I44 · Rellenar celdas vacías

NO_DATA sustituye las intersecciones sin filas.

Palabras clave: `enterprise`, `pivot`, `fill`, `empty`

```sql
PIVOT FROM albaranes
ROWS    estado
COLUMNS transportista
VALUES  COUNT(*) AS deliveries
DEFAULT FILL NO_DATA '-';
```

{{query:I44 · Rellenar celdas vacías}}

#### I45 · Rellenar valores nulos

NULL_RESULT sustituye celdas cuya agregación es nula.

Palabras clave: `enterprise`, `pivot`, `fill`, `null`

```sql
PIVOT FROM ventas
ROWS    estado
COLUMNS metodo_pago
VALUES  SUM(NULL) AS n
DEFAULT FILL NULL_RESULT 'n/a';
```

{{query:I45 · Rellenar valores nulos}}

#### I46 · Relleno global

Un FILL global se aplica a celdas vacías y nulas.

Palabras clave: `enterprise`, `pivot`, `fill`

```sql
PIVOT FROM ventas
ROWS    estado
COLUMNS metodo_pago
VALUES  SUM(NULL) AS n
DEFAULT FILL '~';
```

{{query:I46 · Relleno global}}

#### I47 · Relleno por medida

Una medida puede llevar su propio valor FILL.

Palabras clave: `enterprise`, `pivot`, `fill`, `measure`

```sql
PIVOT FROM ventas
ROWS    estado
COLUMNS metodo_pago
VALUES  SUM(1) AS n FILL 0;
```

{{query:I47 · Relleno por medida}}

#### I48 · Porcentaje de fila

SHOW PCT_OF_ROW_TOTAL devuelve una proporción del total de su fila.

Palabras clave: `enterprise`, `pivot`, `percentage`

```sql
PIVOT FROM ventas
ROWS    estado
COLUMNS metodo_pago
VALUES  COUNT(*) SHOW PCT_OF_ROW_TOTAL AS pct;
```

{{query:I48 · Porcentaje de fila}}

#### I49 · Porcentaje de columna

SHOW PCT_OF_COLUMN_TOTAL devuelve una proporción del total de su columna.

Palabras clave: `enterprise`, `pivot`, `percentage`

```sql
PIVOT FROM ventas
ROWS    estado
COLUMNS metodo_pago
VALUES  COUNT(*) SHOW PCT_OF_COLUMN_TOTAL AS pct;
```

{{query:I49 · Porcentaje de columna}}

#### I50 · Porcentaje del total general

SHOW PCT_OF_GRAND_TOTAL divide por el total general.

Palabras clave: `enterprise`, `pivot`, `percentage`

```sql
PIVOT FROM ventas
ROWS    estado
COLUMNS metodo_pago
VALUES  COUNT(*) SHOW PCT_OF_GRAND_TOTAL AS pct;
```

{{query:I50 · Porcentaje del total general}}

#### I51 · Porcentaje de fila padre

SHOW PCT_OF_ROW_PARENT con dos dimensiones de fila.

Palabras clave: `enterprise`, `pivot`, `percentage`, `parent`

```sql
PIVOT FROM ventas AS s INNER JOIN almacenes AS w ON w.id_almacen = s.id_almacen
ROWS    w.nombre AS almacen,
        s.estado
COLUMNS s.metodo_pago
VALUES  COUNT(*) SHOW PCT_OF_ROW_PARENT AS pct;
```

{{query:I51 · Porcentaje de fila padre}}

#### I52 · Porcentaje de columna padre

SHOW PCT_OF_COLUMN_PARENT con dos dimensiones de columna.

Palabras clave: `enterprise`, `pivot`, `percentage`, `parent`

```sql
PIVOT FROM ventas AS s INNER JOIN almacenes AS w ON w.id_almacen = s.id_almacen
ROWS    s.estado
COLUMNS w.nombre AS almacen,
        s.metodo_pago
VALUES  COUNT(*) SHOW PCT_OF_COLUMN_PARENT AS pct;
```

{{query:I52 · Porcentaje de columna padre}}

#### I53 · Medidas en filas

MEASURES colocado en ROWS pone las medidas en el eje de filas.

Palabras clave: `enterprise`, `pivot`, `measures`

```sql
PIVOT FROM ventas
ROWS    estado,
        MEASURES
COLUMNS metodo_pago
VALUES  COUNT(*) AS ventas,
        SUM(1) AS total;
```

{{query:I53 · Medidas en filas}}

#### I54 · Medidas en columnas

Si no se escribe MEASURES y hay varias medidas, va en el nivel interior de COLUMNS.

Palabras clave: `enterprise`, `pivot`, `measures`

```sql
PIVOT FROM ventas
ROWS    estado
COLUMNS metodo_pago,
        MEASURES
VALUES  COUNT(*) AS ventas,
        SUM(1) AS total;
```

{{query:I54 · Medidas en columnas}}

#### I55 · Mediana y desviación típica

Medidas MEDIAN y STDDEV.

Palabras clave: `enterprise`, `pivot`, `median`, `stddev`

```sql
PIVOT FROM ventas AS s INNER JOIN lineas_venta AS sl ON sl.id_venta = s.id_venta
ROWS    estado
COLUMNS metodo_pago
VALUES  MEDIAN(sl.cantidad) AS mediana_unidades,
        STDDEV(sl.cantidad) AS desviacion_unidades;
```

{{query:I55 · Mediana y desviación típica}}

#### I56 · Agregaciones distintas

COUNT(DISTINCT) y SUM(DISTINCT) dentro de PIVOT.

Palabras clave: `enterprise`, `pivot`, `distinct`

```sql
PIVOT FROM ventas
ROWS    estado
COLUMNS metodo_pago
VALUES  COUNT(DISTINCT id_cliente) AS clientes,
        SUM(DISTINCT id_venta) AS suma_ventas;
```

{{query:I56 · Agregaciones distintas}}

#### I57 · PIVOT desde una tabla derivada

La fuente es una tabla derivada con alias.

Palabras clave: `enterprise`, `pivot`, `derived-table`

```sql
PIVOT FROM (SELECT estado, metodo_pago FROM ventas) AS t
ROWS    estado
COLUMNS metodo_pago
VALUES  COUNT(*) AS ventas;
```

{{query:I57 · PIVOT desde una tabla derivada}}

#### I58 · PIVOT con filtro de columna

El WHERE del BY oculta columnas sin cambiar las celdas.

Palabras clave: `enterprise`, `pivot`, `where`, `columns`

```sql
PIVOT FROM ventas AS s INNER JOIN almacenes AS w ON w.id_almacen = s.id_almacen
ROWS    estado
COLUMNS w.nombre AS almacen
        KEEP MIN(w.id_almacen) <= 4
VALUES  COUNT(*) AS ventas;
```

{{query:I58 · PIVOT con filtro de columna}}

#### I59 · PIVOT con totales y porcentajes

PCT_OF_ROW_TOTAL combinado con TOTALS ALL.

Palabras clave: `enterprise`, `pivot`, `percentage`, `totals`

```sql
PIVOT FROM ventas
ROWS    estado
COLUMNS metodo_pago
VALUES  COUNT(*) SHOW PCT_OF_ROW_TOTAL AS pct
TOTALS ALL COMPUTE FROM SOURCE;
```

{{query:I59 · PIVOT con totales y porcentajes}}

#### I60 · PIVOT con dos dimensiones de columna

El eje de columnas tiene almacén y estado.

Palabras clave: `enterprise`, `pivot`, `axes`, `columns`

```sql
PIVOT FROM ventas AS s INNER JOIN almacenes AS w ON w.id_almacen = s.id_almacen
ROWS    metodo_pago
COLUMNS w.nombre AS almacen,
        s.estado
VALUES  COUNT(*) AS ventas;
```

{{query:I60 · PIVOT con dos dimensiones de columna}}

#### I61 · CASE en una dimensión y dos niveles

Una dimensión puede ser una expresión CASE. Se combina con otra dimensión de fila (el mes) para mostrar dos niveles y un total general. CASE no puede contener agregados.

Palabras clave: `pivot`, `tabla dinámica`, `case`, `expresion`

```sql
-- CASE crea una dimensión calculada; el mes es la otra dimensión de fila.
PIVOT FROM ventas AS v
ROWS    SUBSTR(v.fecha_venta, 1, 7) AS mes,
        CASE WHEN v.fecha_venta >= '2025-01-01' THEN 'reciente' ELSE 'antigua' END AS periodo
COLUMNS v.estado
VALUES  COUNT(*) AS ventas
TOTALS ON ROWS GRAND COMPUTE FROM SOURCE;
```

{{query:I61 · CASE en una dimensión y dos niveles}}

#### I62 · Nulos con etiqueta en las columnas

NULLS AS etiqueta el miembro nulo de una dimensión de columna. Aquí NULLIF convierte el estado cancelado en nulo para demostrarlo; el resto de estados conserva su valor.

Palabras clave: `pivot`, `tabla dinámica`, `nulos`, `columnas`

```sql
-- NULLIF crea un nulo a propósito y NULLS AS le da una etiqueta.
PIVOT FROM ventas AS v
INNER JOIN almacenes AS a ON a.id_almacen = v.id_almacen
ROWS    a.nombre AS almacen
COLUMNS NULLIF(v.estado, 'cancelado') AS estado NULLS AS '(no cancelado)'
VALUES  COUNT(*) AS ventas
TOTALS ON ROWS GRAND COMPUTE FROM SOURCE;
```

{{query:I62 · Nulos con etiqueta en las columnas}}

#### I63 · WITHIN PARENT y OTHERS en columnas

WITHIN PARENT aplica el LIMIT dentro de cada grupo del nivel anterior, también en el eje de columnas. OTHERS AS agrupa los métodos que no entran en el LIMIT de cada estado en una columna sintética al final.

Palabras clave: `pivot`, `tabla dinámica`, `within parent`, `others`

```sql
-- LIMIT 2 métodos de pago DENTRO de cada estado; el resto va a OTHERS.
PIVOT FROM ventas AS v
INNER JOIN almacenes AS a ON a.id_almacen = v.id_almacen
ROWS    a.nombre AS almacen
COLUMNS v.estado,
        v.metodo_pago
        LIMIT 2 RANKED BY COUNT(*) DESC WITHIN PARENT OTHERS AS 'Otros métodos'
VALUES  COUNT(*) AS ventas;
```

{{query:I63 · WITHIN PARENT y OTHERS en columnas}}

#### I64 · TOTALS ALL con POSITION, ONLY y COMPUTE

TOTALS ALL combina los subtotales de todos los niveles con el total general. Las opciones POSITION BEFORE y ONLY se aplican a todos ellos; COMPUTE FROM VISIBLE recalcula desde el origen las filas visibles en lugar de sumar las celdas ya agregadas.

Palabras clave: `pivot`, `tabla dinámica`, `totales`, `compute cells`

```sql
-- Todos los totales delante y calculados desde las filas de origen visibles.
PIVOT FROM ventas AS v
INNER JOIN almacenes AS a ON a.id_almacen = v.id_almacen
INNER JOIN lineas_venta AS sl ON sl.id_venta = v.id_venta
ROWS    a.nombre AS almacen,
        v.estado
COLUMNS v.metodo_pago
VALUES  COUNT(*) AS lineas,
        SUM(sl.cantidad * sl.precio_unitario) AS ingresos
TOTALS ALL POSITION BEFORE ONLY lineas COMPUTE FROM VISIBLE;
```

{{query:I64 · TOTALS ALL con POSITION, ONLY y COMPUTE}}

#### I65 · PIVOT desde una vista

Una consulta guardada se lee como una tabla. El PIVOT toma su resultado ya agregado como origen, elige los cinco productos con más ingresos y los cruza con un umbral de unidades.

Palabras clave: `pivot`, `tabla dinámica`, `vista`, `consulta`

```sql
-- El origen es la vista G02, no una tabla base.
PIVOT FROM [G02 · Resumen de ventas por producto]
ROWS    producto
        LIMIT 5 RANKED BY SUM(ingresos) DESC
COLUMNS unidades >= 250 AS muchas_unidades
VALUES  SUM(ingresos) AS ingresos,
        SUM(unidades) AS unidades;
```

{{query:I65 · PIVOT desde una vista}}

#### I66 · PIVOT desde un script

Un script que devuelve filas también se lee como una tabla. El PIVOT usa su resultado como origen: primero se ejecuta el script y después se pivotan sus columnas.

Palabras clave: `pivot`, `tabla dinámica`, `script`, `origen`

```sql
-- Un script como tabla: primero se ejecuta y luego se pivota su resultado.
PIVOT FROM [Ingresos por cliente (script)]
ROWS    cliente
        LIMIT 5 RANKED BY SUM(ingresos) DESC
COLUMNS ingresos >= 35000 AS cliente_grande
VALUES  SUM(ingresos) AS ingresos;
```

{{query:I66 · PIVOT desde un script}}

#### I67 · Frase con CONCAT, COUNT y SUM

CONCAT compone una medida de texto: cada argumento puede ser un texto entrecomillado o una expresión con agregados. Aquí cuenta las existencias y suma sus unidades; los totales vuelven a agregar desde el origen.

Palabras clave: `pivot`, `tabla dinámica`, `concat`, `count`, `sum`

```sql
-- CONCAT compone un texto con COUNT(*) y SUM(cantidad).
PIVOT FROM existencias AS e
INNER JOIN productos AS p ON p.id_producto = e.id_producto
ROWS    p.es_activo
COLUMNS e.cantidad >= 50 AS mucho_stock
VALUES  CONCAT('existen ', COUNT(*), ' existencias y ', SUM(e.cantidad), ' unidades') AS frase
TOTALS  ON ROWS GRAND
        ON COLUMNS GRAND COMPUTE FROM SOURCE;
```

{{query:I67 · Frase con CONCAT, COUNT y SUM}}

### L · Léxico y alias

#### L01 · Palabra reservada como alias de salida

Una palabra reservada es válida entre corchetes.

Palabras clave: `enterprise`, `lexer`, `brackets`, `alias`

```sql
SELECT id_proveedor AS [pedido], nombre FROM proveedores ORDER BY id_proveedor LIMIT 6
```

{{query:L01 · Palabra reservada como alias de salida}}

#### L02 · Dos alias reservados

GROUP y LIMIT se usan como alias entre corchetes.

Palabras clave: `enterprise`, `lexer`, `brackets`, `alias`

```sql
SELECT id_cliente AS [grupo], limite_credito AS [limit] FROM clientes ORDER BY id_cliente LIMIT 6
```

{{query:L02 · Dos alias reservados}}

#### L03 · Alias con espacio

Un alias con espacio se escribe entre corchetes.

Palabras clave: `enterprise`, `lexer`, `brackets`, `alias`

```sql
SELECT id_producto, precio_unitario AS [total sales] FROM productos ORDER BY id_producto LIMIT 6
```

{{query:L03 · Alias con espacio}}

#### L04 · Alias de tabla entre corchetes

Un alias de tabla entre corchetes se usa en columnas cualificadas.

Palabras clave: `enterprise`, `lexer`, `brackets`, `alias`

```sql
SELECT [pedido].numero_pedido, [pedido].estado FROM pedidos_proveedores AS [pedido] ORDER BY [pedido].id_pedido_proveedor LIMIT 6
```

{{query:L04 · Alias de tabla entre corchetes}}

#### L05 · Texto entre comillas dobles

Las comillas dobles delimitan texto.

Palabras clave: `enterprise`, `lexer`, `string`

```sql
SELECT id_pais, nombre FROM paises WHERE nombre = "España" ORDER BY id_pais
```

{{query:L05 · Texto entre comillas dobles}}

#### L06 · Comilla simple escapada

Dos comillas simples representan un apóstrofo.

Palabras clave: `enterprise`, `lexer`, `string`

```sql
SELECT 'O''Brien' AS nombre, 'It''s fine' AS frase
```

{{query:L06 · Comilla simple escapada}}

#### L07 · Comilla doble escapada

Dos comillas dobles representan una comilla doble.

Palabras clave: `enterprise`, `lexer`, `string`

```sql
SELECT "O""Brien" AS nombre, "A ""quoted"" word" AS frase
```

{{query:L07 · Comilla doble escapada}}

#### L08 · Comentario de línea

Un comentario -- se ignora.

Palabras clave: `enterprise`, `lexer`, `comment`

```sql
-- A line comment
SELECT id_pais, nombre FROM paises ORDER BY id_pais LIMIT 5
```

{{query:L08 · Comentario de línea}}

#### L09 · Comentario de bloque

Un comentario /* ... */ se ignora.

Palabras clave: `enterprise`, `lexer`, `comment`

```sql
/* A block comment */ SELECT id_pais, nombre FROM paises ORDER BY id_pais LIMIT 5
```

{{query:L09 · Comentario de bloque}}

#### L10 · Punto y coma final

El punto y coma final se acepta.

Palabras clave: `enterprise`, `lexer`, `semicolon`

```sql
SELECT id_pais, codigo_iso FROM paises ORDER BY id_pais;
```

{{query:L10 · Punto y coma final}}

#### L11 · Punto y coma y comentario final

Un comentario después del punto y coma final se acepta.

Palabras clave: `enterprise`, `lexer`, `semicolon`, `comment`

```sql
SELECT id_pais, codigo_iso FROM paises ORDER BY id_pais; -- done
```

{{query:L11 · Punto y coma y comentario final}}

#### L12 · Límite cero

LIMIT 0 no devuelve filas.

Palabras clave: `enterprise`, `lexer`, `limit`, `empty`

```sql
SELECT id_producto, nombre FROM productos ORDER BY id_producto LIMIT 0
```

{{query:L12 · Límite cero}}

#### L13 · Límite al estilo MySQL

LIMIT 3, 4 salta tres filas y devuelve cuatro.

Palabras clave: `enterprise`, `lexer`, `limit`, `offset`

```sql
SELECT id_producto, nombre FROM productos ORDER BY id_producto LIMIT 3, 4
```

{{query:L13 · Límite al estilo MySQL}}

#### L14 · Comparación encadenada

Las comparaciones asocian de izquierda a derecha.

Palabras clave: `enterprise`, `lexer`, `expression`

```sql
SELECT 1 < 2 = true AS encadenada, 2 > 3 = false AS encadenada_falsa
```

{{query:L14 · Comparación encadenada}}

#### L15 · Precedencia de concatenación

La concatenación se une antes que la multiplicación.

Palabras clave: `enterprise`, `lexer`, `expression`

```sql
SELECT 2 || 3 * 4 AS precedencia, 2 || 3 + 4 AS suma_texto
```

{{query:L15 · Precedencia de concatenación}}

#### L16 · Comparación de texto numérico

El texto numérico se compara por valor.

Palabras clave: `enterprise`, `lexer`, `numeric-text`

```sql
SELECT '010' = 10 AS texto_numerico, ' 10 ' >= 10 AS texto_con_espacios
```

{{query:L16 · Comparación de texto numérico}}

#### L17 · División por cero

La división por cero da NULL.

Palabras clave: `enterprise`, `lexer`, `expression`, `null`

```sql
SELECT 10 / 0 AS division, 10 % 0 AS modulo
```

{{query:L17 · División por cero}}

#### L18 · Asterisco con alias

La gramática acepta * con un alias de salida.

Palabras clave: `enterprise`, `lexer`, `select-star`, `alias`

```sql
SELECT * AS [row] FROM (VALUES (1, 'a'), (2, 'b')) AS t (n, s) ORDER BY n
```

{{query:L18 · Asterisco con alias}}

#### L19 · Asterisco cualificado

tabla.* expande todas las columnas de una fuente.

Palabras clave: `enterprise`, `lexer`, `select-star`, `qualified`

```sql
SELECT p.*, l.nombre AS linea FROM productos AS p INNER JOIN lineas_producto AS l ON l.id_linea = p.id_linea ORDER BY p.id_producto LIMIT 5
```

{{query:L19 · Asterisco cualificado}}

#### L20 · Asterisco y columna extra

Un asterisco simple puede combinarse con otra proyección.

Palabras clave: `enterprise`, `lexer`, `select-star`

```sql
SELECT *, precio_unitario - coste_unitario AS margen FROM productos ORDER BY id_producto LIMIT 5
```

{{query:L20 · Asterisco y columna extra}}

#### L21 · Palabras clave en minúsculas

Las palabras clave no distinguen mayúsculas.

Palabras clave: `enterprise`, `lexer`, `keywords`

```sql
select id_producto, nombre from productos where precio_unitario >= 200 order by precio_unitario desc limit 5
```

{{query:L21 · Palabras clave en minúsculas}}

#### L22 · Funciones en minúsculas

Los nombres de función no distinguen mayúsculas.

Palabras clave: `enterprise`, `lexer`, `functions`

```sql
select abs(-3) as a, round(3.1416, 2) as r, upper('a') as u, lower('B') as l
```

{{query:L22 · Funciones en minúsculas}}

#### L23 · Comentarios entre tokens

Los comentarios pueden aparecer entre tokens.

Palabras clave: `enterprise`, `lexer`, `comment`

```sql
SELECT /* first */ 1 + /* second */ 1 AS dos, -- line
 2 + 2 AS four
```

{{query:L23 · Comentarios entre tokens}}

#### L24 · Alias Unicode

Un identificador Unicode se acepta entre corchetes.

Palabras clave: `enterprise`, `lexer`, `unicode`, `alias`

```sql
SELECT id_pais AS [año], nombre AS [nombre país] FROM paises ORDER BY id_pais LIMIT 5
```

{{query:L24 · Alias Unicode}}

#### L25 · Consulta totalmente entre corchetes

Tablas, columnas y alias pueden ir entre corchetes.

Palabras clave: `enterprise`, `lexer`, `brackets`

```sql
SELECT [p].[id_producto] AS [id producto], [p].[nombre] AS [nombre producto] FROM [productos] AS [p] ORDER BY [p].[id_producto] LIMIT 5
```

{{query:L25 · Consulta totalmente entre corchetes}}

### M · Scripts como tablas

### N · Casos límite de la EBNF

#### N01 · Tabla derivada VALUES con columnas

Una fuente VALUES declara sus nombres de columna.

Palabras clave: `enterprise`, `ebnf`, `values`, `derived-table`

```sql
SELECT n, etiqueta FROM (VALUES (1, 'one'), (2, 'two')) AS t (n, etiqueta) ORDER BY n
```

{{query:N01 · Tabla derivada VALUES con columnas}}

#### N02 · Tabla derivada VALUES sin columnas

Las columnas se llaman column1, column2 cuando no se da alias.

Palabras clave: `enterprise`, `ebnf`, `values`, `derived-table`

```sql
SELECT column1, column2 FROM (VALUES (1, 'one'), (2, 'two')) AS t ORDER BY column1
```

{{query:N02 · Tabla derivada VALUES sin columnas}}

#### N03 · ANY sobre VALUES

ANY acepta una consulta VALUES como fuente.

Palabras clave: `enterprise`, `ebnf`, `any`, `values`

```sql
SELECT 2 = ANY (VALUES (1), (2)) AS alguno_coincide, 3 = ANY (VALUES (1), (2)) AS ninguno_coincide
```

{{query:N03 · ANY sobre VALUES}}

#### N04 · ALL sobre VALUES

ALL acepta una consulta VALUES como fuente.

Palabras clave: `enterprise`, `ebnf`, `all`, `values`

```sql
SELECT 2 = ALL (VALUES (2), (2)) AS todos_coinciden, 2 = ALL (VALUES (2), (3)) AS todos_no_coinciden
```

{{query:N04 · ALL sobre VALUES}}

#### N05 · Subconsulta escalar con VALUES

Una consulta VALUES puede ser una subconsulta escalar.

Palabras clave: `enterprise`, `ebnf`, `values`, `scalar`

```sql
SELECT (VALUES (7)) AS seven, (VALUES (2 + 3)) AS five
```

{{query:N05 · Subconsulta escalar con VALUES}}

#### N06 · UNION ordenada por posición

ORDER BY 2 ordena el resultado combinado por su segunda columna.

Palabras clave: `enterprise`, `ebnf`, `union`, `order`

```sql
SELECT 'a' AS letter, 2 AS n UNION SELECT 'b', 1 ORDER BY 2
```

{{query:N06 · UNION ordenada por posición}}

#### N07 · INTERSECT ordenada por posición

ORDER BY 1 ordena la intersección.

Palabras clave: `enterprise`, `ebnf`, `intersect`, `order`

```sql
SELECT 2 AS n UNION SELECT 1 INTERSECT SELECT 1 UNION SELECT 2 ORDER BY 1
```

{{query:N07 · INTERSECT ordenada por posición}}

#### N08 · EXCEPT con LIMIT

LIMIT recorta el resultado de EXCEPT.

Palabras clave: `enterprise`, `ebnf`, `except`, `limit`

```sql
SELECT id_pais FROM paises EXCEPT SELECT 1 ORDER BY id_pais LIMIT 3
```

{{query:N08 · EXCEPT con LIMIT}}

#### N09 · NULL es igual a NULL

La comparación = con dos nulos es nula, no verdadera.

Palabras clave: `enterprise`, `ebnf`, `null`, `comparison`

```sql
SELECT NULL = NULL AS nulo_igual_nulo, NULL IS NULL AS es_nulo, NOT (NULL = NULL) AS no_igual
```

{{query:N09 · NULL es igual a NULL}}

#### N10 · AND y OR de tres valores

NULL se propaga por los operadores booleanos.

Palabras clave: `enterprise`, `ebnf`, `null`, `logic`

```sql
SELECT TRUE AND NULL AS verdadero_y_nulo, FALSE AND NULL AS falso_y_nulo, TRUE OR NULL AS verdadero_o_nulo, FALSE OR NULL AS falso_o_nulo
```

{{query:N10 · AND y OR de tres valores}}

#### N11 · IN sobre VALUES

IN acepta una consulta VALUES.

Palabras clave: `enterprise`, `ebnf`, `in`, `values`

```sql
SELECT 2 IN (VALUES (1), (2)) AS en_coincide, 3 IN (VALUES (1), (2)) AS en_no_coincide
```

{{query:N11 · IN sobre VALUES}}

#### N12 · NOT IN sobre VALUES

NOT IN acepta una consulta VALUES.

Palabras clave: `enterprise`, `ebnf`, `not-in`, `values`

```sql
SELECT 3 NOT IN (VALUES (1), (2)) AS no_en_coincide, 2 NOT IN (VALUES (1), (2)) AS no_en_no_coincide
```

{{query:N12 · NOT IN sobre VALUES}}

#### N13 · EXISTS sobre VALUES

EXISTS acepta una consulta VALUES.

Palabras clave: `enterprise`, `ebnf`, `exists`, `values`

```sql
SELECT EXISTS (VALUES (1)) AS existe_verdadero, EXISTS (SELECT 1 WHERE 1 = 0) AS existe_falso
```

{{query:N13 · EXISTS sobre VALUES}}

#### N14 · LIKE con guion bajo y escape

El comodín de guion bajo y ESCAPE se prueban juntos.

Palabras clave: `enterprise`, `ebnf`, `like`, `escape`

```sql
SELECT 'a_c' LIKE 'a!_c' ESCAPE '!' AS guion_literal, 'abc' LIKE 'a_c' AS guion_comodin
```

{{query:N14 · LIKE con guion bajo y escape}}

#### N15 · CASE simple sin ELSE

Un CASE simple sin ELSE devuelve NULL cuando ningún candidato coincide.

Palabras clave: `enterprise`, `ebnf`, `case`, `null`

```sql
SELECT CASE 2 WHEN 1 THEN 'one' WHEN 2 THEN 'two' END AS match, CASE 3 WHEN 1 THEN 'one' END AS sin_coincidencia
```

{{query:N15 · CASE simple sin ELSE}}

#### N16 · IF con condición nula

Una condición nula no es verdadera, así que IF usa la rama else.

Palabras clave: `enterprise`, `ebnf`, `if`, `null`

```sql
SELECT IF(NULL, 'yes', 'no') AS condicion_nula, IF(TRUE, 'yes', 'no') AS condicion_verdadera
```

{{query:N16 · IF con condición nula}}

#### N17 · COALESCE con muchos nulos

COALESCE devuelve el primer valor no nulo.

Palabras clave: `enterprise`, `ebnf`, `coalesce`, `null`

```sql
SELECT COALESCE(NULL, NULL, 3) AS primer_valor, COALESCE(NULL, NULL) AS todos_nulos
```

{{query:N17 · COALESCE con muchos nulos}}

#### N18 · NULLIF con texto numérico

NULLIF usa las reglas de igualdad de =.

Palabras clave: `enterprise`, `ebnf`, `nullif`, `numeric-text`

```sql
SELECT NULLIF('3', 3) AS coincidencia_numerica, NULLIF('1e3', 1000) AS texto_no_numerico
```

{{query:N18 · NULLIF con texto numérico}}

#### N19 · COUNT sin FROM

Un SELECT sin FROM trabaja sobre una fila sin columnas.

Palabras clave: `enterprise`, `ebnf`, `no-from`, `count`

```sql
SELECT COUNT(*) AS una_fila, COUNT(NULL) AS sin_valores
```

{{query:N19 · COUNT sin FROM}}

#### N20 · Subconsulta agregada escalar

Una subconsulta escalar en SELECT devuelve un valor.

Palabras clave: `enterprise`, `ebnf`, `scalar`, `aggregation`

```sql
SELECT (SELECT COUNT(*) FROM productos) AS productos, (SELECT MAX(precio_unitario) FROM productos) AS precio_maximo
```

{{query:N20 · Subconsulta agregada escalar}}

### N · Casos límite de la EBNF

#### N21 · Comentarios de bloque y de línea entre tokens

Un comentario de bloque abre la consulta y uno de línea corta la lista de columnas; el motor debe ignorar ambos y devolver las dos primeras filas por identificador.

Palabras clave: `empresa`, `ebnf`, `lexico`, `comentarios`

```sql
/* cabecera */ SELECT t.id_cliente AS id, t.nombre AS nombre -- fin de línea
FROM clientes AS t ORDER BY t.id_cliente LIMIT 2
```

{{query:N21 · Comentarios de bloque y de línea entre tokens}}

#### N22 · Comentario de bloque sin anidamiento

Los comentarios de bloque no se anidan: el primer */ cierra el comentario y los dos números quedan como expresiones.

Palabras clave: `empresa`, `ebnf`, `lexico`, `comentarios`

```sql
SELECT /* a /* b */ 1 AS uno, 2 AS dos
```

{{query:N22 · Comentario de bloque sin anidamiento}}

#### N23 · Comillas dobladas y texto vacío

Comillas dobladas dentro de textos con comilla simple y doble, y un texto vacío; las comillas se escapan duplicándolas.

Palabras clave: `empresa`, `ebnf`, `lexico`, `textos`

```sql
SELECT 'a''b' AS simple, "c""d" AS doble, '' AS vacia
```

{{query:N23 · Comillas dobladas y texto vacío}}

#### N24 · Identificadores entre corchetes con espacio y palabra reservada

Un alias de tabla y un alias de columna entre corchetes, uno de ellos palabra reservada, y una columna cualificada con corchetes.

Palabras clave: `empresa`, `ebnf`, `lexico`, `corchetes`, `alias`

```sql
SELECT [select].[nombre] AS [dos palabras] FROM clientes AS [select] ORDER BY [select].[id_cliente] LIMIT 1
```

{{query:N24 · Identificadores entre corchetes con espacio y palabra reservada}}

#### N25 · Formas léxicas de los números

Parte decimal sin entero, punto final y ceros a la izquierda: las tres formas que acepta el analizador léxico.

Palabras clave: `empresa`, `ebnf`, `lexico`, `numeros`

```sql
SELECT .5 AS medio, 1. AS uno_con_punto, 0002 AS con_ceros
```

{{query:N25 · Formas léxicas de los números}}

#### N26 · Signos unarios encadenados

Dos signos unarios seguidos sobre una columna numérica; el último se aplica primero y el primero decide el signo final.

Palabras clave: `empresa`, `ebnf`, `expresiones`, `unario`

```sql
SELECT - -limite_credito AS doble_menos, + +limite_credito AS doble_mas FROM clientes ORDER BY id_cliente LIMIT 1
```

{{query:N26 · Signos unarios encadenados}}

#### N27 · Operadores de comparación alternativos

Los operadores == y != se leen como = y <>; se prueban además <= y >= sobre literales.

Palabras clave: `empresa`, `ebnf`, `expresiones`, `comparacion`

```sql
SELECT (1 == 1) AS igual_doble, (1 != 2) AS distinto, (2 <> 2) AS distinto_angulo, (3 <= 3) AS menor_igual, (1 >= 2) AS mayor_igual
```

{{query:N27 · Operadores de comparación alternativos}}

#### N28 · Concatenación, prioridad aritmética y módulo

Concatenación de texto y número, paréntesis que fuerzan la precedencia, módulo y concatenación con NULL.

Palabras clave: `empresa`, `ebnf`, `expresiones`, `concatenacion`, `aritmetica`

```sql
SELECT 'a' || 1 AS texto_y_numero, (1 + 2) * 3 AS prioridad, 7 % 4 AS resto, NULL || 'x' AS concat_nulo
```

{{query:N28 · Concatenación, prioridad aritmética y módulo}}

#### N29 · Lógica de tres valores

OR, AND y NOT combinados con NULL: los tres resultados que no son simplemente verdaderos.

Palabras clave: `empresa`, `ebnf`, `expresiones`, `nulos`

```sql
SELECT (NULL OR TRUE) AS o_verdadero, (FALSE AND NULL) AS y_falso, NOT NULL AS no_nulo
```

{{query:N29 · Lógica de tres valores}}

#### N30 · Punto y coma final seguido de comentario

La consulta termina con punto y coma y luego un comentario de línea; nada más puede quedar después.

Palabras clave: `empresa`, `ebnf`, `lexico`, `punto-y-coma`

```sql
SELECT id_cliente AS id FROM clientes ORDER BY id_cliente LIMIT 1; -- comentario final
```

{{query:N30 · Punto y coma final seguido de comentario}}

#### N31 · DISTINCT sin FROM

Una consulta DISTINCT sin FROM trabaja sobre una sola fila y no necesita tablas.

Palabras clave: `empresa`, `ebnf`, `select`, `distinct`, `sin-from`

```sql
SELECT DISTINCT 1 AS uno, 'x' AS letra
```

{{query:N31 · DISTINCT sin FROM}}

#### N32 · Funciones escalares sin FROM

Llamadas a funciones escalares y a IF en una consulta sin FROM, todas con literales.

Palabras clave: `empresa`, `ebnf`, `funciones`, `sin-from`

```sql
SELECT ABS(-3) AS absoluto, UPPER('hola') AS mayusculas, SUBSTR('abcdef', 2, 2) AS trozo, IF(1 = 1, 'si', 'no') AS condicional
```

{{query:N32 · Funciones escalares sin FROM}}

#### N33 · Subconsulta escalar con SELECT y con VALUES

Dos subconsultas escalares en la proyección: una cuenta filas y otra es una consulta VALUES.

Palabras clave: `empresa`, `ebnf`, `subconsultas`, `values`

```sql
SELECT (SELECT COUNT(*) FROM clientes) AS total, (VALUES (2 + 3)) AS cinco
```

{{query:N33 · Subconsulta escalar con SELECT y con VALUES}}

#### N34 · Estrella calificada con alias de tabla

La estrella del alias de tabla se expande a todas las columnas de la fuente y se ordena por el identificador.

Palabras clave: `empresa`, `ebnf`, `select`, `estrella`, `alias`

```sql
SELECT t.* FROM clientes AS t ORDER BY t.id_cliente LIMIT 1
```

{{query:N34 · Estrella calificada con alias de tabla}}

#### N35 · Tabla derivada VALUES con alias de columnas

Una tabla derivada VALUES declara dos nombres de columna y se ordena por la segunda.

Palabras clave: `empresa`, `ebnf`, `values`, `tabla-derivada`

```sql
SELECT v.letra AS letra, v.numero AS numero FROM (VALUES ('b', 2), ('a', 1)) AS v (letra, numero) ORDER BY v.numero
```

{{query:N35 · Tabla derivada VALUES con alias de columnas}}

#### N36 · Consulta VALUES con ORDER BY y LIMIT

La consulta VALUES usa el nombre implícito column1 para ordenar y recortar el resultado.

Palabras clave: `empresa`, `ebnf`, `values`, `order-by`, `limit`

```sql
VALUES (3), (1), (2) ORDER BY column1 DESC LIMIT 2
```

{{query:N36 · Consulta VALUES con ORDER BY y LIMIT}}

#### N37 · Subconsulta derivada con alias

Una subconsulta en el FROM con su alias obligatorio se lee como tabla y expone la columna n.

Palabras clave: `empresa`, `ebnf`, `subconsultas`, `tabla-derivada`

```sql
SELECT t.n AS n FROM (SELECT COUNT(*) AS n FROM clientes) AS t
```

{{query:N37 · Subconsulta derivada con alias}}

#### N38 · Alias de proyección usado en WHERE

WHERE filtra por el alias miles definido en el SELECT; es la extensión del dialecto para alias de salida.

Palabras clave: `empresa`, `ebnf`, `alias`, `where`

```sql
SELECT limite_credito / 1000 AS miles, id_cliente AS id FROM clientes WHERE miles >= 1 ORDER BY id LIMIT 2
```

{{query:N38 · Alias de proyección usado en WHERE}}

#### N39 · HAVING sin GROUP BY

HAVING sin GROUP BY filtra el único grupo global que forman todas las filas.

Palabras clave: `empresa`, `ebnf`, `agregacion`, `having`

```sql
SELECT COUNT(*) AS filas FROM clientes HAVING COUNT(*) > 0
```

{{query:N39 · HAVING sin GROUP BY}}

#### N40 · GROUP BY con una expresión

El GROUP BY repite la expresión del SELECT y agrupa por la primera letra de la categoría.

Palabras clave: `empresa`, `ebnf`, `agregacion`, `group-by`

```sql
SELECT SUBSTR(segmento, 1, 1) AS inicial, COUNT(*) AS filas FROM clientes GROUP BY SUBSTR(segmento, 1, 1) ORDER BY inicial
```

{{query:N40 · GROUP BY con una expresión}}

#### N41 · ORDER BY con DESC y NULLS LAST

Los nulos deben ir al final aunque la dirección sea descendente, y el identificador desempata.

Palabras clave: `empresa`, `ebnf`, `order-by`, `nulls`

```sql
SELECT telefono AS valor, id_cliente AS id FROM clientes ORDER BY telefono DESC NULLS LAST, id_cliente
```

{{query:N41 · ORDER BY con DESC y NULLS LAST}}

#### N42 · ORDER BY por posición y por alias

La primera clave ordena por la posición 2 del resultado y la segunda por el alias etiqueta.

Palabras clave: `empresa`, `ebnf`, `order-by`, `alias`

```sql
SELECT nombre AS etiqueta, limite_credito AS numero FROM clientes ORDER BY 2 DESC, etiqueta ASC LIMIT 3
```

{{query:N42 · ORDER BY por posición y por alias}}

#### N43 · Límite cero

Un LIMIT 0 no devuelve filas aunque la consulta sea válida.

Palabras clave: `empresa`, `ebnf`, `limit`

```sql
SELECT id_cliente AS id FROM clientes ORDER BY id_cliente LIMIT 0
```

{{query:N43 · Límite cero}}

#### N44 · NOT BETWEEN, NOT LIKE y ESCAPE

Se prueba el BETWEEN negado, el LIKE negado y el carácter de escape con guion bajo literal frente al comodín.

Palabras clave: `empresa`, `ebnf`, `expresiones`, `between`, `like`

```sql
SELECT (5 NOT BETWEEN 1 AND 3) AS fuera_rango, ('abc' NOT LIKE 'a%') AS no_empieza, ('a_c' LIKE 'a!_c' ESCAPE '!') AS guion_literal, ('abc' LIKE 'a_c') AS comodin
```

{{query:N44 · NOT BETWEEN, NOT LIKE y ESCAPE}}

#### N45 · IN y NOT IN con expresiones y NULL

La lista de IN admite expresiones; un NULL dentro de la lista deja el resultado en NULL.

Palabras clave: `empresa`, `ebnf`, `expresiones`, `in`

```sql
SELECT (2 IN (1, 1 + 1, 3)) AS dentro, (2 NOT IN (1, 3)) AS fuera, (NULL IN (1, 2)) AS nulo
```

{{query:N45 · IN y NOT IN con expresiones y NULL}}

#### N46 · IN y NOT IN sobre una consulta VALUES

El lado derecho de IN es una consulta VALUES entre paréntesis.

Palabras clave: `empresa`, `ebnf`, `expresiones`, `in`, `values`

```sql
SELECT (9 IN (VALUES (1), (9))) AS dentro, (10 NOT IN (VALUES (1), (9))) AS fuera
```

{{query:N46 · IN y NOT IN sobre una consulta VALUES}}

#### N47 · EXISTS y NOT EXISTS

EXISTS en la proyección y NOT EXISTS en la misma consulta, con una subconsulta que encuentra o no filas.

Palabras clave: `empresa`, `ebnf`, `expresiones`, `exists`

```sql
SELECT EXISTS (SELECT 1 FROM clientes WHERE id_cliente = 1) AS existe, NOT EXISTS (SELECT 1 FROM clientes WHERE id_cliente = -1) AS no_existe
```

{{query:N47 · EXISTS y NOT EXISTS}}

#### N48 · ANY, SOME y ALL cuantificados

Los tres cuantificadores se prueban con una consulta VALUES o SELECT y una comparación por igualdad.

Palabras clave: `empresa`, `ebnf`, `expresiones`, `cuantificadores`

```sql
SELECT (2 = ANY (VALUES (1), (2))) AS any_igual, (2 = SOME (SELECT id_cliente FROM clientes WHERE id_cliente = 2)) AS some_igual, (2 = ALL (VALUES (2), (2))) AS all_igual
```

{{query:N48 · ANY, SOME y ALL cuantificados}}

#### N49 · Comparaciones encadenadas y NOT

La comparación encadenada se evalúa de izquierda a derecha y NOT se aplica a la comparación entre paréntesis.

Palabras clave: `empresa`, `ebnf`, `expresiones`, `comparacion`, `not`

```sql
SELECT (1 < 2) AS menor, (1 = 1 = TRUE) AS cadena_verdadera, NOT (1 = 2) AS negado
```

{{query:N49 · Comparaciones encadenadas y NOT}}

#### N50 · CASE buscado con CASE anidado

Un CASE buscado contiene otro CASE en la rama THEN y comprueba un booleano de la tabla.

Palabras clave: `empresa`, `ebnf`, `case`, `anidamiento`

```sql
SELECT CASE WHEN limite_credito > 0 THEN CASE WHEN es_activo THEN 'activo' ELSE 'inactivo' END ELSE 'no positivo' END AS clase FROM clientes ORDER BY id_cliente LIMIT 1
```

{{query:N50 · CASE buscado con CASE anidado}}

#### N51 · CASE simple y rama ELSE con NULL

La forma simple compara el valor con cada WHEN; la buscada devuelve NULL como tipo compatible.

Palabras clave: `empresa`, `ebnf`, `case`

```sql
SELECT CASE 2 WHEN 1 THEN 'uno' WHEN 2 THEN 'dos' ELSE 'otro' END AS simple, CASE WHEN 1 = 1 THEN 'si' ELSE NULL END AS con_nulo
```

{{query:N51 · CASE simple y rama ELSE con NULL}}

#### N52 · Funciones de nulos y condicional

COALESCE y IFNULL eligen el primer valor no nulo; NULLIF devuelve NULL cuando coinciden; IF con condición nula elige ELSE.

Palabras clave: `empresa`, `ebnf`, `funciones`, `nulos`

```sql
SELECT COALESCE(NULL, telefono, 'sin dato') AS valor, IFNULL(NULL, 0) AS cero, NULLIF(1, 1) AS iguales, IF(NULL, 'si', 'no') AS nulo_cond FROM clientes ORDER BY id_cliente LIMIT 1
```

{{query:N52 · Funciones de nulos y condicional}}

#### N53 · GROUP_CONCAT con opciones en orden no canónico

SEPARATOR se escribe antes que TOP y ORDER BY; las opciones pueden ir en cualquier orden dentro de la llamada.

Palabras clave: `empresa`, `ebnf`, `agregacion`, `group-concat`

```sql
SELECT GROUP_CONCAT(DISTINCT nombre SEPARATOR '|' TOP 2 ORDER BY nombre DESC) AS lista FROM clientes
```

{{query:N53 · GROUP_CONCAT con opciones en orden no canónico}}

#### N54 · GROUP_CONCAT con el nombre entre corchetes

El nombre GROUP_CONCAT se reconoce también entre corchetes, porque el analizador compara su valor sin distinguir mayúsculas.

Palabras clave: `empresa`, `ebnf`, `agregacion`, `group-concat`, `corchetes`

```sql
SELECT [GROUP_CONCAT](nombre ORDER BY nombre ASC SEPARATOR '; ') AS lista FROM clientes
```

{{query:N54 · GROUP_CONCAT con el nombre entre corchetes}}

#### N55 · Agregados con DISTINCT

COUNT, SUM y AVG con DISTINCT dentro de la llamada; se prueban los tres agregados con el modificador.

Palabras clave: `empresa`, `ebnf`, `agregacion`, `distinct`

```sql
SELECT COUNT(DISTINCT segmento) AS categorias, SUM(DISTINCT limite_credito) AS suma, AVG(DISTINCT limite_credito) AS media FROM clientes
```

{{query:N55 · Agregados con DISTINCT}}

#### N56 · LEFT OUTER JOIN explícito

La palabra OUTER opcional del LEFT JOIN se escribe de forma explícita y las filas sin pareja conservan su lado izquierdo.

Palabras clave: `empresa`, `ebnf`, `join`, `left`

```sql
SELECT t.id_cliente AS id, c.id_pedido_cliente AS hijo FROM clientes AS t LEFT OUTER JOIN pedidos_clientes AS c ON c.id_cliente = t.id_cliente ORDER BY t.id_cliente, c.id_pedido_cliente LIMIT 4
```

{{query:N56 · LEFT OUTER JOIN explícito}}

#### N57 · RIGHT OUTER JOIN explícito

La palabra OUTER opcional del RIGHT JOIN se escribe de forma explícita y las filas sin pareja conservan su lado derecho.

Palabras clave: `empresa`, `ebnf`, `join`, `right`

```sql
SELECT t.id_cliente AS id, c.id_pedido_cliente AS hijo FROM clientes AS t RIGHT OUTER JOIN pedidos_clientes AS c ON c.id_cliente = t.id_cliente ORDER BY c.id_pedido_cliente, t.id_cliente LIMIT 4
```

{{query:N57 · RIGHT OUTER JOIN explícito}}

#### N58 · JOIN sin INNER

JOIN sin la palabra INNER equivale a un INNER JOIN y ON sigue siendo obligatorio.

Palabras clave: `empresa`, `ebnf`, `join`, `inner`

```sql
SELECT t.id_cliente AS id, c.id_pedido_cliente AS hijo FROM clientes AS t JOIN pedidos_clientes AS c ON c.id_cliente = t.id_cliente ORDER BY t.id_cliente, c.id_pedido_cliente LIMIT 3
```

{{query:N58 · JOIN sin INNER}}

#### N59 · EXCEPT DISTINCT con ORDER BY

EXCEPT con DISTINCT explícito elimina el valor 2 y ordena el resultado combinado por su primera columna.

Palabras clave: `empresa`, `ebnf`, `conjuntos`, `except`

```sql
SELECT id_cliente AS n FROM clientes WHERE id_cliente IN (1, 2) EXCEPT DISTINCT SELECT 2 ORDER BY 1
```

{{query:N59 · EXCEPT DISTINCT con ORDER BY}}

#### N60 · INTERSECT DISTINCT con ORDER BY

INTERSECT con DISTINCT explícito deja los identificadores comunes y ordena la intersección.

Palabras clave: `empresa`, `ebnf`, `conjuntos`, `intersect`

```sql
SELECT id_cliente AS n FROM clientes WHERE id_cliente <= 3 INTERSECT DISTINCT SELECT id_cliente FROM clientes WHERE id_cliente >= 2 ORDER BY 1
```

{{query:N60 · INTERSECT DISTINCT con ORDER BY}}

#### N61 · UNION ALL entre VALUES y SELECT

El operando izquierdo es una consulta VALUES, el derecho un SELECT y el ORDER BY final actúa sobre la unión.

Palabras clave: `empresa`, `ebnf`, `conjuntos`, `union`, `values`

```sql
VALUES (10), (20) UNION ALL SELECT id_cliente FROM clientes WHERE id_cliente = 1 ORDER BY 1 DESC LIMIT 3
```

{{query:N61 · UNION ALL entre VALUES y SELECT}}

#### N62 · Subconsulta escalar correlacionada

La subconsulta cuenta los hijos de cada fila exterior usando el alias t desde dentro.

Palabras clave: `empresa`, `ebnf`, `subconsultas`, `correlacion`

```sql
SELECT t.id_cliente AS id, (SELECT COUNT(*) FROM pedidos_clientes AS c WHERE c.id_cliente = t.id_cliente) AS hijos FROM clientes AS t ORDER BY t.id_cliente LIMIT 3
```

{{query:N62 · Subconsulta escalar correlacionada}}

#### N63 · Nombre de tabla cualificando columnas

Las columnas se cualifican con el nombre de la tabla en el SELECT y en el ORDER BY, sin usar alias.

Palabras clave: `empresa`, `ebnf`, `select`, `cualificacion`

```sql
SELECT clientes.id_cliente AS id FROM clientes ORDER BY clientes.id_cliente LIMIT 1
```

{{query:N63 · Nombre de tabla cualificando columnas}}

#### N64 · PIVOT con FILTER (WHERE) y totales

Dos medidas condicionales con FILTER: una cuenta filas con número positivo y otra suma solo las filas con el booleano verdadero.

Palabras clave: `empresa`, `ebnf`, `pivot`, `filter`, `totales`

```sql
PIVOT FROM clientes ROWS segmento COLUMNS es_activo VALUES COUNT(*) FILTER (WHERE limite_credito > 0) AS positivos, SUM(limite_credito) FILTER (WHERE es_activo) AS activos TOTALS ON ROWS GRAND ON COLUMNS GRAND
```

{{query:N64 · PIVOT con FILTER (WHERE) y totales}}

#### N65 · PIVOT con agregado DISTINCT y FILTER

Un agregado DISTINCT puede llevar FILTER; se cuentan los valores numéricos distintos no negativos.

Palabras clave: `empresa`, `ebnf`, `pivot`, `filter`, `distinct`

```sql
PIVOT FROM clientes ROWS segmento COLUMNS es_activo VALUES COUNT(DISTINCT limite_credito) FILTER (WHERE limite_credito >= 0) AS distintos
```

{{query:N65 · PIVOT con agregado DISTINCT y FILTER}}

#### N66 · TOTALS ALL con etiqueta, ONLY y COMPUTE

ALL combina sus opciones: POSITION BEFORE, una etiqueta propia, ONLY sobre una medida y el cálculo desde el origen.

Palabras clave: `empresa`, `ebnf`, `pivot`, `totales`, `only`

```sql
PIVOT FROM clientes ROWS segmento, nombre COLUMNS es_activo VALUES COUNT(*) AS n, SUM(limite_credito) AS total TOTALS ALL POSITION BEFORE AS 'Total' ONLY n COMPUTE FROM SOURCE
```

{{query:N66 · TOTALS ALL con etiqueta, ONLY y COMPUTE}}

#### N67 · Opciones de un total en orden libre

Las opciones AS, ONLY y POSITION de un total se escriben en un orden distinto al habitual y deben leerse igual.

Palabras clave: `empresa`, `ebnf`, `pivot`, `totales`

```sql
PIVOT FROM clientes ROWS segmento, nombre COLUMNS es_activo VALUES COUNT(*) AS n TOTALS ON ROWS GRAND AS 'Total filas' ONLY n POSITION BEFORE
```

{{query:N67 · Opciones de un total en orden libre}}

#### N68 · LIMIT sin RANKED BY usando el ORDER BY del eje

Sin RANKED BY, el LIMIT aplica el ORDER BY del mismo eje y deja las dos primeras categorías.

Palabras clave: `empresa`, `ebnf`, `pivot`, `limit`, `order-by`

```sql
PIVOT FROM clientes ROWS segmento ORDER BY segmento DESC LIMIT 2 COLUMNS es_activo VALUES COUNT(*) AS n
```

{{query:N68 · LIMIT sin RANKED BY usando el ORDER BY del eje}}

#### N69 · LIMIT con parámetro de rango

El valor de LIMIT es un parámetro de rango; la prueba usa el primer valor por defecto.

Palabras clave: `empresa`, `ebnf`, `pivot`, `limit`, `parametros`

```sql
PIVOT FROM clientes ROWS segmento ORDER BY segmento LIMIT {{ 1..2 }} COLUMNS es_activo VALUES COUNT(*) AS n
```

{{query:N69 · LIMIT con parámetro de rango}}

#### N70 · FILL con parámetro de rango

El relleno de una medida admite un parámetro; la prueba usa el primer valor del rango.

Palabras clave: `empresa`, `ebnf`, `pivot`, `fill`, `parametros`

```sql
PIVOT FROM clientes ROWS segmento COLUMNS es_activo VALUES AVG(limite_credito) AS media FILL {{ 0..1 }}
```

{{query:N70 · FILL con parámetro de rango}}

#### N71 · FILL con número negativo decimal

NO_DATA admite un número con signo negativo y parte decimal como valor de relleno.

Palabras clave: `empresa`, `ebnf`, `pivot`, `fill`

```sql
PIVOT FROM clientes ROWS segmento COLUMNS es_activo VALUES AVG(limite_credito) AS media DEFAULT FILL NO_DATA -0.5
```

{{query:N71 · FILL con número negativo decimal}}

#### N72 · Relleno con los dos casos en orden inverso

NULL_RESULT se escribe antes que NO_DATA; cada caso conserva su propio valor.

Palabras clave: `empresa`, `ebnf`, `pivot`, `fill`

```sql
PIVOT FROM clientes ROWS segmento COLUMNS es_activo VALUES AVG(limite_credito) AS media DEFAULT FILL NULL_RESULT 'nulo' NO_DATA 'vacio'
```

{{query:N72 · Relleno con los dos casos en orden inverso}}

#### N73 · KEEP sobre el alias de una medida

El predicado KEEP usa el alias n de la medida COUNT(*) para quedarse con las categorías con más de una fila.

Palabras clave: `empresa`, `ebnf`, `pivot`, `keep`, `alias`

```sql
PIVOT FROM clientes ROWS segmento KEEP n > 1 COLUMNS es_activo VALUES COUNT(*) AS n
```

{{query:N73 · KEEP sobre el alias de una medida}}

#### N74 · Alias de PIVOT que chocan con palabras reservadas

Los alias rows, values y limit se escriben entre corchetes porque dentro de PIVOT son palabras reservadas.

Palabras clave: `empresa`, `ebnf`, `pivot`, `alias`, `corchetes`

```sql
PIVOT FROM clientes ROWS segmento AS [rows] COLUMNS es_activo AS [values] VALUES COUNT(*) AS [limit]
```

{{query:N74 · Alias de PIVOT que chocan con palabras reservadas}}

#### N75 · PIVOT desde una tabla derivada VALUES

El origen del PIVOT es una tabla derivada VALUES con sus columnas nombradas entre paréntesis.

Palabras clave: `empresa`, `ebnf`, `pivot`, `values`, `tabla-derivada`

```sql
PIVOT FROM (VALUES ('a', 1), ('a', 2), ('b', 1)) AS v (letra, numero) ROWS letra COLUMNS numero VALUES COUNT(*) AS c
```

{{query:N75 · PIVOT desde una tabla derivada VALUES}}

#### N76 · PIVOT con comentarios y punto y coma

El PIVOT lleva comentarios antes y dentro del FROM y termina con punto y coma.

Palabras clave: `empresa`, `ebnf`, `pivot`, `comentarios`

```sql
-- origen con comentario
PIVOT FROM clientes /* filtro */ ROWS segmento COLUMNS es_activo VALUES COUNT(*) AS n;
```

{{query:N76 · PIVOT con comentarios y punto y coma}}

#### N77 · PIVOT con CONCAT anidado

Una medida CONCAT contiene otra llamada CONCAT como argumento y compone el texto con COUNT(*).

Palabras clave: `empresa`, `ebnf`, `pivot`, `concat`

```sql
PIVOT FROM clientes ROWS segmento COLUMNS es_activo VALUES CONCAT('n=', CONCAT(COUNT(*))) AS frase
```

{{query:N77 · PIVOT con CONCAT anidado}}

#### N78 · SHOW sin alias

SHOW porcentaje sobre el total general en una medida sin alias explícito; el nombre lo deduce el motor.

Palabras clave: `empresa`, `ebnf`, `pivot`, `show`

```sql
PIVOT FROM clientes ROWS segmento COLUMNS es_activo VALUES COUNT(*) SHOW PCT_OF_GRAND_TOTAL
```

{{query:N78 · SHOW sin alias}}

#### N79 · PIVOT con etiqueta y ocultación de nulos

Un eje etiqueta su miembro nulo con NULLS AS y el otro lo oculta con NULLS HIDE.

Palabras clave: `empresa`, `ebnf`, `pivot`, `nulls`

```sql
PIVOT FROM clientes ROWS segmento NULLS AS '(sin ciudad)' COLUMNS es_activo NULLS HIDE VALUES COUNT(*) AS n
```

{{query:N79 · PIVOT con etiqueta y ocultación de nulos}}

#### N80 · PIVOT desde una subconsulta derivada

El origen del PIVOT es una subconsulta con alias, filtro y dos columnas renombradas.

Palabras clave: `empresa`, `ebnf`, `pivot`, `subconsulta`

```sql
PIVOT FROM (SELECT segmento AS grupo, es_activo AS activo FROM clientes WHERE limite_credito > 0) AS t ROWS grupo COLUMNS activo VALUES COUNT(*) AS n
```

{{query:N80 · PIVOT desde una subconsulta derivada}}

#### N81 · TOTALS ALL con COMPUTE FROM SOURCE

TOTALS ALL sin más opciones recorre todos los niveles de los dos ejes y COMPUTE FROM SOURCE recalcula los totales desde el origen completo.

Palabras clave: `empresa`, `ebnf`, `pivot`, `totales`

```sql
PIVOT FROM clientes ROWS segmento COLUMNS es_activo VALUES COUNT(*) AS n TOTALS ALL COMPUTE FROM SOURCE
```

{{query:N81 · TOTALS ALL con COMPUTE FROM SOURCE}}

#### N82 · GROUP_CONCAT con dos claves de orden y NULLS LAST

La llamada combina DISTINCT, TOP, dos claves de ORDER BY (una con NULLS LAST) y SEPARATOR; cada opción aparece una sola vez.

Palabras clave: `empresa`, `ebnf`, `agregacion`, `group-concat`

```sql
SELECT GROUP_CONCAT(DISTINCT nombre TOP 2 ORDER BY nombre DESC, segmento ASC NULLS LAST SEPARATOR ',') AS lista FROM clientes
```

{{query:N82 · GROUP_CONCAT con dos claves de orden y NULLS LAST}}

#### N83 · PIVOT con FILTER dentro de una medida aritmética

Una medida multiplica por dos un COUNT(*) condicionado con FILTER (WHERE expresión); la condición no puede quedar vacía.

Palabras clave: `empresa`, `ebnf`, `pivot`, `filter`

```sql
PIVOT FROM clientes ROWS segmento COLUMNS es_activo VALUES COUNT(*) FILTER (WHERE limite_credito > 0) * 2 AS doble_positivos
```

{{query:N83 · PIVOT con FILTER dentro de una medida aritmética}}

#### N84 · COUNT DISTINCT sobre una expresión CASE

COUNT(DISTINCT expresión) admite una expresión CASE; cuenta las categorías de las filas con el booleano verdadero.

Palabras clave: `empresa`, `ebnf`, `agregacion`, `distinct`

```sql
SELECT COUNT(DISTINCT CASE WHEN es_activo THEN segmento END) AS categorias_activas, COUNT(*) AS filas FROM clientes
```

{{query:N84 · COUNT DISTINCT sobre una expresión CASE}}

### O · Macroconsultas

#### O01 · Macroconsulta de pedidos, clientes y productos

Consulta analítica de pedidos con cliente, productos y existencias: varias subconsultas correlacionadas en los ON de INNER JOIN (EXISTS con AVG e IN, ALL con MIN, COALESCE con SUM), una tabla derivada con UNION ALL, GROUP_CONCAT con DISTINCT y ORDER BY, CASE con parámetro de rango, filtro LIKE con parámetro SELECT y ESCAPE, GROUP BY, HAVING, ORDER BY y LIMIT/OFFSET.

Palabras clave: `empresa`, `macroconsulta`, `macroconsulta`, `subconsultas`, `join`, `group-concat`, `parametros`, `case`

```sql
/* Macroconsulta analítica de pedidos y clientes con subconsultas anidadas */
SELECT
  DISTINCT o.id_pedido_cliente AS id_pedido,
  UPPER(TRIM(c.nombre)) AS cliente_limpio,
  COALESCE(GROUP_CONCAT(DISTINCT SUBSTR(p.sku, 1, 8) ORDER BY p.sku ASC SEPARATOR ' | '), 'SIN_SKU') AS skus_resumen,
  CASE
    WHEN SUM(oi.cantidad * oi.precio_unitario) >= {{ 50..500 | Importe umbral }} THEN 'ALTO_VALOR'
    WHEN SUM(oi.cantidad * oi.precio_unitario) > 0 THEN 'ESTANDAR'
    ELSE 'CERO'
  END AS segmento_pedido,
  COUNT(oi.id_linea_pedido_cliente) AS total_lineas,
  SUM(oi.cantidad * oi.precio_unitario) AS importe_bruto
FROM
  pedidos_clientes AS o
  INNER JOIN clientes AS c
    ON c.id_cliente = o.id_cliente
    AND c.es_activo = TRUE
    AND EXISTS (
      SELECT 1
      FROM lineas_pedido_cliente AS lpc
        INNER JOIN productos AS prod
          ON prod.id_producto = lpc.id_producto
          AND prod.es_activo = TRUE
          AND prod.precio_unitario <= (
            SELECT AVG(prod2.precio_unitario)
            FROM productos AS prod2
            WHERE prod2.es_activo = TRUE
          )
          AND prod.id_linea IN (
            SELECT lp2.id_linea
            FROM lineas_producto AS lp2
            WHERE lp2.es_activa = TRUE
          )
      WHERE
        lpc.id_pedido_cliente = o.id_pedido_cliente
        AND lpc.cantidad > 0
    )
  INNER JOIN lineas_pedido_cliente AS oi
    ON oi.id_pedido_cliente = o.id_pedido_cliente
    AND oi.descuento_pct = (
      SELECT MIN(oi_min.descuento_pct)
      FROM lineas_pedido_cliente AS oi_min
      WHERE oi_min.id_pedido_cliente = o.id_pedido_cliente
    )
    AND oi.precio_unitario >= ALL (
      SELECT oi_sub.precio_unitario
      FROM lineas_pedido_cliente AS oi_sub
      WHERE oi_sub.id_pedido_cliente = o.id_pedido_cliente
    )
  INNER JOIN productos AS p
    ON p.id_producto = oi.id_producto
    AND p.id_linea IN (
      SELECT lp.id_linea
      FROM lineas_producto AS lp
      WHERE lp.es_activa = TRUE
        AND EXISTS (
          SELECT 1
          FROM existencias AS st
          WHERE st.id_producto = p.id_producto
            AND st.cantidad > 0
            AND st.id_almacen IN (
              SELECT w.id_almacen
              FROM almacenes AS w
              WHERE w.capacidad > 0
            )
        )
    )
  INNER JOIN (
    SELECT lp3.id_linea, lp3.nombre AS etiqueta
    FROM lineas_producto AS lp3
    WHERE lp3.es_activa = TRUE
      AND lp3.id_linea >= {{ 1..5 | Línea mínima }}

    UNION ALL

    SELECT 0 AS id_linea, 'SIN_LINEA' AS etiqueta
  ) AS lineas_extra
    ON lineas_extra.id_linea = p.id_linea
    AND lineas_extra.id_linea >= (
      SELECT MIN(lp4.id_linea)
      FROM lineas_producto AS lp4
      WHERE lp4.es_activa = TRUE
    )
WHERE
  o.estado NOT IN ('cancelado', 'borrador')
  AND c.nombre LIKE {{ SELECT 'C%' | Prefijo de cliente }} ESCAPE '!'
GROUP BY
  o.id_pedido_cliente,
  c.nombre,
  c.id_ciudad,
  c.correo,
  c.segmento,
  o.estado,
  o.fecha_pedido,
  lineas_extra.id_linea
HAVING
  COUNT(oi.id_linea_pedido_cliente) >= 1
  AND SUM(oi.cantidad * oi.precio_unitario) > 0
ORDER BY
  importe_bruto DESC NULLS LAST,
  id_pedido ASC
LIMIT 50 OFFSET 0;
```

{{query:O01 · Macroconsulta de pedidos, clientes y productos}}

#### O02 · Macroconsulta de compras y proveedores

Consulta analítica de pedidos a proveedores con productos y almacenes: subconsultas anidadas en los ON (EXISTS con AVG e IN, ALL con MIN, COALESCE con SUM), tabla derivada con UNION ALL, GROUP_CONCAT de SKU, CASE con parámetro de rango, LIKE con parámetro SELECT, filtros de estado, GROUP BY, HAVING y ordenación con LIMIT/OFFSET.

Palabras clave: `empresa`, `macroconsulta`, `macroconsulta`, `subconsultas`, `join`, `group-concat`, `parametros`, `case`

```sql
/* Macroconsulta analítica de compras y proveedores con subconsultas anidadas */
SELECT
  DISTINCT s.id_proveedor AS id_proveedor,
  UPPER(TRIM(s.nombre)) AS proveedor_limpio,
  COALESCE(GROUP_CONCAT(DISTINCT SUBSTR(p.sku, 1, 8) ORDER BY p.sku ASC SEPARATOR ' | '), 'SIN_SKU') AS skus_resumen,
  CASE
    WHEN SUM(lp.cantidad * lp.coste_unitario) >= {{ 500..1400 | Importe umbral }} THEN 'ALTO_VOLUMEN'
    WHEN SUM(lp.cantidad * lp.coste_unitario) > 0 THEN 'ESTANDAR'
    ELSE 'CERO'
  END AS segmento_compra,
  COUNT(lp.id_linea_pedido_proveedor) AS total_lineas,
  SUM(lp.cantidad * lp.coste_unitario) AS coste_bruto
FROM
  pedidos_proveedores AS o
  INNER JOIN proveedores AS s
    ON s.id_proveedor = o.id_proveedor
    AND s.es_activo = TRUE
    AND EXISTS (
      SELECT 1
      FROM lineas_pedido_proveedor AS lpp
        INNER JOIN productos AS pr
          ON pr.id_producto = lpp.id_producto
          AND pr.es_activo = TRUE
          AND pr.coste_unitario <= (
            SELECT AVG(pr2.coste_unitario)
            FROM productos AS pr2
            WHERE pr2.es_activo = TRUE
          )
          AND pr.id_linea IN (
            SELECT pl2.id_linea
            FROM lineas_producto AS pl2
            WHERE pl2.es_activa = TRUE
          )
      WHERE
        lpp.id_pedido_proveedor = o.id_pedido_proveedor
        AND lpp.cantidad > 0
    )
  INNER JOIN lineas_pedido_proveedor AS lp
    ON lp.id_pedido_proveedor = o.id_pedido_proveedor
    AND lp.descuento_pct = (
      SELECT MIN(lp_min.descuento_pct)
      FROM lineas_pedido_proveedor AS lp_min
      WHERE lp_min.id_pedido_proveedor = o.id_pedido_proveedor
    )
    AND lp.coste_unitario >= ALL (
      SELECT lp_sub.coste_unitario
      FROM lineas_pedido_proveedor AS lp_sub
      WHERE lp_sub.id_pedido_proveedor = o.id_pedido_proveedor
    )
  INNER JOIN productos AS p
    ON p.id_producto = lp.id_producto
    AND p.id_linea IN (
      SELECT pl.id_linea
      FROM lineas_producto AS pl
      WHERE pl.es_activa = TRUE
        AND EXISTS (
          SELECT 1
          FROM existencias AS st
          WHERE st.id_producto = p.id_producto
            AND st.cantidad > 0
            AND st.id_almacen IN (
              SELECT w.id_almacen
              FROM almacenes AS w
              WHERE w.es_activo = TRUE
            )
        )
    )
  INNER JOIN (
    SELECT pl3.id_linea, pl3.nombre AS etiqueta
    FROM lineas_producto AS pl3
    WHERE pl3.es_activa = TRUE
      AND pl3.id_linea >= {{ 1..5 | Línea mínima }}

    UNION ALL

    SELECT 0 AS id_linea, 'SIN_LINEA' AS etiqueta
  ) AS lineas_extra
    ON lineas_extra.id_linea = p.id_linea
    AND lineas_extra.id_linea >= (
      SELECT MIN(pl4.id_linea)
      FROM lineas_producto AS pl4
      WHERE pl4.es_activa = TRUE
    )
WHERE
  o.estado NOT IN ('cancelado', 'borrador')
  AND s.nombre LIKE {{ SELECT 'A%' | Prefijo de proveedor }} ESCAPE '!'
GROUP BY
  s.id_proveedor,
  s.nombre
HAVING
  COUNT(lp.id_linea_pedido_proveedor) >= 1
  AND SUM(lp.cantidad * lp.coste_unitario) > 0
ORDER BY
  coste_bruto DESC NULLS LAST,
  id_proveedor ASC
LIMIT 50 OFFSET 0;
```

{{query:O02 · Macroconsulta de compras y proveedores}}

### P · ORDER BY de PIVOT con CASE

#### P01 · CASE buscado en ORDER BY de ROWS

El eje de filas se ordena con un CASE buscado sobre la dimensión ciudad/segmento: el primer valor recibe la clave 0 y el resto la clave 1; el segundo criterio desempata en orden ascendente.

Palabras clave: `empresa`, `pivot`, `pivot`, `case`, `order-by`, `rows`

```sql
PIVOT FROM clientes
ROWS segmento
ORDER BY CASE WHEN segmento = 'Minorista' THEN 0 ELSE 1 END, segmento ASC
COLUMNS es_activo
VALUES COUNT(*) AS n
```

{{query:P01 · CASE buscado en ORDER BY de ROWS}}

#### P02 · CASE simple en ORDER BY de COLUMNS

El eje de columnas usa un CASE simple: compara la dimensión con el valor indicado y coloca ese miembro primero; el segundo criterio ordena el resto alfabéticamente.

Palabras clave: `empresa`, `pivot`, `pivot`, `case`, `order-by`, `columns`

```sql
PIVOT FROM clientes
ROWS es_activo
COLUMNS segmento
ORDER BY CASE segmento WHEN 'Minorista' THEN 0 ELSE 1 END, segmento ASC
VALUES COUNT(*) AS n
```

{{query:P02 · CASE simple en ORDER BY de COLUMNS}}

#### P03 · CASE con agregado y alias de medida en ORDER BY de ROWS

El CASE del ORDER BY combina el agregado COUNT(*) y el alias de la medida n: así se ordenan los miembros del eje de filas según sus valores agregados y no solo por la dimensión.

Palabras clave: `empresa`, `pivot`, `pivot`, `case`, `order-by`, `rows`, `agregados`

```sql
PIVOT FROM clientes
ROWS segmento
ORDER BY CASE WHEN COUNT(*) > 1 THEN 0 WHEN n > 0 THEN 1 ELSE 2 END, segmento ASC
COLUMNS es_activo
VALUES COUNT(*) AS n
```

{{query:P03 · CASE con agregado y alias de medida en ORDER BY de ROWS}}

#### P04 · CASE con agregado en ORDER BY de COLUMNS

El orden de las columnas se decide con un CASE que evalúa el agregado COUNT(*) por cada miembro del eje de columnas; el segundo criterio conserva un orden estable.

Palabras clave: `empresa`, `pivot`, `pivot`, `case`, `order-by`, `columns`, `agregados`

```sql
PIVOT FROM clientes
ROWS es_activo
COLUMNS segmento
ORDER BY CASE WHEN COUNT(*) > 1 THEN 0 ELSE 1 END, segmento ASC
VALUES COUNT(*) AS n
```

{{query:P04 · CASE con agregado en ORDER BY de COLUMNS}}

### Q · Macroconsulta PIVOT

#### Q01 · Macroconsulta PIVOT de clientes y pedidos

PIVOT analítico sobre clientes y pedidos con INNER JOIN y subconsultas en el ON (AVG y EXISTS con INNER JOIN y MAX), un CASE como dimensión de filas, ORDER BY con CASE en filas y columnas, medidas con FILTER, CONCAT, TOTALS ALL, ONLY, COMPUTE FROM SOURCE, DEFAULT FILL y parámetros de rango y SELECT.

Palabras clave: `empresa`, `macroconsulta`, `pivot`, `subconsultas`, `case`, `parametros`

```sql
/* Macroconsulta PIVOT analítica con joins y subconsultas en el origen */
PIVOT FROM clientes AS t
INNER JOIN pedidos_clientes AS c
  ON c.id_cliente = t.id_cliente
  AND c.id_almacen >= (
    SELECT AVG(c2.id_almacen)
    FROM pedidos_clientes AS c2
    WHERE c2.id_cliente = t.id_cliente
  )
  AND EXISTS (
    SELECT 1
    FROM clientes AS t2
    INNER JOIN pedidos_clientes AS c3
      ON c3.id_cliente = t2.id_cliente
      AND c3.id_almacen <= (
        SELECT MAX(c4.id_almacen)
        FROM pedidos_clientes AS c4
      )
    WHERE t2.id_cliente = t.id_cliente
      AND t2.es_activo IN (TRUE, FALSE)
  )
WHERE t.nombre LIKE {{ SELECT '%' | Patrón de nombre }} ESCAPE '!'
ROWS
  CASE WHEN t.limite_credito >= {{ 5000..5999 | Umbral alto }} THEN 'ALTO' ELSE 'BAJO' END AS tramo
  ORDER BY CASE WHEN tramo = 'ALTO' THEN 0 ELSE 1 END, tramo
COLUMNS
  c.prioridad
  ORDER BY c.prioridad ASC NULLS LAST
VALUES
  COUNT(*) AS filas,
  COUNT(*) FILTER (WHERE t.es_activo) AS marcadas,
  SUM(c.id_almacen) AS total,
  AVG(c.id_almacen) AS media,
  CONCAT('n=', COUNT(*)) AS etiqueta
TOTALS ALL POSITION BEFORE AS 'Total' ONLY filas COMPUTE FROM SOURCE
DEFAULT FILL NO_DATA 0;
```

{{query:Q01 · Macroconsulta PIVOT de clientes y pedidos}}

## Scripts

### A · Fundamentos y filtros

### B · Agregación y agrupación

### C · Reuniones

### D · Subconsultas

### E · Operaciones de conjuntos

### F · CASE, funciones y expresiones

### Análisis de negocio

#### Indicadores

##### K · Indicadores de negocio

### Integridad y calidad

#### Controles

##### J · Comprobaciones de integridad

### G · Vistas y consultas como tablas

### H · Parámetros

### I · PIVOT

### L · Léxico y alias

### M · Scripts como tablas

#### Productos por línea (script)

Agrupa productos por línea con un Map y devuelve una fila por línea.

Palabras clave: `enterprise`, `scripts`, `map`, `group-by`

```js
const productos = tables["productos"];
const lineas = tables["lineas_producto"];
const groups = new Map();
productos.forEach((producto) => {
  const key = producto.id_linea;
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(producto);
});
return lineas.map((linea) => {
  const list = groups.get(linea.id_linea) || [];
  const total = list.reduce((suma, producto) => suma + producto.precio_unitario, 0);
  return {
    id_linea: linea.id_linea,
    linea: linea.nombre,
    productos: list.length,
    precio_medio: list.length ? Math.round((total / list.length) * 100) / 100 : 0,
  };
}).sort((a, b) => a.id_linea - b.id_linea);
```

{{script:Productos por línea (script)}}

#### Ingresos por cliente (script)

Une ventas y líneas de venta con un Map y devuelve los diez mejores clientes.

Palabras clave: `enterprise`, `scripts`, `map`, `join`, `revenue`

```js
const ventas = tables["ventas"];
const saleLines = tables["lineas_venta"];
const clientes = tables["clientes"];
const bySale = new Map();
saleLines.forEach((linea) => {
  const importe = linea.cantidad * linea.precio_unitario * (1 - linea.descuento_pct / 100);
  bySale.set(linea.id_venta, (bySale.get(linea.id_venta) || 0) + importe);
});
const byCustomer = new Map();
ventas.forEach((venta) => {
  const importe = bySale.get(venta.id_venta) || 0;
  byCustomer.set(venta.id_cliente, (byCustomer.get(venta.id_cliente) || 0) + importe);
});
return clientes.map((cliente) => ({
  id_cliente: cliente.id_cliente,
  cliente: cliente.nombre,
  ingresos: Math.round((byCustomer.get(cliente.id_cliente) || 0) * 100) / 100,
})).sort((a, b) => b.ingresos - a.ingresos).slice(0, 10);
```

{{script:Ingresos por cliente (script)}}

#### Productos principales con flatMap (script)

Usa flatMap y desestructuración para aplanar las líneas de venta.

Palabras clave: `enterprise`, `scripts`, `flatmap`, `destructuring`, `revenue`

```js
const productos = new Map(tables["productos"].map((producto) => [producto.id_producto, producto]));
const groups = new Map();
tables["lineas_venta"].flatMap((linea) => {
  const producto = productos.get(linea.id_producto);
  return producto ? [{ nombre: producto.nombre, unidades: linea.cantidad, ingresos: linea.cantidad * linea.precio_unitario * (1 - linea.descuento_pct / 100) }] : [];
}).forEach(({ nombre, unidades, ingresos }) => {
  if (!groups.has(nombre)) groups.set(nombre, { unidades: 0, ingresos: 0 });
  const grupo = groups.get(nombre);
  grupo.unidades += unidades;
  grupo.ingresos += ingresos;
});
return Array.from(groups.entries()).map(([producto, grupo]) => ({
  producto: producto,
  unidades: grupo.unidades,
  ingresos: Math.round(grupo.ingresos * 100) / 100,
})).sort((a, b) => b.ingresos - a.ingresos).slice(0, 8);
```

{{script:Productos principales con flatMap (script)}}

#### Stock por almacén (script)

Filtra existencias para cada almacén y suma las unidades.

Palabras clave: `enterprise`, `scripts`, `filter`, `reduce`, `inventory`

```js
const existencias = tables["existencias"];
return tables["almacenes"].map((almacen) => {
  const filas = existencias.filter((row) => row.id_almacen === almacen.id_almacen);
  return {
    id_almacen: almacen.id_almacen,
    almacen: almacen.nombre,
    productos: filas.length,
    unidades: filas.reduce((suma, row) => suma + row.cantidad, 0),
  };
}).sort((a, b) => b.unidades - a.unidades);
```

{{script:Stock por almacén (script)}}

#### Gasto por proveedor (script)

Une compras y líneas de compra para ordenar proveedores por gasto.

Palabras clave: `enterprise`, `scripts`, `join`, `map`, `purchases`

```js
const proveedores = new Map(tables["proveedores"].map((proveedor) => [proveedor.id_proveedor, proveedor.nombre]));
const compras = new Map(tables["compras"].map((compra) => [compra.id_compra, compra]));
const gasto = new Map();
tables["lineas_compra"].forEach((linea) => {
  const compra = compras.get(linea.id_compra);
  if (!compra) return;
  const importe = linea.cantidad * linea.coste_unitario * (1 - linea.descuento_pct / 100);
  gasto.set(compra.id_proveedor, (gasto.get(compra.id_proveedor) || 0) + importe);
});
return Array.from(gasto.entries()).map(([id, importe]) => ({
  proveedor: proveedores.get(id) || "—",
  gasto: Math.round(importe * 100) / 100,
})).sort((a, b) => b.gasto - a.gasto).slice(0, 10);
```

{{script:Gasto por proveedor (script)}}

#### Saldos de factura (script)

Calcula totales de factura y pagos con dos Maps.

Palabras clave: `enterprise`, `scripts`, `map`, `invoices`, `payments`

```js
const saleLines = new Map(tables["lineas_venta"].map((linea) => [linea.id_linea_venta, linea]));
const totals = new Map();
tables["lineas_factura"].forEach((invoiceLine) => {
  const linea = saleLines.get(invoiceLine.id_linea_venta);
  if (!linea) return;
  const importe = linea.cantidad * linea.precio_unitario * (1 - linea.descuento_pct / 100);
  totals.set(invoiceLine.id_factura, (totals.get(invoiceLine.id_factura) || 0) + importe);
});
const pagada = new Map();
tables["pagos"].forEach((pago) => {
  pagada.set(pago.id_factura, (pagada.get(pago.id_factura) || 0) + pago.importe);
});
return tables["facturas"].slice(0, 15).map((factura) => {
  const total = totals.get(factura.id_factura) || 0;
  const recibido = pagada.get(factura.id_factura) || 0;
  return {
    numero_factura: factura.numero_factura,
    total: Math.round(total * 100) / 100,
    pagada: Math.round(recibido * 100) / 100,
    saldo: Math.round((total - recibido) * 100) / 100,
  };
});
```

{{script:Saldos de factura (script)}}

#### Rendimiento de entregas (script)

Compara cada fecha de entrega con la fecha requerida de su pedido.

Palabras clave: `enterprise`, `scripts`, `date`, `join`, `delivery`

```js
const pedidos = new Map(tables["pedidos_clientes"].map((pedido) => [pedido.id_pedido_cliente, pedido]));
const ventas = new Map(tables["ventas"].map((venta) => [venta.id_venta, venta]));
return tables["albaranes"].map((entrega) => {
  const venta = ventas.get(entrega.id_venta);
  const pedido = venta && venta.id_pedido_cliente ? pedidos.get(venta.id_pedido_cliente) : null;
  let daysLate = null;
  if (pedido) {
    daysLate = Math.round((Date.parse(entrega.fecha_entrega) - Date.parse(pedido.fecha_requerida)) / 86400000);
  }
  return {
    numero_albaran: entrega.numero_albaran,
    fecha_entrega: entrega.fecha_entrega,
    fecha_requerida: pedido ? pedido.fecha_requerida : null,
    dias_retraso: daysLate,
    retrasada: daysLate !== null && daysLate > 0,
  };
}).filter((row) => row.retrasada).slice(0, 15);
```

{{script:Rendimiento de entregas (script)}}

#### Tramos de margen (script)

Usa switch, Math y un Set para clasificar márgenes de producto.

Palabras clave: `enterprise`, `scripts`, `switch`, `set`, `margin`

```js
const bands = new Set(["bajo", "medio", "alto"]);
return tables["productos"].map((producto) => {
  const margen = producto.precio_unitario - producto.coste_unitario;
  const porcentaje = Math.round((margen / producto.precio_unitario) * 1000) / 10;
  let tramo;
  switch (true) {
    case porcentaje < 40: tramo = "bajo"; break;
    case porcentaje < 60: tramo = "medio"; break;
    default: tramo = "alto";
  }
  return {
    producto: producto.nombre,
    margen: Math.round(margen * 100) / 100,
    porcentaje: porcentaje,
    tramo: bands.has(tramo) ? tramo : "desconocido",
  };
}).sort((a, b) => a.porcentaje - b.porcentaje).slice(0, 12);
```

{{script:Tramos de margen (script)}}

#### Segmentos de cliente (script)

Agrupa clientes con un Map y devuelve Object.fromEntries.

Palabras clave: `enterprise`, `scripts`, `map`, `fromentries`, `customers`

```js
const groups = new Map();
tables["clientes"].forEach((cliente) => {
  const key = cliente.segmento || "—";
  const actual = groups.get(key) || { clientes: 0, credito: 0 };
  actual.clientes += 1;
  actual.credito += cliente.limite_credito || 0;
  groups.set(key, actual);
});
return Object.fromEntries(Array.from(groups.entries()).map(([segmento, grupo]) => [segmento, grupo.clientes]));
```

{{script:Segmentos de cliente (script)}}

#### Ventas mensuales (script)

Reduce las ventas por mes y ordena el resultado.

Palabras clave: `enterprise`, `scripts`, `reduce`, `sort`, `date`

```js
const groups = tables["ventas"].reduce((accumulator, venta) => {
  const mes = venta.fecha_venta.slice(0, 7);
  accumulator[mes] = (accumulator[mes] || 0) + 1;
  return accumulator;
}, {});
return Object.keys(groups).sort().map((mes) => ({ mes: mes, ventas: groups[mes] }));
```

{{script:Ventas mensuales (script)}}

#### Métodos de pago (script)

Calcula recuentos y porcentajes con toFixed.

Palabras clave: `enterprise`, `scripts`, `reduce`, `tofixed`, `payments`

```js
const groups = tables["ventas"].reduce((accumulator, venta) => {
  const key = venta.metodo_pago || "—";
  accumulator[key] = (accumulator[key] || 0) + 1;
  return accumulator;
}, {});
const total = Object.values(groups).reduce((suma, valor) => suma + valor, 0);
return Object.entries(groups).map(([metodo, recuento]) => ({
  metodo: metodo,
  ventas: recuento,
  porcentaje: total ? ((recuento / total) * 100).toFixed(1) : "0.0",
})).sort((a, b) => b.ventas - a.ventas);
```

{{script:Métodos de pago (script)}}

#### Uso de almacenes (script)

Combina encadenamiento opcional y fusión de nulos.

Palabras clave: `enterprise`, `scripts`, `optional-chaining`, `nullish`, `warehouses`

```js
const existencias = tables["existencias"];
return tables["almacenes"].map((almacen) => {
  const unidades = existencias
    .filter((row) => row?.id_almacen === almacen.id_almacen)
    .reduce((suma, row) => suma + (row.cantidad ?? 0), 0);
  const capacidad = almacen.capacidad ?? 0;
  return {
    almacen: almacen.nombre,
    unidades: unidades,
    capacidad: capacidad,
    uso: capacidad > 0 ? Math.round((unidades / capacidad) * 1000) / 10 : null,
  };
});
```

{{script:Uso de almacenes (script)}}

#### Productos nunca vendidos (script)

Usa un Set e includes para encontrar productos no vendidos.

Palabras clave: `enterprise`, `scripts`, `set`, `includes`, `products`

```js
const sold = new Set(tables["lineas_venta"].map((linea) => linea.id_producto));
return tables["productos"].filter((producto) => !sold.has(producto.id_producto)).map((producto) => ({
  id_producto: producto.id_producto,
  producto: producto.nombre,
}));
```

{{script:Productos nunca vendidos (script)}}

#### Clientes sin pedidos (script)

Usa un Set, filter y map.

Palabras clave: `enterprise`, `scripts`, `set`, `filter`, `customers`

```js
const withOrders = new Set(tables["pedidos_clientes"].map((pedido) => pedido.id_cliente));
return tables["clientes"].filter((cliente) => !withOrders.has(cliente.id_cliente)).map((cliente) => ({
  id_cliente: cliente.id_cliente,
  cliente: cliente.nombre,
}));
```

{{script:Clientes sin pedidos (script)}}

#### Proveedores sin compras (script)

Usa un Set y una comprobación every.

Palabras clave: `enterprise`, `scripts`, `set`, `every`, `suppliers`

```js
const proveedores = new Set(tables["proveedores"].map((proveedor) => proveedor.id_proveedor));
tables["compras"].forEach((compra) => proveedores.delete(compra.id_proveedor));
return Array.from(proveedores).map((id) => {
  const proveedor = tables["proveedores"].find((row) => row.id_proveedor === id);
  return { id_proveedor: id, proveedor: proveedor ? proveedor.nombre : "—" };
});
```

{{script:Proveedores sin compras (script)}}

#### Stock bajo (script)

Filtra filas por debajo de su nivel de reposición y ordena por cantidad.

Palabras clave: `enterprise`, `scripts`, `filter`, `sort`, `inventory`

```js
const productos = new Map(tables["productos"].map((producto) => [producto.id_producto, producto.nombre]));
return tables["existencias"].filter((row) => row.cantidad < row.nivel_reposicion).map((row) => ({
  id_almacen: row.id_almacen,
  producto: productos.get(row.id_producto) || "—",
  cantidad: row.cantidad,
  nivel_reposicion: row.nivel_reposicion,
})).sort((a, b) => a.cantidad - b.cantidad).slice(0, 15);
```

{{script:Stock bajo (script)}}

#### Stock total bajo (script)

Usa un Map y todos los productos para encontrar productos con menos de 100 unidades en todos los almacenes.

Palabras clave: `enterprise`, `scripts`, `every`, `inventory`, `products`

```js
const stock = new Map();
tables["existencias"].forEach((row) => {
  const actual = stock.get(row.id_producto) || { unidades: 0, filas: 0 };
  actual.unidades += row.cantidad;
  actual.filas += 1;
  stock.set(row.id_producto, actual);
});
return tables["productos"].filter((producto) => {
  const actual = stock.get(producto.id_producto);
  return !actual || actual.unidades < 100;
}).map((producto) => ({ producto: producto.nombre, sku: producto.sku })).slice(0, 15);
```

{{script:Stock total bajo (script)}}

#### Prioridades de pedido (script)

Resume prioridades de pedido con un Map; las etiquetas proceden de los datos.

Palabras clave: `enterprise`, `scripts`, `map`, `orders`

```js
const groups = new Map();
tables["pedidos_clientes"].forEach((pedido) => {
  const key = pedido.prioridad || "—";
  groups.set(key, (groups.get(key) || 0) + 1);
});
return Array.from(groups.entries()).map(([prioridad, pedidos]) => ({ prioridad: prioridad, pedidos: pedidos })).sort((a, b) => b.pedidos - a.pedidos);
```

{{script:Prioridades de pedido (script)}}

#### Rendimiento de comerciales (script)

Une ventas, líneas de venta y empleados para ordenar comerciales.

Palabras clave: `enterprise`, `scripts`, `join`, `map`, `sales`

```js
const empleados = new Map(tables["empleados"].map((empleado) => [empleado.id_empleado, empleado.nombre]));
const bySale = new Map();
tables["lineas_venta"].forEach((linea) => {
  const importe = linea.cantidad * linea.precio_unitario * (1 - linea.descuento_pct / 100);
  bySale.set(linea.id_venta, (bySale.get(linea.id_venta) || 0) + importe);
});
const byRep = new Map();
tables["ventas"].forEach((venta) => {
  byRep.set(venta.id_comercial, (byRep.get(venta.id_comercial) || 0) + (bySale.get(venta.id_venta) || 0));
});
return Array.from(byRep.entries()).map(([id, ingresos]) => ({
  empleado: empleados.get(id) || "—",
  ingresos: Math.round(ingresos * 100) / 100,
})).sort((a, b) => b.ingresos - a.ingresos);
```

{{script:Rendimiento de comerciales (script)}}

#### Análisis de cesta (script)

Empareja productos vendidos en la misma venta.

Palabras clave: `enterprise`, `scripts`, `map`, `pairs`, `sales`

```js
const bySale = new Map();
tables["lineas_venta"].forEach((linea) => {
  if (!bySale.has(linea.id_venta)) bySale.set(linea.id_venta, []);
  bySale.get(linea.id_venta).push(linea.id_producto);
});
const pairs = new Map();
bySale.forEach((productos) => {
  const unique = Array.from(new Set(productos)).sort((a, b) => a - b);
  for (let i = 0; i < unique.length; i += 1) {
    for (let j = i + 1; j < unique.length; j += 1) {
      const key = unique[i] + "-" + unique[j];
      pairs.set(key, (pairs.get(key) || 0) + 1);
    }
  }
});
const names = new Map(tables["productos"].map((producto) => [producto.id_producto, producto.nombre]));
return Array.from(pairs.entries()).map(([key, recuento]) => {
  const parts = key.split("-").map(Number);
  return { primero: names.get(parts[0]) || "—", segundo: names.get(parts[1]) || "—", ventas: recuento };
}).sort((a, b) => b.ventas - a.ventas).slice(0, 10);
```

{{script:Análisis de cesta (script)}}

#### Crecimiento mensual (script)

Calcula el crecimiento mes a mes con valores anterior y actual.

Palabras clave: `enterprise`, `scripts`, `growth`, `date`, `sales`

```js
const groups = tables["ventas"].reduce((accumulator, venta) => {
  const mes = venta.fecha_venta.slice(0, 7);
  accumulator[mes] = (accumulator[mes] || 0) + 1;
  return accumulator;
}, {});
const meses = Object.keys(groups).sort();
return meses.map((mes, index) => {
  const actual = groups[mes];
  const anterior = index > 0 ? groups[meses[index - 1]] : null;
  return {
    mes: mes,
    ventas: actual,
    anterior: anterior,
    crecimiento: anterior ? Math.round(((actual - anterior) / anterior) * 1000) / 10 : null,
  };
});
```

{{script:Crecimiento mensual (script)}}

#### Uso del crédito de clientes (script)

Compara ingresos con el límite de crédito y filtra clientes por encima del 50 %.

Palabras clave: `enterprise`, `scripts`, `credit`, `filter`, `customers`

```js
const bySale = new Map();
tables["lineas_venta"].forEach((linea) => {
  bySale.set(linea.id_venta, (bySale.get(linea.id_venta) || 0) + linea.cantidad * linea.precio_unitario * (1 - linea.descuento_pct / 100));
});
const byCustomer = new Map();
tables["ventas"].forEach((venta) => {
  byCustomer.set(venta.id_cliente, (byCustomer.get(venta.id_cliente) || 0) + (bySale.get(venta.id_venta) || 0));
});
return tables["clientes"].map((cliente) => {
  const ingresos = byCustomer.get(cliente.id_cliente) || 0;
  return {
    cliente: cliente.nombre,
    ingresos: Math.round(ingresos * 100) / 100,
    limite_credito: cliente.limite_credito,
    uso: cliente.limite_credito ? Math.round((ingresos / cliente.limite_credito) * 1000) / 10 : null,
  };
}).filter((row) => row.uso !== null && row.uso > 50).sort((a, b) => b.uso - a.uso);
```

{{script:Uso del crédito de clientes (script)}}

#### Resumen de IVA (script)

Suma el IVA de cada línea de venta con reduce.

Palabras clave: `enterprise`, `scripts`, `tax`, `reduce`, `sales`

```js
return tables["lineas_venta"].reduce((accumulator, linea) => {
  const base = linea.cantidad * linea.precio_unitario * (1 - linea.descuento_pct / 100);
  accumulator.base += base;
  accumulator.iva += base * linea.tipo_iva / 100;
  accumulator.lineas += 1;
  return accumulator;
}, { base: 0, iva: 0, lineas: 0 });
```

{{script:Resumen de IVA (script)}}

#### Tramos de descuento (script)

Cuenta líneas de venta por tramo de descuento con switch.

Palabras clave: `enterprise`, `scripts`, `switch`, `discount`, `sales`

```js
const groups = { none: 0, bajo: 0, medium: 0, alto: 0 };
tables["lineas_venta"].forEach((linea) => {
  switch (true) {
    case linea.descuento_pct === 0: groups.none += 1; break;
    case linea.descuento_pct <= 5: groups.bajo += 1; break;
    case linea.descuento_pct <= 10: groups.medium += 1; break;
    default: groups.alto += 1;
  }
});
return Object.entries(groups).map(([tramo, lineas]) => ({ tramo: tramo, lineas: lineas }));
```

{{script:Tramos de descuento (script)}}

#### Ingresos por línea desde una consulta (script)

Lee una consulta guardada como datos con queries[nombre]().

Palabras clave: `enterprise`, `scripts`, `query`, `script-as-table`

```js
return queries["G01 · Ingresos por línea de producto"]().map((row) => ({
  linea: row.linea,
  productos: row.productos,
  ingresos: row.ingresos,
})).sort((a, b) => b.ingresos - a.ingresos).slice(0, 6);
```

{{script:Ingresos por línea desde una consulta (script)}}

#### Consulta y script juntos (script)

Lee una consulta y otro script y une sus resultados.

Palabras clave: `enterprise`, `scripts`, `query`, `script`

```js
const lineas = queries["G01 · Ingresos por línea de producto"]();
const productos = scripts["Productos por línea (script)"]();
const summary = new Map(productos.map((row) => [row.id_linea, row.productos]));
return lineas.map((linea) => ({
  linea: linea.linea,
  productos: summary.get(linea.id_linea) || 0,
  ingresos: linea.ingresos,
}));
```

{{script:Consulta y script juntos (script)}}

#### Productos por línea con parámetro (script)

Un parámetro de script filtra los grupos.

Palabras clave: `enterprise`, `scripts`, `parameters`, `filter`

```js
const minimo = {{0..10 | Productos mínimos}};
const groups = new Map();
tables["productos"].forEach((producto) => {
  groups.set(producto.id_linea, (groups.get(producto.id_linea) || 0) + 1);
});
return Array.from(groups.entries()).filter(([, recuento]) => recuento >= minimo).map(([id, recuento]) => ({
  id_linea: id,
  productos: recuento,
})).sort((a, b) => a.id_linea - b.id_linea);
```

{{script:Productos por línea con parámetro (script)}}

#### Ventas entre dos importes (script)

Dos parámetros de script filtran las líneas de venta.

Palabras clave: `enterprise`, `scripts`, `parameters`, `between`

```js
const minimo = {{1..1000 | Importe mínimo}};
const maximo = {{500..1000 | Importe máximo}};
return tables["lineas_venta"].map((linea) => ({
  id_linea_venta: linea.id_linea_venta,
  importe: Math.round(linea.cantidad * linea.precio_unitario * (1 - linea.descuento_pct / 100) * 100) / 100,
})).filter((row) => row.importe >= minimo && row.importe <= maximo).slice(0, 15);
```

{{script:Ventas entre dos importes (script)}}

#### Matriz de arrays (script)

Devuelve un array de arrays en lugar de un array de objetos.

Palabras clave: `enterprise`, `scripts`, `array-of-arrays`

```js
return tables["paises"].slice(0, 6).map((pais) => [pais.id_pais, pais.codigo_iso, pais.nombre]);
```

{{script:Matriz de arrays (script)}}

#### Objeto único (script)

Devuelve un objeto; el motor lo convierte en una fila.

Palabras clave: `enterprise`, `scripts`, `object`, `scalar`

```js
return {
  productos: tables["productos"].length,
  proveedores: tables["proveedores"].length,
  clientes: tables["clientes"].length,
};
```

{{script:Objeto único (script)}}

#### Resultado escalar (script)

Devuelve un único número.

Palabras clave: `enterprise`, `scripts`, `scalar`

```js
return tables["ventas"].length;
```

{{script:Resultado escalar (script)}}

#### Resultado vacío (script)

Devuelve un array vacío.

Palabras clave: `enterprise`, `scripts`, `empty`

```js
return tables["ventas"].filter((venta) => venta.estado === "imposible");
```

{{script:Resultado vacío (script)}}

#### Ida y vuelta JSON (script)

Serializa y analiza las filas de producto.

Palabras clave: `enterprise`, `scripts`, `json`, `parse`, `stringify`

```js
const filas = JSON.parse(JSON.stringify(tables["productos"].slice(0, 5)));
return filas.map((producto) => ({ sku: producto.sku, producto: producto.nombre }));
```

{{script:Ida y vuelta JSON (script)}}

#### Suma recursiva (script)

Usa una función recursiva para sumar unidades de stock.

Palabras clave: `enterprise`, `scripts`, `recursion`, `inventory`

```js
function suma(list, index) {
  if (index >= list.length) return 0;
  return list[index].cantidad + suma(list, index + 1);
}
const filas = tables["existencias"].slice(0, 20);
return { filas: filas.length, unidades: suma(filas, 0) };
```

{{script:Suma recursiva (script)}}

#### Try y catch (script)

Captura un error de análisis JSON y devuelve una fila segura.

Palabras clave: `enterprise`, `scripts`, `try`, `catch`, `error`

```js
let message = "ok";
try {
  JSON.parse("{not valid");
} catch (error) {
  message = error.nombre;
}
return { analizado: false, error: message };
```

{{script:Try y catch (script)}}

#### For of y while (script)

Cuenta estados con for...of y un bucle while.

Palabras clave: `enterprise`, `scripts`, `for-of`, `while`

```js
const counts = new Map();
for (const venta of tables["ventas"]) {
  counts.set(venta.estado, (counts.get(venta.estado) || 0) + 1);
}
const filas = [];
const entries = Array.from(counts.entries());
let index = 0;
while (index < entries.length) {
  filas.push({ estado: entries[index][0], ventas: entries[index][1] });
  index += 1;
}
return filas.sort((a, b) => b.ventas - a.ventas);
```

{{script:For of y while (script)}}

#### Array.from y Set (script)

Construye una lista ordenada de ciudades distintas.

Palabras clave: `enterprise`, `scripts`, `array-from`, `set`, `cities`

```js
const ciudades = new Set(tables["clientes"].map((cliente) => cliente.id_ciudad));
return Array.from(ciudades).sort((a, b) => a - b).map((id) => ({ id_ciudad: id }));
```

{{script:Array.from y Set (script)}}

#### FlatMap y desestructuración (script)

Aplana líneas de pedido con desestructuración y propagación.

Palabras clave: `enterprise`, `scripts`, `flatmap`, `destructuring`, `spread`

```js
const filas = tables["lineas_pedido_cliente"].slice(0, 6).flatMap(({ id_pedido_cliente, id_producto, cantidad }) => [
  { pedido: id_pedido_cliente, producto: id_producto, cantidad: cantidad, signo: "+" },
]);
return filas;
```

{{script:FlatMap y desestructuración (script)}}

#### Encadenamiento opcional y nulos (script)

Usa ?. y ?? para construir una etiqueta de contacto.

Palabras clave: `enterprise`, `scripts`, `optional-chaining`, `nullish`, `suppliers`

```js
return tables["proveedores"].slice(0, 10).map((proveedor) => ({
  proveedor: proveedor.nombre,
  contacto: proveedor?.persona_contacto ?? "Sin contacto",
  telefono: proveedor?.telefono ?? "Sin teléfono",
}));
```

{{script:Encadenamiento opcional y nulos (script)}}

#### Agrupar por dos claves (script)

Agrupa líneas de venta por venta y tipo de IVA.

Palabras clave: `enterprise`, `scripts`, `map`, `group-by`, `tax`

```js
const groups = new Map();
tables["lineas_venta"].forEach((linea) => {
  const key = linea.id_venta + "|" + linea.tipo_iva;
  const actual = groups.get(key) || { id_venta: linea.id_venta, tipo_iva: linea.tipo_iva, lineas: 0, importe: 0 };
  actual.lineas += 1;
  actual.importe += linea.cantidad * linea.precio_unitario * (1 - linea.descuento_pct / 100);
  groups.set(key, actual);
});
return Array.from(groups.values()).map((grupo) => ({
  id_venta: grupo.id_venta,
  tipo_iva: grupo.tipo_iva,
  lineas: grupo.lineas,
  importe: Math.round(grupo.importe * 100) / 100,
})).sort((a, b) => a.id_venta - b.id_venta || a.tipo_iva - b.tipo_iva).slice(0, 12);
```

{{script:Agrupar por dos claves (script)}}


#### Sibyl · Ingresos por línea (script)

Encadena join, group, project y orderBy de Sibyl para resumir las líneas de venta.

Palabras clave: `enterprise`, `scripts`, `sibyl`, `join`, `group`, `revenue`

```js
return sibyl(tables["lineas_venta"])
  .joinBy(tables["productos"], (linea) => linea.id_producto, (producto) => producto.id_producto)
  .group(
    (row) => ({ id_linea: row.id_linea }),
    {
      lineas: (rows) => sibyl.count(rows),
      unidades: (rows) => sibyl.sum(rows, (row) => row.cantidad),
      ingresos: (rows) => Math.round(sibyl.sum(rows, (row) => row.cantidad * row.precio_unitario * (1 - row.descuento_pct / 100)) * 100) / 100,
    },
  )
  .joinBy(tables["lineas_producto"], (row) => row.id_linea, (linea) => linea.id_linea)
  .project({
    linea: (row) => row.nombre,
    lineas: (row) => row.lineas,
    unidades: (row) => row.unidades,
    ingresos: (row) => row.ingresos,
  })
  .orderBy([(row) => row.ingresos, "desc"])
  .toArray();
```

{{script:Sibyl · Ingresos por línea (script)}}

#### Sibyl · Clientes por segmento (script)

Agrupa clientes con group y combina count, count con filter y sum de Sibyl.

Palabras clave: `enterprise`, `scripts`, `sibyl`, `group`, `aggregates`, `customers`

```js
const segmento = (cliente) => cliente.segmento || "Sin segmento";
return sibyl(tables["clientes"])
  .group(
    (cliente) => ({ segmento: segmento(cliente) }),
    {
      clientes: (rows) => sibyl.count(rows),
      activos: (rows) => sibyl.count(rows.filter((row) => row.es_activo)),
      credito: (rows) => Math.round(sibyl.sum(rows, (row) => row.limite_credito || 0) * 100) / 100,
    },
  )
  .orderBy([(row) => row.clientes, "desc"], [(row) => row.segmento, "asc"])
  .toArray();
```

{{script:Sibyl · Clientes por segmento (script)}}

#### Sibyl · Stock bajo por producto (script)

Filtra existencias, cruza dos tablas con joinBy, deriva una columna y ordena.

Palabras clave: `enterprise`, `scripts`, `sibyl`, `filter`, `join`, `derive`, `inventory`

```js
return sibyl(tables["existencias"])
  .filter((row) => row.cantidad < row.nivel_reposicion)
  .joinBy(tables["productos"], (row) => row.id_producto, (producto) => producto.id_producto)
  .derive({ producto: (row) => row.nombre })
  .joinBy(tables["almacenes"], (row) => row.id_almacen, (almacen) => almacen.id_almacen)
  .project({
    almacen: (row) => row.nombre,
    producto: (row) => row.producto,
    cantidad: (row) => row.cantidad,
    nivel_reposicion: (row) => row.nivel_reposicion,
    faltan: (row) => row.nivel_reposicion - row.cantidad,
  })
  .orderBy([(row) => row.faltan, "desc"], [(row) => row.producto, "asc"])
  .take(10)
  .toArray();
```

{{script:Sibyl · Stock bajo por producto (script)}}


#### Sibyl · Recorrido de filas y secuencias

Recorre filter, map, pluck, flatMap, takeWhile, distinct, chunk, flatten, tap, debug y el resto de pasos de fila y secuencia.

Palabras clave: `sibyl`, `tour`, `filas`, `secuencias`, `filter`, `map`, `flatMap`, `tap`, `debug`

```js
const datos = tables["productos"];
const nombre = (row) => row["nombre"];
const numero = (row) => row["precio_unitario"];
const bandera = (row) => row["es_activo"];
const categoria = (row) => row["id_linea"];
const out = [];
const add = (operacion, resultado) => out.push({ operacion: operacion, resultado: resultado });
const texto = (value) => Array.isArray(value) ? value.join(" · ") : String(value);

add("filter", sibyl(datos).filter((row) => bandera(row)).count());
add("map", texto(sibyl(datos).map((row) => nombre(row) + ":" + numero(row)).take(3).toArray()));
add("pluck", texto(sibyl(datos).pluck((row) => row["nombre"]).take(3).toArray()));
add("flatMap", texto(sibyl(datos).flatMap((row) => [nombre(row), categoria(row)]).take(4).toArray()));
add("unnest", texto(sibyl(datos).unnest((row) => [nombre(row)]).take(2).toArray()));
add("explode", texto(sibyl(datos).explode((row) => [nombre(row)]).take(2).toArray()));

const ordenados = sibyl(datos).sortBy(numero).toArray();
const mitad = ordenados[Math.floor(ordenados.length / 2)]["precio_unitario"];
add("takeWhile", sibyl(ordenados).takeWhile((row) => numero(row) <= mitad).count());
add("skipWhile", sibyl(ordenados).skipWhile((row) => numero(row) <= mitad).count());

add("distinct", sibyl(datos).distinct(categoria).count());
add("uniq", sibyl(datos).uniq(categoria).count());
add("unique", sibyl(datos).unique(categoria).count());
add("uniqWith", sibyl(datos).uniqWith((a, b) => categoria(a) === categoria(b)).count());
add("compact", texto(sibyl([0, 1, false, "", null, "x", 2]).compact().toArray()));
add("reject", sibyl(datos).reject((row) => bandera(row)).count());

add("tail", sibyl(datos).tail().count());
add("reverse", texto(sibyl(datos).reverse().take(2).pluck((row) => row["nombre"]).toArray()));
add("slice", texto(sibyl(datos).slice(1, 4).pluck((row) => row["nombre"]).toArray()));
add("chunk", texto(sibyl(datos).take(5).chunk(2).toArray().map((group) => group.length)));
add("batch", texto(sibyl(datos).take(5).batch(3).toArray().map((group) => group.length)));
add("flatten", texto(sibyl([[1, 2], [3], [4]]).flatten().toArray()));
add("flattenDeep", texto(sibyl([[1, [2]], [[3]]]).flattenDeep().toArray()));
add("fill", texto(sibyl(["a", "b", "c"]).fill("x", 1, 2).toArray()));

const vistos = [];
sibyl(datos).tap((row) => vistos.push(nombre(row))).take(2).toArray();
add("tap", vistos.length);
const dobles = [];
sibyl(datos).peek((row) => dobles.push(numero(row) * 2)).take(2).toArray();
add("peek", texto(dobles));
const logs = [];
sibyl(datos).debug("fila", (...args) => logs.push(args)).take(2).toArray();
add("debug", logs.length);
return out;
```

{{script:Sibyl · Recorrido de filas y secuencias}}

#### Sibyl · Recorrido de conjuntos, ventanas, columnas y nulos

Recorre union, intersect, without, take/skip, rename, pick, omit, derive, dropNulls, fillNull y el resto de pasos de conjuntos y columnas.

Palabras clave: `sibyl`, `tour`, `conjuntos`, `columnas`, `nulos`, `union`, `rename`, `fillNull`

```js
const datos = tables["productos"];
const id = (row) => row["id_producto"];
const nombre = (row) => row["nombre"];
const numero = (row) => row["precio_unitario"];
const nulo = (row) => row["descripcion"];
const out = [];
const add = (operacion, resultado) => out.push({ operacion: operacion, resultado: resultado });
const texto = (value) => Array.isArray(value) ? value.join(" · ") : String(value);

const primeros = sibyl(datos).take(4).toArray();
const segundos = sibyl(datos).skip(2).take(4).toArray();
const subset = sibyl(datos).take(3).toArray();
add("union", sibyl(primeros).union(segundos).count());
add("concat", sibyl(primeros).concat(segundos).count());
add("unionBy", sibyl(primeros).unionBy(id, segundos).count());
add("intersect", sibyl(datos).intersect(subset, id).count());
add("except", sibyl(datos).except(subset, id).count());
add("difference", sibyl(datos).difference(subset, id).count());
const ids = sibyl(datos).take(3).pluck(id).toArray();
add("without", sibyl(ids).without(ids[0], ids[1]).count());
add("pull", sibyl(ids).pull(ids[0]).count());

add("dropRight", sibyl(datos).dropRight(2).count());
add("initial", sibyl(datos).initial(2).count());
add("takeRight", sibyl(datos).takeRight(2).count());
add("take", sibyl(datos).take(3).count());
add("skip", sibyl(datos).skip(3).count());
add("drop", sibyl(datos).drop(3).count());

add("rename", texto(Object.keys(sibyl(datos).rename({ "nombre": "nombre_visible", "precio_unitario": "valor" }).first())));
add("rename(fn)", texto(Object.keys(sibyl(datos).rename((key) => "x_" + key).first()).slice(0, 2)));
add("pick", texto(Object.keys(sibyl(datos).pick("id_producto", "nombre").first())));
add("pick(object)", texto(Object.keys(Sibyl.pick(sibyl(datos).first(), "id_producto", "nombre"))));
add("omit", texto(Object.keys(sibyl(datos).omit("descripcion").first())));
add("omit(object)", texto(Object.keys(Sibyl.omit(sibyl(datos).first(), "descripcion"))));
add("pickBy", texto(Object.keys(sibyl(datos).pickBy((value) => value != null).first())));
add("pickBy(object)", texto(Object.keys(Sibyl.pickBy(sibyl(datos).first(), (value) => value != null))));
add("derive", texto(Object.keys(sibyl(datos).derive({ doble: (row) => numero(row) * 2 }).first())));
add("project", texto(Object.keys(sibyl(datos).project({ id: id, nombre: nombre }).first())));
add("select", texto(Object.keys(sibyl(datos).select({ id: id }).first())));

add("dropNulls", sibyl(datos).dropNulls(nulo).count());
add("fillNull(map)", sibyl(datos).fillNull({ "descripcion": "sin dato" }).filter((row) => nulo(row) === "sin dato").count());
add("fillNull(value)", texto(sibyl([null, "x", null]).fillNull("v").toArray()));
return out;
```

{{script:Sibyl · Recorrido de conjuntos, ventanas, columnas y nulos}}

#### Sibyl · Recorrido de agrupación, agregados, orden y PIVOT

Recorre group, groupBy, todos los agregados, sort, orderBy y pivot con nombre de agregado o con función.

Palabras clave: `sibyl`, `tour`, `agregados`, `group`, `orderBy`, `pivot`

```js
const datos = tables["productos"];
const lineas = tables["lineas_producto"];
const nombre = (row) => row["nombre"];
const numero = (row) => row["precio_unitario"];
const bandera = (row) => row["es_activo"];
const categoria = (row) => row["id_linea"];
const out = [];
const add = (operacion, resultado) => out.push({ operacion: operacion, resultado: resultado });
const texto = (value) => Array.isArray(value) ? value.join(" · ") : String(value);

const agrupado = sibyl(datos).group(
  (row) => ({ categoria: categoria(row) }),
  {
    filas: (rows) => Sibyl.count(rows),
    suma: (rows) => Sibyl.sum(rows, numero),
    media: (rows) => Math.round(Sibyl.avg(rows, numero) * 100) / 100,
    minimo: (rows) => Sibyl.min(rows, numero),
    maximo: (rows) => Sibyl.max(rows, numero),
    distintos: (rows) => Sibyl.countDistinct(rows, nombre),
    mediana: (rows) => Sibyl.median(rows, numero),
    p90: (rows) => Math.round(Sibyl.percentile(rows, 90, numero) * 100) / 100,
    desviacion: (rows) => Math.round(Sibyl.stddev(rows, numero) * 100) / 100,
    primero: (rows) => Sibyl.first(rows, numero),
    ultimo: (rows) => Sibyl.last(rows, numero),
    coleccion: (rows) => Sibyl.collect(rows, numero).length,
    cadena: (rows) => Sibyl.stringAgg(rows, nombre, " · "),
  },
).toArray();
add("group", agrupado.length);
add("group.keys", texto(Object.keys(agrupado[0])));
add("group.suma", agrupado[0].suma);
add("group.media", agrupado[0].media);
add("group.minimo", agrupado[0].minimo);
add("group.maximo", agrupado[0].maximo);
add("group.distintos", agrupado[0].distintos);
add("group.mediana", agrupado[0].mediana);
add("group.p90", agrupado[0].p90);
add("group.desviacion", agrupado[0].desviacion);
add("group.primero", agrupado[0].primero);
add("group.ultimo", agrupado[0].ultimo);
add("group.coleccion", agrupado[0].coleccion);
add("group.cadena", agrupado[0].cadena.slice(0, 40));

add("groupBy", texto(sibyl(datos).groupBy(categoria).toArray().map((group) => group.values.length)));
add("aggregate", sibyl(datos).aggregate((row) => ({ categoria: categoria(row) }), { filas: Sibyl.count }).count());

const porNumero = sibyl(datos).sort((a, b) => numero(a) - numero(b) || (nombre(a) < nombre(b) ? -1 : 1)).take(3).pluck(nombre).toArray();
add("sort", texto(porNumero));
add("sortBy", texto(sibyl(datos).sortBy(numero, "desc").take(3).pluck(nombre).toArray()));
add("orderBy", texto(sibyl(datos).orderBy([categoria, "asc"], [numero, "desc"]).take(3).pluck(nombre).toArray()));

const pivot = sibyl(datos).joinBy(lineas, categoria, (row) => row["id_linea"]).pivot(
  (row) => ({ linea: row["nombre"] }),
  (row) => String(bandera(row)),
  numero,
  "avg",
).toArray();
add("pivot(avg)", pivot.length + " filas; " + Object.keys(pivot[0]).join(" · "));

const nombres = ["sum", "count", "avg", "min", "max", "countDistinct", "median", "stddev", "first", "last", "collect", "stringAgg"];
nombres.forEach((agg) => {
  const rows = sibyl(datos).joinBy(lineas, categoria, (row) => row["id_linea"]).pivot(
    (row) => ({ linea: row["nombre"] }),
    (row) => String(bandera(row)),
    numero,
    agg,
  ).toArray();
  add("pivot(" + agg + ")", rows.length + " filas");
});

const pivotFn = sibyl(datos).joinBy(lineas, categoria, (row) => row["id_linea"]).pivot(
  (row) => ({ linea: row["nombre"] }),
  (row) => String(bandera(row)),
  numero,
  (rows) => Math.round(Sibyl.sum(rows, numero) * 100) / 100,
).toArray();
add("pivot(fn)", pivotFn.length + " filas");
return out;
```

{{script:Sibyl · Recorrido de agrupación, agregados, orden y PIVOT}}

#### Sibyl · Recorrido de reuniones, terminales y utilidades

Recorre join con todos sus tipos, joinBy, crossJoin, tee, los terminales, pipe/apply/use, debug, las utilidades de valor y los errores documentados.

Palabras clave: `sibyl`, `tour`, `join`, `tee`, `terminales`, `utilidades`, `debug`

```js
const datos = tables["productos"];
const lineas = tables["lineas_producto"];
const id = (row) => row["id_producto"];
const nombre = (row) => row["nombre"];
const numero = (row) => row["precio_unitario"];
const bandera = (row) => row["es_activo"];
const categoria = (row) => row["id_linea"];
const out = [];
const add = (operacion, resultado) => out.push({ operacion: operacion, resultado: resultado });
const texto = (value) => Array.isArray(value) ? value.join(" · ") : String(value);
const errorTipo = (fn) => { try { fn(); return false; } catch (error) { return error instanceof TypeError; } };

const izquierda = sibyl(datos).take(10).toArray();
const derecha = sibyl(lineas).take(3).toArray();
const tipos = ["inner", "left", "right", "full", "semi", "anti"];
tipos.forEach((kind) => {
  add("join(" + kind + ")", sibyl(izquierda).join(derecha, (a, b) => categoria(a) === b["id_linea"], kind).count());
});
add("join(cross)", sibyl(izquierda).join(derecha, null, "cross").count());
add("join(object)", sibyl(izquierda).join(derecha, { left: categoria, right: (row) => row["id_linea"] }, "inner").count());
add("joinBy", sibyl(izquierda).joinBy(derecha, categoria, (row) => row["id_linea"], "inner").count());
add("crossJoin", sibyl(izquierda).crossJoin(derecha).count());

const [sumas, cuentas] = sibyl(datos).tee(2);
add("tee", Math.round(sumas.reduce((acc, row) => acc + numero(row), 0) * 100) / 100 + " · " + cuentas.count());

add("toArray", sibyl(datos).take(2).toArray().length);
add("first", sibyl(datos).first()["id_producto"]);
add("head", sibyl(datos).head()["id_producto"]);
add("last", sibyl(datos).last()["id_producto"]);
add("count", sibyl(datos).count());
add("find", sibyl(datos).find((row) => bandera(row))["id_producto"]);
add("findIndex", sibyl(datos).findIndex((row) => bandera(row)));
add("indexOf", sibyl(datos).indexOf(datos[0]["id_producto"], id));
add("lastIndexOf", sibyl(datos).lastIndexOf(datos[datos.length - 1]["id_producto"], id));
add("includes", sibyl(datos).includes(datos[0]["id_producto"], id));
add("every", sibyl(datos).every((row) => row["id_producto"] > 0));
add("some", sibyl(datos).some((row) => bandera(row)));
add("size", sibyl(datos).size());
add("sample", datos.includes(sibyl(datos).sample()));
add("minBy", sibyl(datos).minBy(numero)["id_producto"]);
add("maxBy", sibyl(datos).maxBy(numero)["id_producto"]);
add("keyBy", Object.keys(sibyl(datos).take(3).keyBy(id)).length);
add("toObject", Object.keys(sibyl(datos).take(3).toObject(id, nombre)).length);
add("reduce", sibyl(datos).take(5).reduce((acc, row) => acc + numero(row), 0));
add("reduceRight", sibyl(datos).take(5).reduceRight((acc, row) => acc + numero(row), 0));
let visitados = 0;
sibyl(datos).take(3).forEach(() => { visitados += 1; });
add("forEach", visitados);
let cada = 0;
sibyl(datos).take(3).each(() => { cada += 1; });
add("each", cada);
add("first(aggregate)", Sibyl.first(datos, numero));
add("last(aggregate)", Sibyl.last(datos, numero));
add("count(aggregate)", Sibyl.count(datos));

add("sibyl()", sibyl(datos).count());
add("from()", from(datos).count());
add("Sibyl.from", Sibyl.from(datos).count());
add("sibyl.from", sibyl.from(datos).count());
add("Flow.from", Sibyl.Flow.from(datos).count());
add("new Flow", new Sibyl.Flow(datos).count());

const soloActivos = Sibyl.filter((row) => bandera(row));
const tres = Sibyl.take(3);
add("pipe", Sibyl.pipe(soloActivos, tres)(datos).count());
add("apply", Sibyl.apply(soloActivos, tres)(datos).count());
add("use", sibyl(datos).use(soloActivos).take(3).count());

let taps = 0;
sibyl(datos).tap(() => { taps += 1; }).take(3).toArray();
add("tap", taps);
let peeks = 0;
sibyl(datos).peek(() => { peeks += 1; }).take(3).toArray();
add("peek", peeks);
const logs = [];
sibyl(datos).debug("fila", (...args) => logs.push(args)).take(2).toArray();
add("debug", logs.length);

let visitas = 0;
const perezoso = sibyl(datos).tap(() => { visitas += 1; });
add("lazy antes", visitas);
perezoso.take(1).toArray();
add("lazy despues", visitas);
const fuente = [{ n: 1 }];
const antes = JSON.stringify(fuente);
sibyl(fuente).map((row) => ({ n: row.n + 1 })).toArray();
add("inmutable", JSON.stringify(fuente) === antes);
const infinito = function* () { let i = 0; while (true) { yield { n: i }; i += 1; } };
add("infinito", texto(sibyl(infinito()).take(3).toArray().map((row) => row.n)));
add("Set", sibyl(new Set([1, 2, 3])).count());
add("Map", sibyl(new Map([["a", 1], ["b", 2]])).count());
const reutilizable = sibyl(datos).take(2);
add("reiterable", reutilizable.count() + " · " + reutilizable.count());

add("tipos", [Sibyl.isArray([]), Sibyl.isArrayBuffer(new ArrayBuffer(2)), Sibyl.isDate(new Date()), Sibyl.isFunction(() => {}), Sibyl.isString("x"), Sibyl.isPlainObject({}), Sibyl.isFinite(1), Sibyl.isInteger(1), Sibyl.isNaN(NaN), Sibyl.isNil(null), Sibyl.isNull(null), Sibyl.isUndefined(undefined)].map(String).join(" · "));
add("castArray", Sibyl.castArray(1).length + " · " + Sibyl.castArray([1, 2]).length);
const original = { a: { b: 1 } };
const clon = Sibyl.cloneDeep(original);
clon.a.b = 2;
add("cloneDeep", original.a.b === 1 && clon.a.b === 2);
add("isEmpty", [Sibyl.isEmpty([]), Sibyl.isEmpty({}), Sibyl.isEmpty("")].map(String).join(" · "));
add("gt/gte", Sibyl.gt(2, 1) + " · " + Sibyl.gte(2, 2));
add("coalesce", Sibyl.coalesce(null, undefined, 0));
add("objects", texto([Sibyl.keys({ a: 1 }), Sibyl.values({ a: 1 }), Sibyl.toPairs({ a: 1 }), Sibyl.fromPairs([["a", 1]]), Sibyl.invert({ a: "b" }), Sibyl.mapKeys({ a: 1 }, (value, key) => key.toUpperCase()), Sibyl.assign({ a: 1 }, { b: 2 }), Sibyl.extend({ a: 1 }, { b: 2 }), Sibyl.defaults({ a: undefined }, { a: 1, b: 2 }), Sibyl.has({ a: 1 }, "a")].map((value) => JSON.stringify(value))));
add("strings", texto([Sibyl.capitalize("hola mundo"), Sibyl.lowerFirst("Hola"), Sibyl.upperFirst("hola"), Sibyl.toLower("HOLA"), Sibyl.toUpper("hola"), Sibyl.trim("  x  "), Sibyl.padStart("7", 3, "0"), Sibyl.padEnd("7", 3, "0"), Sibyl.repeat("ab", 2), Sibyl.replace("a-b", "-", "+"), Sibyl.split("a,b", ","), Sibyl.startsWith("hello", "he"), Sibyl.endsWith("hello", "lo")]));
add("numbers", texto([Sibyl.clamp(15, 0, 10), Sibyl.inRange(5, 0, 10), Sibyl.random(1, 1), Sibyl.range(0, 5), Sibyl.times(3, (index) => index * 2)]));
const sumar = (a, b, c) => a + b + c;
const dos = Sibyl.after(2, () => "ok");
dos(); dos();
const debounced = Sibyl.debounce(() => 1, 10);
const throttled = Sibyl.throttle(() => 1, 10);
debounced.cancel();
throttled.cancel();
add("functions", texto([Sibyl.partial(sumar, 1)(2, 3), Sibyl.bind(sumar, null, 1)(2, 3), typeof debounced, typeof throttled]));

add("error filter", errorTipo(() => Sibyl.filter("nombre")));
add("error chunk", errorTipo(() => Sibyl.chunk(0)));
add("error orderBy", errorTipo(() => Sibyl.orderBy([[numero, "up"]])));
add("error join", errorTipo(() => Sibyl.join([], null, "bad")));
add("error pivot", errorTipo(() => Sibyl.pivot((row) => row, (row) => row, (row) => row, "nope")));
add("error fillNull", errorTipo(() => Sibyl.fillNull(() => 0)));
add("error toArray", errorTipo(() => Sibyl.toArray(42)));
return out;
```

{{script:Sibyl · Recorrido de reuniones, terminales y utilidades}}

### N · Casos límite de la EBNF

## Cobertura más allá de los ejemplos de salud y educación

### A · Fundamentos y filtros

### B · Agregación y agrupación

### C · Reuniones

### D · Subconsultas

### E · Operaciones de conjuntos

### F · CASE, funciones y expresiones

### Análisis de negocio

#### Indicadores

##### K · Indicadores de negocio

### Integridad y calidad

#### Controles

##### J · Comprobaciones de integridad

### G · Vistas y consultas como tablas

### H · Parámetros

### I · PIVOT

### L · Léxico y alias

### M · Scripts como tablas

### N · Casos límite de la EBNF
