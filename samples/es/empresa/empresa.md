# Informe de ejemplo · Gestión empresarial

> Un ejemplo de **sibylmarkdown** que usa el proyecto de gestión empresarial. Carga el proyecto JSON con el botón **Datos** antes de abrir o previsualizar este informe.

El ejemplo es una base de datos comercial normalizada: catálogos, compras, ventas, facturación, entregas y pagos. Es deliberadamente grande para ejercitar reuniones, agregación, subconsultas, operaciones de conjuntos, vistas, parámetros y **PIVOT**.

## 1. Tablas

### Productos y catálogo

Productos con precio, coste y margen:

{{table:productos|columns:sku,nombre,precio_unitario,coste_unitario|format:precio_unitario=#,##0.00 €;coste_unitario=#,##0.00 €|rows:8|title:Productos (8 de 40)|totals:count(*)=Productos;sum(precio_unitario)=Precio de tarifa}}

Proveedores y su ciudad:

{{table:proveedores|columns:id_proveedor,nombre,persona_contacto,correo,telefono,id_ciudad|rows:6|title:Proveedores|totals:count(*)=Proveedores}}

Clientes por segmento:

{{table:clientes|columns:id_cliente,nombre,segmento,limite_credito,es_activo|format:limite_credito=#,##0.00 €|rows:8|title:Clientes|totals:count(*)=Clientes}}

### Compras y ventas

Compras con proveedor y almacén:

{{table:compras|columns:numero_compra,id_proveedor,id_almacen,fecha_compra,estado,metodo_pago|rows:8|title:Compras (8 de 110)|totals:count(*)=Compras}}

Ventas con cliente e importe total:

{{table:ventas|columns:numero_venta,id_cliente,id_almacen,fecha_venta,estado,metodo_pago|rows:8|title:Ventas (8 de 120)|totals:count(*)=Ventas}}

Facturas y su estado:

{{table:facturas|columns:numero_factura,id_venta,fecha_factura,fecha_vencimiento,estado,metodo_pago|rows:8|title:Facturas (8 de 100)|totals:count(*)=Facturas}}

### Stock y pagos

Existencias con producto y almacén:

{{table:existencias|columns:id_almacen,id_producto,cantidad,nivel_reposicion,fecha_ultimo_recuento|rows:8|title:Existencias|totals:sum(cantidad)=Unidades}}

Pagos contra facturas:

{{table:pagos|columns:id_factura,fecha_pago,importe,metodo,referencia|format:importe=#,##0.00 €|rows:8|title:Pagos|totals:sum(importe)=Pagado}}

## 2. Consultas

### Fundamentos, filtros y expresiones

{{query:A01 · Todos los productos|rows:4|title:Primeros productos|totals:count(*)=Filas}}

{{query:A12 · Porcentaje de margen del producto|rows:6|format:margen_pct=0.0|title:Porcentaje de margen}}

{{query:A24 · Productos con el signo por ciento|title:Productos con signo por ciento|totals:count(*)=Filas}}

{{query:A50 · Un proveedor con apóstrofo|title:Apóstrofo escapado}}

### Agregación y reuniones

{{query:B08 · Productos por línea|rows:0|title:Productos por línea|totals:sum(productos)=Productos}}

{{query:B20 · Ingresos por mes|rows:0|format:ingresos=#,##0.00 €|title:Ingresos por mes|totals:sum(ingresos)=Ingresos}}

{{query:C02 · Proveedores con ciudad y país|rows:6|title:Proveedores con ciudad y país}}

{{query:C21 · Clientes sin pedidos|title:Clientes sin pedidos|totals:count(*)=Clientes}}

### Subconsultas, conjuntos y funciones

{{query:D03 · Pedidos por cliente (correlacionada)|rows:6|title:Pedidos por cliente}}

{{query:D08 · No existe: productos sin ventas|title:Productos sin ventas}}

{{query:E18 · Productos nunca vendidos (EXCEPT)|title:Productos nunca vendidos}}

{{query:F20 · REGEXPR_REPLACE|rows:6|title:Expresiones regulares}}

### Vistas, parámetros y PIVOT

{{query:G03 · Líneas principales por ingresos|rows:6|format:ingresos=#,##0.00 €|title:Líneas principales por ingresos}}

{{query:G12 · Leer una vista con nombres duplicados|rows:4|title:Una vista con nombres de columna duplicados}}

{{query:H04 · Parámetro de referencia a consulta|rows:5|title:Parámetro desde una consulta}}

{{query:I02 · Ingresos por almacén y estado|title:PIVOT: ingresos por almacén y estado}}

{{query:I37 · Totales en ambos ejes|title:PIVOT: totales en ambos ejes}}

{{query:I44 · Rellenar celdas vacías|title:PIVOT: rellenar celdas vacías}}

{{query:I48 · Porcentaje de fila|title:PIVOT: porcentaje de fila}}

### Integridad e indicadores de negocio

{{query:J21 · SKU duplicados|title:SKU duplicados (debe estar vacío)|totals:count(*)=Filas}}

{{query:K01 · Productos principales por ingresos|rows:6|format:ingresos=#,##0.00 €|title:Productos principales por ingresos}}

{{query:K09 · Ingresos por mes|rows:0|format:ingresos=#,##0.00 €|title:Ingresos por mes|totals:sum(ingresos)=Ingresos}}

{{query:K24 · Uso del crédito de clientes|rows:6|format:uso=0.0 %|title:Uso del crédito}}

{{query:K51 · Ventas facturadas a otro cliente|rows:5|title:Ventas facturadas a otro cliente}}

## 3. Scripts

{{script:Productos por línea (script)|rows:0|title:Productos por línea (script)}}

{{script:Ingresos por cliente (script)|rows:5|format:ingresos=#,##0.00 €|title:Ingresos por cliente (script)}}

{{script:Productos principales con flatMap (script)|rows:5|format:ingresos=#,##0.00 €|title:Productos principales con flatMap}}

{{script:Rendimiento de entregas (script)|rows:6|title:Entregas tardías (script)}}

{{script:Crecimiento mensual (script)|rows:0|format:crecimiento=0.0 %|title:Crecimiento mensual (script)}}

{{script:Análisis de cesta (script)|rows:5|title:Parejas de cesta (script)}}

{{script:Matriz de arrays (script)|rows:4|title:Matriz de arrays}}

{{script:Resultado vacío (script)|title:Resultado vacío}}

## 4. Parámetros

Las consultas y los scripts pueden llevar parámetros `{{ … }}`. El informe muestra el valor por defecto (la primera opción). Abre la consulta o el script en sibyljson para ver los desplegables.

{{query:H02 · Dos rangos en BETWEEN|rows:5|title:Dos rangos en BETWEEN}}

{{query:H04 · Parámetro de referencia a consulta|rows:5|title:Referencia a una consulta}}

{{query:H08 · Parámetro en HAVING|rows:0|title:Parámetro en HAVING}}

## 5. PIVOT

La sección PIVOT del proyecto cubre todas las cláusulas de la gramática: ejes, medidas, filtros, totales, relleno, clasificación, tratamiento de nulos y porcentajes. Estos cuatro ejemplos muestran el abanico.

{{query:I02 · Ingresos por almacén y estado|title:Ingresos por almacén y estado}}

{{query:I31 · Estados principales dentro de cada almacén|title:Estados principales dentro de cada almacén}}

{{query:I40 · Subtotal por almacén|title:Subtotal por almacén}}

{{query:I52 · Porcentaje de columna padre|title:Porcentaje de columna padre}}

## 6. Verificación

Los resultados esperados se guardan como pruebas en el proyecto. También se comprobaron con SQLite: 408 de las 418 consultas compatibles con SQLite coinciden exactamente, los 40 scripts originales coinciden y los 7 ejemplos nuevos de Sibyl se comprueban contra su resultado asertado; las 10 diferencias restantes son detalles documentados del dialecto (texto numérico, booleano frente a número, precedencia de INTERSECT y nombres de columna duplicados). Las otras 81 consultas usan PIVOT o sintaxis que SQLite no implementa. Véase `verification-sqlite.md`.

El proyecto tiene 546 pruebas con resultado esperado (499 consultas y 47 scripts). Ábrelo en sibyljson o sibylmarkdown y usa el botón **Pruebas** para ejecutar toda la batería.

