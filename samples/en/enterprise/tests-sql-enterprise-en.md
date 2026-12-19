# SQL tests · Enterprise management (23 tables, 577 queries, 47 scripts)

Document generated from `tests-sql-enterprise-en.json`.

**Contents:** 23 tables · 577 queries · 47 scripts.

> Load `tests-sql-enterprise-en.json` with the **Data** button in sibylmarkdown so that the embeds in this document run each query and script and show their result.

## Queries

### A · Basics and filtering

#### A01 · All products

SELECT * over products, ordered by identifier and cut to eight rows.

Keywords: `enterprise`, `basics`, `products`, `select-star`, `limit`

```sql
SELECT * FROM products ORDER BY id_product LIMIT 8
```

{{query:A01 · All products}}

#### A02 · All suppliers

SELECT * over suppliers, ordered by identifier.

Keywords: `enterprise`, `basics`, `suppliers`, `select-star`, `limit`

```sql
SELECT * FROM suppliers ORDER BY id_supplier LIMIT 6
```

{{query:A02 · All suppliers}}

#### A03 · All customers

SELECT * over customers, ordered by identifier.

Keywords: `enterprise`, `basics`, `customers`, `select-star`, `limit`

```sql
SELECT * FROM customers ORDER BY id_customer LIMIT 6
```

{{query:A03 · All customers}}

#### A04 · Warehouses and their capacity

Reads the eight warehouses in identifier order.

Keywords: `enterprise`, `basics`, `warehouses`, `select-star`

```sql
SELECT * FROM warehouses ORDER BY id_warehouse
```

{{query:A04 · Warehouses and their capacity}}

#### A05 · Product lines

Reads the product families with their active flag.

Keywords: `enterprise`, `basics`, `product_lines`, `select-star`

```sql
SELECT * FROM product_lines ORDER BY id_line
```

{{query:A05 · Product lines}}

#### A06 · Countries and cities (first page)

Reads countries and then the first twelve cities; two statements are not allowed, so this is only countries and the city count is a separate query.

Keywords: `enterprise`, `basics`, `countries`, `select-star`

```sql
SELECT * FROM countries ORDER BY id_country
```

{{query:A06 · Countries and cities (first page)}}

#### A07 · First cities

Reads the first twelve cities with their country identifier.

Keywords: `enterprise`, `basics`, `cities`, `select-star`, `limit`

```sql
SELECT * FROM cities ORDER BY id_city LIMIT 12
```

{{query:A07 · First cities}}

#### A08 · Staff

Reads all employees, sales representatives included.

Keywords: `enterprise`, `basics`, `employees`, `select-star`

```sql
SELECT * FROM employees ORDER BY id_employee
```

{{query:A08 · Staff}}

#### A09 · Supplier catalogue (first page)

Reads the first eight supplier-product links.

Keywords: `enterprise`, `basics`, `supplier_products`, `select-star`, `limit`

```sql
SELECT * FROM supplier_products ORDER BY id_supplier_product LIMIT 8
```

{{query:A09 · Supplier catalogue (first page)}}

#### A10 · Stock rows (first page)

Reads the first ten stock rows.

Keywords: `enterprise`, `basics`, `inventory`, `select-star`, `limit`

```sql
SELECT * FROM inventory ORDER BY id_inventory LIMIT 10
```

{{query:A10 · Stock rows (first page)}}

#### A11 · Product margin in euros

Projects the list price, the standard cost and the difference.

Keywords: `enterprise`, `basics`, `products`, `arithmetic`, `alias`

```sql
SELECT id_product, name, unit_price, unit_cost, unit_price - unit_cost AS margin FROM products ORDER BY id_product LIMIT 10
```

{{query:A11 · Product margin in euros}}

#### A12 · Product margin percentage

Divides the margin by the list price and rounds it to two decimals.

Keywords: `enterprise`, `basics`, `products`, `arithmetic`, `round`

```sql
SELECT id_product, name, ROUND((unit_price - unit_cost) * 100.0 / unit_price, 2) AS margin_pct FROM products ORDER BY margin_pct DESC, id_product LIMIT 12
```

{{query:A12 · Product margin percentage}}

#### A13 · Stock value by row

Multiplies the units on hand by the product list price.

Keywords: `enterprise`, `basics`, `inventory`, `products`, `join`, `arithmetic`

```sql
SELECT i.id_inventory, p.name AS product, i.quantity, p.unit_price, ROUND(i.quantity * p.unit_price, 2) AS stock_value FROM inventory AS i INNER JOIN products AS p ON p.id_product = i.id_product ORDER BY stock_value DESC LIMIT 10
```

{{query:A13 · Stock value by row}}

#### A14 · Sale line amount

Applies the line discount and rounds the amount.

Keywords: `enterprise`, `basics`, `sale_lines`, `arithmetic`, `discount`

```sql
SELECT id_sale_line, id_product, quantity, unit_price, discount_pct, ROUND(quantity * unit_price * (1 - discount_pct / 100.0), 2) AS amount FROM sale_lines ORDER BY id_sale_line LIMIT 12
```

{{query:A14 · Sale line amount}}

#### A15 · Purchase line amount

Applies the purchase discount and the VAT rate.

Keywords: `enterprise`, `basics`, `purchase_lines`, `arithmetic`, `tax`

```sql
SELECT id_purchase_line, id_product, quantity, unit_cost, discount_pct, tax_rate, ROUND(quantity * unit_cost * (1 - discount_pct / 100.0) * (1 + tax_rate / 100.0), 2) AS amount FROM purchase_lines ORDER BY id_purchase_line LIMIT 12
```

{{query:A15 · Purchase line amount}}

#### A16 · Supplier contact record

Concatenates company, contact and city in one text column.

Keywords: `enterprise`, `basics`, `suppliers`, `concat`, `join`

```sql
SELECT s.id_supplier, s.name || ' · ' || s.contact_name AS contact, c.name AS city FROM suppliers AS s INNER JOIN cities AS c ON c.id_city = s.id_city ORDER BY s.id_supplier LIMIT 8
```

{{query:A16 · Supplier contact record}}

#### A17 · Expensive products

Numeric filter with a greater-than-or-equal condition.

Keywords: `enterprise`, `basics`, `products`, `filter`, `comparison`

```sql
SELECT id_product, name, unit_price FROM products WHERE unit_price >= 200 ORDER BY unit_price DESC, name
```

{{query:A17 · Expensive products}}

#### A18 · Active products

Boolean filter on is_active.

Keywords: `enterprise`, `basics`, `products`, `boolean`, `filter`

```sql
SELECT id_product, name, unit_price FROM products WHERE is_active = true ORDER BY id_product LIMIT 12
```

{{query:A18 · Active products}}

#### A19 · Inactive products or suppliers

Boolean filter with OR over two tables; the result is a set operation in another folder, so this query only lists inactive products.

Keywords: `enterprise`, `basics`, `products`, `boolean`, `filter`

```sql
SELECT id_product, name, is_active FROM products WHERE is_active = false
```

{{query:A19 · Inactive products or suppliers}}

#### A20 · Suppliers without a phone

Tests missing values with IS NULL.

Keywords: `enterprise`, `basics`, `suppliers`, `null`

```sql
SELECT id_supplier, name, email, phone FROM suppliers WHERE phone IS NULL ORDER BY id_supplier
```

{{query:A20 · Suppliers without a phone}}

#### A21 · Customers with an e-mail

Tests IS NOT NULL on the e-mail column.

Keywords: `enterprise`, `basics`, `customers`, `null`

```sql
SELECT id_customer, name, email FROM customers WHERE email IS NOT NULL ORDER BY id_customer LIMIT 10
```

{{query:A21 · Customers with an e-mail}}

#### A22 · Customer names that start with A

LIKE with a trailing wildcard.

Keywords: `enterprise`, `basics`, `customers`, `like`

```sql
SELECT id_customer, name FROM customers WHERE name LIKE 'A%' ORDER BY name
```

{{query:A22 · Customer names that start with A}}

#### A23 · Suppliers with Ltd in the name

LIKE with a wildcard at both ends.

Keywords: `enterprise`, `basics`, `suppliers`, `like`

```sql
SELECT id_supplier, name FROM suppliers WHERE name LIKE '%Ltd%' ORDER BY name
```

{{query:A23 · Suppliers with Ltd in the name}}

#### A24 · Product names with a percent sign

LIKE with an escape character finds a literal percent sign.

Keywords: `enterprise`, `basics`, `products`, `like`, `escape`

```sql
SELECT id_product, name FROM products WHERE name LIKE '%!%%' ESCAPE '!' ORDER BY id_product
```

{{query:A24 · Product names with a percent sign}}

#### A25 · Products that are not food

NOT LIKE over the SKU prefix.

Keywords: `enterprise`, `basics`, `products`, `like`, `not`

```sql
SELECT id_product, sku, name FROM products WHERE sku NOT LIKE 'FOO%' ORDER BY id_product LIMIT 12
```

{{query:A25 · Products that are not food}}

#### A26 · Two given customer segments

IN with two literal values.

Keywords: `enterprise`, `basics`, `customers`, `in`

```sql
SELECT id_customer, name, segment FROM customers WHERE segment IN ('Retail', 'Wholesale') ORDER BY id_customer LIMIT 12
```

{{query:A26 · Two given customer segments}}

#### A27 · Customers outside two segments

NOT IN with two literal values.

Keywords: `enterprise`, `basics`, `customers`, `in`, `not`

```sql
SELECT id_customer, name, segment FROM customers WHERE segment NOT IN ('Retail', 'Wholesale') ORDER BY id_customer LIMIT 12
```

{{query:A27 · Customers outside two segments}}

#### A28 · Products between 100 and 250 euros

BETWEEN includes both bounds.

Keywords: `enterprise`, `basics`, `products`, `between`

```sql
SELECT id_product, name, unit_price FROM products WHERE unit_price BETWEEN 100 AND 250 ORDER BY unit_price, id_product
```

{{query:A28 · Products between 100 and 250 euros}}

#### A29 · Products outside a price band

NOT BETWEEN over the list price.

Keywords: `enterprise`, `basics`, `products`, `between`, `not`

```sql
SELECT id_product, name, unit_price FROM products WHERE unit_price NOT BETWEEN 100 AND 250 ORDER BY unit_price, id_product LIMIT 12
```

{{query:A29 · Products outside a price band}}

#### A30 · Combined filters with parentheses

AND, OR and parentheses change the selection.

Keywords: `enterprise`, `basics`, `products`, `boolean`, `parentheses`

```sql
SELECT id_product, name, unit_price, is_active FROM products WHERE (unit_price >= 100 AND is_active = true) OR unit_price < 20 ORDER BY unit_price DESC, id_product LIMIT 12
```

{{query:A30 · Combined filters with parentheses}}

#### A31 · NOT over a boolean expression

The NOT operator negates a compound condition.

Keywords: `enterprise`, `basics`, `suppliers`, `boolean`, `not`

```sql
SELECT id_supplier, name, is_active FROM suppliers WHERE NOT (is_active = true AND phone IS NULL) ORDER BY id_supplier LIMIT 12
```

{{query:A31 · NOT over a boolean expression}}

#### A32 · Customer segments (DISTINCT)

Distinct values of one column.

Keywords: `enterprise`, `basics`, `customers`, `distinct`

```sql
SELECT DISTINCT segment FROM customers ORDER BY segment
```

{{query:A32 · Customer segments (DISTINCT)}}

#### A33 · Segment and active combinations

DISTINCT over two columns.

Keywords: `enterprise`, `basics`, `customers`, `distinct`

```sql
SELECT DISTINCT segment, is_active FROM customers ORDER BY segment, is_active
```

{{query:A33 · Segment and active combinations}}

#### A34 · Products ordered by price and name

Two sort keys with opposite directions.

Keywords: `enterprise`, `basics`, `products`, `order`

```sql
SELECT id_product, name, unit_price FROM products ORDER BY unit_price DESC, name LIMIT 10
```

{{query:A34 · Products ordered by price and name}}

#### A35 · Order by an output alias

ORDER BY can use the alias of a calculated column.

Keywords: `enterprise`, `basics`, `products`, `order`, `alias`

```sql
SELECT name, ROUND(unit_price - unit_cost, 2) AS margin FROM products ORDER BY margin DESC, name LIMIT 10
```

{{query:A35 · Order by an output alias}}

#### A36 · Order by result position

ORDER BY 3 sorts by the third result column.

Keywords: `enterprise`, `basics`, `products`, `order`, `position`

```sql
SELECT name, sku, unit_price FROM products ORDER BY 3 DESC LIMIT 8
```

{{query:A36 · Order by result position}}

#### A37 · Nulls first in phone order

NULLS FIRST puts missing phones at the top.

Keywords: `enterprise`, `basics`, `suppliers`, `order`, `null`

```sql
SELECT id_supplier, name, phone FROM suppliers ORDER BY phone ASC NULLS FIRST, id_supplier LIMIT 10
```

{{query:A37 · Nulls first in phone order}}

#### A38 · Nulls last in phone order

NULLS LAST puts missing phones at the bottom.

Keywords: `enterprise`, `basics`, `suppliers`, `order`, `null`

```sql
SELECT id_supplier, name, phone FROM suppliers ORDER BY phone ASC NULLS LAST, id_supplier LIMIT 10
```

{{query:A38 · Nulls last in phone order}}

#### A39 · First five products

LIMIT without OFFSET.

Keywords: `enterprise`, `basics`, `products`, `limit`

```sql
SELECT id_product, name FROM products ORDER BY id_product LIMIT 5
```

{{query:A39 · First five products}}

#### A40 · Page two of products

LIMIT with OFFSET skips the first five rows.

Keywords: `enterprise`, `basics`, `products`, `limit`, `offset`

```sql
SELECT id_product, name FROM products ORDER BY id_product LIMIT 5 OFFSET 5
```

{{query:A40 · Page two of products}}

#### A41 · MySQL-style limit

LIMIT 5, 4 skips five rows and returns four.

Keywords: `enterprise`, `basics`, `products`, `limit`, `offset`

```sql
SELECT id_product, name FROM products ORDER BY id_product LIMIT 5, 4
```

{{query:A41 · MySQL-style limit}}

#### A42 · Empty page with limit zero

LIMIT 0 returns no rows.

Keywords: `enterprise`, `basics`, `products`, `limit`, `empty`

```sql
SELECT id_product, name FROM products ORDER BY id_product LIMIT 0
```

{{query:A42 · Empty page with limit zero}}

#### A43 · No product is that expensive

A filter that matches no row; the assert checks the row count.

Keywords: `enterprise`, `basics`, `products`, `empty`, `row-count`

```sql
SELECT id_product, name FROM products WHERE unit_price > 100000 ORDER BY id_product
```

{{query:A43 · No product is that expensive}}

#### A44 · Line comment before the query

A -- comment is ignored by the lexer.

Keywords: `enterprise`, `basics`, `lexer`, `comment`

```sql
-- Products with a known weight
SELECT id_product, name, weight_kg FROM products WHERE weight_kg IS NOT NULL ORDER BY id_product LIMIT 8
```

{{query:A44 · Line comment before the query}}

#### A45 · Block comment before the query

A /* … */ comment is ignored by the lexer.

Keywords: `enterprise`, `basics`, `lexer`, `comment`

```sql
/* Products that are active and have a price */
SELECT id_product, name, unit_price FROM products WHERE is_active = true AND unit_price > 0 ORDER BY id_product LIMIT 8
```

{{query:A45 · Block comment before the query}}

#### A46 · Trailing semicolon

The final semicolon is accepted.

Keywords: `enterprise`, `basics`, `lexer`, `semicolon`

```sql
SELECT id_country, iso_code, name FROM countries ORDER BY id_country;
```

{{query:A46 · Trailing semicolon}}

#### A47 · Bracketed identifiers

Bracketed names can be used for columns and aliases.

Keywords: `enterprise`, `basics`, `lexer`, `brackets`

```sql
SELECT [id_product] AS [product id], [name] AS [product name] FROM [products] ORDER BY [id_product] LIMIT 6
```

{{query:A47 · Bracketed identifiers}}

#### A48 · Reserved word as alias

A reserved word is valid between brackets as an output alias.

Keywords: `enterprise`, `basics`, `lexer`, `brackets`, `alias`

```sql
SELECT id_supplier AS [order], name AS [group] FROM suppliers ORDER BY id_supplier LIMIT 6
```

{{query:A48 · Reserved word as alias}}

#### A49 · Double-quoted text

Double quotes also delimit text in this dialect.

Keywords: `enterprise`, `basics`, `lexer`, `string`

```sql
SELECT id_country, name FROM countries WHERE name = "Spain" ORDER BY id_country
```

{{query:A49 · Double-quoted text}}

#### A50 · A supplier with an apostrophe

A doubled quote escapes an apostrophe inside a string.

Keywords: `enterprise`, `basics`, `suppliers`, `string`, `like`

```sql
SELECT id_supplier, name FROM suppliers WHERE name LIKE 'O''Brien%' ORDER BY name
```

{{query:A50 · A supplier with an apostrophe}}

#### A51 · Numeric text equals a number

The comparison rules convert numeric text to a number.

Keywords: `enterprise`, `basics`, `expressions`, `comparison`, `no-from`

```sql
SELECT '010' = 10 AS numeric_text, ' 10 ' >= 10 AS padded_text, '1e3' = 1000 AS exponent_text
```

{{query:A51 · Numeric text equals a number}}

#### A52 · Boolean is not a number

A boolean only matches another boolean; 1 is not true.

Keywords: `enterprise`, `basics`, `expressions`, `boolean`, `comparison`

```sql
SELECT true = 1 AS boolean_equals_number, true = true AS boolean_equals_boolean, false = 0 AS false_equals_zero
```

{{query:A52 · Boolean is not a number}}

#### A53 · Division and modulo by zero

Division or modulo by zero gives NULL instead of an error.

Keywords: `enterprise`, `basics`, `expressions`, `arithmetic`, `null`

```sql
SELECT 10 / 0 AS division, 10 % 0 AS modulo, 0 / 5 AS zero_divided
```

{{query:A53 · Division and modulo by zero}}

#### A54 · Unary signs and modulo

Unary plus and minus and the remainder operator.

Keywords: `enterprise`, `basics`, `expressions`, `arithmetic`

```sql
SELECT -unit_price AS negative, +unit_price AS positive, quantity % 7 AS remainder FROM products AS p INNER JOIN inventory AS i ON i.id_product = p.id_product WHERE p.id_product <= 5 ORDER BY p.id_product, i.id_inventory LIMIT 8
```

{{query:A54 · Unary signs and modulo}}

#### A55 · Chained comparison

Comparisons associate from left to right: 1 < 2 = true.

Keywords: `enterprise`, `basics`, `expressions`, `comparison`, `no-from`

```sql
SELECT 1 < 2 = true AS chained, 2 > 3 = false AS chained_false
```

{{query:A55 · Chained comparison}}

#### A56 · Concatenation precedence

Concatenation binds before multiplication: 2 || 3 * 4 is (2 || 3) * 4.

Keywords: `enterprise`, `basics`, `expressions`, `precedence`, `no-from`

```sql
SELECT 2 || 3 * 4 AS precedence, 2 || 3 + 4 AS text_sum
```

{{query:A56 · Concatenation precedence}}

#### A57 · A row of calculations

SELECT without FROM returns one row and no table columns.

Keywords: `enterprise`, `basics`, `no-from`, `expressions`

```sql
SELECT 1 AS one, 1 + 1 AS two, COALESCE(NULL, 'x') AS value, TRUE AS flag, NULL AS missing
```

{{query:A57 · A row of calculations}}

#### A58 · VALUES as a query

VALUES builds rows by hand.

Keywords: `enterprise`, `basics`, `values`

```sql
VALUES (1, 'one'), (2, 'two'), (3, 'three') ORDER BY 1
```

{{query:A58 · VALUES as a query}}

#### A59 · VALUES with expressions

The values of VALUES may be expressions.

Keywords: `enterprise`, `basics`, `values`, `expressions`

```sql
VALUES (1 + 1, UPPER('a')), (2 * 2, LOWER('B')) ORDER BY 1
```

{{query:A59 · VALUES with expressions}}

#### A60 · Products with a description

IS NOT NULL over an optional text column.

Keywords: `enterprise`, `basics`, `products`, `null`

```sql
SELECT id_product, name, description FROM products WHERE description IS NOT NULL ORDER BY id_product LIMIT 8
```

{{query:A60 · Products with a description}}

### B · Aggregation and grouping

#### B01 · Count of the main catalogues

One global aggregate over products, suppliers and customers with subqueries.

Keywords: `enterprise`, `aggregation`, `count`, `subquery`

```sql
SELECT (SELECT COUNT(*) FROM products) AS products, (SELECT COUNT(*) FROM suppliers) AS suppliers, (SELECT COUNT(*) FROM customers) AS customers, (SELECT COUNT(*) FROM warehouses) AS warehouses
```

{{query:B01 · Count of the main catalogues}}

#### B02 · Row count of every table

COUNT(*) over the transaction tables, one scalar subquery each.

Keywords: `enterprise`, `aggregation`, `count`, `subquery`

```sql
SELECT (SELECT COUNT(*) FROM supplier_orders) AS supplier_orders, (SELECT COUNT(*) FROM purchases) AS purchases, (SELECT COUNT(*) FROM customer_orders) AS customer_orders, (SELECT COUNT(*) FROM sales) AS sales, (SELECT COUNT(*) FROM invoices) AS invoices, (SELECT COUNT(*) FROM delivery_notes) AS delivery_notes
```

{{query:B02 · Row count of every table}}

#### B03 · Suppliers with and without a phone

COUNT(*) and COUNT(phone) show the difference between rows and non-null values.

Keywords: `enterprise`, `aggregation`, `count`, `null`

```sql
SELECT COUNT(*) AS total, COUNT(phone) AS with_phone, COUNT(*) - COUNT(phone) AS without_phone FROM suppliers
```

{{query:B03 · Suppliers with and without a phone}}

#### B04 · Distinct cities of customers

COUNT(DISTINCT column) counts different values.

Keywords: `enterprise`, `aggregation`, `count`, `distinct`

```sql
SELECT COUNT(*) AS customers, COUNT(DISTINCT id_city) AS cities, COUNT(DISTINCT segment) AS segments FROM customers
```

{{query:B04 · Distinct cities of customers}}

#### B05 · Total stock units

SUM over the inventory quantity.

Keywords: `enterprise`, `aggregation`, `sum`, `inventory`

```sql
SELECT COUNT(*) AS row_count, SUM(quantity) AS units, MIN(quantity) AS min_units, MAX(quantity) AS max_units, ROUND(AVG(quantity), 2) AS avg_units FROM inventory
```

{{query:B05 · Total stock units}}

#### B06 · Product price statistics

SUM, AVG, MIN and MAX over the list price.

Keywords: `enterprise`, `aggregation`, `sum`, `avg`, `min`, `max`

```sql
SELECT COUNT(*) AS products, SUM(unit_price) AS price_sum, ROUND(AVG(unit_price), 2) AS price_avg, MIN(unit_price) AS price_min, MAX(unit_price) AS price_max FROM products
```

{{query:B06 · Product price statistics}}

#### B07 · Distinct prices sum

SUM(DISTINCT column) adds each different value once.

Keywords: `enterprise`, `aggregation`, `sum`, `distinct`

```sql
SELECT SUM(unit_price) AS all_prices, SUM(DISTINCT unit_price) AS distinct_prices, COUNT(DISTINCT unit_price) AS price_values FROM products
```

{{query:B07 · Distinct prices sum}}

#### B08 · Products per line

GROUP BY the product line with COUNT and AVG.

Keywords: `enterprise`, `aggregation`, `group-by`, `products`

```sql
SELECT id_line, COUNT(*) AS products, ROUND(AVG(unit_price), 2) AS avg_price, MIN(unit_price) AS min_price, MAX(unit_price) AS max_price FROM products GROUP BY id_line ORDER BY id_line
```

{{query:B08 · Products per line}}

#### B09 · Customers per segment

GROUP BY segment with COUNT and AVG credit limit.

Keywords: `enterprise`, `aggregation`, `group-by`, `customers`

```sql
SELECT segment, COUNT(*) AS customers, ROUND(AVG(credit_limit), 2) AS avg_credit, MIN(credit_limit) AS min_credit, MAX(credit_limit) AS max_credit FROM customers GROUP BY segment ORDER BY segment
```

{{query:B09 · Customers per segment}}

#### B10 · Sales by status

GROUP BY the sale status.

Keywords: `enterprise`, `aggregation`, `group-by`, `sales`

```sql
SELECT status, COUNT(*) AS sales FROM sales GROUP BY status ORDER BY sales DESC, status
```

{{query:B10 · Sales by status}}

#### B11 · Sales by status and payment method

GROUP BY two columns.

Keywords: `enterprise`, `aggregation`, `group-by`, `sales`

```sql
SELECT status, payment_method, COUNT(*) AS sales FROM sales GROUP BY status, payment_method ORDER BY status, payment_method
```

{{query:B11 · Sales by status and payment method}}

#### B12 · Suppliers by tax prefix

GROUP BY an expression: the first two letters of the tax identifier.

Keywords: `enterprise`, `aggregation`, `group-by`, `expression`, `suppliers`

```sql
SELECT SUBSTR(tax_id, 1, 2) AS prefix, COUNT(*) AS suppliers FROM suppliers GROUP BY SUBSTR(tax_id, 1, 2) ORDER BY prefix
```

{{query:B12 · Suppliers by tax prefix}}

#### B13 · Products by price band

GROUP BY a CASE expression and HAVING a minimum count.

Keywords: `enterprise`, `aggregation`, `group-by`, `case`, `having`

```sql
SELECT CASE WHEN unit_price < 50 THEN 'Low' WHEN unit_price < 150 THEN 'Medium' ELSE 'High' END AS band, COUNT(*) AS products FROM products GROUP BY CASE WHEN unit_price < 50 THEN 'Low' WHEN unit_price < 150 THEN 'Medium' ELSE 'High' END HAVING COUNT(*) >= 2 ORDER BY band
```

{{query:B13 · Products by price band}}

#### B14 · Lines with at least four products

HAVING over an aggregate.

Keywords: `enterprise`, `aggregation`, `having`, `products`

```sql
SELECT id_line, COUNT(*) AS products FROM products GROUP BY id_line HAVING COUNT(*) >= 4 ORDER BY id_line
```

{{query:B14 · Lines with at least four products}}

#### B15 · Warehouses with more than 5000 units

HAVING SUM over the stock.

Keywords: `enterprise`, `aggregation`, `having`, `sum`, `inventory`

```sql
SELECT id_warehouse, SUM(quantity) AS units FROM inventory GROUP BY id_warehouse HAVING SUM(quantity) > 5000 ORDER BY units DESC
```

{{query:B15 · Warehouses with more than 5000 units}}

#### B16 · Segments with a high average credit

HAVING with an aggregate that is not in the SELECT list.

Keywords: `enterprise`, `aggregation`, `having`, `customers`

```sql
SELECT segment FROM customers GROUP BY segment HAVING AVG(credit_limit) >= 15000 ORDER BY segment
```

{{query:B16 · Segments with a high average credit}}

#### B17 · Statuses with at least twenty sales

HAVING through the alias of a COUNT.

Keywords: `enterprise`, `aggregation`, `having`, `alias`

```sql
SELECT status, COUNT(*) AS sales FROM sales GROUP BY status HAVING sales >= 20 ORDER BY sales DESC, status
```

{{query:B17 · Statuses with at least twenty sales}}

#### B18 · Monthly sales count

GROUP BY the first seven characters of the sale date.

Keywords: `enterprise`, `aggregation`, `group-by`, `date`, `sales`

```sql
SELECT SUBSTR(sale_date, 1, 7) AS month, COUNT(*) AS sales FROM sales GROUP BY SUBSTR(sale_date, 1, 7) ORDER BY month
```

{{query:B18 · Monthly sales count}}

#### B19 · Yearly sales count

GROUP BY the year of the sale.

Keywords: `enterprise`, `aggregation`, `group-by`, `date`, `sales`

```sql
SELECT SUBSTR(sale_date, 1, 4) AS year, COUNT(*) AS sales FROM sales GROUP BY SUBSTR(sale_date, 1, 4) ORDER BY year
```

{{query:B19 · Yearly sales count}}

#### B20 · Revenue by month

SUM of the line amount grouped by month.

Keywords: `enterprise`, `aggregation`, `sum`, `revenue`, `date`

```sql
SELECT SUBSTR(s.sale_date, 1, 7) AS month, ROUND(SUM(sl.quantity * sl.unit_price * (1 - sl.discount_pct / 100.0)), 2) AS revenue FROM sales AS s INNER JOIN sale_lines AS sl ON sl.id_sale = s.id_sale GROUP BY SUBSTR(s.sale_date, 1, 7) ORDER BY month
```

{{query:B20 · Revenue by month}}

#### B21 · Cost by month

SUM of the purchase line amount grouped by month.

Keywords: `enterprise`, `aggregation`, `sum`, `cost`, `date`

```sql
SELECT SUBSTR(p.purchase_date, 1, 7) AS month, ROUND(SUM(pl.quantity * pl.unit_cost * (1 - pl.discount_pct / 100.0)), 2) AS cost FROM purchases AS p INNER JOIN purchase_lines AS pl ON pl.id_purchase = p.id_purchase GROUP BY SUBSTR(p.purchase_date, 1, 7) ORDER BY month
```

{{query:B21 · Cost by month}}

#### B22 · Revenue and cost by line

Two aggregates over two joined fact tables.

Keywords: `enterprise`, `aggregation`, `sum`, `join`, `revenue`, `cost`

```sql
SELECT l.name AS line, ROUND(SUM(sl.quantity * sl.unit_price * (1 - sl.discount_pct / 100.0)), 2) AS revenue, ROUND(SUM(pl.quantity * pl.unit_cost * (1 - pl.discount_pct / 100.0)), 2) AS cost FROM product_lines AS l LEFT JOIN products AS p ON p.id_line = l.id_line LEFT JOIN sale_lines AS sl ON sl.id_product = p.id_product LEFT JOIN purchase_lines AS pl ON pl.id_product = p.id_product GROUP BY l.name ORDER BY l.name
```

{{query:B22 · Revenue and cost by line}}

#### B23 · Revenue and tax by warehouse

SUM of the sale line amount and of the included tax.

Keywords: `enterprise`, `aggregation`, `sum`, `tax`, `warehouse`

```sql
SELECT w.name AS warehouse, ROUND(SUM(sl.quantity * sl.unit_price * (1 - sl.discount_pct / 100.0)), 2) AS revenue, ROUND(SUM(sl.quantity * sl.unit_price * (1 - sl.discount_pct / 100.0) * sl.tax_rate / 100.0), 2) AS tax FROM warehouses AS w LEFT JOIN sales AS s ON s.id_warehouse = w.id_warehouse LEFT JOIN sale_lines AS sl ON sl.id_sale = s.id_sale GROUP BY w.name ORDER BY revenue DESC, warehouse
```

{{query:B23 · Revenue and tax by warehouse}}

#### B24 · Average discount by line

AVG with ROUND over a percentage.

Keywords: `enterprise`, `aggregation`, `avg`, `discount`, `products`

```sql
SELECT l.name AS line, ROUND(AVG(sl.discount_pct), 2) AS avg_discount, COUNT(*) AS lines FROM product_lines AS l INNER JOIN products AS p ON p.id_line = l.id_line INNER JOIN sale_lines AS sl ON sl.id_product = p.id_product GROUP BY l.name ORDER BY avg_discount DESC, line
```

{{query:B24 · Average discount by line}}

#### B25 · Maximum and minimum sale amount

MIN and MAX over a calculated expression.

Keywords: `enterprise`, `aggregation`, `min`, `max`, `sale_lines`

```sql
SELECT MIN(quantity * unit_price * (1 - discount_pct / 100.0)) AS min_amount, MAX(quantity * unit_price * (1 - discount_pct / 100.0)) AS max_amount FROM sale_lines
```

{{query:B25 · Maximum and minimum sale amount}}

#### B26 · Global aggregate over no rows

A global aggregate without GROUP BY returns one row even when the source is empty.

Keywords: `enterprise`, `aggregation`, `empty`, `count`, `sum`

```sql
SELECT COUNT(*) AS row_count, SUM(quantity) AS units, AVG(quantity) AS average, MIN(quantity) AS minimum, MAX(quantity) AS maximum FROM inventory WHERE quantity < 0
```

{{query:B26 · Global aggregate over no rows}}

#### B27 · Count of products never sold

COUNT(*) over products with no sale line.

Keywords: `enterprise`, `aggregation`, `count`, `anti-join`, `products`

```sql
SELECT COUNT(*) AS never_sold FROM products AS p LEFT JOIN sale_lines AS sl ON sl.id_product = p.id_product WHERE sl.id_sale_line IS NULL
```

{{query:B27 · Count of products never sold}}

#### B28 · Product names concatenated

GROUP_CONCAT with a custom separator.

Keywords: `enterprise`, `aggregation`, `group_concat`, `products`

```sql
SELECT GROUP_CONCAT(name SEPARATOR ', ') AS products FROM products WHERE id_product <= 8
```

{{query:B28 · Product names concatenated}}

#### B29 · Distinct product lines concatenated

GROUP_CONCAT(DISTINCT …) removes repeats.

Keywords: `enterprise`, `aggregation`, `group_concat`, `distinct`

```sql
SELECT GROUP_CONCAT(DISTINCT name ORDER BY name ASC SEPARATOR ' | ') AS lines FROM product_lines
```

{{query:B29 · Distinct product lines concatenated}}

#### B30 · Five suppliers in one line

GROUP_CONCAT with TOP limits the values.

Keywords: `enterprise`, `aggregation`, `group_concat`, `top`

```sql
SELECT GROUP_CONCAT(name TOP 5 ORDER BY name ASC SEPARATOR '; ') AS suppliers FROM suppliers
```

{{query:B30 · Five suppliers in one line}}

#### B31 · Customer names sorted inside the group

GROUP_CONCAT with ORDER BY and separator.

Keywords: `enterprise`, `aggregation`, `group_concat`, `order`

```sql
SELECT segment, GROUP_CONCAT(name ORDER BY name ASC SEPARATOR ' · ') AS customers FROM customers GROUP BY segment ORDER BY segment
```

{{query:B31 · Customer names sorted inside the group}}

#### B32 · Product prices from highest to lowest

GROUP_CONCAT with DESC order.

Keywords: `enterprise`, `aggregation`, `group_concat`, `order`

```sql
SELECT GROUP_CONCAT(unit_price ORDER BY unit_price DESC SEPARATOR '/') AS prices FROM products WHERE id_product <= 10
```

{{query:B32 · Product prices from highest to lowest}}

#### B33 · Phones ignore nulls

GROUP_CONCAT skips null values.

Keywords: `enterprise`, `aggregation`, `group_concat`, `null`

```sql
SELECT GROUP_CONCAT(phone SEPARATOR ' | ') AS phones FROM suppliers
```

{{query:B33 · Phones ignore nulls}}

#### B34 · Two distinct customer names per segment

GROUP_CONCAT with DISTINCT and TOP together.

Keywords: `enterprise`, `aggregation`, `group_concat`, `distinct`, `top`

```sql
SELECT segment, GROUP_CONCAT(DISTINCT name TOP 2 ORDER BY name ASC SEPARATOR '; ') AS customers FROM customers GROUP BY segment ORDER BY segment
```

{{query:B34 · Two distinct customer names per segment}}

#### B35 · Average weight ignoring nulls

AVG ignores null values and divides by the non-null count.

Keywords: `enterprise`, `aggregation`, `avg`, `null`

```sql
SELECT COUNT(*) AS products, COUNT(weight_kg) AS with_weight, ROUND(AVG(weight_kg), 3) AS avg_weight, ROUND(SUM(weight_kg), 3) AS total_weight FROM products
```

{{query:B35 · Average weight ignoring nulls}}

#### B36 · Alphabetical first and last supplier

MIN and MAX over text use the binary collation.

Keywords: `enterprise`, `aggregation`, `min`, `max`, `text`

```sql
SELECT MIN(name) AS first_name, MAX(name) AS last_name, COUNT(*) AS suppliers FROM suppliers
```

{{query:B36 · Alphabetical first and last supplier}}

#### B37 · Monthly revenue with rounded average

Several aggregates over the same grouped expression.

Keywords: `enterprise`, `aggregation`, `avg`, `sum`, `round`

```sql
SELECT SUBSTR(s.sale_date, 1, 7) AS month, COUNT(*) AS sales, ROUND(SUM(sl.quantity * sl.unit_price), 2) AS gross, ROUND(AVG(sl.quantity * sl.unit_price), 2) AS average FROM sales AS s INNER JOIN sale_lines AS sl ON sl.id_sale = s.id_sale GROUP BY SUBSTR(s.sale_date, 1, 7) ORDER BY month
```

{{query:B37 · Monthly revenue with rounded average}}

#### B38 · Lines with sales above 10000

GROUP BY with HAVING over a calculated SUM.

Keywords: `enterprise`, `aggregation`, `having`, `revenue`, `products`

```sql
SELECT l.name AS line, ROUND(SUM(sl.quantity * sl.unit_price * (1 - sl.discount_pct / 100.0)), 2) AS revenue FROM product_lines AS l INNER JOIN products AS p ON p.id_line = l.id_line INNER JOIN sale_lines AS sl ON sl.id_product = p.id_product GROUP BY l.name HAVING SUM(sl.quantity * sl.unit_price) > 10000 ORDER BY revenue DESC
```

{{query:B38 · Lines with sales above 10000}}

#### B39 · Orders by priority and status

GROUP BY two categorical columns with HAVING.

Keywords: `enterprise`, `aggregation`, `group-by`, `having`, `customer_orders`

```sql
SELECT priority, status, COUNT(*) AS orders FROM customer_orders GROUP BY priority, status HAVING COUNT(*) >= 2 ORDER BY priority, status
```

{{query:B39 · Orders by priority and status}}

#### B40 · Warehouse stock with COUNT and SUM

LEFT JOIN keeps warehouses with no stock rows.

Keywords: `enterprise`, `aggregation`, `left-join`, `inventory`, `count`

```sql
SELECT w.id_warehouse, w.name AS warehouse, COUNT(i.id_inventory) AS products, SUM(i.quantity) AS units FROM warehouses AS w LEFT JOIN inventory AS i ON i.id_warehouse = w.id_warehouse GROUP BY w.id_warehouse, w.name ORDER BY w.id_warehouse
```

{{query:B40 · Warehouse stock with COUNT and SUM}}

#### B41 · Count of distinct customers per month

COUNT(DISTINCT …) inside a grouped query.

Keywords: `enterprise`, `aggregation`, `count`, `distinct`, `date`

```sql
SELECT SUBSTR(sale_date, 1, 7) AS month, COUNT(*) AS sales, COUNT(DISTINCT id_customer) AS customers FROM sales GROUP BY SUBSTR(sale_date, 1, 7) ORDER BY month
```

{{query:B41 · Count of distinct customers per month}}

#### B42 · Aggregate of a CASE

SUM(CASE WHEN …) counts a subset with a conditional expression.

Keywords: `enterprise`, `aggregation`, `case`, `sum`, `sales`

```sql
SELECT COUNT(*) AS sales, SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed, SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled FROM sales
```

{{query:B42 · Aggregate of a CASE}}

#### B43 · COUNT of a conditional expression

COUNT(CASE WHEN … THEN 1 END) counts only the matching rows.

Keywords: `enterprise`, `aggregation`, `case`, `count`, `sales`

```sql
SELECT COUNT(*) AS sales, COUNT(CASE WHEN payment_method = 'card' THEN 1 END) AS card_sales, COUNT(CASE WHEN payment_method = 'transfer' THEN 1 END) AS transfer_sales FROM sales
```

{{query:B43 · COUNT of a conditional expression}}

#### B44 · Average order value

SUM divided by COUNT(DISTINCT …) gives an average per order.

Keywords: `enterprise`, `aggregation`, `avg`, `sale_lines`, `orders`

```sql
SELECT COUNT(DISTINCT id_sale) AS sales, COUNT(*) AS lines, ROUND(SUM(quantity * unit_price * (1 - discount_pct / 100.0)), 2) AS revenue, ROUND(SUM(quantity * unit_price * (1 - discount_pct / 100.0)) / COUNT(DISTINCT id_sale), 2) AS avg_sale FROM sale_lines
```

{{query:B44 · Average order value}}

#### B45 · Products per warehouse

COUNT and COUNT(DISTINCT) over inventory.

Keywords: `enterprise`, `aggregation`, `inventory`, `count`, `distinct`

```sql
SELECT id_warehouse, COUNT(*) AS row_count, COUNT(DISTINCT id_product) AS products, SUM(quantity) AS units FROM inventory GROUP BY id_warehouse ORDER BY id_warehouse
```

{{query:B45 · Products per warehouse}}

### C · Joins

#### C01 · Products with their line

INNER JOIN between products and product_lines.

Keywords: `enterprise`, `joins`, `inner-join`, `products`

```sql
SELECT p.id_product, p.name AS product, l.name AS line FROM products AS p INNER JOIN product_lines AS l ON l.id_line = p.id_line ORDER BY p.id_product LIMIT 10
```

{{query:C01 · Products with their line}}

#### C02 · Suppliers with city and country

Three-table join through cities and countries.

Keywords: `enterprise`, `joins`, `inner-join`, `suppliers`, `cities`, `countries`

```sql
SELECT s.id_supplier, s.name AS supplier, c.name AS city, co.name AS country FROM suppliers AS s INNER JOIN cities AS c ON c.id_city = s.id_city INNER JOIN countries AS co ON co.id_country = c.id_country ORDER BY s.id_supplier LIMIT 10
```

{{query:C02 · Suppliers with city and country}}

#### C03 · Customers with city and country

Three-table join for the customer address.

Keywords: `enterprise`, `joins`, `inner-join`, `customers`, `cities`, `countries`

```sql
SELECT cu.id_customer, cu.name AS customer, ci.name AS city, co.name AS country FROM customers AS cu INNER JOIN cities AS ci ON ci.id_city = cu.id_city INNER JOIN countries AS co ON co.id_country = ci.id_country ORDER BY cu.id_customer LIMIT 10
```

{{query:C03 · Customers with city and country}}

#### C04 · Warehouses with manager and city

Joins warehouses to employees and cities.

Keywords: `enterprise`, `joins`, `inner-join`, `warehouses`, `employees`

```sql
SELECT w.id_warehouse, w.name AS warehouse, e.name AS manager, c.name AS city FROM warehouses AS w INNER JOIN employees AS e ON e.id_employee = w.id_manager INNER JOIN cities AS c ON c.id_city = w.id_city ORDER BY w.id_warehouse
```

{{query:C04 · Warehouses with manager and city}}

#### C05 · Purchase orders with supplier

Joins supplier orders with their supplier and destination warehouse.

Keywords: `enterprise`, `joins`, `inner-join`, `supplier_orders`

```sql
SELECT so.id_supplier_order, so.order_number, s.name AS supplier, w.name AS warehouse, so.status FROM supplier_orders AS so INNER JOIN suppliers AS s ON s.id_supplier = so.id_supplier INNER JOIN warehouses AS w ON w.id_warehouse = so.id_warehouse ORDER BY so.id_supplier_order LIMIT 10
```

{{query:C05 · Purchase orders with supplier}}

#### C06 · Purchase order lines with product

Joins the order lines to the product catalogue.

Keywords: `enterprise`, `joins`, `inner-join`, `supplier_order_lines`, `products`

```sql
SELECT sol.id_supplier_order_line, so.order_number, p.name AS product, sol.quantity, sol.unit_cost FROM supplier_order_lines AS sol INNER JOIN supplier_orders AS so ON so.id_supplier_order = sol.id_supplier_order INNER JOIN products AS p ON p.id_product = sol.id_product ORDER BY sol.id_supplier_order_line LIMIT 10
```

{{query:C06 · Purchase order lines with product}}

#### C07 · Purchases with supplier and warehouse

Joins purchases to suppliers and warehouses.

Keywords: `enterprise`, `joins`, `inner-join`, `purchases`

```sql
SELECT pu.id_purchase, pu.purchase_number, s.name AS supplier, w.name AS warehouse, pu.status FROM purchases AS pu INNER JOIN suppliers AS s ON s.id_supplier = pu.id_supplier INNER JOIN warehouses AS w ON w.id_warehouse = pu.id_warehouse ORDER BY pu.id_purchase LIMIT 10
```

{{query:C07 · Purchases with supplier and warehouse}}

#### C08 · Purchase lines with product and purchase

Joins purchase lines to their header and product.

Keywords: `enterprise`, `joins`, `inner-join`, `purchase_lines`, `products`

```sql
SELECT pl.id_purchase_line, pu.purchase_number, p.name AS product, pl.quantity, pl.unit_cost FROM purchase_lines AS pl INNER JOIN purchases AS pu ON pu.id_purchase = pl.id_purchase INNER JOIN products AS p ON p.id_product = pl.id_product ORDER BY pl.id_purchase_line LIMIT 10
```

{{query:C08 · Purchase lines with product and purchase}}

#### C09 · Customer orders with customer

Joins customer orders to the customer and warehouse.

Keywords: `enterprise`, `joins`, `inner-join`, `customer_orders`

```sql
SELECT co.id_customer_order, co.order_number, c.name AS customer, w.name AS warehouse, co.status, co.priority FROM customer_orders AS co INNER JOIN customers AS c ON c.id_customer = co.id_customer INNER JOIN warehouses AS w ON w.id_warehouse = co.id_warehouse ORDER BY co.id_customer_order LIMIT 10
```

{{query:C09 · Customer orders with customer}}

#### C10 · Customer order lines with product

Joins customer order lines to products.

Keywords: `enterprise`, `joins`, `inner-join`, `customer_order_lines`, `products`

```sql
SELECT col.id_customer_order_line, co.order_number, p.name AS product, col.quantity, col.unit_price FROM customer_order_lines AS col INNER JOIN customer_orders AS co ON co.id_customer_order = col.id_customer_order INNER JOIN products AS p ON p.id_product = col.id_product ORDER BY col.id_customer_order_line LIMIT 10
```

{{query:C10 · Customer order lines with product}}

#### C11 · Sales with customer

Joins sales to customers and warehouses.

Keywords: `enterprise`, `joins`, `inner-join`, `sales`

```sql
SELECT s.id_sale, s.sale_number, c.name AS customer, w.name AS warehouse, s.status FROM sales AS s INNER JOIN customers AS c ON c.id_customer = s.id_customer INNER JOIN warehouses AS w ON w.id_warehouse = s.id_warehouse ORDER BY s.id_sale LIMIT 10
```

{{query:C11 · Sales with customer}}

#### C12 · Sale lines with product and sale

Joins sale lines to their header and product.

Keywords: `enterprise`, `joins`, `inner-join`, `sale_lines`, `products`

```sql
SELECT sl.id_sale_line, s.sale_number, p.name AS product, sl.quantity, sl.unit_price FROM sale_lines AS sl INNER JOIN sales AS s ON s.id_sale = sl.id_sale INNER JOIN products AS p ON p.id_product = sl.id_product ORDER BY sl.id_sale_line LIMIT 10
```

{{query:C12 · Sale lines with product and sale}}

#### C13 · Invoices with sale and customer

Joins invoices to their sale and customer.

Keywords: `enterprise`, `joins`, `inner-join`, `invoices`

```sql
SELECT i.id_invoice, i.invoice_number, s.sale_number, c.name AS customer, i.status FROM invoices AS i INNER JOIN sales AS s ON s.id_sale = i.id_sale INNER JOIN customers AS c ON c.id_customer = s.id_customer ORDER BY i.id_invoice LIMIT 10
```

{{query:C13 · Invoices with sale and customer}}

#### C14 · Invoice lines with product

Joins invoice lines through the billed sale line to the product.

Keywords: `enterprise`, `joins`, `inner-join`, `invoice_lines`, `sale_lines`, `products`

```sql
SELECT il.id_invoice_line, i.invoice_number, p.name AS product, sl.quantity, sl.unit_price FROM invoice_lines AS il INNER JOIN invoices AS i ON i.id_invoice = il.id_invoice INNER JOIN sale_lines AS sl ON sl.id_sale_line = il.id_sale_line INNER JOIN products AS p ON p.id_product = sl.id_product ORDER BY il.id_invoice_line LIMIT 10
```

{{query:C14 · Invoice lines with product}}

#### C15 · Delivery notes with sale and customer

Joins delivery notes to their sale and customer.

Keywords: `enterprise`, `joins`, `inner-join`, `delivery_notes`

```sql
SELECT dn.id_delivery_note, dn.delivery_number, s.sale_number, c.name AS customer, dn.status FROM delivery_notes AS dn INNER JOIN sales AS s ON s.id_sale = dn.id_sale INNER JOIN customers AS c ON c.id_customer = s.id_customer ORDER BY dn.id_delivery_note LIMIT 10
```

{{query:C15 · Delivery notes with sale and customer}}

#### C16 · Delivered products

Joins delivery note lines to products and delivery headers.

Keywords: `enterprise`, `joins`, `inner-join`, `delivery_note_lines`, `products`

```sql
SELECT dnl.id_delivery_note_line, dn.delivery_number, p.name AS product, dnl.quantity_delivered FROM delivery_note_lines AS dnl INNER JOIN delivery_notes AS dn ON dn.id_delivery_note = dnl.id_delivery_note INNER JOIN sale_lines AS sl ON sl.id_sale_line = dnl.id_sale_line INNER JOIN products AS p ON p.id_product = sl.id_product ORDER BY dnl.id_delivery_note_line LIMIT 10
```

{{query:C16 · Delivered products}}

#### C17 · Payments with invoices

Joins payments to invoices and customers.

Keywords: `enterprise`, `joins`, `inner-join`, `payments`, `invoices`

```sql
SELECT pa.id_payment, i.invoice_number, c.name AS customer, pa.amount, pa.method FROM payments AS pa INNER JOIN invoices AS i ON i.id_invoice = pa.id_invoice INNER JOIN sales AS s ON s.id_sale = i.id_sale INNER JOIN customers AS c ON c.id_customer = s.id_customer ORDER BY pa.id_payment LIMIT 10
```

{{query:C17 · Payments with invoices}}

#### C18 · Inventory with warehouse and product

Joins stock rows to both dimensions.

Keywords: `enterprise`, `joins`, `inner-join`, `inventory`

```sql
SELECT i.id_inventory, w.name AS warehouse, p.name AS product, i.quantity, i.reorder_level FROM inventory AS i INNER JOIN warehouses AS w ON w.id_warehouse = i.id_warehouse INNER JOIN products AS p ON p.id_product = i.id_product ORDER BY i.id_inventory LIMIT 10
```

{{query:C18 · Inventory with warehouse and product}}

#### C19 · Supplier catalogue with names

Joins supplier_products to suppliers and products.

Keywords: `enterprise`, `joins`, `inner-join`, `supplier_products`

```sql
SELECT sp.id_supplier_product, s.name AS supplier, p.name AS product, sp.last_price, sp.lead_time_days FROM supplier_products AS sp INNER JOIN suppliers AS s ON s.id_supplier = sp.id_supplier INNER JOIN products AS p ON p.id_product = sp.id_product ORDER BY sp.id_supplier_product LIMIT 10
```

{{query:C19 · Supplier catalogue with names}}

#### C20 · Warehouses and managers

Joins warehouses to their manager.

Keywords: `enterprise`, `joins`, `inner-join`, `warehouses`, `employees`

```sql
SELECT w.name AS warehouse, e.name AS manager, e.role FROM warehouses AS w INNER JOIN employees AS e ON e.id_employee = w.id_manager ORDER BY w.id_warehouse
```

{{query:C20 · Warehouses and managers}}

#### C21 · Customers without orders

LEFT JOIN plus IS NULL finds customers with no order.

Keywords: `enterprise`, `joins`, `left-join`, `anti-join`, `customers`

```sql
SELECT c.id_customer, c.name FROM customers AS c LEFT JOIN customer_orders AS co ON co.id_customer = c.id_customer WHERE co.id_customer_order IS NULL ORDER BY c.id_customer
```

{{query:C21 · Customers without orders}}

#### C22 · Suppliers without purchases

LEFT JOIN plus IS NULL finds suppliers with no purchase.

Keywords: `enterprise`, `joins`, `left-join`, `anti-join`, `suppliers`

```sql
SELECT s.id_supplier, s.name FROM suppliers AS s LEFT JOIN purchases AS pu ON pu.id_supplier = s.id_supplier WHERE pu.id_purchase IS NULL ORDER BY s.id_supplier
```

{{query:C22 · Suppliers without purchases}}

#### C23 · Products never sold

LEFT JOIN plus IS NULL finds products with no sale line.

Keywords: `enterprise`, `joins`, `left-join`, `anti-join`, `products`

```sql
SELECT p.id_product, p.name FROM products AS p LEFT JOIN sale_lines AS sl ON sl.id_product = p.id_product WHERE sl.id_sale_line IS NULL ORDER BY p.id_product
```

{{query:C23 · Products never sold}}

#### C24 · Warehouses without stock

LEFT JOIN plus IS NULL finds warehouses with no stock row.

Keywords: `enterprise`, `joins`, `left-join`, `anti-join`, `warehouses`

```sql
SELECT w.id_warehouse, w.name FROM warehouses AS w LEFT JOIN inventory AS i ON i.id_warehouse = w.id_warehouse WHERE i.id_inventory IS NULL ORDER BY w.id_warehouse
```

{{query:C24 · Warehouses without stock}}

#### C25 · Right join: suppliers with purchases

RIGHT JOIN keeps every purchase and matches the supplier.

Keywords: `enterprise`, `joins`, `right-join`, `suppliers`, `purchases`

```sql
SELECT s.name AS supplier, pu.purchase_number FROM purchases AS pu RIGHT JOIN suppliers AS s ON s.id_supplier = pu.id_supplier ORDER BY pu.id_purchase LIMIT 10
```

{{query:C25 · Right join: suppliers with purchases}}

#### C26 · Left outer join: all products with sales

LEFT OUTER JOIN keeps products with no sale line.

Keywords: `enterprise`, `joins`, `left-join`, `products`, `sale_lines`

```sql
SELECT p.id_product, p.name, sl.id_sale_line FROM products AS p LEFT OUTER JOIN sale_lines AS sl ON sl.id_product = p.id_product ORDER BY p.id_product, sl.id_sale_line LIMIT 12
```

{{query:C26 · Left outer join: all products with sales}}

#### C27 · Right outer join: all suppliers with orders

RIGHT OUTER JOIN keeps suppliers with no purchase order.

Keywords: `enterprise`, `joins`, `right-join`, `suppliers`, `supplier_orders`

```sql
SELECT so.order_number, s.name AS supplier FROM supplier_orders AS so RIGHT OUTER JOIN suppliers AS s ON s.id_supplier = so.id_supplier ORDER BY s.id_supplier, so.id_supplier_order LIMIT 12
```

{{query:C27 · Right outer join: all suppliers with orders}}

#### C28 · Anti-join: products without supplier

LEFT JOIN plus IS NULL over the supplier catalogue.

Keywords: `enterprise`, `joins`, `anti-join`, `products`, `supplier_products`

```sql
SELECT p.id_product, p.name FROM products AS p LEFT JOIN supplier_products AS sp ON sp.id_product = p.id_product WHERE sp.id_supplier_product IS NULL ORDER BY p.id_product
```

{{query:C28 · Anti-join: products without supplier}}

#### C29 · Implicit join with commas

Several tables separated by commas with the join condition in WHERE.

Keywords: `enterprise`, `joins`, `comma-join`, `products`, `product_lines`

```sql
SELECT p.id_product, p.name, l.name AS line FROM products AS p, product_lines AS l WHERE l.id_line = p.id_line ORDER BY p.id_product LIMIT 10
```

{{query:C29 · Implicit join with commas}}

#### C30 · Three-table join with filter

Products, lines and sales joined and filtered by line.

Keywords: `enterprise`, `joins`, `inner-join`, `filter`

```sql
SELECT p.name AS product, l.name AS line, sl.quantity, sl.unit_price FROM products AS p INNER JOIN product_lines AS l ON l.id_line = p.id_line INNER JOIN sale_lines AS sl ON sl.id_product = p.id_product WHERE l.id_line = 1 ORDER BY p.id_product, sl.id_sale_line LIMIT 10
```

{{query:C30 · Three-table join with filter}}

#### C31 · Four-table join

Sales, customers, warehouses and sale lines.

Keywords: `enterprise`, `joins`, `inner-join`, `four-tables`

```sql
SELECT s.id_sale, c.name AS customer, w.name AS warehouse, p.name AS product, sl.quantity FROM sales AS s INNER JOIN customers AS c ON c.id_customer = s.id_customer INNER JOIN warehouses AS w ON w.id_warehouse = s.id_warehouse INNER JOIN sale_lines AS sl ON sl.id_sale = s.id_sale INNER JOIN products AS p ON p.id_product = sl.id_product ORDER BY s.id_sale, sl.id_sale_line LIMIT 10
```

{{query:C31 · Four-table join}}

#### C32 · Five-table join

Adds the product line to the four-table join.

Keywords: `enterprise`, `joins`, `inner-join`, `five-tables`

```sql
SELECT l.name AS line, p.name AS product, s.sale_number, c.name AS customer, w.name AS warehouse FROM sale_lines AS sl INNER JOIN products AS p ON p.id_product = sl.id_product INNER JOIN product_lines AS l ON l.id_line = p.id_line INNER JOIN sales AS s ON s.id_sale = sl.id_sale INNER JOIN customers AS c ON c.id_customer = s.id_customer INNER JOIN warehouses AS w ON w.id_warehouse = s.id_warehouse ORDER BY s.id_sale, sl.id_sale_line LIMIT 10
```

{{query:C32 · Five-table join}}

#### C33 · Self-join: products of the same line

A table joined to itself with an inequality to avoid duplicates.

Keywords: `enterprise`, `joins`, `self-join`, `products`

```sql
SELECT a.name AS product_a, b.name AS product_b, a.id_line FROM products AS a INNER JOIN products AS b ON b.id_line = a.id_line AND b.id_product > a.id_product WHERE a.id_line = 1 ORDER BY a.id_product, b.id_product LIMIT 10
```

{{query:C33 · Self-join: products of the same line}}

#### C34 · Self-join: customers in the same city

Pairs of customers sharing a city.

Keywords: `enterprise`, `joins`, `self-join`, `customers`

```sql
SELECT a.name AS customer_a, b.name AS customer_b, ci.name AS city FROM customers AS a INNER JOIN customers AS b ON b.id_city = a.id_city AND b.id_customer > a.id_customer INNER JOIN cities AS ci ON ci.id_city = a.id_city ORDER BY a.id_customer, b.id_customer LIMIT 10
```

{{query:C34 · Self-join: customers in the same city}}

#### C35 · Self-join: employees with the same role

Pairs of employees sharing a role.

Keywords: `enterprise`, `joins`, `self-join`, `employees`

```sql
SELECT a.name AS employee_a, b.name AS employee_b, a.role FROM employees AS a INNER JOIN employees AS b ON b.role = a.role AND b.id_employee > a.id_employee ORDER BY a.id_employee, b.id_employee LIMIT 10
```

{{query:C35 · Self-join: employees with the same role}}

#### C36 · Join a derived table

A grouped subquery in FROM joined to the product catalogue.

Keywords: `enterprise`, `joins`, `derived-table`, `subquery`, `aggregation`

```sql
SELECT l.name AS line, t.products, t.avg_price FROM product_lines AS l INNER JOIN (SELECT id_line, COUNT(*) AS products, ROUND(AVG(unit_price), 2) AS avg_price FROM products GROUP BY id_line) AS t ON t.id_line = l.id_line ORDER BY l.id_line
```

{{query:C36 · Join a derived table}}

#### C37 · Join a VALUES table

A VALUES derived table with ranges joined to products.

Keywords: `enterprise`, `joins`, `values`, `derived-table`

```sql
SELECT b.label, COUNT(*) AS products FROM (VALUES ('Low', 0, 50), ('Medium', 50, 150), ('High', 150, 1000)) AS b (label, lo, hi) INNER JOIN products AS p ON p.unit_price >= b.lo AND p.unit_price < b.hi GROUP BY b.label ORDER BY b.label
```

{{query:C37 · Join a VALUES table}}

#### C38 · Join a view

A query saved as a view is read from another query.

Keywords: `enterprise`, `joins`, `view`, `query-as-table`

```sql
SELECT v.line, v.products FROM [G01 · Product revenue by line] AS v WHERE v.products >= 4 ORDER BY v.line
```

{{query:C38 · Join a view}}

#### C39 · Join a script as a table

A JavaScript script is read as a table and joined to product lines.

Keywords: `enterprise`, `joins`, `script`, `script-as-table`

```sql
SELECT l.name AS line, s.products FROM product_lines AS l INNER JOIN [Products by line (script)] AS s ON s.id_line = l.id_line ORDER BY l.id_line
```

{{query:C39 · Join a script as a table}}

#### C40 · Same table twice

The same view twice with two aliases.

Keywords: `enterprise`, `joins`, `view`, `self-join`

```sql
SELECT a.line AS line_a, b.line AS line_b, a.products FROM [G01 · Product revenue by line] AS a INNER JOIN [G01 · Product revenue by line] AS b ON b.products = a.products AND b.line > a.line ORDER BY a.line, b.line
```

{{query:C40 · Same table twice}}

#### C41 · Join with two ON conditions

The ON clause combines two equalities.

Keywords: `enterprise`, `joins`, `inner-join`, `on`

```sql
SELECT so.order_number, sol.id_product, sol.quantity FROM supplier_orders AS so INNER JOIN supplier_order_lines AS sol ON sol.id_supplier_order = so.id_supplier_order AND sol.quantity > 100 ORDER BY so.id_supplier_order, sol.id_supplier_order_line LIMIT 10
```

{{query:C41 · Join with two ON conditions}}

#### C42 · Join with an inequality

The ON condition is an inequality between prices.

Keywords: `enterprise`, `joins`, `inner-join`, `inequality`

```sql
SELECT a.name AS cheaper, b.name AS dearer, a.unit_price, b.unit_price FROM products AS a INNER JOIN products AS b ON b.unit_price > a.unit_price * 4 WHERE a.id_product <= 5 ORDER BY a.id_product, b.id_product LIMIT 10
```

{{query:C42 · Join with an inequality}}

#### C43 · Join with OR

The ON condition contains OR.

Keywords: `enterprise`, `joins`, `inner-join`, `or`

```sql
SELECT p.name AS product, w.name AS warehouse FROM inventory AS i INNER JOIN products AS p ON p.id_product = i.id_product INNER JOIN warehouses AS w ON w.id_warehouse = i.id_warehouse AND (w.id_warehouse = 1 OR w.id_warehouse = 2) WHERE i.quantity > 0 ORDER BY p.id_product, w.id_warehouse LIMIT 10
```

{{query:C43 · Join with OR}}

#### C44 · Comma and JOIN precedence

The JOIN is resolved before the comma reference.

Keywords: `enterprise`, `joins`, `comma-join`, `precedence`

```sql
SELECT l.name AS line, p.name AS product, sl.id_sale_line FROM product_lines AS l, products AS p LEFT JOIN sale_lines AS sl ON sl.id_product = p.id_product WHERE l.id_line = p.id_line AND l.id_line = 1 ORDER BY p.id_product, sl.id_sale_line LIMIT 12
```

{{query:C44 · Comma and JOIN precedence}}

#### C45 · Cartesian product

Two tables without a join condition produce every combination.

Keywords: `enterprise`, `joins`, `cross-join`, `cartesian`

```sql
SELECT l.name AS line, w.name AS warehouse FROM product_lines AS l, warehouses AS w ORDER BY l.id_line, w.id_warehouse LIMIT 8
```

{{query:C45 · Cartesian product}}

#### C46 · Purchases without a source order

LEFT JOIN keeps the nullable foreign key and filters the missing side.

Keywords: `enterprise`, `joins`, `left-join`, `null`, `purchases`

```sql
SELECT pu.id_purchase, pu.purchase_number, so.order_number FROM purchases AS pu LEFT JOIN supplier_orders AS so ON so.id_supplier_order = pu.id_supplier_order WHERE pu.id_supplier_order IS NULL ORDER BY pu.id_purchase LIMIT 8
```

{{query:C46 · Purchases without a source order}}

#### C47 · Warehouse sales with HAVING

LEFT JOIN, GROUP BY and HAVING in one query.

Keywords: `enterprise`, `joins`, `left-join`, `having`, `warehouses`

```sql
SELECT w.name AS warehouse, COUNT(s.id_sale) AS sales FROM warehouses AS w LEFT JOIN sales AS s ON s.id_warehouse = w.id_warehouse GROUP BY w.name HAVING COUNT(s.id_sale) >= 10 ORDER BY sales DESC, warehouse
```

{{query:C47 · Warehouse sales with HAVING}}

#### C48 · Bracketed table alias

A bracketed alias is used for a reserved word.

Keywords: `enterprise`, `joins`, `lexer`, `alias`, `brackets`

```sql
SELECT [order].order_number, [order].status FROM supplier_orders AS [order] ORDER BY [order].id_supplier_order LIMIT 8
```

{{query:C48 · Bracketed table alias}}

### D · Subqueries

#### D01 · Maximum price as a scalar subquery

A scalar subquery in the SELECT list.

Keywords: `enterprise`, `subqueries`, `scalar`, `select`

```sql
SELECT id_product, name, unit_price, (SELECT MAX(unit_price) FROM products) AS max_price FROM products ORDER BY unit_price DESC LIMIT 8
```

{{query:D01 · Maximum price as a scalar subquery}}

#### D02 · Products above the average price

A scalar subquery in WHERE.

Keywords: `enterprise`, `subqueries`, `scalar`, `where`

```sql
SELECT id_product, name, unit_price FROM products WHERE unit_price > (SELECT AVG(unit_price) FROM products) ORDER BY unit_price DESC
```

{{query:D02 · Products above the average price}}

#### D03 · Orders per customer (correlated)

A correlated scalar subquery runs for every customer.

Keywords: `enterprise`, `subqueries`, `correlated`, `select`

```sql
SELECT c.id_customer, c.name, (SELECT COUNT(*) FROM customer_orders AS co WHERE co.id_customer = c.id_customer) AS orders FROM customers AS c ORDER BY orders DESC, c.id_customer LIMIT 10
```

{{query:D03 · Orders per customer (correlated)}}

#### D04 · Customers with orders (IN)

IN with a subquery.

Keywords: `enterprise`, `subqueries`, `in`

```sql
SELECT id_customer, name FROM customers WHERE id_customer IN (SELECT id_customer FROM customer_orders) ORDER BY id_customer
```

{{query:D04 · Customers with orders (IN)}}

#### D05 · Customers without orders (NOT IN)

NOT IN with a subquery that has no nulls.

Keywords: `enterprise`, `subqueries`, `not-in`

```sql
SELECT id_customer, name FROM customers WHERE id_customer NOT IN (SELECT id_customer FROM customer_orders) ORDER BY id_customer
```

{{query:D05 · Customers without orders (NOT IN)}}

#### D06 · The NOT IN null trap

When the subquery contains null, NOT IN returns no rows.

Keywords: `enterprise`, `subqueries`, `not-in`, `null`, `empty`

```sql
SELECT s.id_supplier FROM suppliers AS s WHERE s.id_supplier NOT IN (SELECT pu.id_supplier_order FROM purchases AS pu) ORDER BY s.id_supplier
```

{{query:D06 · The NOT IN null trap}}

#### D07 · Exists: products with sales

A correlated EXISTS.

Keywords: `enterprise`, `subqueries`, `exists`, `correlated`

```sql
SELECT p.id_product, p.name FROM products AS p WHERE EXISTS (SELECT 1 FROM sale_lines AS sl WHERE sl.id_product = p.id_product) ORDER BY p.id_product LIMIT 10
```

{{query:D07 · Exists: products with sales}}

#### D08 · Not exists: products with no sales

A correlated NOT EXISTS.

Keywords: `enterprise`, `subqueries`, `not-exists`, `correlated`

```sql
SELECT p.id_product, p.name FROM products AS p WHERE NOT EXISTS (SELECT 1 FROM sale_lines AS sl WHERE sl.id_product = p.id_product) ORDER BY p.id_product
```

{{query:D08 · Not exists: products with no sales}}

#### D09 · Any: products above some sale price

A comparison with ANY and a subquery.

Keywords: `enterprise`, `subqueries`, `any`

```sql
SELECT p.id_product, p.name, p.unit_price FROM products AS p WHERE p.unit_price > ANY (SELECT unit_price FROM sale_lines) ORDER BY p.unit_price DESC LIMIT 8
```

{{query:D09 · Any: products above some sale price}}

#### D10 · Some: products below some cost

SOME is a synonym of ANY.

Keywords: `enterprise`, `subqueries`, `some`

```sql
SELECT p.id_product, p.name, p.unit_price FROM products AS p WHERE p.unit_price < SOME (SELECT unit_cost FROM purchase_lines) ORDER BY p.unit_price LIMIT 8
```

{{query:D10 · Some: products below some cost}}

#### D11 · All: products above every cost

A comparison with ALL.

Keywords: `enterprise`, `subqueries`, `all`

```sql
SELECT id_product, name, unit_price FROM products WHERE unit_price > ALL (SELECT unit_cost FROM purchase_lines) ORDER BY unit_price
```

{{query:D11 · All: products above every cost}}

#### D12 · Greater than all sale prices

Greater than the maximum through ALL.

Keywords: `enterprise`, `subqueries`, `all`

```sql
SELECT id_product, name, unit_price FROM products WHERE unit_price > ALL (SELECT unit_price FROM sale_lines) ORDER BY unit_price LIMIT 8
```

{{query:D12 · Greater than all sale prices}}

#### D13 · Less than any customer credit

Less than ANY compares with the minimum.

Keywords: `enterprise`, `subqueries`, `any`

```sql
SELECT id_product, name, unit_price FROM products WHERE unit_price < ANY (SELECT credit_limit FROM customers) ORDER BY unit_price DESC LIMIT 8
```

{{query:D13 · Less than any customer credit}}

#### D14 · Derived table with aggregation

A grouped SELECT in FROM, filtered outside.

Keywords: `enterprise`, `subqueries`, `derived-table`, `aggregation`

```sql
SELECT t.id_line, t.products FROM (SELECT id_line, COUNT(*) AS products FROM products GROUP BY id_line) AS t WHERE t.products >= 4 ORDER BY t.id_line
```

{{query:D14 · Derived table with aggregation}}

#### D15 · Subquery in HAVING

HAVING compares an aggregate with a scalar subquery.

Keywords: `enterprise`, `subqueries`, `having`, `scalar`

```sql
SELECT id_line, COUNT(*) AS products FROM products GROUP BY id_line HAVING COUNT(*) >= (SELECT AVG(products) FROM (SELECT COUNT(*) AS products FROM products GROUP BY id_line) AS t) ORDER BY id_line
```

{{query:D15 · Subquery in HAVING}}

#### D16 · Nested subquery

A subquery inside another subquery.

Keywords: `enterprise`, `subqueries`, `nested`

```sql
SELECT id_product, name FROM products WHERE id_line IN (SELECT id_line FROM products WHERE unit_price > (SELECT AVG(unit_price) FROM products)) ORDER BY id_product LIMIT 10
```

{{query:D16 · Nested subquery}}

#### D17 · A scalar subquery with no rows

A scalar subquery with no rows returns NULL.

Keywords: `enterprise`, `subqueries`, `scalar`, `null`

```sql
SELECT id_product, name, (SELECT unit_price FROM products WHERE id_product = 999) AS missing_price FROM products ORDER BY id_product LIMIT 5
```

{{query:D17 · A scalar subquery with no rows}}

#### D18 · Subquery in JOIN ON

A subquery inside the ON condition.

Keywords: `enterprise`, `subqueries`, `join`, `on`

```sql
SELECT p.id_product, p.name, s.id_sale FROM products AS p INNER JOIN sale_lines AS s ON s.id_product = p.id_product AND s.quantity >= (SELECT AVG(quantity) FROM sale_lines) ORDER BY p.id_product, s.id_sale LIMIT 10
```

{{query:D18 · Subquery in JOIN ON}}

#### D19 · Subquery in ORDER BY

A scalar subquery used as a sort key.

Keywords: `enterprise`, `subqueries`, `order`

```sql
SELECT c.id_customer, c.name FROM customers AS c ORDER BY (SELECT COUNT(*) FROM customer_orders AS co WHERE co.id_customer = c.id_customer) DESC, c.id_customer LIMIT 10
```

{{query:D19 · Subquery in ORDER BY}}

#### D20 · Subquery in CASE

A scalar subquery inside a CASE branch.

Keywords: `enterprise`, `subqueries`, `case`

```sql
SELECT p.id_product, p.name, CASE WHEN p.unit_price > (SELECT AVG(unit_price) FROM products) THEN 'high' ELSE 'low' END AS price_band FROM products AS p ORDER BY p.id_product LIMIT 10
```

{{query:D20 · Subquery in CASE}}

#### D21 · IN with VALUES

IN accepts a VALUES query.

Keywords: `enterprise`, `subqueries`, `values`, `in`

```sql
SELECT id_product, name FROM products WHERE id_line IN (VALUES (1), (3), (5)) ORDER BY id_product LIMIT 10
```

{{query:D21 · IN with VALUES}}

#### D22 · EXISTS with VALUES

EXISTS accepts a VALUES query.

Keywords: `enterprise`, `subqueries`, `values`, `exists`

```sql
SELECT id_country, name FROM countries WHERE EXISTS (VALUES (1)) ORDER BY id_country LIMIT 5
```

{{query:D22 · EXISTS with VALUES}}

#### D23 · Subquery reading a view

A subquery reads a saved query as a table.

Keywords: `enterprise`, `subqueries`, `view`, `query-as-table`

```sql
SELECT id_line, products FROM [G01 · Product revenue by line] WHERE products >= 4 ORDER BY id_line
```

{{query:D23 · Subquery reading a view}}

#### D24 · Correlated aggregate

A correlated subquery with SUM.

Keywords: `enterprise`, `subqueries`, `correlated`, `sum`

```sql
SELECT c.id_customer, c.name, (SELECT ROUND(SUM(sl.quantity * sl.unit_price), 2) FROM sales AS s INNER JOIN sale_lines AS sl ON sl.id_sale = s.id_sale WHERE s.id_customer = c.id_customer) AS revenue FROM customers AS c ORDER BY revenue DESC, c.id_customer LIMIT 10
```

{{query:D24 · Correlated aggregate}}

#### D25 · Subquery with GROUP BY

The subquery groups before the outer query filters.

Keywords: `enterprise`, `subqueries`, `group-by`

```sql
SELECT * FROM (SELECT status, COUNT(*) AS n FROM sales GROUP BY status) AS t WHERE n >= 10 ORDER BY n DESC, status
```

{{query:D25 · Subquery with GROUP BY}}

#### D26 · Subquery with LIMIT

A limited subquery in FROM.

Keywords: `enterprise`, `subqueries`, `limit`

```sql
SELECT t.id_product, t.name FROM (SELECT id_product, name FROM products ORDER BY unit_price DESC LIMIT 5) AS t ORDER BY t.id_product
```

{{query:D26 · Subquery with LIMIT}}

#### D27 · NOT EXISTS anti-join

NOT EXISTS is an alternative anti-join.

Keywords: `enterprise`, `subqueries`, `not-exists`, `anti-join`

```sql
SELECT s.id_supplier, s.name FROM suppliers AS s WHERE NOT EXISTS (SELECT 1 FROM purchases AS p WHERE p.id_supplier = s.id_supplier) ORDER BY s.id_supplier
```

{{query:D27 · NOT EXISTS anti-join}}

#### D28 · Scalar aggregate subquery

A scalar subquery with AVG in the SELECT list.

Keywords: `enterprise`, `subqueries`, `scalar`, `avg`

```sql
SELECT l.name AS line, (SELECT ROUND(AVG(unit_price), 2) FROM products AS p WHERE p.id_line = l.id_line) AS avg_price FROM product_lines AS l ORDER BY l.id_line
```

{{query:D28 · Scalar aggregate subquery}}

#### D29 · IN with a filtered subquery

The subquery applies its own WHERE.

Keywords: `enterprise`, `subqueries`, `in`, `filter`

```sql
SELECT id_product, name FROM products WHERE id_product IN (SELECT id_product FROM sale_lines WHERE quantity > 40) ORDER BY id_product LIMIT 10
```

{{query:D29 · IN with a filtered subquery}}

#### D30 · Derived table joined

A derived table joined to a base table.

Keywords: `enterprise`, `subqueries`, `derived-table`, `join`

```sql
SELECT c.name AS customer, t.orders FROM customers AS c INNER JOIN (SELECT id_customer, COUNT(*) AS orders FROM customer_orders GROUP BY id_customer) AS t ON t.id_customer = c.id_customer WHERE t.orders >= 3 ORDER BY t.orders DESC, c.id_customer LIMIT 10
```

{{query:D30 · Derived table joined}}

#### D31 · Subquery with UNION

A set operation inside a subquery.

Keywords: `enterprise`, `subqueries`, `union`

```sql
SELECT id_product, name FROM products WHERE id_line IN (SELECT id_line FROM products WHERE unit_price > 300 UNION SELECT id_line FROM products WHERE is_active = false) ORDER BY id_product LIMIT 10
```

{{query:D31 · Subquery with UNION}}

#### D32 · EXISTS with SELECT 1

EXISTS only checks whether the subquery returns rows.

Keywords: `enterprise`, `subqueries`, `exists`

```sql
SELECT w.id_warehouse, w.name FROM warehouses AS w WHERE EXISTS (SELECT 1 FROM inventory AS i WHERE i.id_warehouse = w.id_warehouse) ORDER BY w.id_warehouse
```

{{query:D32 · EXISTS with SELECT 1}}

#### D33 · ANY with a grouped subquery

ANY over the result of a grouped subquery.

Keywords: `enterprise`, `subqueries`, `any`, `group-by`

```sql
SELECT id_line, COUNT(*) AS products FROM products GROUP BY id_line HAVING COUNT(*) > ANY (SELECT COUNT(*) FROM products GROUP BY id_line) ORDER BY id_line
```

{{query:D33 · ANY with a grouped subquery}}

#### D34 · ALL over an empty subquery

ALL is true when the subquery is empty.

Keywords: `enterprise`, `subqueries`, `all`, `empty`

```sql
SELECT 1 AS all_empty FROM products WHERE 1 > ALL (SELECT id_product FROM products WHERE 1 = 0) LIMIT 1
```

{{query:D34 · ALL over an empty subquery}}

#### D35 · Correlated scalar subquery in SELECT

A correlated aggregate in the projection.

Keywords: `enterprise`, `subqueries`, `correlated`, `select`

```sql
SELECT p.id_product, p.name, (SELECT COUNT(*) FROM sale_lines AS sl WHERE sl.id_product = p.id_product) AS sale_count FROM products AS p ORDER BY sale_count DESC, p.id_product LIMIT 10
```

{{query:D35 · Correlated scalar subquery in SELECT}}

### E · Set operations

#### E01 · All statuses (UNION)

UNION removes duplicates from two status columns.

Keywords: `enterprise`, `sets`, `union`, `distinct`

```sql
SELECT status FROM sales UNION SELECT status FROM customer_orders ORDER BY status
```

{{query:E01 · All statuses (UNION)}}

#### E02 · All statuses with repeats (UNION ALL)

UNION ALL keeps duplicates.

Keywords: `enterprise`, `sets`, `union-all`

```sql
SELECT status FROM sales UNION ALL SELECT status FROM customer_orders ORDER BY status LIMIT 20
```

{{query:E02 · All statuses with repeats (UNION ALL)}}

#### E03 · Customers with orders and invoices (INTERSECT)

INTERSECT keeps the customer identifiers present on both sides.

Keywords: `enterprise`, `sets`, `intersect`

```sql
SELECT id_customer FROM customer_orders INTERSECT SELECT s.id_customer FROM invoices AS i INNER JOIN sales AS s ON s.id_sale = i.id_sale ORDER BY id_customer
```

{{query:E03 · Customers with orders and invoices (INTERSECT)}}

#### E04 · INTERSECT ALL

INTERSECT ALL keeps the minimum count of each row.

Keywords: `enterprise`, `sets`, `intersect-all`

```sql
SELECT status FROM sales INTERSECT ALL SELECT status FROM customer_orders ORDER BY status LIMIT 20
```

{{query:E04 · INTERSECT ALL}}

#### E05 · Customers with orders but no invoices (EXCEPT)

EXCEPT keeps the left rows that are not on the right.

Keywords: `enterprise`, `sets`, `except`

```sql
SELECT id_customer FROM customer_orders EXCEPT SELECT s.id_customer FROM invoices AS i INNER JOIN sales AS s ON s.id_sale = i.id_sale ORDER BY id_customer
```

{{query:E05 · Customers with orders but no invoices (EXCEPT)}}

#### E06 · EXCEPT ALL

EXCEPT ALL subtracts the right repetitions from the left.

Keywords: `enterprise`, `sets`, `except-all`

```sql
SELECT status FROM sales EXCEPT ALL SELECT status FROM customer_orders ORDER BY status LIMIT 20
```

{{query:E06 · EXCEPT ALL}}

#### E07 · Chained union

Three queries combined with UNION.

Keywords: `enterprise`, `sets`, `union`, `chained`

```sql
SELECT id_country AS id FROM countries UNION SELECT id_city FROM cities UNION SELECT id_warehouse FROM warehouses ORDER BY id LIMIT 15
```

{{query:E07 · Chained union}}

#### E08 · INTERSECT binds tighter

INTERSECT is evaluated before UNION.

Keywords: `enterprise`, `sets`, `precedence`

```sql
SELECT id_line FROM products WHERE id_line <= 5 UNION SELECT id_line FROM products WHERE id_line >= 3 INTERSECT SELECT id_line FROM products WHERE id_line <= 4 ORDER BY id_line
```

{{query:E08 · INTERSECT binds tighter}}

#### E09 · Order the whole union

ORDER BY applies to the combined result.

Keywords: `enterprise`, `sets`, `union`, `order`

```sql
SELECT name, 'product' AS kind FROM products UNION SELECT name, 'line' AS kind FROM product_lines ORDER BY name LIMIT 12
```

{{query:E09 · Order the whole union}}

#### E10 · Limit the whole union

LIMIT applies after the set operation.

Keywords: `enterprise`, `sets`, `union`, `limit`

```sql
SELECT name FROM suppliers UNION SELECT name FROM customers ORDER BY name LIMIT 10
```

{{query:E10 · Limit the whole union}}

#### E11 · UNION with VALUES

A VALUES query combined with a SELECT.

Keywords: `enterprise`, `sets`, `union`, `values`

```sql
SELECT id_country AS n, name FROM countries WHERE id_country <= 3 UNION VALUES (99, 'Atlantis') ORDER BY n
```

{{query:E11 · UNION with VALUES}}

#### E12 · INTERSECT with VALUES

A VALUES list intersected with a table.

Keywords: `enterprise`, `sets`, `intersect`, `values`

```sql
SELECT id_country FROM countries INTERSECT VALUES (1), (3), (99) ORDER BY id_country
```

{{query:E12 · INTERSECT with VALUES}}

#### E13 · EXCEPT with VALUES

A table except a VALUES list.

Keywords: `enterprise`, `sets`, `except`, `values`

```sql
SELECT id_country FROM countries EXCEPT VALUES (1), (2) ORDER BY id_country LIMIT 10
```

{{query:E13 · EXCEPT with VALUES}}

#### E14 · UNION DISTINCT

UNION DISTINCT is the same as UNION.

Keywords: `enterprise`, `sets`, `union`, `distinct`

```sql
SELECT status FROM sales UNION DISTINCT SELECT status FROM customer_orders ORDER BY status
```

{{query:E14 · UNION DISTINCT}}

#### E15 · Set operation with nulls

When whole rows are compared, null equals null.

Keywords: `enterprise`, `sets`, `null`

```sql
SELECT id_supplier_order FROM purchases WHERE id_supplier_order IS NULL INTERSECT SELECT id_supplier_order FROM purchases WHERE id_supplier_order IS NULL ORDER BY id_supplier_order LIMIT 5
```

{{query:E15 · Set operation with nulls}}

#### E16 · Set operation with numeric text

Numeric text and number count as the same row in a set operation.

Keywords: `enterprise`, `sets`, `numeric-text`

```sql
SELECT '010' AS n UNION SELECT 10 ORDER BY n
```

{{query:E16 · Set operation with numeric text}}

#### E17 · Union of counts

Two scalar aggregates combined with UNION.

Keywords: `enterprise`, `sets`, `union`, `count`

```sql
SELECT 'products' AS kind, COUNT(*) AS n FROM products UNION SELECT 'customers', COUNT(*) FROM customers UNION SELECT 'suppliers', COUNT(*) FROM suppliers ORDER BY kind
```

{{query:E17 · Union of counts}}

#### E18 · Products never sold (EXCEPT)

EXCEPT finds products outside the set of sold products.

Keywords: `enterprise`, `sets`, `except`, `products`

```sql
SELECT id_product FROM products EXCEPT SELECT id_product FROM sale_lines ORDER BY id_product
```

{{query:E18 · Products never sold (EXCEPT)}}

#### E19 · Products in two warehouses (INTERSECT)

INTERSECT finds products present in both warehouses.

Keywords: `enterprise`, `sets`, `intersect`, `inventory`

```sql
SELECT id_product FROM inventory WHERE id_warehouse = 1 INTERSECT SELECT id_product FROM inventory WHERE id_warehouse = 2 ORDER BY id_product LIMIT 12
```

{{query:E19 · Products in two warehouses (INTERSECT)}}

#### E20 · Cities of suppliers and customers

UNION combines two city columns.

Keywords: `enterprise`, `sets`, `union`, `cities`

```sql
SELECT id_city FROM suppliers UNION SELECT id_city FROM customers ORDER BY id_city
```

{{query:E20 · Cities of suppliers and customers}}

#### E21 · Suppliers without catalogue

EXCEPT finds suppliers with no supplier-product link.

Keywords: `enterprise`, `sets`, `except`, `suppliers`

```sql
SELECT id_supplier FROM suppliers EXCEPT SELECT id_supplier FROM supplier_products ORDER BY id_supplier
```

{{query:E21 · Suppliers without catalogue}}

#### E22 · UNION ALL keeps duplicates

UNION ALL with two equal constant rows.

Keywords: `enterprise`, `sets`, `union-all`

```sql
SELECT 'x' AS value UNION ALL SELECT 'x' ORDER BY value
```

{{query:E22 · UNION ALL keeps duplicates}}

#### E23 · INTERSECT ALL with duplicates

INTERSECT ALL keeps each repeated row the minimum number of times.

Keywords: `enterprise`, `sets`, `intersect-all`

```sql
SELECT 'x' AS value UNION ALL SELECT 'x' UNION ALL SELECT 'x' INTERSECT ALL SELECT 'x' UNION ALL SELECT 'x' ORDER BY value
```

{{query:E23 · INTERSECT ALL with duplicates}}

#### E24 · EXCEPT ALL with duplicates

EXCEPT ALL subtracts the right count.

Keywords: `enterprise`, `sets`, `except-all`

```sql
SELECT 'x' AS value UNION ALL SELECT 'x' UNION ALL SELECT 'x' EXCEPT ALL SELECT 'x' ORDER BY value
```

{{query:E24 · EXCEPT ALL with duplicates}}

#### E25 · Set operation with derived tables

Two derived tables combined with UNION.

Keywords: `enterprise`, `sets`, `union`, `derived-table`

```sql
SELECT t.id_line FROM (SELECT id_line, COUNT(*) AS n FROM products GROUP BY id_line) AS t WHERE t.n >= 4 UNION SELECT l.id_line FROM product_lines AS l WHERE l.name LIKE 'E%' ORDER BY id_line
```

{{query:E25 · Set operation with derived tables}}

### F · CASE, functions and expressions

#### F01 · Price band with searched CASE

CASE WHEN chooses the first true branch.

Keywords: `enterprise`, `functions`, `case`, `searched`

```sql
SELECT id_product, unit_price, CASE WHEN unit_price < 50 THEN 'Low' WHEN unit_price BETWEEN 50 AND 150 THEN 'Medium' ELSE 'High' END AS band FROM products ORDER BY unit_price LIMIT 12
```

{{query:F01 · Price band with searched CASE}}

#### F02 · Status label with simple CASE

The simple CASE compares one value with each candidate.

Keywords: `enterprise`, `functions`, `case`, `simple`

```sql
SELECT DISTINCT status, CASE status WHEN 'completed' THEN 'Done' WHEN 'pending' THEN 'Waiting' ELSE 'Other' END AS label FROM sales ORDER BY status
```

{{query:F02 · Status label with simple CASE}}

#### F03 · CASE without ELSE gives NULL

A CASE with no true branch and no ELSE returns NULL.

Keywords: `enterprise`, `functions`, `case`, `null`

```sql
SELECT id_product, CASE WHEN unit_price > 1000 THEN 'expensive' END AS label FROM products WHERE id_product <= 8 ORDER BY id_product
```

{{query:F03 · CASE without ELSE gives NULL}}

#### F04 · Nested CASE

A CASE inside another CASE.

Keywords: `enterprise`, `functions`, `case`, `nested`

```sql
SELECT id_product, CASE WHEN is_active = true THEN CASE WHEN unit_price >= 100 THEN 'active expensive' ELSE 'active cheap' END ELSE 'inactive' END AS label FROM products ORDER BY id_product LIMIT 10
```

{{query:F04 · Nested CASE}}

#### F05 · CASE in WHERE

A CASE expression used as a filter.

Keywords: `enterprise`, `functions`, `case`, `where`

```sql
SELECT id_product, name, unit_price FROM products WHERE CASE WHEN is_active = true THEN unit_price ELSE 0 END >= 100 ORDER BY unit_price DESC LIMIT 10
```

{{query:F05 · CASE in WHERE}}

#### F06 · CASE in GROUP BY

GROUP BY a CASE expression.

Keywords: `enterprise`, `functions`, `case`, `group-by`

```sql
SELECT CASE WHEN unit_price < 50 THEN 'Low' ELSE 'High' END AS band, COUNT(*) AS products FROM products GROUP BY CASE WHEN unit_price < 50 THEN 'Low' ELSE 'High' END ORDER BY band
```

{{query:F06 · CASE in GROUP BY}}

#### F07 · CASE in ORDER BY

A CASE expression decides the sort order.

Keywords: `enterprise`, `functions`, `case`, `order`

```sql
SELECT id_product, name, is_active FROM products ORDER BY CASE WHEN is_active = true THEN 0 ELSE 1 END, id_product LIMIT 8
```

{{query:F07 · CASE in ORDER BY}}

#### F08 · CASE in HAVING

HAVING uses a CASE expression.

Keywords: `enterprise`, `functions`, `case`, `having`

```sql
SELECT id_warehouse, SUM(quantity) AS units FROM inventory GROUP BY id_warehouse HAVING CASE WHEN SUM(quantity) > 5000 THEN 1 ELSE 0 END = 1 ORDER BY id_warehouse
```

{{query:F08 · CASE in HAVING}}

#### F09 · IF function

IF(condition, x, y) is a shorthand for CASE.

Keywords: `enterprise`, `functions`, `if`

```sql
SELECT id_product, IF(is_active, 'active', 'inactive') AS label FROM products ORDER BY id_product LIMIT 10
```

{{query:F09 · IF function}}

#### F10 · Nested IF

An IF inside another IF.

Keywords: `enterprise`, `functions`, `if`, `nested`

```sql
SELECT id_product, IF(unit_price > 200, IF(is_active, 'premium', 'retired'), 'standard') AS label FROM products ORDER BY id_product LIMIT 10
```

{{query:F10 · Nested IF}}

#### F11 · COALESCE

COALESCE returns the first non-null argument.

Keywords: `enterprise`, `functions`, `coalesce`, `null`

```sql
SELECT id_supplier, COALESCE(phone, 'No phone') AS phone, COALESCE(email, 'No email') AS email FROM suppliers ORDER BY id_supplier LIMIT 10
```

{{query:F11 · COALESCE}}

#### F12 · IFNULL

IFNULL replaces only a null first argument.

Keywords: `enterprise`, `functions`, `ifnull`, `null`

```sql
SELECT id_product, IFNULL(description, 'No description') AS description, IFNULL(weight_kg, 0) AS weight FROM products ORDER BY id_product LIMIT 8
```

{{query:F12 · IFNULL}}

#### F13 · NULLIF

NULLIF returns null when both arguments are equal.

Keywords: `enterprise`, `functions`, `nullif`, `null`

```sql
SELECT id_customer, NULLIF(segment, 'Retail') AS not_retail, NULLIF(phone, '') AS phone FROM customers ORDER BY id_customer LIMIT 8
```

{{query:F13 · NULLIF}}

#### F14 · NULLIF with numeric text

NULLIF uses the same equality rules as =.

Keywords: `enterprise`, `functions`, `nullif`, `numeric-text`

```sql
SELECT NULLIF('010', 10) AS numeric_match, NULLIF('1e3', 1000) AS text_not_numeric, NULLIF(3, 3) AS equal_numbers
```

{{query:F14 · NULLIF with numeric text}}

#### F15 · Upper and lower case

UPPER and LOWER transform text.

Keywords: `enterprise`, `functions`, `upper`, `lower`

```sql
SELECT id_product, UPPER(name) AS upper_name, LOWER(sku) AS lower_sku FROM products ORDER BY id_product LIMIT 8
```

{{query:F15 · Upper and lower case}}

#### F16 · Length and trim

LENGTH counts characters and TRIM removes outer spaces.

Keywords: `enterprise`, `functions`, `length`, `trim`

```sql
SELECT id_customer, LENGTH(name) AS letters, TRIM('  ' || name || '  ') AS trimmed FROM customers ORDER BY id_customer LIMIT 8
```

{{query:F16 · Length and trim}}

#### F17 · SUBSTR positive and negative

SUBSTR accepts a negative start counted from the end.

Keywords: `enterprise`, `functions`, `substr`

```sql
SELECT id_country, name, SUBSTR(name, 1, 3) AS prefix, SUBSTR(name, -2) AS suffix FROM countries ORDER BY id_country LIMIT 8
```

{{query:F17 · SUBSTR positive and negative}}

#### F18 · CONCAT

CONCAT joins texts and converts numbers.

Keywords: `enterprise`, `functions`, `concat`

```sql
SELECT id_product, CONCAT(name, ' [', sku, '] ', unit_price) AS label FROM products ORDER BY id_product LIMIT 8
```

{{query:F18 · CONCAT}}

#### F19 · Concatenation operator

The || operator concatenates text.

Keywords: `enterprise`, `functions`, `concat`

```sql
SELECT id_employee, name || ' · ' || role AS label FROM employees ORDER BY id_employee
```

{{query:F19 · Concatenation operator}}

#### F20 · REGEXPR_REPLACE

Replaces digits and reorders groups.

Keywords: `enterprise`, `functions`, `regex`, `replace`

```sql
SELECT id_product, REGEXPR_REPLACE(sku, '[0-9]', '#') AS masked, REGEXPR_REPLACE(name, '([^ ]+) ([^ ]+)', '$2 $1') AS swapped FROM products WHERE id_product <= 6 ORDER BY id_product
```

{{query:F20 · REGEXPR_REPLACE}}

#### F21 · REGEXP_REPLACE alias

The shorter alias REGEXP_REPLACE is accepted.

Keywords: `enterprise`, `functions`, `regex`, `replace`

```sql
SELECT REGEXP_REPLACE('A-01', '([A-Z])-([0-9]+)', '$2/$1') AS code, REGEXP_REPLACE('abc', 'B', 'x', 'i') AS case_insensitive
```

{{query:F21 · REGEXP_REPLACE alias}}

#### F22 · REGEXPR_INSTR

Returns the position of the first match or zero.

Keywords: `enterprise`, `functions`, `regex`, `instr`

```sql
SELECT id_supplier, email, REGEXPR_INSTR(email, '@') AS at_position FROM suppliers WHERE email IS NOT NULL ORDER BY id_supplier LIMIT 8
```

{{query:F22 · REGEXPR_INSTR}}

#### F23 · REGEXP_INSTR alias with flags

The alias and the i flag are accepted.

Keywords: `enterprise`, `functions`, `regex`, `instr`

```sql
SELECT REGEXP_INSTR('abc123def', '[0-9]+') AS digits, REGEXP_INSTR('xxABCyy', 'abc', 'i') AS with_flag, REGEXP_INSTR('hola', '[0-9]+') AS no_match
```

{{query:F23 · REGEXP_INSTR alias with flags}}

#### F24 · Regex replacement over e-mails

Masks the domain of non-null e-mails.

Keywords: `enterprise`, `functions`, `regex`, `customers`

```sql
SELECT id_customer, email, REGEXPR_REPLACE(email, '@.*$', '@hidden') AS masked FROM customers WHERE email IS NOT NULL ORDER BY id_customer LIMIT 8
```

{{query:F24 · Regex replacement over e-mails}}

#### F25 · ABS

ABS removes the sign.

Keywords: `enterprise`, `functions`, `abs`

```sql
SELECT id_product, unit_price - unit_cost AS margin, ABS(unit_price - unit_cost) AS absolute_margin FROM products ORDER BY id_product LIMIT 8
```

{{query:F25 · ABS}}

#### F26 · ROUND with decimals

ROUND rounds to the requested number of decimals.

Keywords: `enterprise`, `functions`, `round`

```sql
SELECT id_product, unit_price / 3.0 AS raw, ROUND(unit_price / 3.0, 2) AS rounded FROM products ORDER BY id_product LIMIT 8
```

{{query:F26 · ROUND with decimals}}

#### F27 · ROUND halfway and negative

Halfway values move away from zero.

Keywords: `enterprise`, `functions`, `round`

```sql
SELECT ROUND(2.5) AS positive_half, ROUND(-2.5) AS negative_half, ROUND(3.1416, 2) AS two_decimals
```

{{query:F27 · ROUND halfway and negative}}

#### F28 · Arithmetic with modulo

The remainder operator and ordinary arithmetic.

Keywords: `enterprise`, `functions`, `arithmetic`, `modulo`

```sql
SELECT id_inventory, quantity, quantity % 10 AS remainder, quantity * 2 + 1 AS transformed FROM inventory ORDER BY id_inventory LIMIT 8
```

{{query:F28 · Arithmetic with modulo}}

#### F29 · Division by zero returns null

A zero divisor does not fail.

Keywords: `enterprise`, `functions`, `arithmetic`, `null`

```sql
SELECT 10 / 0 AS division, 10 % 0 AS modulo, 0 / 5 AS zero_divided
```

{{query:F29 · Division by zero returns null}}

#### F30 · Null propagates in arithmetic

Any arithmetic with null gives null.

Keywords: `enterprise`, `functions`, `null`, `arithmetic`

```sql
SELECT NULL + 1 AS sum_null, NULL * 0 AS times_zero, NULL || 'x' AS concat_null
```

{{query:F30 · Null propagates in arithmetic}}

#### F31 · Escaped apostrophe in text

Two single quotes represent one apostrophe.

Keywords: `enterprise`, `functions`, `string`, `escape`

```sql
SELECT 'O''Brien' AS name, 'It''s fine' AS sentence
```

{{query:F31 · Escaped apostrophe in text}}

#### F32 · LIKE with escape

ESCAPE changes the wildcard escape character.

Keywords: `enterprise`, `functions`, `like`, `escape`

```sql
SELECT id_product, name FROM products WHERE name LIKE '%!%%' ESCAPE '!' ORDER BY id_product
```

{{query:F32 · LIKE with escape}}

#### F33 · Three-valued logic

NULL propagates through AND, OR and NOT.

Keywords: `enterprise`, `functions`, `null`, `logic`

```sql
SELECT TRUE AND NULL AS true_and_null, FALSE AND NULL AS false_and_null, TRUE OR NULL AS true_or_null, NOT NULL AS not_null
```

{{query:F33 · Three-valued logic}}

#### F34 · Numeric text comparison

Numeric text compares by value with numbers.

Keywords: `enterprise`, `functions`, `numeric-text`, `comparison`

```sql
SELECT '10' = 10 AS exact, '010' = 10 AS padded, ' 10 ' >= 10 AS spaced, '1e3' = 1000 AS exponent
```

{{query:F34 · Numeric text comparison}}

#### F35 · Boolean expressions

Booleans only match booleans.

Keywords: `enterprise`, `functions`, `boolean`

```sql
SELECT true = true AS same, true = 1 AS boolean_number, false = 0 AS false_zero, NOT false AS negated
```

{{query:F35 · Boolean expressions}}

#### F36 · Functions in JOIN ON

UPPER is used inside the join condition.

Keywords: `enterprise`, `functions`, `join`, `on`

```sql
SELECT p.name AS product, l.name AS line FROM products AS p INNER JOIN product_lines AS l ON UPPER(p.sku) = UPPER(p.sku) AND l.id_line = p.id_line WHERE p.id_product <= 5 ORDER BY p.id_product
```

{{query:F36 · Functions in JOIN ON}}

#### F37 · Functions in ORDER BY

LENGTH decides the sort order.

Keywords: `enterprise`, `functions`, `order`

```sql
SELECT id_customer, name, LENGTH(name) AS letters FROM customers ORDER BY LENGTH(name) DESC, id_customer LIMIT 8
```

{{query:F37 · Functions in ORDER BY}}

#### F38 · Functions in GROUP BY

UPPER is used to group.

Keywords: `enterprise`, `functions`, `group-by`

```sql
SELECT UPPER(SUBSTR(name, 1, 1)) AS initial, COUNT(*) AS customers FROM customers GROUP BY UPPER(SUBSTR(name, 1, 1)) ORDER BY initial
```

{{query:F38 · Functions in GROUP BY}}

#### F39 · CASE with an aggregate

A CASE chooses between aggregate results.

Keywords: `enterprise`, `functions`, `case`, `aggregation`

```sql
SELECT id_warehouse, CASE WHEN SUM(quantity) > 5000 THEN 'large' ELSE 'small' END AS size, SUM(quantity) AS units FROM inventory GROUP BY id_warehouse ORDER BY id_warehouse
```

{{query:F39 · CASE with an aggregate}}

#### F40 · CONCAT with null

CONCAT returns null when any argument is null.

Keywords: `enterprise`, `functions`, `concat`, `null`

```sql
SELECT CONCAT('a', 'b') AS both, CONCAT('a', NULL) AS with_null, 'a' || NULL AS operator_null
```

{{query:F40 · CONCAT with null}}

### Business analysis

#### Indicators

##### K · Business indicators

###### K01 · Top products by revenue

Ranks products by the revenue of their sale lines.

Keywords: `enterprise`, `business`, `top`, `products`, `revenue`

```sql
SELECT p.id_product, p.name AS product, ROUND(SUM(sl.quantity * sl.unit_price * (1 - sl.discount_pct / 100.0)), 2) AS revenue FROM products AS p INNER JOIN sale_lines AS sl ON sl.id_product = p.id_product GROUP BY p.id_product, p.name ORDER BY revenue DESC, p.id_product LIMIT 10
```

{{query:K01 · Top products by revenue}}

###### K02 · Top products by units

Ranks products by sold units.

Keywords: `enterprise`, `business`, `top`, `units`, `products`

```sql
SELECT p.id_product, p.name AS product, SUM(sl.quantity) AS units FROM products AS p INNER JOIN sale_lines AS sl ON sl.id_product = p.id_product GROUP BY p.id_product, p.name ORDER BY units DESC, p.id_product LIMIT 10
```

{{query:K02 · Top products by units}}

###### K03 · Top customers by revenue

Ranks customers by the revenue of their sales.

Keywords: `enterprise`, `business`, `top`, `customers`, `revenue`

```sql
SELECT c.id_customer, c.name AS customer, ROUND(SUM(sl.quantity * sl.unit_price * (1 - sl.discount_pct / 100.0)), 2) AS revenue FROM customers AS c INNER JOIN sales AS s ON s.id_customer = c.id_customer INNER JOIN sale_lines AS sl ON sl.id_sale = s.id_sale GROUP BY c.id_customer, c.name ORDER BY revenue DESC, c.id_customer LIMIT 10
```

{{query:K03 · Top customers by revenue}}

###### K04 · Top customers by orders

Ranks customers by number of customer orders.

Keywords: `enterprise`, `business`, `top`, `customers`, `orders`

```sql
SELECT c.id_customer, c.name AS customer, COUNT(co.id_customer_order) AS orders FROM customers AS c LEFT JOIN customer_orders AS co ON co.id_customer = c.id_customer GROUP BY c.id_customer, c.name ORDER BY orders DESC, c.id_customer LIMIT 10
```

{{query:K04 · Top customers by orders}}

###### K05 · Revenue by product line

Groups the revenue by product line.

Keywords: `enterprise`, `business`, `revenue`, `product_lines`

```sql
SELECT l.name AS line, ROUND(SUM(sl.quantity * sl.unit_price * (1 - sl.discount_pct / 100.0)), 2) AS revenue FROM product_lines AS l INNER JOIN products AS p ON p.id_line = l.id_line INNER JOIN sale_lines AS sl ON sl.id_product = p.id_product GROUP BY l.name ORDER BY revenue DESC, line
```

{{query:K05 · Revenue by product line}}

###### K06 · Revenue by warehouse

Groups the revenue by the sale warehouse.

Keywords: `enterprise`, `business`, `revenue`, `warehouses`

```sql
SELECT w.name AS warehouse, ROUND(SUM(sl.quantity * sl.unit_price * (1 - sl.discount_pct / 100.0)), 2) AS revenue FROM warehouses AS w INNER JOIN sales AS s ON s.id_warehouse = w.id_warehouse INNER JOIN sale_lines AS sl ON sl.id_sale = s.id_sale GROUP BY w.name ORDER BY revenue DESC
```

{{query:K06 · Revenue by warehouse}}

###### K07 · Revenue by city

Groups revenue by the customer city.

Keywords: `enterprise`, `business`, `revenue`, `cities`

```sql
SELECT ci.name AS city, ROUND(SUM(sl.quantity * sl.unit_price * (1 - sl.discount_pct / 100.0)), 2) AS revenue FROM cities AS ci INNER JOIN customers AS c ON c.id_city = ci.id_city INNER JOIN sales AS s ON s.id_customer = c.id_customer INNER JOIN sale_lines AS sl ON sl.id_sale = s.id_sale GROUP BY ci.name ORDER BY revenue DESC, city LIMIT 15
```

{{query:K07 · Revenue by city}}

###### K08 · Revenue by country

Groups revenue by the customer country.

Keywords: `enterprise`, `business`, `revenue`, `countries`

```sql
SELECT co.name AS country, ROUND(SUM(sl.quantity * sl.unit_price * (1 - sl.discount_pct / 100.0)), 2) AS revenue FROM countries AS co INNER JOIN cities AS ci ON ci.id_country = co.id_country INNER JOIN customers AS c ON c.id_city = ci.id_city INNER JOIN sales AS s ON s.id_customer = c.id_customer INNER JOIN sale_lines AS sl ON sl.id_sale = s.id_sale GROUP BY co.name ORDER BY revenue DESC, country
```

{{query:K08 · Revenue by country}}

###### K09 · Revenue by month

Groups revenue by sale month.

Keywords: `enterprise`, `business`, `revenue`, `date`

```sql
SELECT SUBSTR(s.sale_date, 1, 7) AS month, ROUND(SUM(sl.quantity * sl.unit_price * (1 - sl.discount_pct / 100.0)), 2) AS revenue FROM sales AS s INNER JOIN sale_lines AS sl ON sl.id_sale = s.id_sale GROUP BY SUBSTR(s.sale_date, 1, 7) ORDER BY month
```

{{query:K09 · Revenue by month}}

###### K10 · Revenue by year

Groups revenue by sale year.

Keywords: `enterprise`, `business`, `revenue`, `date`

```sql
SELECT SUBSTR(s.sale_date, 1, 4) AS year, ROUND(SUM(sl.quantity * sl.unit_price * (1 - sl.discount_pct / 100.0)), 2) AS revenue FROM sales AS s INNER JOIN sale_lines AS sl ON sl.id_sale = s.id_sale GROUP BY SUBSTR(s.sale_date, 1, 4) ORDER BY year
```

{{query:K10 · Revenue by year}}

###### K11 · Revenue by sale status

Groups revenue by sale status.

Keywords: `enterprise`, `business`, `revenue`, `status`

```sql
SELECT s.status, ROUND(SUM(sl.quantity * sl.unit_price * (1 - sl.discount_pct / 100.0)), 2) AS revenue FROM sales AS s INNER JOIN sale_lines AS sl ON sl.id_sale = s.id_sale GROUP BY s.status ORDER BY revenue DESC, s.status
```

{{query:K11 · Revenue by sale status}}

###### K12 · Revenue by payment method

Groups revenue by payment method.

Keywords: `enterprise`, `business`, `revenue`, `payment_method`

```sql
SELECT s.payment_method, COUNT(*) AS sales, ROUND(SUM(sl.quantity * sl.unit_price * (1 - sl.discount_pct / 100.0)), 2) AS revenue FROM sales AS s INNER JOIN sale_lines AS sl ON sl.id_sale = s.id_sale GROUP BY s.payment_method ORDER BY revenue DESC, s.payment_method
```

{{query:K12 · Revenue by payment method}}

###### K13 · Average order value

Revenue divided by the number of sales.

Keywords: `enterprise`, `business`, `average`, `sales`

```sql
SELECT COUNT(DISTINCT s.id_sale) AS sales, ROUND(SUM(sl.quantity * sl.unit_price * (1 - sl.discount_pct / 100.0)), 2) AS revenue, ROUND(SUM(sl.quantity * sl.unit_price * (1 - sl.discount_pct / 100.0)) / COUNT(DISTINCT s.id_sale), 2) AS avg_sale FROM sales AS s INNER JOIN sale_lines AS sl ON sl.id_sale = s.id_sale
```

{{query:K13 · Average order value}}

###### K14 · Customer lifetime value

Revenue, orders and average order value per customer.

Keywords: `enterprise`, `business`, `customers`, `lifetime`

```sql
SELECT c.id_customer, c.name AS customer, COUNT(DISTINCT co.id_customer_order) AS orders, ROUND(SUM(sl.quantity * sl.unit_price * (1 - sl.discount_pct / 100.0)), 2) AS revenue FROM customers AS c LEFT JOIN customer_orders AS co ON co.id_customer = c.id_customer LEFT JOIN sales AS s ON s.id_customer = c.id_customer LEFT JOIN sale_lines AS sl ON sl.id_sale = s.id_sale GROUP BY c.id_customer, c.name ORDER BY revenue DESC, c.id_customer LIMIT 12
```

{{query:K14 · Customer lifetime value}}

###### K15 · Product unit margin

Difference between list price and standard cost.

Keywords: `enterprise`, `business`, `margin`, `products`

```sql
SELECT id_product, name AS product, unit_price, unit_cost, ROUND(unit_price - unit_cost, 2) AS margin FROM products ORDER BY margin DESC, id_product LIMIT 12
```

{{query:K15 · Product unit margin}}

###### K16 · Product margin percentage

Margin as a percentage of the list price.

Keywords: `enterprise`, `business`, `margin`, `percentage`

```sql
SELECT id_product, name AS product, ROUND((unit_price - unit_cost) * 100.0 / unit_price, 2) AS margin_pct FROM products ORDER BY margin_pct DESC, id_product LIMIT 12
```

{{query:K16 · Product margin percentage}}

###### K17 · Spend by supplier

Groups purchase spend by supplier.

Keywords: `enterprise`, `business`, `suppliers`, `spend`

```sql
SELECT s.name AS supplier, ROUND(SUM(pl.quantity * pl.unit_cost * (1 - pl.discount_pct / 100.0)), 2) AS spend FROM suppliers AS s INNER JOIN purchases AS pu ON pu.id_supplier = s.id_supplier INNER JOIN purchase_lines AS pl ON pl.id_purchase = pu.id_purchase GROUP BY s.name ORDER BY spend DESC, supplier LIMIT 12
```

{{query:K17 · Spend by supplier}}

###### K18 · Top suppliers by spend

Top five suppliers by purchase spend.

Keywords: `enterprise`, `business`, `top`, `suppliers`

```sql
SELECT s.id_supplier, s.name AS supplier, ROUND(SUM(pl.quantity * pl.unit_cost * (1 - pl.discount_pct / 100.0)), 2) AS spend FROM suppliers AS s INNER JOIN purchases AS pu ON pu.id_supplier = s.id_supplier INNER JOIN purchase_lines AS pl ON pl.id_purchase = pu.id_purchase GROUP BY s.id_supplier, s.name ORDER BY spend DESC, s.id_supplier LIMIT 5
```

{{query:K18 · Top suppliers by spend}}

###### K19 · Average supplier lead time

Average lead time from the supplier catalogue.

Keywords: `enterprise`, `business`, `suppliers`, `lead-time`

```sql
SELECT s.name AS supplier, COUNT(*) AS products, ROUND(AVG(sp.lead_time_days), 1) AS avg_lead FROM suppliers AS s INNER JOIN supplier_products AS sp ON sp.id_supplier = s.id_supplier GROUP BY s.name ORDER BY avg_lead, supplier LIMIT 12
```

{{query:K19 · Average supplier lead time}}

###### K20 · Inventory value by warehouse

Units on hand multiplied by the product list price.

Keywords: `enterprise`, `business`, `inventory`, `value`

```sql
SELECT w.name AS warehouse, SUM(i.quantity) AS units, ROUND(SUM(i.quantity * p.unit_price), 2) AS value FROM warehouses AS w LEFT JOIN inventory AS i ON i.id_warehouse = w.id_warehouse LEFT JOIN products AS p ON p.id_product = i.id_product GROUP BY w.name ORDER BY value DESC, warehouse
```

{{query:K20 · Inventory value by warehouse}}

###### K21 · Low stock ratio

Percentage of stock rows below their reorder level.

Keywords: `enterprise`, `business`, `inventory`, `low-stock`

```sql
SELECT COUNT(*) AS rows, SUM(CASE WHEN quantity < reorder_level THEN 1 ELSE 0 END) AS low_rows, ROUND(100.0 * SUM(CASE WHEN quantity < reorder_level THEN 1 ELSE 0 END) / COUNT(*), 2) AS low_pct FROM inventory
```

{{query:K21 · Low stock ratio}}

###### K22 · Out of stock products

Products whose total stock is zero.

Keywords: `enterprise`, `business`, `inventory`, `out-of-stock`

```sql
SELECT p.id_product, p.name AS product, COALESCE(SUM(i.quantity), 0) AS units FROM products AS p LEFT JOIN inventory AS i ON i.id_product = p.id_product GROUP BY p.id_product, p.name HAVING COALESCE(SUM(i.quantity), 0) = 0 ORDER BY p.id_product LIMIT 15
```

{{query:K22 · Out of stock products}}

###### K23 · Stock coverage

Stock units divided by the units sold.

Keywords: `enterprise`, `business`, `inventory`, `coverage`

```sql
SELECT p.id_product, p.name AS product, COALESCE(SUM(DISTINCT i.quantity), 0) AS stock, COALESCE(SUM(DISTINCT sl.quantity), 0) AS sold FROM products AS p LEFT JOIN inventory AS i ON i.id_product = p.id_product LEFT JOIN sale_lines AS sl ON sl.id_product = p.id_product GROUP BY p.id_product, p.name ORDER BY stock DESC, p.id_product LIMIT 12
```

{{query:K23 · Stock coverage}}

###### K24 · Customer credit usage

Revenue compared with the credit limit.

Keywords: `enterprise`, `business`, `customers`, `credit`

```sql
SELECT c.id_customer, c.name AS customer, c.credit_limit, ROUND(COALESCE(SUM(sl.quantity * sl.unit_price * (1 - sl.discount_pct / 100.0)), 0), 2) AS revenue, ROUND(100.0 * COALESCE(SUM(sl.quantity * sl.unit_price * (1 - sl.discount_pct / 100.0)), 0) / c.credit_limit, 2) AS usage_pct FROM customers AS c LEFT JOIN sales AS s ON s.id_customer = c.id_customer LEFT JOIN sale_lines AS sl ON sl.id_sale = s.id_sale GROUP BY c.id_customer, c.name, c.credit_limit HAVING c.credit_limit > 0 ORDER BY usage_pct DESC, c.id_customer LIMIT 12
```

{{query:K24 · Customer credit usage}}

###### K25 · Overdue invoices

Invoices whose status is overdue, with their due date.

Keywords: `enterprise`, `business`, `invoices`, `overdue`

```sql
SELECT i.id_invoice, i.invoice_number, c.name AS customer, i.due_date, i.status FROM invoices AS i INNER JOIN sales AS s ON s.id_sale = i.id_sale INNER JOIN customers AS c ON c.id_customer = s.id_customer WHERE i.status = 'overdue' ORDER BY i.due_date, i.id_invoice LIMIT 15
```

{{query:K25 · Overdue invoices}}

###### K26 · Invoice aging

Days between the due date and a fixed reference date.

Keywords: `enterprise`, `business`, `invoices`, `aging`

```sql
SELECT i.id_invoice, i.invoice_number, i.due_date, SUBSTR(i.due_date, 1, 4) AS year, CASE WHEN i.due_date < '2026-07-01' THEN 'before July 2026' ELSE 'from July 2026' END AS bucket FROM invoices AS i ORDER BY i.due_date, i.id_invoice LIMIT 15
```

{{query:K26 · Invoice aging}}

###### K27 · Payments against invoice totals

Compares the billed amount with the payments received.

Keywords: `enterprise`, `business`, `invoices`, `payments`

```sql
SELECT i.id_invoice, i.invoice_number, ROUND(SUM(sl.quantity * sl.unit_price * (1 - sl.discount_pct / 100.0)), 2) AS total, ROUND(COALESCE(SUM(pa.amount), 0), 2) AS paid FROM invoices AS i INNER JOIN invoice_lines AS il ON il.id_invoice = i.id_invoice INNER JOIN sale_lines AS sl ON sl.id_sale_line = il.id_sale_line LEFT JOIN payments AS pa ON pa.id_invoice = i.id_invoice GROUP BY i.id_invoice, i.invoice_number ORDER BY total DESC, i.id_invoice LIMIT 12
```

{{query:K27 · Payments against invoice totals}}

###### K28 · Late deliveries

Delivery notes later than the required date of their order.

Keywords: `enterprise`, `business`, `delivery`, `late`

```sql
SELECT dn.delivery_number, dn.delivery_date, co.required_date FROM delivery_notes AS dn INNER JOIN sales AS s ON s.id_sale = dn.id_sale INNER JOIN customer_orders AS co ON co.id_customer_order = s.id_customer_order WHERE dn.delivery_date > co.required_date ORDER BY dn.delivery_date DESC, dn.delivery_number LIMIT 15
```

{{query:K28 · Late deliveries}}

###### K29 · Order fulfillment

Ordered units compared with sold units per customer order.

Keywords: `enterprise`, `business`, `orders`, `fulfillment`

```sql
SELECT co.id_customer_order, co.order_number, SUM(col.quantity) AS ordered, COALESCE(SUM(sl.quantity), 0) AS sold FROM customer_orders AS co INNER JOIN customer_order_lines AS col ON col.id_customer_order = co.id_customer_order LEFT JOIN sales AS s ON s.id_customer_order = co.id_customer_order LEFT JOIN sale_lines AS sl ON sl.id_sale = s.id_sale AND sl.id_product = col.id_product GROUP BY co.id_customer_order, co.order_number ORDER BY co.id_customer_order LIMIT 12
```

{{query:K29 · Order fulfillment}}

###### K30 · Sales representative performance

Revenue and sales per sales representative.

Keywords: `enterprise`, `business`, `employees`, `sales`

```sql
SELECT e.name AS employee, COUNT(DISTINCT s.id_sale) AS sales, ROUND(SUM(sl.quantity * sl.unit_price * (1 - sl.discount_pct / 100.0)), 2) AS revenue FROM employees AS e LEFT JOIN sales AS s ON s.id_sales_rep = e.id_employee LEFT JOIN sale_lines AS sl ON sl.id_sale = s.id_sale GROUP BY e.name ORDER BY revenue DESC, employee
```

{{query:K30 · Sales representative performance}}

###### K31 · Basket pairs

Products that appear together in the same sale.

Keywords: `enterprise`, `business`, `basket`, `sales`

```sql
SELECT a.id_product AS first_product, b.id_product AS second_product, COUNT(*) AS sales FROM sale_lines AS a INNER JOIN sale_lines AS b ON b.id_sale = a.id_sale AND b.id_product > a.id_product GROUP BY a.id_product, b.id_product ORDER BY sales DESC, first_product, second_product LIMIT 10
```

{{query:K31 · Basket pairs}}

###### K32 · Monthly growth

Compares each month with the previous one using a self-join.

Keywords: `enterprise`, `business`, `growth`, `date`

```sql
SELECT month, sales, previous, ROUND((sales - previous) * 100.0 / previous, 2) AS growth_pct FROM (SELECT t.month, t.sales, (SELECT p.sales FROM (SELECT SUBSTR(sale_date, 1, 7) AS month, COUNT(*) AS sales FROM sales GROUP BY SUBSTR(sale_date, 1, 7)) AS p WHERE p.month < t.month ORDER BY p.month DESC LIMIT 1) AS previous FROM (SELECT SUBSTR(sale_date, 1, 7) AS month, COUNT(*) AS sales FROM sales GROUP BY SUBSTR(sale_date, 1, 7)) AS t) AS x ORDER BY month
```

{{query:K32 · Monthly growth}}

###### K33 · Revenue by segment

Revenue grouped by customer segment.

Keywords: `enterprise`, `business`, `revenue`, `segments`

```sql
SELECT c.segment, ROUND(SUM(sl.quantity * sl.unit_price * (1 - sl.discount_pct / 100.0)), 2) AS revenue FROM customers AS c INNER JOIN sales AS s ON s.id_customer = c.id_customer INNER JOIN sale_lines AS sl ON sl.id_sale = s.id_sale GROUP BY c.segment ORDER BY revenue DESC, segment
```

{{query:K33 · Revenue by segment}}

###### K34 · Credit by segment

Average and maximum credit limit per segment.

Keywords: `enterprise`, `business`, `customers`, `segments`

```sql
SELECT segment, COUNT(*) AS customers, ROUND(AVG(credit_limit), 2) AS avg_credit, MAX(credit_limit) AS max_credit FROM customers GROUP BY segment ORDER BY avg_credit DESC, segment
```

{{query:K34 · Credit by segment}}

###### K35 · Product line share

Each line's revenue as a percentage of the total.

Keywords: `enterprise`, `business`, `share`, `product_lines`

```sql
SELECT l.name AS line, ROUND(SUM(sl.quantity * sl.unit_price * (1 - sl.discount_pct / 100.0)), 2) AS revenue, ROUND(100.0 * SUM(sl.quantity * sl.unit_price * (1 - sl.discount_pct / 100.0)) / (SELECT SUM(quantity * unit_price * (1 - discount_pct / 100.0)) FROM sale_lines), 2) AS share_pct FROM product_lines AS l INNER JOIN products AS p ON p.id_line = l.id_line INNER JOIN sale_lines AS sl ON sl.id_product = p.id_product GROUP BY l.name ORDER BY revenue DESC, line
```

{{query:K35 · Product line share}}

###### K36 · Warehouse utilization

Stock units compared with warehouse capacity.

Keywords: `enterprise`, `business`, `warehouses`, `utilization`

```sql
SELECT w.name AS warehouse, w.capacity, COALESCE(SUM(i.quantity), 0) AS units, ROUND(100.0 * COALESCE(SUM(i.quantity), 0) / w.capacity, 2) AS utilization_pct FROM warehouses AS w LEFT JOIN inventory AS i ON i.id_warehouse = w.id_warehouse GROUP BY w.name, w.capacity ORDER BY utilization_pct DESC, warehouse
```

{{query:K36 · Warehouse utilization}}

###### K37 · Cancelled sales rate

Percentage of sales with cancelled status.

Keywords: `enterprise`, `business`, `sales`, `cancelled`

```sql
SELECT COUNT(*) AS sales, SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled, ROUND(100.0 * SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) / COUNT(*), 2) AS cancelled_pct FROM sales
```

{{query:K37 · Cancelled sales rate}}

###### K38 · Refunded sales rate

Percentage of sales with refunded status.

Keywords: `enterprise`, `business`, `sales`, `refunded`

```sql
SELECT COUNT(*) AS sales, SUM(CASE WHEN status = 'refunded' THEN 1 ELSE 0 END) AS refunded, ROUND(100.0 * SUM(CASE WHEN status = 'refunded' THEN 1 ELSE 0 END) / COUNT(*), 2) AS refunded_pct FROM sales
```

{{query:K38 · Refunded sales rate}}

###### K39 · Discount bands

Sale line count and revenue by discount band.

Keywords: `enterprise`, `business`, `discount`, `bands`

```sql
SELECT CASE WHEN discount_pct = 0 THEN 'none' WHEN discount_pct <= 5 THEN 'low' WHEN discount_pct <= 10 THEN 'medium' ELSE 'high' END AS band, COUNT(*) AS lines, ROUND(SUM(quantity * unit_price * (1 - discount_pct / 100.0)), 2) AS revenue FROM sale_lines GROUP BY CASE WHEN discount_pct = 0 THEN 'none' WHEN discount_pct <= 5 THEN 'low' WHEN discount_pct <= 10 THEN 'medium' ELSE 'high' END ORDER BY band
```

{{query:K39 · Discount bands}}

###### K40 · Tax collected

Tax amount grouped by tax rate.

Keywords: `enterprise`, `business`, `tax`, `sales`

```sql
SELECT tax_rate, COUNT(*) AS lines, ROUND(SUM(quantity * unit_price * (1 - discount_pct / 100.0)), 2) AS base, ROUND(SUM(quantity * unit_price * (1 - discount_pct / 100.0) * tax_rate / 100.0), 2) AS tax FROM sale_lines GROUP BY tax_rate ORDER BY tax_rate
```

{{query:K40 · Tax collected}}

###### K41 · Average discount by line

Average sale discount per product line.

Keywords: `enterprise`, `business`, `discount`, `product_lines`

```sql
SELECT l.name AS line, ROUND(AVG(sl.discount_pct), 2) AS avg_discount, COUNT(*) AS lines FROM product_lines AS l INNER JOIN products AS p ON p.id_line = l.id_line INNER JOIN sale_lines AS sl ON sl.id_product = p.id_product GROUP BY l.name ORDER BY avg_discount DESC
```

{{query:K41 · Average discount by line}}

###### K42 · Customers by margin

Revenue minus standard cost per customer.

Keywords: `enterprise`, `business`, `customers`, `margin`

```sql
SELECT c.name AS customer, ROUND(SUM(sl.quantity * (sl.unit_price * (1 - sl.discount_pct / 100.0) - p.unit_cost)), 2) AS margin FROM customers AS c INNER JOIN sales AS s ON s.id_customer = c.id_customer INNER JOIN sale_lines AS sl ON sl.id_sale = s.id_sale INNER JOIN products AS p ON p.id_product = sl.id_product GROUP BY c.name ORDER BY margin DESC, customer LIMIT 10
```

{{query:K42 · Customers by margin}}

###### K43 · Monthly order count

Customer orders grouped by month.

Keywords: `enterprise`, `business`, `orders`, `date`

```sql
SELECT SUBSTR(order_date, 1, 7) AS month, COUNT(*) AS orders, COUNT(DISTINCT id_customer) AS customers FROM customer_orders GROUP BY SUBSTR(order_date, 1, 7) ORDER BY month
```

{{query:K43 · Monthly order count}}

###### K44 · Supplier lead time and spend

Average lead time compared with purchase spend.

Keywords: `enterprise`, `business`, `suppliers`, `lead-time`

```sql
SELECT s.name AS supplier, ROUND(AVG(sp.lead_time_days), 1) AS avg_lead, ROUND(COALESCE(SUM(pl.quantity * pl.unit_cost * (1 - pl.discount_pct / 100.0)), 0), 2) AS spend FROM suppliers AS s LEFT JOIN supplier_products AS sp ON sp.id_supplier = s.id_supplier LEFT JOIN purchases AS pu ON pu.id_supplier = s.id_supplier LEFT JOIN purchase_lines AS pl ON pl.id_purchase = pu.id_purchase GROUP BY s.name ORDER BY spend DESC, supplier LIMIT 12
```

{{query:K44 · Supplier lead time and spend}}

###### K45 · Product price and sales

Compares unit price with units sold.

Keywords: `enterprise`, `business`, `products`, `price`

```sql
SELECT p.name AS product, p.unit_price, COALESCE(SUM(sl.quantity), 0) AS units FROM products AS p LEFT JOIN sale_lines AS sl ON sl.id_product = p.id_product GROUP BY p.name, p.unit_price ORDER BY units DESC, p.name LIMIT 12
```

{{query:K45 · Product price and sales}}

###### K46 · Daily sales

Sales count per day.

Keywords: `enterprise`, `business`, `sales`, `date`

```sql
SELECT sale_date, COUNT(*) AS sales FROM sales GROUP BY sale_date ORDER BY sale_date DESC LIMIT 15
```

{{query:K46 · Daily sales}}

###### K47 · Best month

The month with the highest revenue.

Keywords: `enterprise`, `business`, `date`, `top`

```sql
SELECT SUBSTR(s.sale_date, 1, 7) AS month, ROUND(SUM(sl.quantity * sl.unit_price * (1 - sl.discount_pct / 100.0)), 2) AS revenue FROM sales AS s INNER JOIN sale_lines AS sl ON sl.id_sale = s.id_sale GROUP BY SUBSTR(s.sale_date, 1, 7) ORDER BY revenue DESC, month LIMIT 1
```

{{query:K47 · Best month}}

###### K48 · Worst month

The month with the lowest revenue.

Keywords: `enterprise`, `business`, `date`, `bottom`

```sql
SELECT SUBSTR(s.sale_date, 1, 7) AS month, ROUND(SUM(sl.quantity * sl.unit_price * (1 - sl.discount_pct / 100.0)), 2) AS revenue FROM sales AS s INNER JOIN sale_lines AS sl ON sl.id_sale = s.id_sale GROUP BY SUBSTR(s.sale_date, 1, 7) ORDER BY revenue ASC, month LIMIT 1
```

{{query:K48 · Worst month}}

###### K49 · Customers by city

Customer count by city.

Keywords: `enterprise`, `business`, `customers`, `cities`

```sql
SELECT ci.name AS city, COUNT(*) AS customers FROM customers AS c INNER JOIN cities AS ci ON ci.id_city = c.id_city GROUP BY ci.name ORDER BY customers DESC, city LIMIT 15
```

{{query:K49 · Customers by city}}

###### K50 · Supplier concentration

Each supplier's spend as a percentage of total purchases.

Keywords: `enterprise`, `business`, `suppliers`, `share`

```sql
SELECT s.name AS supplier, ROUND(SUM(pl.quantity * pl.unit_cost * (1 - pl.discount_pct / 100.0)), 2) AS spend, ROUND(100.0 * SUM(pl.quantity * pl.unit_cost * (1 - pl.discount_pct / 100.0)) / (SELECT SUM(quantity * unit_cost * (1 - discount_pct / 100.0)) FROM purchase_lines), 2) AS share_pct FROM suppliers AS s INNER JOIN purchases AS pu ON pu.id_supplier = s.id_supplier INNER JOIN purchase_lines AS pl ON pl.id_purchase = pu.id_purchase GROUP BY s.name ORDER BY spend DESC, supplier LIMIT 12
```

{{query:K50 · Supplier concentration}}

###### K51 · Sales billed to another customer

Sales whose billed customer differs from the customer of the source order.

Keywords: `enterprise`, `business`, `sales`, `customer`, `group-billing`

```sql
SELECT s.id_sale, s.sale_number, co.order_number, oc.name AS order_customer, sc.name AS sale_customer FROM sales AS s INNER JOIN customer_orders AS co ON co.id_customer_order = s.id_customer_order INNER JOIN customers AS oc ON oc.id_customer = co.id_customer INNER JOIN customers AS sc ON sc.id_customer = s.id_customer WHERE co.id_customer <> s.id_customer ORDER BY s.id_sale LIMIT 10
```

{{query:K51 · Sales billed to another customer}}

###### K52 · Sales fulfilled from another warehouse

Sales whose fulfilling warehouse differs from the warehouse of the source order.

Keywords: `enterprise`, `business`, `sales`, `warehouse`, `fulfillment`

```sql
SELECT s.id_sale, s.sale_number, co.order_number, ow.name AS order_warehouse, sw.name AS sale_warehouse FROM sales AS s INNER JOIN customer_orders AS co ON co.id_customer_order = s.id_customer_order INNER JOIN warehouses AS ow ON ow.id_warehouse = co.id_warehouse INNER JOIN warehouses AS sw ON sw.id_warehouse = s.id_warehouse WHERE co.id_warehouse <> s.id_warehouse ORDER BY s.id_sale LIMIT 10
```

{{query:K52 · Sales fulfilled from another warehouse}}

###### K53 · Purchases received elsewhere

Purchases whose receiving warehouse differs from the warehouse of the source order.

Keywords: `enterprise`, `business`, `purchases`, `warehouse`, `reception`

```sql
SELECT pu.id_purchase, pu.purchase_number, so.order_number, ow.name AS order_warehouse, pw.name AS purchase_warehouse FROM purchases AS pu INNER JOIN supplier_orders AS so ON so.id_supplier_order = pu.id_supplier_order INNER JOIN warehouses AS ow ON ow.id_warehouse = so.id_warehouse INNER JOIN warehouses AS pw ON pw.id_warehouse = pu.id_warehouse WHERE so.id_warehouse <> pu.id_warehouse ORDER BY pu.id_purchase LIMIT 10
```

{{query:K53 · Purchases received elsewhere}}

### Integrity and quality

#### Controls

##### J · Integrity checks

###### J01 · Cities with an unknown country

Counts cities whose country does not exist.

Keywords: `enterprise`, `integrity`, `orphan`, `cities`

```sql
SELECT COUNT(*) AS orphans FROM cities AS c LEFT JOIN countries AS co ON co.id_country = c.id_country WHERE co.id_country IS NULL
```

{{query:J01 · Cities with an unknown country}}

###### J02 · Products with an unknown line

Counts products whose line does not exist.

Keywords: `enterprise`, `integrity`, `orphan`, `products`

```sql
SELECT COUNT(*) AS orphans FROM products AS p LEFT JOIN product_lines AS l ON l.id_line = p.id_line WHERE l.id_line IS NULL
```

{{query:J02 · Products with an unknown line}}

###### J03 · Suppliers with an unknown city

Counts suppliers whose city does not exist.

Keywords: `enterprise`, `integrity`, `orphan`, `suppliers`

```sql
SELECT COUNT(*) AS orphans FROM suppliers AS s LEFT JOIN cities AS c ON c.id_city = s.id_city WHERE c.id_city IS NULL
```

{{query:J03 · Suppliers with an unknown city}}

###### J04 · Customers with an unknown city

Counts customers whose city does not exist.

Keywords: `enterprise`, `integrity`, `orphan`, `customers`

```sql
SELECT COUNT(*) AS orphans FROM customers AS c LEFT JOIN cities AS ci ON ci.id_city = c.id_city WHERE ci.id_city IS NULL
```

{{query:J04 · Customers with an unknown city}}

###### J05 · Warehouses with an unknown manager

Counts warehouses whose manager does not exist.

Keywords: `enterprise`, `integrity`, `orphan`, `warehouses`

```sql
SELECT COUNT(*) AS orphans FROM warehouses AS w LEFT JOIN employees AS e ON e.id_employee = w.id_manager WHERE e.id_employee IS NULL
```

{{query:J05 · Warehouses with an unknown manager}}

###### J06 · Supplier links with an unknown side

Counts supplier_product rows whose supplier or product is missing.

Keywords: `enterprise`, `integrity`, `orphan`, `supplier_products`

```sql
SELECT COUNT(*) AS orphans FROM supplier_products AS sp LEFT JOIN suppliers AS s ON s.id_supplier = sp.id_supplier LEFT JOIN products AS p ON p.id_product = sp.id_product WHERE s.id_supplier IS NULL OR p.id_product IS NULL
```

{{query:J06 · Supplier links with an unknown side}}

###### J07 · Inventory with an unknown side

Counts inventory rows whose warehouse or product is missing.

Keywords: `enterprise`, `integrity`, `orphan`, `inventory`

```sql
SELECT COUNT(*) AS orphans FROM inventory AS i LEFT JOIN warehouses AS w ON w.id_warehouse = i.id_warehouse LEFT JOIN products AS p ON p.id_product = i.id_product WHERE w.id_warehouse IS NULL OR p.id_product IS NULL
```

{{query:J07 · Inventory with an unknown side}}

###### J08 · Purchase orders with an unknown supplier

Counts supplier_orders whose supplier or warehouse is missing.

Keywords: `enterprise`, `integrity`, `orphan`, `supplier_orders`

```sql
SELECT COUNT(*) AS orphans FROM supplier_orders AS so LEFT JOIN suppliers AS s ON s.id_supplier = so.id_supplier LEFT JOIN warehouses AS w ON w.id_warehouse = so.id_warehouse WHERE s.id_supplier IS NULL OR w.id_warehouse IS NULL
```

{{query:J08 · Purchase orders with an unknown supplier}}

###### J09 · Purchase order lines with an unknown side

Counts supplier_order_lines whose header or product is missing.

Keywords: `enterprise`, `integrity`, `orphan`, `supplier_order_lines`

```sql
SELECT COUNT(*) AS orphans FROM supplier_order_lines AS sol LEFT JOIN supplier_orders AS so ON so.id_supplier_order = sol.id_supplier_order LEFT JOIN products AS p ON p.id_product = sol.id_product WHERE so.id_supplier_order IS NULL OR p.id_product IS NULL
```

{{query:J09 · Purchase order lines with an unknown side}}

###### J10 · Purchases with an unknown side

Counts purchases whose supplier or warehouse is missing.

Keywords: `enterprise`, `integrity`, `orphan`, `purchases`

```sql
SELECT COUNT(*) AS orphans FROM purchases AS pu LEFT JOIN suppliers AS s ON s.id_supplier = pu.id_supplier LEFT JOIN warehouses AS w ON w.id_warehouse = pu.id_warehouse WHERE s.id_supplier IS NULL OR w.id_warehouse IS NULL
```

{{query:J10 · Purchases with an unknown side}}

###### J11 · Purchase lines with an unknown side

Counts purchase_lines whose header or product is missing.

Keywords: `enterprise`, `integrity`, `orphan`, `purchase_lines`

```sql
SELECT COUNT(*) AS orphans FROM purchase_lines AS pl LEFT JOIN purchases AS pu ON pu.id_purchase = pl.id_purchase LEFT JOIN products AS p ON p.id_product = pl.id_product WHERE pu.id_purchase IS NULL OR p.id_product IS NULL
```

{{query:J11 · Purchase lines with an unknown side}}

###### J12 · Customer orders with an unknown side

Counts customer_orders whose customer or warehouse is missing.

Keywords: `enterprise`, `integrity`, `orphan`, `customer_orders`

```sql
SELECT COUNT(*) AS orphans FROM customer_orders AS co LEFT JOIN customers AS c ON c.id_customer = co.id_customer LEFT JOIN warehouses AS w ON w.id_warehouse = co.id_warehouse WHERE c.id_customer IS NULL OR w.id_warehouse IS NULL
```

{{query:J12 · Customer orders with an unknown side}}

###### J13 · Customer order lines with an unknown side

Counts customer_order_lines whose header or product is missing.

Keywords: `enterprise`, `integrity`, `orphan`, `customer_order_lines`

```sql
SELECT COUNT(*) AS orphans FROM customer_order_lines AS col LEFT JOIN customer_orders AS co ON co.id_customer_order = col.id_customer_order LEFT JOIN products AS p ON p.id_product = col.id_product WHERE co.id_customer_order IS NULL OR p.id_product IS NULL
```

{{query:J13 · Customer order lines with an unknown side}}

###### J14 · Sales with an unknown side

Counts sales whose customer or warehouse is missing.

Keywords: `enterprise`, `integrity`, `orphan`, `sales`

```sql
SELECT COUNT(*) AS orphans FROM sales AS s LEFT JOIN customers AS c ON c.id_customer = s.id_customer LEFT JOIN warehouses AS w ON w.id_warehouse = s.id_warehouse WHERE c.id_customer IS NULL OR w.id_warehouse IS NULL
```

{{query:J14 · Sales with an unknown side}}

###### J15 · Sale lines with an unknown side

Counts sale_lines whose sale or product is missing.

Keywords: `enterprise`, `integrity`, `orphan`, `sale_lines`

```sql
SELECT COUNT(*) AS orphans FROM sale_lines AS sl LEFT JOIN sales AS s ON s.id_sale = sl.id_sale LEFT JOIN products AS p ON p.id_product = sl.id_product WHERE s.id_sale IS NULL OR p.id_product IS NULL
```

{{query:J15 · Sale lines with an unknown side}}

###### J16 · Invoices with an unknown side

Counts invoices whose sale or customer is missing.

Keywords: `enterprise`, `integrity`, `orphan`, `invoices`

```sql
SELECT COUNT(*) AS orphans FROM invoices AS i LEFT JOIN sales AS s ON s.id_sale = i.id_sale WHERE s.id_sale IS NULL
```

{{query:J16 · Invoices with an unknown side}}

###### J17 · Invoice lines with an unknown side

Counts invoice_lines whose invoice or sale line is missing.

Keywords: `enterprise`, `integrity`, `orphan`, `invoice_lines`

```sql
SELECT COUNT(*) AS orphans FROM invoice_lines AS il LEFT JOIN invoices AS i ON i.id_invoice = il.id_invoice LEFT JOIN sale_lines AS sl ON sl.id_sale_line = il.id_sale_line WHERE i.id_invoice IS NULL OR sl.id_sale_line IS NULL
```

{{query:J17 · Invoice lines with an unknown side}}

###### J18 · Delivery notes with an unknown side

Counts delivery_notes whose sale or customer is missing.

Keywords: `enterprise`, `integrity`, `orphan`, `delivery_notes`

```sql
SELECT COUNT(*) AS orphans FROM delivery_notes AS dn LEFT JOIN sales AS s ON s.id_sale = dn.id_sale WHERE s.id_sale IS NULL
```

{{query:J18 · Delivery notes with an unknown side}}

###### J19 · Delivery lines with an unknown side

Counts delivery_note_lines whose delivery note or sale line is missing.

Keywords: `enterprise`, `integrity`, `orphan`, `delivery_note_lines`

```sql
SELECT COUNT(*) AS orphans FROM delivery_note_lines AS dnl LEFT JOIN delivery_notes AS dn ON dn.id_delivery_note = dnl.id_delivery_note LEFT JOIN sale_lines AS sl ON sl.id_sale_line = dnl.id_sale_line WHERE dn.id_delivery_note IS NULL OR sl.id_sale_line IS NULL
```

{{query:J19 · Delivery lines with an unknown side}}

###### J20 · Payments with an unknown invoice

Counts payments whose invoice is missing.

Keywords: `enterprise`, `integrity`, `orphan`, `payments`

```sql
SELECT COUNT(*) AS orphans FROM payments AS p LEFT JOIN invoices AS i ON i.id_invoice = p.id_invoice WHERE i.id_invoice IS NULL
```

{{query:J20 · Payments with an unknown invoice}}

###### J21 · Duplicated SKUs

Lists product SKUs used more than once.

Keywords: `enterprise`, `integrity`, `duplicates`, `products`

```sql
SELECT sku, COUNT(*) AS n FROM products GROUP BY sku HAVING COUNT(*) > 1 ORDER BY sku
```

{{query:J21 · Duplicated SKUs}}

###### J22 · Duplicated supplier tax identifiers

Lists supplier tax identifiers used more than once.

Keywords: `enterprise`, `integrity`, `duplicates`, `suppliers`

```sql
SELECT tax_id, COUNT(*) AS n FROM suppliers GROUP BY tax_id HAVING COUNT(*) > 1 ORDER BY tax_id
```

{{query:J22 · Duplicated supplier tax identifiers}}

###### J23 · Duplicated customer tax identifiers

Lists customer tax identifiers used more than once.

Keywords: `enterprise`, `integrity`, `duplicates`, `customers`

```sql
SELECT tax_id, COUNT(*) AS n FROM customers GROUP BY tax_id HAVING COUNT(*) > 1 ORDER BY tax_id
```

{{query:J23 · Duplicated customer tax identifiers}}

###### J24 · Duplicated order numbers

Lists customer order numbers used more than once.

Keywords: `enterprise`, `integrity`, `duplicates`, `customer_orders`

```sql
SELECT order_number, COUNT(*) AS n FROM customer_orders GROUP BY order_number HAVING COUNT(*) > 1 ORDER BY order_number
```

{{query:J24 · Duplicated order numbers}}

###### J25 · Negative stock

Counts inventory rows with a negative quantity.

Keywords: `enterprise`, `integrity`, `inventory`, `negative`

```sql
SELECT COUNT(*) AS bad_rows FROM inventory WHERE quantity < 0
```

{{query:J25 · Negative stock}}

###### J26 · Required names are present

Counts products, suppliers and customers with an empty name.

Keywords: `enterprise`, `integrity`, `null`, `required`

```sql
SELECT (SELECT COUNT(*) FROM products WHERE name IS NULL OR TRIM(name) = '') + (SELECT COUNT(*) FROM suppliers WHERE name IS NULL OR TRIM(name) = '') + (SELECT COUNT(*) FROM customers WHERE name IS NULL OR TRIM(name) = '') AS bad_rows
```

{{query:J26 · Required names are present}}

###### J27 · Receipt before purchase

Counts purchases received before their purchase date.

Keywords: `enterprise`, `integrity`, `dates`, `purchases`

```sql
SELECT COUNT(*) AS bad_rows FROM purchases WHERE receipt_date IS NOT NULL AND receipt_date < purchase_date
```

{{query:J27 · Receipt before purchase}}

###### J28 · Invoice due before issue

Counts invoices whose due date is before the invoice date.

Keywords: `enterprise`, `integrity`, `dates`, `invoices`

```sql
SELECT COUNT(*) AS bad_rows FROM invoices WHERE due_date < invoice_date
```

{{query:J28 · Invoice due before issue}}

###### J29 · Delivery before sale

Counts deliveries whose delivery date is before the sale date.

Keywords: `enterprise`, `integrity`, `dates`, `delivery`

```sql
SELECT COUNT(*) AS bad_rows FROM delivery_notes AS dn INNER JOIN sales AS s ON s.id_sale = dn.id_sale WHERE dn.delivery_date < s.sale_date
```

{{query:J29 · Delivery before sale}}

###### J30 · Delivered more than sold

Counts delivery lines with more delivered units than sold.

Keywords: `enterprise`, `integrity`, `delivery`, `quantity`

```sql
SELECT COUNT(*) AS bad_rows FROM delivery_note_lines AS dnl INNER JOIN sale_lines AS sl ON sl.id_sale_line = dnl.id_sale_line WHERE dnl.quantity_delivered > sl.quantity
```

{{query:J30 · Delivered more than sold}}

###### J31 · Payments above invoice total

Counts invoices whose payments exceed the billed amount.

Keywords: `enterprise`, `integrity`, `payments`, `invoices`

```sql
SELECT COUNT(*) AS bad_rows FROM (SELECT i.id_invoice, SUM(sl.quantity * sl.unit_price * (1 - sl.discount_pct / 100.0)) AS total, SUM(pa.amount) AS paid FROM invoices AS i INNER JOIN invoice_lines AS il ON il.id_invoice = i.id_invoice INNER JOIN sale_lines AS sl ON sl.id_sale_line = il.id_sale_line LEFT JOIN payments AS pa ON pa.id_invoice = i.id_invoice GROUP BY i.id_invoice) AS t WHERE paid > total + 0.01
```

{{query:J31 · Payments above invoice total}}

###### J32 · Invoice line from another sale

Counts invoice lines whose sale line does not belong to the invoice sale.

Keywords: `enterprise`, `integrity`, `invoices`, `sale_lines`

```sql
SELECT COUNT(*) AS bad_rows FROM invoice_lines AS il INNER JOIN invoices AS i ON i.id_invoice = il.id_invoice INNER JOIN sale_lines AS sl ON sl.id_sale_line = il.id_sale_line WHERE sl.id_sale <> i.id_sale
```

{{query:J32 · Invoice line from another sale}}

###### J33 · Inactive products sold

Lists inactive products that appear in a sale line.

Keywords: `enterprise`, `integrity`, `products`, `sales`

```sql
SELECT DISTINCT p.id_product, p.name FROM products AS p INNER JOIN sale_lines AS sl ON sl.id_product = p.id_product WHERE p.is_active = false ORDER BY p.id_product
```

{{query:J33 · Inactive products sold}}

###### J34 · Inactive suppliers purchased

Lists inactive suppliers with purchases.

Keywords: `enterprise`, `integrity`, `suppliers`, `purchases`

```sql
SELECT DISTINCT s.id_supplier, s.name FROM suppliers AS s INNER JOIN purchases AS p ON p.id_supplier = s.id_supplier WHERE s.is_active = false ORDER BY s.id_supplier
```

{{query:J34 · Inactive suppliers purchased}}

###### J35 · Inactive customers with orders

Lists inactive customers with customer orders.

Keywords: `enterprise`, `integrity`, `customers`, `customer_orders`

```sql
SELECT DISTINCT c.id_customer, c.name FROM customers AS c INNER JOIN customer_orders AS co ON co.id_customer = c.id_customer WHERE c.is_active = false ORDER BY c.id_customer
```

{{query:J35 · Inactive customers with orders}}

###### J36 · Sales without invoice

Counts sales that have no invoice.

Keywords: `enterprise`, `integrity`, `sales`, `invoices`

```sql
SELECT COUNT(*) AS sales_without_invoice FROM sales AS s LEFT JOIN invoices AS i ON i.id_sale = s.id_sale WHERE i.id_invoice IS NULL
```

{{query:J36 · Sales without invoice}}

###### J37 · Invoices without payments

Counts invoices that have no payment.

Keywords: `enterprise`, `integrity`, `invoices`, `payments`

```sql
SELECT COUNT(*) AS invoices_without_payment FROM invoices AS i LEFT JOIN payments AS p ON p.id_invoice = i.id_invoice WHERE p.id_payment IS NULL
```

{{query:J37 · Invoices without payments}}

###### J38 · Inventory without a count date

Counts inventory rows with no last count date.

Keywords: `enterprise`, `integrity`, `inventory`, `null`

```sql
SELECT COUNT(*) AS without_date FROM inventory WHERE last_count_date IS NULL
```

{{query:J38 · Inventory without a count date}}

###### J39 · Products without supplier

Lists products with no supplier-product link.

Keywords: `enterprise`, `integrity`, `products`, `supplier_products`

```sql
SELECT p.id_product, p.name FROM products AS p LEFT JOIN supplier_products AS sp ON sp.id_product = p.id_product WHERE sp.id_supplier_product IS NULL ORDER BY p.id_product
```

{{query:J39 · Products without supplier}}

###### J40 · Suppliers without catalogue

Lists suppliers with no supplier-product link.

Keywords: `enterprise`, `integrity`, `suppliers`, `supplier_products`

```sql
SELECT s.id_supplier, s.name FROM suppliers AS s LEFT JOIN supplier_products AS sp ON sp.id_supplier = s.id_supplier WHERE sp.id_supplier_product IS NULL ORDER BY s.id_supplier
```

{{query:J40 · Suppliers without catalogue}}

###### J41 · Required date before order

Counts customer orders whose required date is before the order date.

Keywords: `enterprise`, `integrity`, `dates`, `customer_orders`

```sql
SELECT COUNT(*) AS bad_rows FROM customer_orders WHERE required_date < order_date
```

{{query:J41 · Required date before order}}

###### J42 · Expected date before order

Counts supplier orders whose expected date is before the order date.

Keywords: `enterprise`, `integrity`, `dates`, `supplier_orders`

```sql
SELECT COUNT(*) AS bad_rows FROM supplier_orders WHERE expected_date < order_date
```

{{query:J42 · Expected date before order}}

###### J43 · Tax rates outside 0 to 21

Counts purchase and sale lines with an invalid tax rate.

Keywords: `enterprise`, `integrity`, `tax`, `range`

```sql
SELECT (SELECT COUNT(*) FROM purchase_lines WHERE tax_rate < 0 OR tax_rate > 21) + (SELECT COUNT(*) FROM sale_lines WHERE tax_rate < 0 OR tax_rate > 21) AS bad_rows
```

{{query:J43 · Tax rates outside 0 to 21}}

###### J44 · Discounts outside 0 to 100

Counts order and sale lines with an invalid discount.

Keywords: `enterprise`, `integrity`, `discount`, `range`

```sql
SELECT (SELECT COUNT(*) FROM customer_order_lines WHERE discount_pct < 0 OR discount_pct > 100) + (SELECT COUNT(*) FROM sale_lines WHERE discount_pct < 0 OR discount_pct > 100) AS bad_rows
```

{{query:J44 · Discounts outside 0 to 100}}

###### J45 · Inventory below reorder level

Lists stock rows below their reorder level.

Keywords: `enterprise`, `integrity`, `inventory`, `low-stock`

```sql
SELECT i.id_inventory, i.id_warehouse, i.id_product, i.quantity, i.reorder_level FROM inventory AS i WHERE i.quantity < i.reorder_level ORDER BY i.quantity, i.id_inventory LIMIT 15
```

{{query:J45 · Inventory below reorder level}}

###### J46 · Row count summary

One row with the row count of every table, built with scalar subqueries.

Keywords: `enterprise`, `integrity`, `count`, `summary`

```sql
SELECT (SELECT COUNT(*) FROM countries) AS countries, (SELECT COUNT(*) FROM cities) AS cities, (SELECT COUNT(*) FROM product_lines) AS product_lines, (SELECT COUNT(*) FROM products) AS products, (SELECT COUNT(*) FROM suppliers) AS suppliers, (SELECT COUNT(*) FROM customers) AS customers, (SELECT COUNT(*) FROM warehouses) AS warehouses, (SELECT COUNT(*) FROM employees) AS employees, (SELECT COUNT(*) FROM supplier_products) AS supplier_products, (SELECT COUNT(*) FROM inventory) AS inventory, (SELECT COUNT(*) FROM supplier_orders) AS supplier_orders, (SELECT COUNT(*) FROM supplier_order_lines) AS supplier_order_lines, (SELECT COUNT(*) FROM purchases) AS purchases, (SELECT COUNT(*) FROM purchase_lines) AS purchase_lines, (SELECT COUNT(*) FROM customer_orders) AS customer_orders, (SELECT COUNT(*) FROM customer_order_lines) AS customer_order_lines, (SELECT COUNT(*) FROM sales) AS sales, (SELECT COUNT(*) FROM sale_lines) AS sale_lines, (SELECT COUNT(*) FROM invoices) AS invoices, (SELECT COUNT(*) FROM invoice_lines) AS invoice_lines, (SELECT COUNT(*) FROM delivery_notes) AS delivery_notes, (SELECT COUNT(*) FROM delivery_note_lines) AS delivery_note_lines, (SELECT COUNT(*) FROM payments) AS payments
```

{{query:J46 · Row count summary}}

### G · Views and queries as tables

#### G01 · Product revenue by line

A saved query that groups products and revenue by line.

Keywords: `enterprise`, `views`, `query-as-table`, `aggregation`, `revenue`

```sql
SELECT l.id_line, l.name AS line, COUNT(DISTINCT p.id_product) AS products, ROUND(COALESCE(SUM(sl.quantity * sl.unit_price * (1 - sl.discount_pct / 100.0)), 0), 2) AS revenue FROM product_lines AS l LEFT JOIN products AS p ON p.id_line = l.id_line LEFT JOIN sale_lines AS sl ON sl.id_product = p.id_product GROUP BY l.id_line, l.name ORDER BY l.id_line
```

{{query:G01 · Product revenue by line}}

#### G02 · Product sales summary

A per-product view with units and revenue.

Keywords: `enterprise`, `views`, `query-as-table`, `products`, `revenue`

```sql
SELECT p.id_product, p.name AS product, COALESCE(SUM(sl.quantity), 0) AS units, ROUND(COALESCE(SUM(sl.quantity * sl.unit_price * (1 - sl.discount_pct / 100.0)), 0), 2) AS revenue FROM products AS p LEFT JOIN sale_lines AS sl ON sl.id_product = p.id_product GROUP BY p.id_product, p.name ORDER BY p.id_product
```

{{query:G02 · Product sales summary}}

#### G03 · Top lines by revenue

An outer query reads G01 and orders by revenue.

Keywords: `enterprise`, `views`, `query-as-table`, `order`

```sql
SELECT line, products, revenue FROM [G01 · Product revenue by line] AS v ORDER BY revenue DESC, line LIMIT 6
```

{{query:G03 · Top lines by revenue}}

#### G04 · View of a view

A query reads G03, which itself reads G01.

Keywords: `enterprise`, `views`, `view-of-view`

```sql
SELECT line, revenue FROM [G03 · Top lines by revenue] AS t WHERE revenue > 1000 ORDER BY revenue DESC
```

{{query:G04 · View of a view}}

#### G05 · Top five products by revenue

A limited view of product sales.

Keywords: `enterprise`, `views`, `limit`, `products`

```sql
SELECT product, units, revenue FROM [G02 · Product sales summary] AS p ORDER BY revenue DESC, product LIMIT 5
```

{{query:G05 · Top five products by revenue}}

#### G06 · Read a limited view

The outer query sees the LIMIT already applied.

Keywords: `enterprise`, `views`, `limit`, `materialized`

```sql
SELECT * FROM [G05 · Top five products by revenue] AS t ORDER BY revenue DESC
```

{{query:G06 · Read a limited view}}

#### G07 · Double aggregation over a view

The result of G01 is aggregated again.

Keywords: `enterprise`, `views`, `double-aggregation`, `sum`

```sql
SELECT COUNT(*) AS lines, SUM(products) AS products, ROUND(SUM(revenue), 2) AS revenue FROM [G01 · Product revenue by line] AS v
```

{{query:G07 · Double aggregation over a view}}

#### G08 · View in a subquery

A view is read inside IN.

Keywords: `enterprise`, `views`, `subquery`

```sql
SELECT id_line, COUNT(*) AS products FROM products WHERE id_line IN (SELECT id_line FROM [G01 · Product revenue by line] WHERE revenue > 1000) GROUP BY id_line ORDER BY id_line
```

{{query:G08 · View in a subquery}}

#### G09 · View as a derived table

A view is used in a derived table with an extra filter.

Keywords: `enterprise`, `views`, `derived-table`

```sql
SELECT t.line, t.revenue FROM (SELECT line, revenue FROM [G01 · Product revenue by line]) AS t WHERE t.revenue >= 500 ORDER BY t.revenue DESC
```

{{query:G09 · View as a derived table}}

#### G10 · View joined to a table

A view is joined to product_lines.

Keywords: `enterprise`, `views`, `join`

```sql
SELECT l.id_line, l.name AS line, v.products FROM product_lines AS l INNER JOIN [G01 · Product revenue by line] AS v ON v.id_line = l.id_line ORDER BY l.id_line
```

{{query:G10 · View joined to a table}}

#### G11 · Duplicate column names in a view

When a view repeats a column name, the outer query sees the last one.

Keywords: `enterprise`, `views`, `duplicate-columns`

```sql
SELECT p.name, l.name FROM products AS p INNER JOIN product_lines AS l ON l.id_line = p.id_line ORDER BY p.id_product LIMIT 5
```

{{query:G11 · Duplicate column names in a view}}

#### G12 · Read a view with duplicate names

The duplicated name keeps only the last value.

Keywords: `enterprise`, `views`, `duplicate-columns`

```sql
SELECT * FROM [G11 · Duplicate column names in a view] AS d ORDER BY name LIMIT 5
```

{{query:G12 · Read a view with duplicate names}}

#### G13 · Empty view

A view that returns no rows.

Keywords: `enterprise`, `views`, `empty`

```sql
SELECT id_product, name FROM products WHERE id_product < 0
```

{{query:G13 · Empty view}}

#### G14 · Read an empty view

An empty view is an empty table, not an error.

Keywords: `enterprise`, `views`, `empty`, `count`

```sql
SELECT COUNT(*) AS n FROM [G13 · Empty view]
```

{{query:G14 · Read an empty view}}

#### G15 · Parameterised view

A view that carries a range parameter.

Keywords: `enterprise`, `views`, `parameters`

```sql
SELECT id_product, name, unit_price FROM products WHERE unit_price >= {{ 0..500 | Minimum price }} ORDER BY id_product LIMIT 8
```

{{query:G15 · Parameterised view}}

#### G16 · Read a parameterised view

The default value of the parameter is used when the view is read.

Keywords: `enterprise`, `views`, `parameters`

```sql
SELECT * FROM [G15 · Parameterised view] AS v WHERE v.unit_price < 100 ORDER BY v.id_product
```

{{query:G16 · Read a parameterised view}}

#### G17 · View in a set operation

A view is combined with a table through UNION.

Keywords: `enterprise`, `views`, `union`

```sql
SELECT line FROM [G03 · Top lines by revenue] UNION SELECT name FROM product_lines WHERE id_line <= 2 ORDER BY line
```

{{query:G17 · View in a set operation}}

#### G18 · View with an alias

A view takes an alias and qualified columns.

Keywords: `enterprise`, `views`, `alias`

```sql
SELECT v.line, v.products FROM [G01 · Product revenue by line] AS v ORDER BY v.products DESC, v.line LIMIT 5
```

{{query:G18 · View with an alias}}

#### G19 · View of a view with LIMIT

A limited view of another view.

Keywords: `enterprise`, `views`, `view-of-view`, `limit`

```sql
SELECT line, revenue FROM [G03 · Top lines by revenue] AS t ORDER BY revenue DESC LIMIT 3
```

{{query:G19 · View of a view with LIMIT}}

#### G20 · Read a view of a view with LIMIT

The limit of the inner view arrives already applied.

Keywords: `enterprise`, `views`, `view-of-view`, `limit`

```sql
SELECT * FROM [G19 · View of a view with LIMIT] AS t ORDER BY revenue DESC
```

{{query:G20 · Read a view of a view with LIMIT}}

### H · Parameters

#### H01 · Range in WHERE

A range parameter filters the product price.

Keywords: `enterprise`, `parameters`, `range`, `where`

```sql
SELECT id_product, name, unit_price FROM products WHERE unit_price >= {{ 0..500 | Minimum price }} ORDER BY id_product LIMIT 10
```

{{query:H01 · Range in WHERE}}

#### H02 · Two ranges in BETWEEN

Minimum and maximum price are two independent parameters.

Keywords: `enterprise`, `parameters`, `range`, `between`

```sql
SELECT id_product, name, unit_price FROM products WHERE unit_price BETWEEN {{ 0..500 | Minimum price }} AND {{ 0..500 | Maximum price }} ORDER BY unit_price, id_product LIMIT 10
```

{{query:H02 · Two ranges in BETWEEN}}

#### H03 · Subquery parameter in IN

The options come from a SELECT.

Keywords: `enterprise`, `parameters`, `subquery`, `in`

```sql
SELECT id_customer, name FROM customers WHERE id_customer IN {{ SELECT id_customer FROM customer_orders WHERE status = 'delivered' }} ORDER BY id_customer LIMIT 10
```

{{query:H03 · Subquery parameter in IN}}

#### H04 · Query reference parameter

The options come from a saved query.

Keywords: `enterprise`, `parameters`, `reference`, `query`

```sql
SELECT id_product, name FROM products WHERE id_line IN {{ G01 · Product revenue by line | Line }} ORDER BY id_product LIMIT 10
```

{{query:H04 · Query reference parameter}}

#### H05 · Table reference parameter

The options are the city identifiers of a table.

Keywords: `enterprise`, `parameters`, `reference`, `table`

```sql
SELECT id_customer, name, id_city FROM customers WHERE id_city IN {{ cities | City }} ORDER BY id_customer LIMIT 10
```

{{query:H05 · Table reference parameter}}

#### H06 · Parameter label

The label after the bar names the drop-down.

Keywords: `enterprise`, `parameters`, `label`

```sql
SELECT id_warehouse, SUM(quantity) AS units FROM inventory WHERE id_warehouse = {{ 1..8 | Warehouse }} GROUP BY id_warehouse
```

{{query:H06 · Parameter label}}

#### H07 · Several parameters

Two subquery parameters in the same WHERE.

Keywords: `enterprise`, `parameters`, `multiple`

```sql
SELECT id_customer_order, order_number, status, priority FROM customer_orders WHERE status = {{ SELECT status FROM customer_orders | Status }} AND priority = {{ SELECT priority FROM customer_orders | Priority }} ORDER BY id_customer_order LIMIT 10
```

{{query:H07 · Several parameters}}

#### H08 · Parameter in HAVING

A range parameter filters a group count.

Keywords: `enterprise`, `parameters`, `having`, `range`

```sql
SELECT id_line, COUNT(*) AS products FROM products GROUP BY id_line HAVING COUNT(*) >= {{ 1..10 | Minimum products }} ORDER BY id_line
```

{{query:H08 · Parameter in HAVING}}

#### H09 · Parameter in SELECT

A parameter can be a projected expression.

Keywords: `enterprise`, `parameters`, `select`, `no-from`

```sql
SELECT {{ 1..5 | Number }} AS n, {{ 1..5 | Number }} + 1 AS next_n
```

{{query:H09 · Parameter in SELECT}}

#### H10 · Parameter in ORDER BY

A parameter chooses the sort position.

Keywords: `enterprise`, `parameters`, `order`

```sql
SELECT id_product, name, unit_price FROM products ORDER BY {{ 1..3 | Column }} LIMIT 8
```

{{query:H10 · Parameter in ORDER BY}}

#### H11 · Parameter in NOT IN

IN and NOT IN expand the whole list of options.

Keywords: `enterprise`, `parameters`, `not-in`

```sql
SELECT id_product, name FROM products WHERE id_product NOT IN {{ 0..100 | Product }} ORDER BY id_product LIMIT 8
```

{{query:H11 · Parameter in NOT IN}}

#### H12 · Parameter in LIKE

A subquery parameter supplies a pattern.

Keywords: `enterprise`, `parameters`, `like`, `subquery`

```sql
SELECT id_customer, name FROM customers WHERE name LIKE {{ SELECT SUBSTR(name, 1, 1) || '%' FROM customers WHERE id_customer = 1 }} ORDER BY id_customer LIMIT 8
```

{{query:H12 · Parameter in LIKE}}

#### H13 · Parameter with concatenation

The || of SQL is not confused with the parameter label separator.

Keywords: `enterprise`, `parameters`, `concat`, `label`

```sql
SELECT {{ 1..3 | Number }} || 'x' AS value, {{ 1..3 }} || ' and ' || {{ 1..3 }} AS pair
```

{{query:H13 · Parameter with concatenation}}

#### H14 · Parameter in CASE

A parameter is used inside a CASE condition.

Keywords: `enterprise`, `parameters`, `case`

```sql
SELECT id_product, name, CASE WHEN unit_price >= {{ 0..500 | Minimum price }} THEN 'yes' ELSE 'no' END AS selected FROM products ORDER BY id_product LIMIT 8
```

{{query:H14 · Parameter in CASE}}

#### H15 · Parameter in a subquery

The parameter lives inside the subquery.

Keywords: `enterprise`, `parameters`, `subquery`

```sql
SELECT id_customer, name FROM customers WHERE id_customer IN (SELECT id_customer FROM customer_orders WHERE id_warehouse = {{ 1..8 | Warehouse }}) ORDER BY id_customer LIMIT 8
```

{{query:H15 · Parameter in a subquery}}

#### H16 · Parameter in JOIN ON

The join condition uses a range parameter.

Keywords: `enterprise`, `parameters`, `join`, `on`

```sql
SELECT p.name AS product, sl.quantity FROM products AS p INNER JOIN sale_lines AS sl ON sl.id_product = p.id_product AND sl.quantity >= {{ 0..50 | Minimum units }} ORDER BY p.id_product, sl.id_sale_line LIMIT 8
```

{{query:H16 · Parameter in JOIN ON}}

#### H17 · Parameter in VALUES

A parameter is a value of a VALUES row.

Keywords: `enterprise`, `parameters`, `values`

```sql
VALUES ({{ 1..5 | Number }}, 'row'), ({{ 1..5 | Number }}, 'other') ORDER BY 1
```

{{query:H17 · Parameter in VALUES}}

#### H18 · Parameter in PIVOT base filter

A range parameter filters the PIVOT source.

Keywords: `enterprise`, `parameters`, `pivot`

```sql
PIVOT FROM sales
WHERE (id_warehouse = {{ 1..8 | Warehouse }})
ROWS    status
COLUMNS payment_method
VALUES  COUNT(*) AS sales;
```

{{query:H18 · Parameter in PIVOT base filter}}

#### H19 · Parameter in PIVOT axis

The parameter chooses the row members of a PIVOT axis.

Keywords: `enterprise`, `parameters`, `pivot`

```sql
PIVOT FROM customer_orders
WHERE (id_warehouse = {{ 1..8 | Warehouse }})
ROWS    status
COLUMNS priority
VALUES  COUNT(*) AS orders;
```

{{query:H19 · Parameter in PIVOT axis}}

#### H20 · Script with one parameter

The JavaScript code also accepts the parameter notation.

Keywords: `enterprise`, `parameters`, `script`

```sql
SELECT id_payment, amount FROM payments WHERE amount >= {{ 1..1000 | Minimum amount }} ORDER BY amount DESC LIMIT 8
```

{{query:H20 · Script with one parameter}}

#### H21 · Script with two parameters

Two independent parameters in a script.

Keywords: `enterprise`, `parameters`, `script`

```sql
SELECT id_sale, sale_number FROM sales WHERE id_customer = {{ SELECT id_customer FROM customers | Customer }} AND status = {{ SELECT status FROM sales | Status }} ORDER BY id_sale LIMIT 8
```

{{query:H21 · Script with two parameters}}

#### H22 · Parameter default is the first value

A range starts at its first value.

Keywords: `enterprise`, `parameters`, `default`, `range`

```sql
SELECT {{ 5..9 | Number }} AS first_value, {{ 9..5 | Reverse range }} AS reverse_value
```

{{query:H22 · Parameter default is the first value}}

### I · PIVOT

#### I01 · Sales by status and payment method

A basic PIVOT with one row axis, one column axis and COUNT(*) as measure.

Keywords: `enterprise`, `pivot`, `count`, `sales`

```sql
PIVOT FROM sales
ROWS    status
COLUMNS payment_method
VALUES  COUNT(*) AS sales;
```

{{query:I01 · Sales by status and payment method}}

#### I02 · Revenue by warehouse and status

PIVOT over a three-table join; SUM is the measure.

Keywords: `enterprise`, `pivot`, `sum`, `join`, `revenue`

```sql
PIVOT FROM sales AS s INNER JOIN sale_lines AS sl ON sl.id_sale = s.id_sale INNER JOIN warehouses AS w ON w.id_warehouse = s.id_warehouse
ROWS    w.name AS warehouse
COLUMNS s.status
VALUES  SUM(sl.quantity * sl.unit_price * (1 - sl.discount_pct / 100.0)) AS revenue;
```

{{query:I02 · Revenue by warehouse and status}}

#### I03 · Units by warehouse and status

SUM of the sold quantity by warehouse and status.

Keywords: `enterprise`, `pivot`, `sum`, `units`, `warehouses`

```sql
PIVOT FROM sales AS s INNER JOIN sale_lines AS sl ON sl.id_sale = s.id_sale INNER JOIN warehouses AS w ON w.id_warehouse = s.id_warehouse
ROWS    w.name AS warehouse
COLUMNS s.status
VALUES  SUM(sl.quantity) AS units;
```

{{query:I03 · Units by warehouse and status}}

#### I04 · Sales by month and status

A SUBSTR expression as the row dimension.

Keywords: `enterprise`, `pivot`, `date`, `expression`

```sql
PIVOT FROM sales
ROWS    SUBSTR(sale_date, 1, 7) AS month
COLUMNS status
VALUES  COUNT(*) AS sales;
```

{{query:I04 · Sales by month and status}}

#### I05 · Sales by status and top months

LIMIT limits the last column dimension to six months.

Keywords: `enterprise`, `pivot`, `limit`, `date`

```sql
PIVOT FROM sales
ROWS    status
COLUMNS SUBSTR(sale_date, 1, 7) AS month
        LIMIT 6 RANKED BY COUNT(*) DESC
VALUES  COUNT(*) AS sales;
```

{{query:I05 · Sales by status and top months}}

#### I06 · Orders by priority and status

PIVOT over customer_orders with COUNT(*).

Keywords: `enterprise`, `pivot`, `customer_orders`

```sql
PIVOT FROM customer_orders
ROWS    priority
COLUMNS status
VALUES  COUNT(*) AS orders;
```

{{query:I06 · Orders by priority and status}}

#### I07 · Orders by warehouse and priority

Joins warehouses to show their names in the row axis.

Keywords: `enterprise`, `pivot`, `join`, `warehouses`

```sql
PIVOT FROM customer_orders AS co INNER JOIN warehouses AS w ON w.id_warehouse = co.id_warehouse
ROWS    w.name AS warehouse
COLUMNS co.priority
VALUES  COUNT(*) AS orders;
```

{{query:I07 · Orders by warehouse and priority}}

#### I08 · Purchases by status and payment method

PIVOT over purchases.

Keywords: `enterprise`, `pivot`, `purchases`

```sql
PIVOT FROM purchases
ROWS    status
COLUMNS payment_method
VALUES  COUNT(*) AS purchases;
```

{{query:I08 · Purchases by status and payment method}}

#### I09 · Supplier spend by status

LIMIT five suppliers ranked by purchase spend.

Keywords: `enterprise`, `pivot`, `limit`, `suppliers`, `sum`

```sql
PIVOT FROM purchases AS pu INNER JOIN purchase_lines AS pl ON pl.id_purchase = pu.id_purchase INNER JOIN suppliers AS s ON s.id_supplier = pu.id_supplier
ROWS    s.name AS supplier
        LIMIT 5 RANKED BY SUM(pl.quantity * pl.unit_cost * (1 - pl.discount_pct / 100.0)) DESC
COLUMNS pu.status
VALUES  SUM(pl.quantity * pl.unit_cost * (1 - pl.discount_pct / 100.0)) AS spend;
```

{{query:I09 · Supplier spend by status}}

#### I10 · Purchase units by warehouse and status

SUM of purchase quantities.

Keywords: `enterprise`, `pivot`, `sum`, `purchases`

```sql
PIVOT FROM purchases AS pu INNER JOIN purchase_lines AS pl ON pl.id_purchase = pu.id_purchase INNER JOIN warehouses AS w ON w.id_warehouse = pu.id_warehouse
ROWS    w.name AS warehouse
COLUMNS pu.status
VALUES  SUM(pl.quantity) AS units;
```

{{query:I10 · Purchase units by warehouse and status}}

#### I11 · Products by line and active flag

COUNT and AVG over the product catalogue.

Keywords: `enterprise`, `pivot`, `products`, `avg`

```sql
PIVOT FROM products AS p INNER JOIN product_lines AS l ON l.id_line = p.id_line
ROWS    l.name AS line
COLUMNS p.is_active
VALUES  COUNT(*) AS products,
        AVG(p.unit_price) AS avg_price;
```

{{query:I11 · Products by line and active flag}}

#### I12 · Product prices: every aggregate

COUNT, SUM, AVG, MIN and MAX in the same PIVOT.

Keywords: `enterprise`, `pivot`, `aggregates`, `products`

```sql
PIVOT FROM products AS p INNER JOIN product_lines AS l ON l.id_line = p.id_line
ROWS    l.name AS line
COLUMNS p.is_active
VALUES  COUNT(*) AS products,
        SUM(p.unit_price) AS total_price,
        AVG(p.unit_price) AS avg_price,
        MIN(p.unit_price) AS min_price,
        MAX(p.unit_price) AS max_price;
```

{{query:I12 · Product prices: every aggregate}}

#### I13 · Stock by warehouse and line

SUM of inventory quantities by warehouse and product line.

Keywords: `enterprise`, `pivot`, `inventory`, `sum`

```sql
PIVOT FROM inventory AS i INNER JOIN warehouses AS w ON w.id_warehouse = i.id_warehouse INNER JOIN products AS p ON p.id_product = i.id_product INNER JOIN product_lines AS l ON l.id_line = p.id_line
ROWS    w.name AS warehouse
COLUMNS l.name AS line
VALUES  SUM(i.quantity) AS units;
```

{{query:I13 · Stock by warehouse and line}}

#### I14 · Stock by line and warehouse

The same data with the axes swapped.

Keywords: `enterprise`, `pivot`, `inventory`, `axes`

```sql
PIVOT FROM inventory AS i INNER JOIN warehouses AS w ON w.id_warehouse = i.id_warehouse INNER JOIN products AS p ON p.id_product = i.id_product INNER JOIN product_lines AS l ON l.id_line = p.id_line
ROWS    l.name AS line
COLUMNS w.name AS warehouse
VALUES  SUM(i.quantity) AS units;
```

{{query:I14 · Stock by line and warehouse}}

#### I15 · Invoices by status and payment method

COUNT over invoices.

Keywords: `enterprise`, `pivot`, `invoices`

```sql
PIVOT FROM invoices
ROWS    status
COLUMNS payment_method
VALUES  COUNT(*) AS invoices;
```

{{query:I15 · Invoices by status and payment method}}

#### I16 · Invoices by month and status

A date expression in the row axis.

Keywords: `enterprise`, `pivot`, `date`, `invoices`

```sql
PIVOT FROM invoices
ROWS    SUBSTR(invoice_date, 1, 7) AS month
COLUMNS status
VALUES  COUNT(*) AS invoices;
```

{{query:I16 · Invoices by month and status}}

#### I17 · Payments by method and month

SUM of payment amounts.

Keywords: `enterprise`, `pivot`, `payments`, `sum`

```sql
PIVOT FROM payments
ROWS    method
COLUMNS SUBSTR(payment_date, 1, 7) AS month
        LIMIT 6 RANKED BY SUM(amount) DESC
VALUES  SUM(amount) AS amount;
```

{{query:I17 · Payments by method and month}}

#### I18 · Deliveries by status and carrier

COUNT over delivery notes.

Keywords: `enterprise`, `pivot`, `delivery`

```sql
PIVOT FROM delivery_notes
ROWS    status
COLUMNS carrier
VALUES  COUNT(*) AS deliveries;
```

{{query:I18 · Deliveries by status and carrier}}

#### I19 · Deliveries by carrier and top statuses

LIMIT three statuses as columns.

Keywords: `enterprise`, `pivot`, `limit`, `delivery`

```sql
PIVOT FROM delivery_notes
ROWS    carrier
COLUMNS status
        LIMIT 3 RANKED BY COUNT(*) DESC
VALUES  COUNT(*) AS deliveries;
```

{{query:I19 · Deliveries by carrier and top statuses}}

#### I20 · Customers by segment and active flag

COUNT and AVG credit limit.

Keywords: `enterprise`, `pivot`, `customers`, `avg`

```sql
PIVOT FROM customers
ROWS    segment
COLUMNS is_active
VALUES  COUNT(*) AS customers,
        AVG(credit_limit) AS avg_credit;
```

{{query:I20 · Customers by segment and active flag}}

#### I21 · Customers by country and segment

PIVOT over a three-table join.

Keywords: `enterprise`, `pivot`, `join`, `customers`, `countries`

```sql
PIVOT FROM customers AS cu INNER JOIN cities AS ci ON ci.id_city = cu.id_city INNER JOIN countries AS co ON co.id_country = ci.id_country
ROWS    co.name AS country
COLUMNS cu.segment
VALUES  COUNT(*) AS customers;
```

{{query:I21 · Customers by country and segment}}

#### I22 · Suppliers by country and active flag

COUNT of suppliers by country and active flag.

Keywords: `enterprise`, `pivot`, `suppliers`, `countries`

```sql
PIVOT FROM suppliers AS s INNER JOIN cities AS ci ON ci.id_city = s.id_city INNER JOIN countries AS co ON co.id_country = ci.id_country
ROWS    co.name AS country
COLUMNS s.is_active
VALUES  COUNT(*) AS suppliers;
```

{{query:I22 · Suppliers by country and active flag}}

#### I23 · Employees by role and seniority

A boolean expression as the column dimension.

Keywords: `enterprise`, `pivot`, `employees`, `expression`

```sql
PIVOT FROM employees
ROWS    role
COLUMNS id_employee <= 6
VALUES  COUNT(*) AS employees;
```

{{query:I23 · Employees by role and seniority}}

#### I24 · Sales by representative and status

Joins employees to show the representative name.

Keywords: `enterprise`, `pivot`, `employees`, `sales`

```sql
PIVOT FROM sales AS s INNER JOIN employees AS e ON e.id_employee = s.id_sales_rep
ROWS    e.name AS representative
COLUMNS s.status
VALUES  COUNT(*) AS sales;
```

{{query:I24 · Sales by representative and status}}

#### I25 · Base and column filters

The PIVOT WHERE filters source rows; the BY WHERE chooses visible columns.

Keywords: `enterprise`, `pivot`, `where`, `filter`

```sql
PIVOT FROM sales
WHERE (status <> 'cancelled')
ROWS    status
COLUMNS payment_method
        KEEP payment_method IN ('card', 'transfer')
VALUES  COUNT(*) AS sales;
```

{{query:I25 · Base and column filters}}

#### I26 · Null member with a label

NULLS AS labels the null member of the row axis.

Keywords: `enterprise`, `pivot`, `nulls`, `label`

```sql
PIVOT FROM sales
ROWS    id_customer_order NULLS AS '(no order)'
        LIMIT 5 RANKED BY COUNT(*) DESC
COLUMNS status
VALUES  COUNT(*) AS sales;
```

{{query:I26 · Null member with a label}}

#### I27 · Hidden null member

NULLS HIDE removes the null member from the display.

Keywords: `enterprise`, `pivot`, `nulls`, `hide`

```sql
PIVOT FROM sales
ROWS    id_customer_order NULLS HIDE
        LIMIT 5 RANKED BY COUNT(*) DESC
COLUMNS status
VALUES  COUNT(*) AS sales;
```

{{query:I27 · Hidden null member}}

#### I28 · Excluded null rows

Source rows with a null dimension are removed with WHERE expr IS NOT NULL.

Keywords: `enterprise`, `pivot`, `nulls`, `exclude`

```sql
PIVOT FROM sales
WHERE (id_customer_order) IS NOT NULL
ROWS    id_customer_order
        LIMIT 5 RANKED BY COUNT(*) DESC
COLUMNS status
VALUES  COUNT(*) AS sales;
```

{{query:I28 · Excluded null rows}}

#### I29 · Top warehouses by revenue

LIMIT n RANKED BY an aggregate on the row axis.

Keywords: `enterprise`, `pivot`, `limit`, `revenue`

```sql
PIVOT FROM sales AS s INNER JOIN sale_lines AS sl ON sl.id_sale = s.id_sale INNER JOIN warehouses AS w ON w.id_warehouse = s.id_warehouse
ROWS    w.name AS warehouse
        LIMIT 5 RANKED BY SUM(sl.quantity * sl.unit_price) DESC
COLUMNS s.status
VALUES  SUM(sl.quantity * sl.unit_price) AS revenue;
```

{{query:I29 · Top warehouses by revenue}}

#### I30 · Bottom warehouses by revenue

LIMIT n RANKED BY an aggregate ASC on the row axis.

Keywords: `enterprise`, `pivot`, `limit`, `revenue`

```sql
PIVOT FROM sales AS s INNER JOIN sale_lines AS sl ON sl.id_sale = s.id_sale INNER JOIN warehouses AS w ON w.id_warehouse = s.id_warehouse
ROWS    w.name AS warehouse
        LIMIT 5 RANKED BY SUM(sl.quantity * sl.unit_price) ASC
COLUMNS s.status
VALUES  SUM(sl.quantity * sl.unit_price) AS revenue;
```

{{query:I30 · Bottom warehouses by revenue}}

#### I31 · Top statuses within each warehouse

WITHIN PARENT ranks the second row dimension inside each warehouse.

Keywords: `enterprise`, `pivot`, `within-parent`, `limit`

```sql
PIVOT FROM sales AS s INNER JOIN warehouses AS w ON w.id_warehouse = s.id_warehouse
ROWS    w.name AS warehouse,
        s.status
        LIMIT 2 RANKED BY COUNT(*) DESC WITHIN PARENT
COLUMNS s.payment_method
VALUES  COUNT(*) AS sales;
```

{{query:I31 · Top statuses within each warehouse}}

#### I32 · Other warehouses grouped

OTHERS AS groups the members outside LIMIT into one row.

Keywords: `enterprise`, `pivot`, `others`, `limit`

```sql
PIVOT FROM sales AS s INNER JOIN sale_lines AS sl ON sl.id_sale = s.id_sale INNER JOIN warehouses AS w ON w.id_warehouse = s.id_warehouse
ROWS    w.name AS warehouse
        LIMIT 3 RANKED BY SUM(sl.quantity * sl.unit_price) DESC OTHERS AS 'Other warehouses'
COLUMNS s.status
VALUES  SUM(sl.quantity * sl.unit_price) AS revenue;
```

{{query:I32 · Other warehouses grouped}}

#### I33 · Hidden other warehouses

OTHERS HIDE removes the other members.

Keywords: `enterprise`, `pivot`, `others`, `hide`

```sql
PIVOT FROM sales AS s INNER JOIN sale_lines AS sl ON sl.id_sale = s.id_sale INNER JOIN warehouses AS w ON w.id_warehouse = s.id_warehouse
ROWS    w.name AS warehouse
        LIMIT 3 RANKED BY SUM(sl.quantity * sl.unit_price) DESC
COLUMNS s.status
VALUES  SUM(sl.quantity * sl.unit_price) AS revenue;
```

{{query:I33 · Hidden other warehouses}}

#### I34 · Order rows by a measure

The axis ORDER BY uses the measure.

Keywords: `enterprise`, `pivot`, `order`

```sql
PIVOT FROM sales
ROWS    status
        ORDER BY COUNT(*) DESC
COLUMNS payment_method
VALUES  COUNT(*) AS sales;
```

{{query:I34 · Order rows by a measure}}

#### I35 · KEEP on a measure

KEEP filters the members of the axis after aggregating.

Keywords: `enterprise`, `pivot`, `having`

```sql
PIVOT FROM sales
ROWS    status
        KEEP COUNT(*) > 10
COLUMNS payment_method
VALUES  COUNT(*) AS sales;
```

{{query:I35 · KEEP on a measure}}

#### I36 · No totals

To have no totals, omit TOTALS.

Keywords: `enterprise`, `pivot`, `totals`

```sql
PIVOT FROM sales
ROWS    status
COLUMNS payment_method
VALUES  COUNT(*) AS sales;
```

{{query:I36 · No totals}}

#### I37 · Totals on both axes

TOTALS ALL adds a grand total to rows and columns.

Keywords: `enterprise`, `pivot`, `totals`

```sql
PIVOT FROM sales
ROWS    status
COLUMNS payment_method
VALUES  COUNT(*) AS sales
TOTALS ALL COMPUTE FROM SOURCE;
```

{{query:I37 · Totals on both axes}}

#### I38 · Row total before the rows

A row grand total with a label and POSITION BEFORE.

Keywords: `enterprise`, `pivot`, `totals`, `position`

```sql
PIVOT FROM sales
ROWS    status
COLUMNS payment_method
VALUES  COUNT(*) AS sales
TOTALS ON ROWS GRAND POSITION BEFORE AS 'Total rows' COMPUTE FROM SOURCE;
```

{{query:I38 · Row total before the rows}}

#### I39 · Column total after the columns

A column grand total with a label and POSITION AFTER.

Keywords: `enterprise`, `pivot`, `totals`, `position`

```sql
PIVOT FROM sales
ROWS    status
COLUMNS payment_method
VALUES  COUNT(*) AS sales
TOTALS ON COLUMNS GRAND AS 'Total columns' COMPUTE FROM SOURCE;
```

{{query:I39 · Column total after the columns}}

#### I40 · Subtotal by warehouse

SUBTOTAL BY adds a partial total for each warehouse.

Keywords: `enterprise`, `pivot`, `subtotal`

```sql
PIVOT FROM sales AS s INNER JOIN warehouses AS w ON w.id_warehouse = s.id_warehouse
ROWS    w.name AS warehouse,
        s.status
COLUMNS s.payment_method
VALUES  COUNT(*) AS sales
TOTALS ON ROWS SUBTOTAL BY warehouse COMPUTE FROM SOURCE;
```

{{query:I40 · Subtotal by warehouse}}

#### I41 · Totals computed from visible rows

COMPUTE FROM VISIBLE recomputes the total from the visible source rows.

Keywords: `enterprise`, `pivot`, `totals`, `compute`

```sql
PIVOT FROM sales
ROWS    status
COLUMNS payment_method
VALUES  COUNT(*) AS sales
TOTALS ON ROWS GRAND COMPUTE FROM VISIBLE;
```

{{query:I41 · Totals computed from visible rows}}

#### I42 · Only one measure in the totals

ONLY limits the total to one measure.

Keywords: `enterprise`, `pivot`, `totals`, `only`

```sql
PIVOT FROM sales
ROWS    status
COLUMNS payment_method
VALUES  COUNT(*) AS sales,
        SUM(1) AS total
TOTALS ON ROWS GRAND ONLY sales COMPUTE FROM SOURCE;
```

{{query:I42 · Only one measure in the totals}}

#### I43 · Exclude hidden members from totals

COMPUTE FROM VISIBLE computes totals with the visible members only.

Keywords: `enterprise`, `pivot`, `totals`, `hidden`

```sql
PIVOT FROM sales
ROWS    status
COLUMNS payment_method
VALUES  COUNT(*) AS sales
TOTALS ON ROWS GRAND COMPUTE FROM VISIBLE;
```

{{query:I43 · Exclude hidden members from totals}}

#### I44 · Fill empty cells

NO_DATA replaces intersections with no rows.

Keywords: `enterprise`, `pivot`, `fill`, `empty`

```sql
PIVOT FROM delivery_notes
ROWS    status
COLUMNS carrier
VALUES  COUNT(*) AS deliveries
DEFAULT FILL NO_DATA '-';
```

{{query:I44 · Fill empty cells}}

#### I45 · Fill null values

NULL_RESULT replaces cells whose aggregate is null.

Keywords: `enterprise`, `pivot`, `fill`, `null`

```sql
PIVOT FROM sales
ROWS    status
COLUMNS payment_method
VALUES  SUM(NULL) AS n
DEFAULT FILL NULL_RESULT 'n/a';
```

{{query:I45 · Fill null values}}

#### I46 · Global fill

A global FILL applies to both empty and null cells.

Keywords: `enterprise`, `pivot`, `fill`

```sql
PIVOT FROM sales
ROWS    status
COLUMNS payment_method
VALUES  SUM(NULL) AS n
DEFAULT FILL '~';
```

{{query:I46 · Global fill}}

#### I47 · Per-measure fill

A measure can carry its own FILL value.

Keywords: `enterprise`, `pivot`, `fill`, `measure`

```sql
PIVOT FROM sales
ROWS    status
COLUMNS payment_method
VALUES  SUM(1) AS n FILL 0;
```

{{query:I47 · Per-measure fill}}

#### I48 · Percentage of row

SHOW PCT_OF_ROW_TOTAL returns a proportion of its row total.

Keywords: `enterprise`, `pivot`, `percentage`

```sql
PIVOT FROM sales
ROWS    status
COLUMNS payment_method
VALUES  COUNT(*) SHOW PCT_OF_ROW_TOTAL AS pct;
```

{{query:I48 · Percentage of row}}

#### I49 · Percentage of column

SHOW PCT_OF_COLUMN_TOTAL returns a proportion of its column total.

Keywords: `enterprise`, `pivot`, `percentage`

```sql
PIVOT FROM sales
ROWS    status
COLUMNS payment_method
VALUES  COUNT(*) SHOW PCT_OF_COLUMN_TOTAL AS pct;
```

{{query:I49 · Percentage of column}}

#### I50 · Percentage of grand total

SHOW PCT_OF_GRAND_TOTAL divides by the grand total.

Keywords: `enterprise`, `pivot`, `percentage`

```sql
PIVOT FROM sales
ROWS    status
COLUMNS payment_method
VALUES  COUNT(*) SHOW PCT_OF_GRAND_TOTAL AS pct;
```

{{query:I50 · Percentage of grand total}}

#### I51 · Percentage of parent row

SHOW PCT_OF_ROW_PARENT with two row dimensions.

Keywords: `enterprise`, `pivot`, `percentage`, `parent`

```sql
PIVOT FROM sales AS s INNER JOIN warehouses AS w ON w.id_warehouse = s.id_warehouse
ROWS    w.name AS warehouse,
        s.status
COLUMNS s.payment_method
VALUES  COUNT(*) SHOW PCT_OF_ROW_PARENT AS pct;
```

{{query:I51 · Percentage of parent row}}

#### I52 · Percentage of parent column

SHOW PCT_OF_COLUMN_PARENT with two column dimensions.

Keywords: `enterprise`, `pivot`, `percentage`, `parent`

```sql
PIVOT FROM sales AS s INNER JOIN warehouses AS w ON w.id_warehouse = s.id_warehouse
ROWS    s.status
COLUMNS w.name AS warehouse,
        s.payment_method
VALUES  COUNT(*) SHOW PCT_OF_COLUMN_PARENT AS pct;
```

{{query:I52 · Percentage of parent column}}

#### I53 · MEASURES on the rows

MEASURES placed in ROWS puts the measures on the row axis.

Keywords: `enterprise`, `pivot`, `measures`

```sql
PIVOT FROM sales
ROWS    status,
        MEASURES
COLUMNS payment_method
VALUES  COUNT(*) AS sales,
        SUM(1) AS total;
```

{{query:I53 · MEASURES on the rows}}

#### I54 · Measures on columns

With several measures and no MEASURES, it goes in the innermost level of COLUMNS.

Keywords: `enterprise`, `pivot`, `measures`

```sql
PIVOT FROM sales
ROWS    status
COLUMNS payment_method,
        MEASURES
VALUES  COUNT(*) AS sales,
        SUM(1) AS total;
```

{{query:I54 · Measures on columns}}

#### I55 · Median and standard deviation

MEDIAN and STDDEV measures.

Keywords: `enterprise`, `pivot`, `median`, `stddev`

```sql
PIVOT FROM sales AS s INNER JOIN sale_lines AS sl ON sl.id_sale = s.id_sale
ROWS    status
COLUMNS payment_method
VALUES  MEDIAN(sl.quantity) AS median_units,
        STDDEV(sl.quantity) AS sd_units;
```

{{query:I55 · Median and standard deviation}}

#### I56 · Distinct aggregates

COUNT(DISTINCT) and SUM(DISTINCT) inside PIVOT.

Keywords: `enterprise`, `pivot`, `distinct`

```sql
PIVOT FROM sales
ROWS    status
COLUMNS payment_method
VALUES  COUNT(DISTINCT id_customer) AS customers,
        SUM(DISTINCT id_sale) AS sale_sum;
```

{{query:I56 · Distinct aggregates}}

#### I57 · PIVOT from a derived table

The source is a derived table with an alias.

Keywords: `enterprise`, `pivot`, `derived-table`

```sql
PIVOT FROM (SELECT status, payment_method FROM sales) AS t
ROWS    status
COLUMNS payment_method
VALUES  COUNT(*) AS sales;
```

{{query:I57 · PIVOT from a derived table}}

#### I58 · PIVOT with a column filter

The BY WHERE hides columns without changing the cells.

Keywords: `enterprise`, `pivot`, `where`, `columns`

```sql
PIVOT FROM sales AS s INNER JOIN warehouses AS w ON w.id_warehouse = s.id_warehouse
ROWS    status
COLUMNS w.name AS warehouse
        KEEP MIN(w.id_warehouse) <= 4
VALUES  COUNT(*) AS sales;
```

{{query:I58 · PIVOT with a column filter}}

#### I59 · PIVOT with totals and percentages

PCT_OF_ROW_TOTAL combined with TOTALS ALL.

Keywords: `enterprise`, `pivot`, `percentage`, `totals`

```sql
PIVOT FROM sales
ROWS    status
COLUMNS payment_method
VALUES  COUNT(*) SHOW PCT_OF_ROW_TOTAL AS pct
TOTALS ALL COMPUTE FROM SOURCE;
```

{{query:I59 · PIVOT with totals and percentages}}

#### I60 · PIVOT with two column dimensions

The column axis has warehouse and status.

Keywords: `enterprise`, `pivot`, `axes`, `columns`

```sql
PIVOT FROM sales AS s INNER JOIN warehouses AS w ON w.id_warehouse = s.id_warehouse
ROWS    payment_method
COLUMNS w.name AS warehouse,
        s.status
VALUES  COUNT(*) AS sales;
```

{{query:I60 · PIVOT with two column dimensions}}

#### I61 · CASE in a dimension and two levels

A dimension can be a CASE expression. It is combined with another row dimension (the month) to show two levels and a grand total. CASE cannot contain aggregates.

Palabras clave: `pivot`, `pivot table`, `case`, `expression`

```sql
-- CASE creates a calculated dimension; the month is the other row dimension.
PIVOT FROM sales AS s
ROWS    SUBSTR(s.sale_date, 1, 7) AS month,
        CASE WHEN s.sale_date >= '2025-01-01' THEN 'recent' ELSE 'old' END AS period
COLUMNS s.status
VALUES  COUNT(*) AS sales
TOTALS ON ROWS GRAND COMPUTE FROM SOURCE;
```

{{query:I61 · CASE in a dimension and two levels}}

#### I62 · Labelled nulls on columns

NULLS AS labels the null member of a column dimension. Here NULLIF turns the cancelled status into null to demonstrate it; the other statuses keep their value.

Palabras clave: `pivot`, `pivot table`, `nulos`, `columnas`

```sql
-- NULLIF makes a null on purpose and NULLS AS labels it.
PIVOT FROM sales AS s
INNER JOIN warehouses AS w ON w.id_warehouse = s.id_warehouse
ROWS    w.name AS warehouse
COLUMNS NULLIF(s.status, 'cancelled') AS status NULLS AS '(not cancelled)'
VALUES  COUNT(*) AS sales
TOTALS ON ROWS GRAND COMPUTE FROM SOURCE;
```

{{query:I62 · Labelled nulls on columns}}

#### I63 · WITHIN PARENT and OTHERS on columns

WITHIN PARENT runs LIMIT inside each group of the previous level, also on the column axis. OTHERS AS groups the payment methods left out of the LIMIT of each status into a synthetic column at the end.

Palabras clave: `pivot`, `pivot table`, `within parent`, `others`

```sql
-- LIMIT 2 payment methods INSIDE each status; the rest goes to OTHERS.
PIVOT FROM sales AS s
INNER JOIN warehouses AS w ON w.id_warehouse = s.id_warehouse
ROWS    w.name AS warehouse
COLUMNS s.status,
        s.payment_method
        LIMIT 2 RANKED BY COUNT(*) DESC WITHIN PARENT OTHERS AS 'Other methods'
VALUES  COUNT(*) AS sales;
```

{{query:I63 · WITHIN PARENT and OTHERS on columns}}

#### I64 · TOTALS ALL with POSITION, ONLY and COMPUTE

TOTALS ALL combines the subtotals of every level with the grand total. The POSITION BEFORE and ONLY options apply to all of them; COMPUTE FROM VISIBLE recomputes the total from the rows whose members are visible.

Palabras clave: `pivot`, `pivot table`, `totales`, `compute cells`

```sql
-- Every total first and computed from the visible source rows.
PIVOT FROM sales AS s
INNER JOIN warehouses AS w ON w.id_warehouse = s.id_warehouse
INNER JOIN sale_lines AS sl ON sl.id_sale = s.id_sale
ROWS    w.name AS warehouse,
        s.status
COLUMNS s.payment_method
VALUES  COUNT(*) AS lines,
        SUM(sl.quantity * sl.unit_price) AS revenue
TOTALS ALL POSITION BEFORE ONLY lines COMPUTE FROM VISIBLE;
```

{{query:I64 · TOTALS ALL with POSITION, ONLY and COMPUTE}}

#### I65 · PIVOT from a view

A saved query is read as a table. PIVOT takes its already aggregated result as the source, keeps the five products with the most revenue and crosses them with a units threshold.

Palabras clave: `pivot`, `pivot table`, `vista`, `consulta`

```sql
-- The source is view G02, not a base table.
PIVOT FROM [G02 · Product sales summary]
ROWS    product
        LIMIT 5 RANKED BY SUM(revenue) DESC
COLUMNS units >= 250 AS many_units
VALUES  SUM(revenue) AS revenue,
        SUM(units) AS units;
```

{{query:I65 · PIVOT from a view}}

#### I66 · PIVOT from a script

A script that returns rows is read as a table too. PIVOT uses its result as the source: the script runs first and then its columns are pivoted.

Palabras clave: `pivot`, `pivot table`, `script`, `origen`

```sql
-- A script as a table: it runs first and then its result is pivoted.
PIVOT FROM [Customer revenue (script)]
ROWS    customer
        LIMIT 5 RANKED BY SUM(revenue) DESC
COLUMNS revenue >= 35000 AS big_customer
VALUES  SUM(revenue) AS revenue;
```

{{query:I66 · PIVOT from a script}}

#### I67 · Phrase with CONCAT, COUNT and SUM

CONCAT builds a text measure: each argument may be a quoted text or an aggregate expression. Here it counts stock rows and sums their units; totals aggregate from the source again.

Keywords: `pivot`, `pivot table`, `concat`, `count`, `sum`

```sql
-- CONCAT builds a text with COUNT(*) and SUM(quantity).
PIVOT FROM inventory AS e
INNER JOIN products AS p ON p.id_product = e.id_product
ROWS    p.is_active
COLUMNS e.quantity >= 50 AS high_stock
VALUES  CONCAT('there are ', COUNT(*), ' stock rows and ', SUM(e.quantity), ' units') AS frase
TOTALS  ON ROWS GRAND
        ON COLUMNS GRAND COMPUTE FROM SOURCE;
```

{{query:I67 · Phrase with CONCAT, COUNT and SUM}}

### L · Lexer and aliases

#### L01 · Reserved word as output alias

A reserved word is valid between brackets.

Keywords: `enterprise`, `lexer`, `brackets`, `alias`

```sql
SELECT id_supplier AS [order], name FROM suppliers ORDER BY id_supplier LIMIT 6
```

{{query:L01 · Reserved word as output alias}}

#### L02 · Two reserved aliases

GROUP and LIMIT are used as bracketed aliases.

Keywords: `enterprise`, `lexer`, `brackets`, `alias`

```sql
SELECT id_customer AS [group], credit_limit AS [limit] FROM customers ORDER BY id_customer LIMIT 6
```

{{query:L02 · Two reserved aliases}}

#### L03 · Alias with a space

An alias with a space is written between brackets.

Keywords: `enterprise`, `lexer`, `brackets`, `alias`

```sql
SELECT id_product, unit_price AS [total sales] FROM products ORDER BY id_product LIMIT 6
```

{{query:L03 · Alias with a space}}

#### L04 · Bracketed table alias

A bracketed table alias is used in qualified columns.

Keywords: `enterprise`, `lexer`, `brackets`, `alias`

```sql
SELECT [order].order_number, [order].status FROM supplier_orders AS [order] ORDER BY [order].id_supplier_order LIMIT 6
```

{{query:L04 · Bracketed table alias}}

#### L05 · Double-quoted text

Double quotes delimit text.

Keywords: `enterprise`, `lexer`, `string`

```sql
SELECT id_country, name FROM countries WHERE name = "Spain" ORDER BY id_country
```

{{query:L05 · Double-quoted text}}

#### L06 · Escaped single quote

Two single quotes represent one apostrophe.

Keywords: `enterprise`, `lexer`, `string`

```sql
SELECT 'O''Brien' AS name, 'It''s fine' AS sentence
```

{{query:L06 · Escaped single quote}}

#### L07 · Escaped double quote

Two double quotes represent one double quote.

Keywords: `enterprise`, `lexer`, `string`

```sql
SELECT "O""Brien" AS name, "A ""quoted"" word" AS sentence
```

{{query:L07 · Escaped double quote}}

#### L08 · Line comment

A -- comment is ignored.

Keywords: `enterprise`, `lexer`, `comment`

```sql
-- A line comment
SELECT id_country, name FROM countries ORDER BY id_country LIMIT 5
```

{{query:L08 · Line comment}}

#### L09 · Block comment

A /* ... */ comment is ignored.

Keywords: `enterprise`, `lexer`, `comment`

```sql
/* A block comment */ SELECT id_country, name FROM countries ORDER BY id_country LIMIT 5
```

{{query:L09 · Block comment}}

#### L10 · Trailing semicolon

The final semicolon is accepted.

Keywords: `enterprise`, `lexer`, `semicolon`

```sql
SELECT id_country, iso_code FROM countries ORDER BY id_country;
```

{{query:L10 · Trailing semicolon}}

#### L11 · Semicolon and trailing comment

A comment after the final semicolon is accepted.

Keywords: `enterprise`, `lexer`, `semicolon`, `comment`

```sql
SELECT id_country, iso_code FROM countries ORDER BY id_country; -- done
```

{{query:L11 · Semicolon and trailing comment}}

#### L12 · Limit zero

LIMIT 0 returns no rows.

Keywords: `enterprise`, `lexer`, `limit`, `empty`

```sql
SELECT id_product, name FROM products ORDER BY id_product LIMIT 0
```

{{query:L12 · Limit zero}}

#### L13 · MySQL-style limit

LIMIT 3, 4 skips three rows and returns four.

Keywords: `enterprise`, `lexer`, `limit`, `offset`

```sql
SELECT id_product, name FROM products ORDER BY id_product LIMIT 3, 4
```

{{query:L13 · MySQL-style limit}}

#### L14 · Chained comparison

Comparisons associate from left to right.

Keywords: `enterprise`, `lexer`, `expression`

```sql
SELECT 1 < 2 = true AS chained, 2 > 3 = false AS chained_false
```

{{query:L14 · Chained comparison}}

#### L15 · Concatenation precedence

Concatenation binds before multiplication.

Keywords: `enterprise`, `lexer`, `expression`

```sql
SELECT 2 || 3 * 4 AS precedence, 2 || 3 + 4 AS text_sum
```

{{query:L15 · Concatenation precedence}}

#### L16 · Numeric text comparison

Numeric text is compared by value.

Keywords: `enterprise`, `lexer`, `numeric-text`

```sql
SELECT '010' = 10 AS numeric_text, ' 10 ' >= 10 AS padded_text
```

{{query:L16 · Numeric text comparison}}

#### L17 · Division by zero

Division by zero gives NULL.

Keywords: `enterprise`, `lexer`, `expression`, `null`

```sql
SELECT 10 / 0 AS division, 10 % 0 AS modulo
```

{{query:L17 · Division by zero}}

#### L18 · Star with an alias

The grammar accepts * with an output alias.

Keywords: `enterprise`, `lexer`, `select-star`, `alias`

```sql
SELECT * AS [row] FROM (VALUES (1, 'a'), (2, 'b')) AS t (n, s) ORDER BY n
```

{{query:L18 · Star with an alias}}

#### L19 · Qualified star

table.* expands every column of one source.

Keywords: `enterprise`, `lexer`, `select-star`, `qualified`

```sql
SELECT p.*, l.name AS line FROM products AS p INNER JOIN product_lines AS l ON l.id_line = p.id_line ORDER BY p.id_product LIMIT 5
```

{{query:L19 · Qualified star}}

#### L20 · Star and extra column

A bare star can be combined with another projection.

Keywords: `enterprise`, `lexer`, `select-star`

```sql
SELECT *, unit_price - unit_cost AS margin FROM products ORDER BY id_product LIMIT 5
```

{{query:L20 · Star and extra column}}

#### L21 · Lowercase keywords

Keywords are case-insensitive.

Keywords: `enterprise`, `lexer`, `keywords`

```sql
select id_product, name from products where unit_price >= 200 order by unit_price desc limit 5
```

{{query:L21 · Lowercase keywords}}

#### L22 · Lowercase functions

Function names are case-insensitive.

Keywords: `enterprise`, `lexer`, `functions`

```sql
select abs(-3) as a, round(3.1416, 2) as r, upper('a') as u, lower('B') as l
```

{{query:L22 · Lowercase functions}}

#### L23 · Comments between tokens

Comments may appear between tokens.

Keywords: `enterprise`, `lexer`, `comment`

```sql
SELECT /* first */ 1 + /* second */ 1 AS two, -- line
 2 + 2 AS four
```

{{query:L23 · Comments between tokens}}

#### L24 · Unicode alias

A Unicode identifier is accepted between brackets.

Keywords: `enterprise`, `lexer`, `unicode`, `alias`

```sql
SELECT id_country AS [año], name AS [nombre país] FROM countries ORDER BY id_country LIMIT 5
```

{{query:L24 · Unicode alias}}

#### L25 · Fully bracketed query

Tables, columns and aliases may all be bracketed.

Keywords: `enterprise`, `lexer`, `brackets`

```sql
SELECT [p].[id_product] AS [product id], [p].[name] AS [product name] FROM [products] AS [p] ORDER BY [p].[id_product] LIMIT 5
```

{{query:L25 · Fully bracketed query}}

### M · Scripts as tables

### N · EBNF limit cases

#### N01 · VALUES derived table with columns

A VALUES source declares its column names.

Keywords: `enterprise`, `ebnf`, `values`, `derived-table`

```sql
SELECT n, label FROM (VALUES (1, 'one'), (2, 'two')) AS t (n, label) ORDER BY n
```

{{query:N01 · VALUES derived table with columns}}

#### N02 · VALUES derived table without columns

The columns are named column1, column2 when no alias is given.

Keywords: `enterprise`, `ebnf`, `values`, `derived-table`

```sql
SELECT column1, column2 FROM (VALUES (1, 'one'), (2, 'two')) AS t ORDER BY column1
```

{{query:N02 · VALUES derived table without columns}}

#### N03 · ANY over VALUES

ANY accepts a VALUES query as its source.

Keywords: `enterprise`, `ebnf`, `any`, `values`

```sql
SELECT 2 = ANY (VALUES (1), (2)) AS any_match, 3 = ANY (VALUES (1), (2)) AS any_no_match
```

{{query:N03 · ANY over VALUES}}

#### N04 · ALL over VALUES

ALL accepts a VALUES query as its source.

Keywords: `enterprise`, `ebnf`, `all`, `values`

```sql
SELECT 2 = ALL (VALUES (2), (2)) AS all_match, 2 = ALL (VALUES (2), (3)) AS all_no_match
```

{{query:N04 · ALL over VALUES}}

#### N05 · Scalar subquery with VALUES

A VALUES query can be a scalar subquery.

Keywords: `enterprise`, `ebnf`, `values`, `scalar`

```sql
SELECT (VALUES (7)) AS seven, (VALUES (2 + 3)) AS five
```

{{query:N05 · Scalar subquery with VALUES}}

#### N06 · UNION ordered by position

ORDER BY 2 sorts the combined result by its second column.

Keywords: `enterprise`, `ebnf`, `union`, `order`

```sql
SELECT 'a' AS letter, 2 AS n UNION SELECT 'b', 1 ORDER BY 2
```

{{query:N06 · UNION ordered by position}}

#### N07 · INTERSECT ordered by position

ORDER BY 1 sorts the intersection.

Keywords: `enterprise`, `ebnf`, `intersect`, `order`

```sql
SELECT 2 AS n UNION SELECT 1 INTERSECT SELECT 1 UNION SELECT 2 ORDER BY 1
```

{{query:N07 · INTERSECT ordered by position}}

#### N08 · EXCEPT with LIMIT

LIMIT cuts the result of EXCEPT.

Keywords: `enterprise`, `ebnf`, `except`, `limit`

```sql
SELECT id_country FROM countries EXCEPT SELECT 1 ORDER BY id_country LIMIT 3
```

{{query:N08 · EXCEPT with LIMIT}}

#### N09 · NULL equals NULL

The = comparison with two nulls is null, not true.

Keywords: `enterprise`, `ebnf`, `null`, `comparison`

```sql
SELECT NULL = NULL AS null_equals_null, NULL IS NULL AS is_null, NOT (NULL = NULL) AS not_equal
```

{{query:N09 · NULL equals NULL}}

#### N10 · Three-valued AND and OR

NULL propagates through boolean operators.

Keywords: `enterprise`, `ebnf`, `null`, `logic`

```sql
SELECT TRUE AND NULL AS true_and_null, FALSE AND NULL AS false_and_null, TRUE OR NULL AS true_or_null, FALSE OR NULL AS false_or_null
```

{{query:N10 · Three-valued AND and OR}}

#### N11 · IN over VALUES

IN accepts a VALUES query.

Keywords: `enterprise`, `ebnf`, `in`, `values`

```sql
SELECT 2 IN (VALUES (1), (2)) AS in_match, 3 IN (VALUES (1), (2)) AS in_no_match
```

{{query:N11 · IN over VALUES}}

#### N12 · NOT IN over VALUES

NOT IN accepts a VALUES query.

Keywords: `enterprise`, `ebnf`, `not-in`, `values`

```sql
SELECT 3 NOT IN (VALUES (1), (2)) AS not_in_match, 2 NOT IN (VALUES (1), (2)) AS not_in_no_match
```

{{query:N12 · NOT IN over VALUES}}

#### N13 · EXISTS over VALUES

EXISTS accepts a VALUES query.

Keywords: `enterprise`, `ebnf`, `exists`, `values`

```sql
SELECT EXISTS (VALUES (1)) AS exists_true, EXISTS (SELECT 1 WHERE 1 = 0) AS exists_false
```

{{query:N13 · EXISTS over VALUES}}

#### N14 · LIKE with underscore and escape

The underscore wildcard and ESCAPE are tested together.

Keywords: `enterprise`, `ebnf`, `like`, `escape`

```sql
SELECT 'a_c' LIKE 'a!_c' ESCAPE '!' AS literal_underscore, 'abc' LIKE 'a_c' AS wildcard_underscore
```

{{query:N14 · LIKE with underscore and escape}}

#### N15 · Simple CASE without ELSE

A simple CASE with no ELSE returns NULL when no candidate matches.

Keywords: `enterprise`, `ebnf`, `case`, `null`

```sql
SELECT CASE 2 WHEN 1 THEN 'one' WHEN 2 THEN 'two' END AS match, CASE 3 WHEN 1 THEN 'one' END AS no_match
```

{{query:N15 · Simple CASE without ELSE}}

#### N16 · IF with NULL condition

A NULL condition is not true, so IF uses the else branch.

Keywords: `enterprise`, `ebnf`, `if`, `null`

```sql
SELECT IF(NULL, 'yes', 'no') AS null_condition, IF(TRUE, 'yes', 'no') AS true_condition
```

{{query:N16 · IF with NULL condition}}

#### N17 · COALESCE with many nulls

COALESCE returns the first non-null value.

Keywords: `enterprise`, `ebnf`, `coalesce`, `null`

```sql
SELECT COALESCE(NULL, NULL, 3) AS first_value, COALESCE(NULL, NULL) AS all_null
```

{{query:N17 · COALESCE with many nulls}}

#### N18 · NULLIF with numeric text

NULLIF uses the equality rules of =.

Keywords: `enterprise`, `ebnf`, `nullif`, `numeric-text`

```sql
SELECT NULLIF('3', 3) AS numeric_match, NULLIF('1e3', 1000) AS text_not_numeric
```

{{query:N18 · NULLIF with numeric text}}

#### N19 · COUNT without FROM

A SELECT without FROM works over one row with no columns.

Keywords: `enterprise`, `ebnf`, `no-from`, `count`

```sql
SELECT COUNT(*) AS one_row, COUNT(NULL) AS no_values
```

{{query:N19 · COUNT without FROM}}

#### N20 · Scalar aggregate subquery

A scalar subquery in SELECT returns one value.

Keywords: `enterprise`, `ebnf`, `scalar`, `aggregation`

```sql
SELECT (SELECT COUNT(*) FROM products) AS products, (SELECT MAX(unit_price) FROM products) AS max_price
```

{{query:N20 · Scalar aggregate subquery}}

### N · EBNF limit cases

#### N21 · Block and line comments between tokens

A block comment opens the query and a line comment cuts the column list; the engine must ignore both and return the first two rows by identifier.

Keywords: `enterprise`, `ebnf`, `lexicon`, `comments`

```sql
/* cabecera */ SELECT t.id_customer AS id, t.name AS name -- fin de línea
FROM customers AS t ORDER BY t.id_customer LIMIT 2
```

{{query:N21 · Block and line comments between tokens}}

#### N22 · Block comment without nesting

Block comments do not nest: the first */ closes the comment and the two numbers remain as expressions.

Keywords: `enterprise`, `ebnf`, `lexicon`, `comments`

```sql
SELECT /* a /* b */ 1 AS one, 2 AS two
```

{{query:N22 · Block comment without nesting}}

#### N23 · Doubled quotes and empty string

Doubled quotes inside single- and double-quoted strings, and an empty string; quotes are escaped by doubling them.

Keywords: `enterprise`, `ebnf`, `lexicon`, `strings`

```sql
SELECT 'a''b' AS single_quoted, "c""d" AS double_quoted, '' AS empty_text
```

{{query:N23 · Doubled quotes and empty string}}

#### N24 · Bracketed identifiers with a space and a reserved word

A table alias and a column alias in brackets, one of them a reserved word, and a qualified column written in brackets.

Keywords: `enterprise`, `ebnf`, `lexicon`, `brackets`, `alias`

```sql
SELECT [select].[name] AS [two words] FROM customers AS [select] ORDER BY [select].[id_customer] LIMIT 1
```

{{query:N24 · Bracketed identifiers with a space and a reserved word}}

#### N25 · Lexical forms of numbers

A decimal part without an integer, a trailing point and leading zeros: the three forms the lexer accepts.

Keywords: `enterprise`, `ebnf`, `lexicon`, `numbers`

```sql
SELECT .5 AS half, 1. AS trailing_point, 0002 AS leading_zeros
```

{{query:N25 · Lexical forms of numbers}}

#### N26 · Chained unary signs

Two unary signs in a row over a numeric column; the last applies first and the first decides the final sign.

Keywords: `enterprise`, `ebnf`, `expressions`, `unary`

```sql
SELECT - -credit_limit AS double_minus, + +credit_limit AS double_plus FROM customers ORDER BY id_customer LIMIT 1
```

{{query:N26 · Chained unary signs}}

#### N27 · Alternative comparison operators

The operators == and != are read as = and <>; <= and >= are also checked on literals.

Keywords: `enterprise`, `ebnf`, `expressions`, `comparison`

```sql
SELECT (1 == 1) AS double_equals, (1 != 2) AS different, (2 <> 2) AS different_angle, (3 <= 3) AS less_equal, (1 >= 2) AS greater_equal
```

{{query:N27 · Alternative comparison operators}}

#### N28 · Concatenation, arithmetic precedence and modulo

Concatenation of text and number, parentheses forcing precedence, modulo and concatenation with NULL.

Keywords: `enterprise`, `ebnf`, `expressions`, `concatenation`, `arithmetic`

```sql
SELECT 'a' || 1 AS text_and_number, (1 + 2) * 3 AS precedence, 7 % 4 AS remainder, NULL || 'x' AS concat_null
```

{{query:N28 · Concatenation, arithmetic precedence and modulo}}

#### N29 · Three-valued logic

OR, AND and NOT combined with NULL: the three results that are not simply true.

Keywords: `enterprise`, `ebnf`, `expressions`, `nulls`

```sql
SELECT (NULL OR TRUE) AS or_true, (FALSE AND NULL) AS and_false, NOT NULL AS not_null
```

{{query:N29 · Three-valued logic}}

#### N30 · Final semicolon followed by a comment

The query ends with a semicolon and then a line comment; nothing else may follow.

Keywords: `enterprise`, `ebnf`, `lexicon`, `semicolon`

```sql
SELECT id_customer AS id FROM customers ORDER BY id_customer LIMIT 1; -- comentario final
```

{{query:N30 · Final semicolon followed by a comment}}

#### N31 · DISTINCT without FROM

A DISTINCT query without FROM works over a single row and needs no tables.

Keywords: `enterprise`, `ebnf`, `select`, `distinct`, `sin-from`

```sql
SELECT DISTINCT 1 AS one, 'x' AS letter
```

{{query:N31 · DISTINCT without FROM}}

#### N32 · Scalar functions without FROM

Calls to scalar functions and to IF in a query without FROM, all with literals.

Keywords: `enterprise`, `ebnf`, `functions`, `sin-from`

```sql
SELECT ABS(-3) AS absolute, UPPER('hola') AS upper_text, SUBSTR('abcdef', 2, 2) AS slice, IF(1 = 1, 'yes', 'no') AS conditional
```

{{query:N32 · Scalar functions without FROM}}

#### N33 · Scalar subquery with SELECT and with VALUES

Two scalar subqueries in the projection: one counts rows and the other is a VALUES query.

Keywords: `enterprise`, `ebnf`, `subqueries`, `values`

```sql
SELECT (SELECT COUNT(*) FROM customers) AS total, (VALUES (2 + 3)) AS five
```

{{query:N33 · Scalar subquery with SELECT and with VALUES}}

#### N34 · Qualified star with a table alias

The table alias star expands to every column of the source and is ordered by the identifier.

Keywords: `enterprise`, `ebnf`, `select`, `star`, `alias`

```sql
SELECT t.* FROM customers AS t ORDER BY t.id_customer LIMIT 1
```

{{query:N34 · Qualified star with a table alias}}

#### N35 · Derived VALUES table with column aliases

A derived VALUES table declares two column names and is sorted by the second.

Keywords: `enterprise`, `ebnf`, `values`, `derived-table`

```sql
SELECT v.letter AS letter, v.number AS number FROM (VALUES ('b', 2), ('a', 1)) AS v (letter, number) ORDER BY v.number
```

{{query:N35 · Derived VALUES table with column aliases}}

#### N36 · VALUES query with ORDER BY and LIMIT

The VALUES query uses the implicit name column1 to sort and cut the result.

Keywords: `enterprise`, `ebnf`, `values`, `order-by`, `limit`

```sql
VALUES (3), (1), (2) ORDER BY column1 DESC LIMIT 2
```

{{query:N36 · VALUES query with ORDER BY and LIMIT}}

#### N37 · Derived subquery with alias

A subquery in FROM with its mandatory alias is read as a table and exposes column n.

Keywords: `enterprise`, `ebnf`, `subqueries`, `derived-table`

```sql
SELECT t.n AS n FROM (SELECT COUNT(*) AS n FROM customers) AS t
```

{{query:N37 · Derived subquery with alias}}

#### N38 · Projection alias used in WHERE

WHERE filters by the miles alias defined in SELECT; this is the dialect extension for output aliases.

Keywords: `enterprise`, `ebnf`, `alias`, `where`

```sql
SELECT credit_limit / 1000 AS thousands, id_customer AS id FROM customers WHERE thousands >= 1 ORDER BY id LIMIT 2
```

{{query:N38 · Projection alias used in WHERE}}

#### N39 · HAVING without GROUP BY

HAVING without GROUP BY filters the single global group formed by all rows.

Keywords: `enterprise`, `ebnf`, `aggregation`, `having`

```sql
SELECT COUNT(*) AS rows_count FROM customers HAVING COUNT(*) > 0
```

{{query:N39 · HAVING without GROUP BY}}

#### N40 · GROUP BY with an expression

GROUP BY repeats the SELECT expression and groups by the first letter of the category.

Keywords: `enterprise`, `ebnf`, `aggregation`, `group-by`

```sql
SELECT SUBSTR(segment, 1, 1) AS initial, COUNT(*) AS rows_count FROM customers GROUP BY SUBSTR(segment, 1, 1) ORDER BY initial
```

{{query:N40 · GROUP BY with an expression}}

#### N41 · ORDER BY with DESC and NULLS LAST

Nulls must go last even though the direction is descending, and the identifier breaks ties.

Keywords: `enterprise`, `ebnf`, `order-by`, `nulls`

```sql
SELECT phone AS value, id_customer AS id FROM customers ORDER BY phone DESC NULLS LAST, id_customer
```

{{query:N41 · ORDER BY with DESC and NULLS LAST}}

#### N42 · ORDER BY by position and by alias

The first key sorts by position 2 of the result and the second by the etiqueta alias.

Keywords: `enterprise`, `ebnf`, `order-by`, `alias`

```sql
SELECT name AS label, credit_limit AS number FROM customers ORDER BY 2 DESC, label ASC LIMIT 3
```

{{query:N42 · ORDER BY by position and by alias}}

#### N43 · Limit zero

A LIMIT 0 returns no rows even though the query is valid.

Keywords: `enterprise`, `ebnf`, `limit`

```sql
SELECT id_customer AS id FROM customers ORDER BY id_customer LIMIT 0
```

{{query:N43 · Limit zero}}

#### N44 · NOT BETWEEN, NOT LIKE and ESCAPE

The negated BETWEEN, the negated LIKE and the escape character with a literal underscore versus the wildcard are tested.

Keywords: `enterprise`, `ebnf`, `expressions`, `between`, `like`

```sql
SELECT (5 NOT BETWEEN 1 AND 3) AS out_of_range, ('abc' NOT LIKE 'a%') AS not_starts, ('a_c' LIKE 'a!_c' ESCAPE '!') AS literal_underscore, ('abc' LIKE 'a_c') AS wildcard
```

{{query:N44 · NOT BETWEEN, NOT LIKE and ESCAPE}}

#### N45 · IN and NOT IN with expressions and NULL

The IN list accepts expressions; a NULL inside the list leaves the result as NULL.

Keywords: `enterprise`, `ebnf`, `expressions`, `in`

```sql
SELECT (2 IN (1, 1 + 1, 3)) AS inside, (2 NOT IN (1, 3)) AS outside, (NULL IN (1, 2)) AS null_value
```

{{query:N45 · IN and NOT IN with expressions and NULL}}

#### N46 · IN and NOT IN over a VALUES query

The right side of IN is a VALUES query in parentheses.

Keywords: `enterprise`, `ebnf`, `expressions`, `in`, `values`

```sql
SELECT (9 IN (VALUES (1), (9))) AS inside, (10 NOT IN (VALUES (1), (9))) AS outside
```

{{query:N46 · IN and NOT IN over a VALUES query}}

#### N47 · EXISTS and NOT EXISTS

EXISTS in the projection and NOT EXISTS in the same query, with a subquery that finds rows or does not.

Keywords: `enterprise`, `ebnf`, `expressions`, `exists`

```sql
SELECT EXISTS (SELECT 1 FROM customers WHERE id_customer = 1) AS exists_value, NOT EXISTS (SELECT 1 FROM customers WHERE id_customer = -1) AS does_not_exist
```

{{query:N47 · EXISTS and NOT EXISTS}}

#### N48 · Quantified ANY, SOME and ALL

The three quantifiers are tested with a VALUES or SELECT query and an equality comparison.

Keywords: `enterprise`, `ebnf`, `expressions`, `quantifiers`

```sql
SELECT (2 = ANY (VALUES (1), (2))) AS any_match, (2 = SOME (SELECT id_customer FROM customers WHERE id_customer = 2)) AS some_match, (2 = ALL (VALUES (2), (2))) AS all_match
```

{{query:N48 · Quantified ANY, SOME and ALL}}

#### N49 · Chained comparisons and NOT

The chained comparison is evaluated left to right and NOT applies to the parenthesised comparison.

Keywords: `enterprise`, `ebnf`, `expressions`, `comparison`, `not`

```sql
SELECT (1 < 2) AS less, (1 = 1 = TRUE) AS chained_true, NOT (1 = 2) AS negated
```

{{query:N49 · Chained comparisons and NOT}}

#### N50 · Searched CASE with a nested CASE

A searched CASE contains another CASE in the THEN branch and tests a boolean column.

Keywords: `enterprise`, `ebnf`, `case`, `nesting`

```sql
SELECT CASE WHEN credit_limit > 0 THEN CASE WHEN is_active THEN 'active' ELSE 'inactive' END ELSE 'not positive' END AS result_class FROM customers ORDER BY id_customer LIMIT 1
```

{{query:N50 · Searched CASE with a nested CASE}}

#### N51 · Simple CASE and an ELSE branch with NULL

The simple form compares the value with each WHEN; the searched form returns NULL as a compatible type.

Keywords: `enterprise`, `ebnf`, `case`

```sql
SELECT CASE 2 WHEN 1 THEN 'one' WHEN 2 THEN 'two' ELSE 'other' END AS single_quoted, CASE WHEN 1 = 1 THEN 'yes' ELSE NULL END AS with_null
```

{{query:N51 · Simple CASE and an ELSE branch with NULL}}

#### N52 · Null-handling and conditional functions

COALESCE and IFNULL choose the first non-null value; NULLIF returns NULL when they match; IF with a null condition chooses ELSE.

Keywords: `enterprise`, `ebnf`, `functions`, `nulls`

```sql
SELECT COALESCE(NULL, phone, 'no data') AS value, IFNULL(NULL, 0) AS zero, NULLIF(1, 1) AS equal_values, IF(NULL, 'yes', 'no') AS null_condition FROM customers ORDER BY id_customer LIMIT 1
```

{{query:N52 · Null-handling and conditional functions}}

#### N53 · GROUP_CONCAT with options in non-canonical order

SEPARATOR is written before TOP and ORDER BY; the options may appear in any order inside the call.

Keywords: `enterprise`, `ebnf`, `aggregation`, `group-concat`

```sql
SELECT GROUP_CONCAT(DISTINCT name SEPARATOR '|' TOP 2 ORDER BY name DESC) AS list_text FROM customers
```

{{query:N53 · GROUP_CONCAT with options in non-canonical order}}

#### N54 · GROUP_CONCAT with its name in brackets

The name GROUP_CONCAT is also recognised in brackets, because the parser compares its value case-insensitively.

Keywords: `enterprise`, `ebnf`, `aggregation`, `group-concat`, `brackets`

```sql
SELECT [GROUP_CONCAT](name ORDER BY name ASC SEPARATOR '; ') AS list_text FROM customers
```

{{query:N54 · GROUP_CONCAT with its name in brackets}}

#### N55 · Aggregates with DISTINCT

COUNT, SUM and AVG with DISTINCT inside the call; the three aggregates are tested with the modifier.

Keywords: `enterprise`, `ebnf`, `aggregation`, `distinct`

```sql
SELECT COUNT(DISTINCT segment) AS categories, SUM(DISTINCT credit_limit) AS sum_values, AVG(DISTINCT credit_limit) AS average FROM customers
```

{{query:N55 · Aggregates with DISTINCT}}

#### N56 · Explicit LEFT OUTER JOIN

The optional OUTER word of LEFT JOIN is written explicitly and unmatched rows keep their left side.

Keywords: `enterprise`, `ebnf`, `join`, `left`

```sql
SELECT t.id_customer AS id, c.id_customer_order AS child FROM customers AS t LEFT OUTER JOIN customer_orders AS c ON c.id_customer = t.id_customer ORDER BY t.id_customer, c.id_customer_order LIMIT 4
```

{{query:N56 · Explicit LEFT OUTER JOIN}}

#### N57 · Explicit RIGHT OUTER JOIN

The optional OUTER word of RIGHT JOIN is written explicitly and unmatched rows keep their right side.

Keywords: `enterprise`, `ebnf`, `join`, `right`

```sql
SELECT t.id_customer AS id, c.id_customer_order AS child FROM customers AS t RIGHT OUTER JOIN customer_orders AS c ON c.id_customer = t.id_customer ORDER BY c.id_customer_order, t.id_customer LIMIT 4
```

{{query:N57 · Explicit RIGHT OUTER JOIN}}

#### N58 · JOIN without INNER

JOIN without the word INNER is equivalent to an INNER JOIN and ON is still mandatory.

Keywords: `enterprise`, `ebnf`, `join`, `inner`

```sql
SELECT t.id_customer AS id, c.id_customer_order AS child FROM customers AS t JOIN customer_orders AS c ON c.id_customer = t.id_customer ORDER BY t.id_customer, c.id_customer_order LIMIT 3
```

{{query:N58 · JOIN without INNER}}

#### N59 · EXCEPT DISTINCT with ORDER BY

EXCEPT with explicit DISTINCT removes value 2 and sorts the combined result by its first column.

Keywords: `enterprise`, `ebnf`, `set-operations`, `except`

```sql
SELECT id_customer AS n FROM customers WHERE id_customer IN (1, 2) EXCEPT DISTINCT SELECT 2 ORDER BY 1
```

{{query:N59 · EXCEPT DISTINCT with ORDER BY}}

#### N60 · INTERSECT DISTINCT with ORDER BY

INTERSECT with explicit DISTINCT keeps the common identifiers and sorts the intersection.

Keywords: `enterprise`, `ebnf`, `set-operations`, `intersect`

```sql
SELECT id_customer AS n FROM customers WHERE id_customer <= 3 INTERSECT DISTINCT SELECT id_customer FROM customers WHERE id_customer >= 2 ORDER BY 1
```

{{query:N60 · INTERSECT DISTINCT with ORDER BY}}

#### N61 · UNION ALL between VALUES and SELECT

The left operand is a VALUES query, the right one a SELECT, and the final ORDER BY acts on the union.

Keywords: `enterprise`, `ebnf`, `set-operations`, `union`, `values`

```sql
VALUES (10), (20) UNION ALL SELECT id_customer FROM customers WHERE id_customer = 1 ORDER BY 1 DESC LIMIT 3
```

{{query:N61 · UNION ALL between VALUES and SELECT}}

#### N62 · Correlated scalar subquery

The subquery counts the children of each outer row using alias t from inside.

Keywords: `enterprise`, `ebnf`, `subqueries`, `correlation`

```sql
SELECT t.id_customer AS id, (SELECT COUNT(*) FROM customer_orders AS c WHERE c.id_customer = t.id_customer) AS children FROM customers AS t ORDER BY t.id_customer LIMIT 3
```

{{query:N62 · Correlated scalar subquery}}

#### N63 · Table name qualifying columns

Columns are qualified with the table name in SELECT and ORDER BY, without an alias.

Keywords: `enterprise`, `ebnf`, `select`, `qualification`

```sql
SELECT customers.id_customer AS id FROM customers ORDER BY customers.id_customer LIMIT 1
```

{{query:N63 · Table name qualifying columns}}

#### N64 · PIVOT with FILTER (WHERE) and totals

Two conditional measures with FILTER: one counts rows with a positive number and the other sums only rows where the boolean is true.

Keywords: `enterprise`, `ebnf`, `pivot`, `filter`, `totals`

```sql
PIVOT FROM customers ROWS segment COLUMNS is_active VALUES COUNT(*) FILTER (WHERE credit_limit > 0) AS positive_rows, SUM(credit_limit) FILTER (WHERE is_active) AS active_total TOTALS ON ROWS GRAND ON COLUMNS GRAND
```

{{query:N64 · PIVOT with FILTER (WHERE) and totals}}

#### N65 · PIVOT with a DISTINCT aggregate and FILTER

A DISTINCT aggregate can carry FILTER; distinct non-negative numeric values are counted.

Keywords: `enterprise`, `ebnf`, `pivot`, `filter`, `distinct`

```sql
PIVOT FROM customers ROWS segment COLUMNS is_active VALUES COUNT(DISTINCT credit_limit) FILTER (WHERE credit_limit >= 0) AS distinct_values
```

{{query:N65 · PIVOT with a DISTINCT aggregate and FILTER}}

#### N66 · TOTALS ALL with label, ONLY and COMPUTE

ALL combines its options: POSITION BEFORE, its own label, ONLY on one measure and computation from the source.

Keywords: `enterprise`, `ebnf`, `pivot`, `totals`, `only`

```sql
PIVOT FROM customers ROWS segment, name COLUMNS is_active VALUES COUNT(*) AS n, SUM(credit_limit) AS total TOTALS ALL POSITION BEFORE AS 'Total' ONLY n COMPUTE FROM SOURCE
```

{{query:N66 · TOTALS ALL with label, ONLY and COMPUTE}}

#### N67 · Options of a total in free order

The AS, ONLY and POSITION options of a total are written in an unusual order and must be read the same way.

Keywords: `enterprise`, `ebnf`, `pivot`, `totals`

```sql
PIVOT FROM customers ROWS segment, name COLUMNS is_active VALUES COUNT(*) AS n TOTALS ON ROWS GRAND AS 'Total rows' ONLY n POSITION BEFORE
```

{{query:N67 · Options of a total in free order}}

#### N68 · LIMIT without RANKED BY using the axis ORDER BY

Without RANKED BY, LIMIT applies the same axis ORDER BY and leaves the first two categories.

Keywords: `enterprise`, `ebnf`, `pivot`, `limit`, `order-by`

```sql
PIVOT FROM customers ROWS segment ORDER BY segment DESC LIMIT 2 COLUMNS is_active VALUES COUNT(*) AS n
```

{{query:N68 · LIMIT without RANKED BY using the axis ORDER BY}}

#### N69 · LIMIT with a range parameter

The LIMIT value is a range parameter; the test uses the first default value.

Keywords: `enterprise`, `ebnf`, `pivot`, `limit`, `parameters`

```sql
PIVOT FROM customers ROWS segment ORDER BY segment LIMIT {{ 1..2 }} COLUMNS is_active VALUES COUNT(*) AS n
```

{{query:N69 · LIMIT with a range parameter}}

#### N70 · FILL with a range parameter

A measure fill accepts a parameter; the test uses the first value of the range.

Keywords: `enterprise`, `ebnf`, `pivot`, `fill`, `parameters`

```sql
PIVOT FROM customers ROWS segment COLUMNS is_active VALUES AVG(credit_limit) AS average FILL {{ 0..1 }}
```

{{query:N70 · FILL with a range parameter}}

#### N71 · FILL with a negative decimal number

NO_DATA accepts a signed number with a decimal part as its fill value.

Keywords: `enterprise`, `ebnf`, `pivot`, `fill`

```sql
PIVOT FROM customers ROWS segment COLUMNS is_active VALUES AVG(credit_limit) AS average DEFAULT FILL NO_DATA -0.5
```

{{query:N71 · FILL with a negative decimal number}}

#### N72 · Fill with both cases in reverse order

NULL_RESULT is written before NO_DATA; each case keeps its own value.

Keywords: `enterprise`, `ebnf`, `pivot`, `fill`

```sql
PIVOT FROM customers ROWS segment COLUMNS is_active VALUES AVG(credit_limit) AS average DEFAULT FILL NULL_RESULT 'null' NO_DATA 'empty'
```

{{query:N72 · Fill with both cases in reverse order}}

#### N73 · KEEP over a measure alias

The KEEP predicate uses the n alias of the COUNT(*) measure to keep categories with more than one row.

Keywords: `enterprise`, `ebnf`, `pivot`, `keep`, `alias`

```sql
PIVOT FROM customers ROWS segment KEEP n > 1 COLUMNS is_active VALUES COUNT(*) AS n
```

{{query:N73 · KEEP over a measure alias}}

#### N74 · PIVOT aliases colliding with reserved words

The rows, values and limit aliases are written in brackets because inside PIVOT they are reserved words.

Keywords: `enterprise`, `ebnf`, `pivot`, `alias`, `brackets`

```sql
PIVOT FROM customers ROWS segment AS [rows] COLUMNS is_active AS [values] VALUES COUNT(*) AS [limit]
```

{{query:N74 · PIVOT aliases colliding with reserved words}}

#### N75 · PIVOT from a derived VALUES table

The PIVOT source is a derived VALUES table with its columns named in parentheses.

Keywords: `enterprise`, `ebnf`, `pivot`, `values`, `derived-table`

```sql
PIVOT FROM (VALUES ('a', 1), ('a', 2), ('b', 1)) AS v (letter, number) ROWS letter COLUMNS number VALUES COUNT(*) AS c
```

{{query:N75 · PIVOT from a derived VALUES table}}

#### N76 · PIVOT with comments and semicolon

The PIVOT carries comments before and inside FROM and ends with a semicolon.

Keywords: `enterprise`, `ebnf`, `pivot`, `comments`

```sql
-- origen con comentario
PIVOT FROM customers /* filtro */ ROWS segment COLUMNS is_active VALUES COUNT(*) AS n;
```

{{query:N76 · PIVOT with comments and semicolon}}

#### N77 · PIVOT with nested CONCAT

A CONCAT measure contains another CONCAT call as an argument and composes the text with COUNT(*).

Keywords: `enterprise`, `ebnf`, `pivot`, `concat`

```sql
PIVOT FROM customers ROWS segment COLUMNS is_active VALUES CONCAT('n=', CONCAT(COUNT(*))) AS phrase
```

{{query:N77 · PIVOT with nested CONCAT}}

#### N78 · SHOW without alias

SHOW percentage of the grand total in a measure with no explicit alias; the engine derives its name.

Keywords: `enterprise`, `ebnf`, `pivot`, `show`

```sql
PIVOT FROM customers ROWS segment COLUMNS is_active VALUES COUNT(*) SHOW PCT_OF_GRAND_TOTAL
```

{{query:N78 · SHOW without alias}}

#### N79 · PIVOT with a null label and hiding

One axis labels its null member with NULLS AS and the other hides it with NULLS HIDE.

Keywords: `enterprise`, `ebnf`, `pivot`, `nulls`

```sql
PIVOT FROM customers ROWS segment NULLS AS '(no city)' COLUMNS is_active NULLS HIDE VALUES COUNT(*) AS n
```

{{query:N79 · PIVOT with a null label and hiding}}

#### N80 · PIVOT from a derived subquery

The PIVOT source is a subquery with an alias, a filter and two renamed columns.

Keywords: `enterprise`, `ebnf`, `pivot`, `subquery`

```sql
PIVOT FROM (SELECT segment AS group_name, is_active AS active FROM customers WHERE credit_limit > 0) AS t ROWS group_name COLUMNS active VALUES COUNT(*) AS n
```

{{query:N80 · PIVOT from a derived subquery}}

#### N81 · TOTALS ALL with COMPUTE FROM SOURCE

TOTALS ALL with no other options walks every level of both axes and COMPUTE FROM SOURCE recomputes the totals from the whole source.

Keywords: `enterprise`, `ebnf`, `pivot`, `totals`

```sql
PIVOT FROM customers ROWS segment COLUMNS is_active VALUES COUNT(*) AS n TOTALS ALL COMPUTE FROM SOURCE
```

{{query:N81 · TOTALS ALL with COMPUTE FROM SOURCE}}

#### N82 · GROUP_CONCAT with two order keys and NULLS LAST

The call combines DISTINCT, TOP, two ORDER BY keys (one with NULLS LAST) and SEPARATOR; each option appears only once.

Keywords: `enterprise`, `ebnf`, `aggregation`, `group-concat`

```sql
SELECT GROUP_CONCAT(DISTINCT name TOP 2 ORDER BY name DESC, segment ASC NULLS LAST SEPARATOR ',') AS list_text FROM customers
```

{{query:N82 · GROUP_CONCAT with two order keys and NULLS LAST}}

#### N83 · PIVOT with FILTER inside an arithmetic measure

A measure doubles a COUNT(*) conditioned with FILTER (WHERE expression); the condition cannot be empty.

Keywords: `enterprise`, `ebnf`, `pivot`, `filter`

```sql
PIVOT FROM customers ROWS segment COLUMNS is_active VALUES COUNT(*) FILTER (WHERE credit_limit > 0) * 2 AS double_positives
```

{{query:N83 · PIVOT with FILTER inside an arithmetic measure}}

#### N84 · COUNT DISTINCT over a CASE expression

COUNT(DISTINCT expression) accepts a CASE expression; it counts the categories of rows with the true boolean.

Keywords: `enterprise`, `ebnf`, `aggregation`, `distinct`

```sql
SELECT COUNT(DISTINCT CASE WHEN is_active THEN segment END) AS active_categories, COUNT(*) AS rows_count FROM customers
```

{{query:N84 · COUNT DISTINCT over a CASE expression}}

### O · Macroqueries

#### O01 · Macroquery for orders, customers and products

Analytical order query with customer, products and stock: several correlated subqueries in the ON clauses of INNER JOIN (EXISTS with AVG and IN, ALL with MIN, COALESCE with SUM), a derived table with UNION ALL, GROUP_CONCAT with DISTINCT and ORDER BY, a CASE with a range parameter, a LIKE filter with a SELECT parameter and ESCAPE, GROUP BY, HAVING, ORDER BY and LIMIT/OFFSET.

Keywords: `enterprise`, `macroquery`, `macroquery`, `subqueries`, `join`, `group-concat`, `parameters`, `case`

```sql
/* Analytical macroquery for orders and customers with nested subqueries */
SELECT
  DISTINCT o.id_customer_order AS order_id,
  UPPER(TRIM(c.name)) AS clean_customer,
  COALESCE(GROUP_CONCAT(DISTINCT SUBSTR(p.sku, 1, 8) ORDER BY p.sku ASC SEPARATOR ' | '), 'NO_SKU') AS sku_summary,
  CASE
    WHEN SUM(oi.quantity * oi.unit_price) >= {{ 50..500 | Threshold amount }} THEN 'HIGH_VALUE'
    WHEN SUM(oi.quantity * oi.unit_price) > 0 THEN 'STANDARD'
    ELSE 'ZERO'
  END AS order_segment,
  COUNT(oi.id_customer_order_line) AS line_count,
  SUM(oi.quantity * oi.unit_price) AS gross_amount
FROM
  customer_orders AS o
  INNER JOIN customers AS c
    ON c.id_customer = o.id_customer
    AND c.is_active = TRUE
    AND EXISTS (
      SELECT 1
      FROM customer_order_lines AS lpc
        INNER JOIN products AS prod
          ON prod.id_product = lpc.id_product
          AND prod.is_active = TRUE
          AND prod.unit_price <= (
            SELECT AVG(prod2.unit_price)
            FROM products AS prod2
            WHERE prod2.is_active = TRUE
          )
          AND prod.id_line IN (
            SELECT lp2.id_line
            FROM product_lines AS lp2
            WHERE lp2.is_active = TRUE
          )
      WHERE
        lpc.id_customer_order = o.id_customer_order
        AND lpc.quantity > 0
    )
  INNER JOIN customer_order_lines AS oi
    ON oi.id_customer_order = o.id_customer_order
    AND oi.discount_pct = (
      SELECT MIN(oi_min.discount_pct)
      FROM customer_order_lines AS oi_min
      WHERE oi_min.id_customer_order = o.id_customer_order
    )
    AND oi.unit_price >= ALL (
      SELECT oi_sub.unit_price
      FROM customer_order_lines AS oi_sub
      WHERE oi_sub.id_customer_order = o.id_customer_order
    )
  INNER JOIN products AS p
    ON p.id_product = oi.id_product
    AND p.id_line IN (
      SELECT lp.id_line
      FROM product_lines AS lp
      WHERE lp.is_active = TRUE
        AND EXISTS (
          SELECT 1
          FROM inventory AS st
          WHERE st.id_product = p.id_product
            AND st.quantity > 0
            AND st.id_warehouse IN (
              SELECT w.id_warehouse
              FROM warehouses AS w
              WHERE w.capacity > 0
            )
        )
    )
  INNER JOIN (
    SELECT lp3.id_line, lp3.name AS label
    FROM product_lines AS lp3
    WHERE lp3.is_active = TRUE
      AND lp3.id_line >= {{ 1..5 | Minimum line }}

    UNION ALL

    SELECT 0 AS id_line, 'NO_LINE' AS label
  ) AS extra_lines
    ON extra_lines.id_line = p.id_line
    AND extra_lines.id_line >= (
      SELECT MIN(lp4.id_line)
      FROM product_lines AS lp4
      WHERE lp4.is_active = TRUE
    )
WHERE
  o.status NOT IN ('cancelled', 'draft')
  AND c.name LIKE {{ SELECT 'C%' | Customer prefix }} ESCAPE '!'
GROUP BY
  o.id_customer_order,
  c.name,
  c.id_city,
  c.email,
  c.segment,
  o.status,
  o.order_date,
  extra_lines.id_line
HAVING
  COUNT(oi.id_customer_order_line) >= 1
  AND SUM(oi.quantity * oi.unit_price) > 0
ORDER BY
  gross_amount DESC NULLS LAST,
  order_id ASC
LIMIT 50 OFFSET 0;
```

{{query:O01 · Macroquery for orders, customers and products}}

#### O02 · Macroquery for purchases and suppliers

Analytical supplier-order query with products and warehouses: nested subqueries in the ON clauses (EXISTS with AVG and IN, ALL with MIN, COALESCE with SUM), a derived table with UNION ALL, GROUP_CONCAT of SKUs, a CASE with a range parameter, LIKE with a SELECT parameter, status filters, GROUP BY, HAVING and ordering with LIMIT/OFFSET.

Keywords: `enterprise`, `macroquery`, `macroquery`, `subqueries`, `join`, `group-concat`, `parameters`, `case`

```sql
/* Analytical macroquery for purchases and suppliers with nested subqueries */
SELECT
  DISTINCT s.id_supplier AS id_supplier,
  UPPER(TRIM(s.name)) AS clean_supplier,
  COALESCE(GROUP_CONCAT(DISTINCT SUBSTR(p.sku, 1, 8) ORDER BY p.sku ASC SEPARATOR ' | '), 'NO_SKU') AS sku_summary,
  CASE
    WHEN SUM(lp.quantity * lp.unit_cost) >= {{ 500..1400 | Threshold amount }} THEN 'HIGH_VOLUME'
    WHEN SUM(lp.quantity * lp.unit_cost) > 0 THEN 'STANDARD'
    ELSE 'ZERO'
  END AS purchase_segment,
  COUNT(lp.id_supplier_order_line) AS line_count,
  SUM(lp.quantity * lp.unit_cost) AS gross_cost
FROM
  supplier_orders AS o
  INNER JOIN suppliers AS s
    ON s.id_supplier = o.id_supplier
    AND s.is_active = TRUE
    AND EXISTS (
      SELECT 1
      FROM supplier_order_lines AS lpp
        INNER JOIN products AS pr
          ON pr.id_product = lpp.id_product
          AND pr.is_active = TRUE
          AND pr.unit_cost <= (
            SELECT AVG(pr2.unit_cost)
            FROM products AS pr2
            WHERE pr2.is_active = TRUE
          )
          AND pr.id_line IN (
            SELECT pl2.id_line
            FROM product_lines AS pl2
            WHERE pl2.is_active = TRUE
          )
      WHERE
        lpp.id_supplier_order = o.id_supplier_order
        AND lpp.quantity > 0
    )
  INNER JOIN supplier_order_lines AS lp
    ON lp.id_supplier_order = o.id_supplier_order
    AND lp.discount_pct = (
      SELECT MIN(lp_min.discount_pct)
      FROM supplier_order_lines AS lp_min
      WHERE lp_min.id_supplier_order = o.id_supplier_order
    )
    AND lp.unit_cost >= ALL (
      SELECT lp_sub.unit_cost
      FROM supplier_order_lines AS lp_sub
      WHERE lp_sub.id_supplier_order = o.id_supplier_order
    )
  INNER JOIN products AS p
    ON p.id_product = lp.id_product
    AND p.id_line IN (
      SELECT pl.id_line
      FROM product_lines AS pl
      WHERE pl.is_active = TRUE
        AND EXISTS (
          SELECT 1
          FROM inventory AS st
          WHERE st.id_product = p.id_product
            AND st.quantity > 0
            AND st.id_warehouse IN (
              SELECT w.id_warehouse
              FROM warehouses AS w
              WHERE w.is_active = TRUE
            )
        )
    )
  INNER JOIN (
    SELECT pl3.id_line, pl3.name AS label
    FROM product_lines AS pl3
    WHERE pl3.is_active = TRUE
      AND pl3.id_line >= {{ 1..5 | Minimum line }}

    UNION ALL

    SELECT 0 AS id_line, 'NO_LINE' AS label
  ) AS extra_lines
    ON extra_lines.id_line = p.id_line
    AND extra_lines.id_line >= (
      SELECT MIN(pl4.id_line)
      FROM product_lines AS pl4
      WHERE pl4.is_active = TRUE
    )
WHERE
  o.status NOT IN ('cancelled', 'draft')
  AND s.name LIKE {{ SELECT 'A%' | Supplier prefix }} ESCAPE '!'
GROUP BY
  s.id_supplier,
  s.name
HAVING
  COUNT(lp.id_supplier_order_line) >= 1
  AND SUM(lp.quantity * lp.unit_cost) > 0
ORDER BY
  gross_cost DESC NULLS LAST,
  id_supplier ASC
LIMIT 50 OFFSET 0;
```

{{query:O02 · Macroquery for purchases and suppliers}}

### P · PIVOT ORDER BY with CASE

#### P01 · Searched CASE in the ROWS ORDER BY

The row axis is sorted with a searched CASE over the city/segment dimension: the first value gets key 0 and the rest get key 1; the second criterion breaks ties in ascending order.

Keywords: `enterprise`, `pivot`, `pivot`, `case`, `order-by`, `rows`

```sql
PIVOT FROM customers
ROWS segment
ORDER BY CASE WHEN segment = 'Retail' THEN 0 ELSE 1 END, segment ASC
COLUMNS is_active
VALUES COUNT(*) AS n
```

{{query:P01 · Searched CASE in the ROWS ORDER BY}}

#### P02 · Simple CASE in the COLUMNS ORDER BY

The column axis uses a simple CASE: it compares the dimension with the given value and puts that member first; the second criterion sorts the rest alphabetically.

Keywords: `enterprise`, `pivot`, `pivot`, `case`, `order-by`, `columns`

```sql
PIVOT FROM customers
ROWS is_active
COLUMNS segment
ORDER BY CASE segment WHEN 'Retail' THEN 0 ELSE 1 END, segment ASC
VALUES COUNT(*) AS n
```

{{query:P02 · Simple CASE in the COLUMNS ORDER BY}}

#### P03 · CASE with an aggregate and a measure alias in the ROWS ORDER BY

The CASE in ORDER BY combines the aggregate COUNT(*) and the measure alias n: row members are sorted by their aggregate values, not only by the dimension.

Keywords: `enterprise`, `pivot`, `pivot`, `case`, `order-by`, `rows`, `aggregates`

```sql
PIVOT FROM customers
ROWS segment
ORDER BY CASE WHEN COUNT(*) > 1 THEN 0 WHEN n > 0 THEN 1 ELSE 2 END, segment ASC
COLUMNS is_active
VALUES COUNT(*) AS n
```

{{query:P03 · CASE with an aggregate and a measure alias in the ROWS ORDER BY}}

#### P04 · CASE with an aggregate in the COLUMNS ORDER BY

Column ordering is decided by a CASE that evaluates the aggregate COUNT(*) for each column member; the second criterion keeps a stable order.

Keywords: `enterprise`, `pivot`, `pivot`, `case`, `order-by`, `columns`, `aggregates`

```sql
PIVOT FROM customers
ROWS is_active
COLUMNS segment
ORDER BY CASE WHEN COUNT(*) > 1 THEN 0 ELSE 1 END, segment ASC
VALUES COUNT(*) AS n
```

{{query:P04 · CASE with an aggregate in the COLUMNS ORDER BY}}

### Q · PIVOT macroquery

#### Q01 · PIVOT macroquery for customers and orders

Analytical PIVOT over customers and orders with INNER JOIN and subqueries in the ON clause (AVG and EXISTS with INNER JOIN and MAX), a CASE as a row dimension, ORDER BY with CASE on rows and columns, measures with FILTER, CONCAT, TOTALS ALL, ONLY, COMPUTE FROM SOURCE, DEFAULT FILL and range and SELECT parameters.

Keywords: `enterprise`, `macroquery`, `pivot`, `subqueries`, `case`, `parameters`

```sql
/* Analytical PIVOT macroquery with joins and subqueries in the source */
PIVOT FROM customers AS t
INNER JOIN customer_orders AS c
  ON c.id_customer = t.id_customer
  AND c.id_warehouse >= (
    SELECT AVG(c2.id_warehouse)
    FROM customer_orders AS c2
    WHERE c2.id_customer = t.id_customer
  )
  AND EXISTS (
    SELECT 1
    FROM customers AS t2
    INNER JOIN customer_orders AS c3
      ON c3.id_customer = t2.id_customer
      AND c3.id_warehouse <= (
        SELECT MAX(c4.id_warehouse)
        FROM customer_orders AS c4
      )
    WHERE t2.id_customer = t.id_customer
      AND t2.is_active IN (TRUE, FALSE)
  )
WHERE t.name LIKE {{ SELECT '%' | Name pattern }} ESCAPE '!'
ROWS
  CASE WHEN t.credit_limit >= {{ 5000..5999 | High threshold }} THEN 'HIGH' ELSE 'LOW' END AS band
  ORDER BY CASE WHEN band = 'HIGH' THEN 0 ELSE 1 END, band
COLUMNS
  c.priority
  ORDER BY c.priority ASC NULLS LAST
VALUES
  COUNT(*) AS rows_count,
  COUNT(*) FILTER (WHERE t.is_active) AS flagged,
  SUM(c.id_warehouse) AS total,
  AVG(c.id_warehouse) AS average,
  CONCAT('n=', COUNT(*)) AS label
TOTALS ALL POSITION BEFORE AS 'Total' ONLY rows_count COMPUTE FROM SOURCE
DEFAULT FILL NO_DATA 0;
```

{{query:Q01 · PIVOT macroquery for customers and orders}}

## Scripts

### A · Basics and filtering

### B · Aggregation and grouping

### C · Joins

### D · Subqueries

### E · Set operations

### F · CASE, functions and expressions

### Business analysis

#### Indicators

##### K · Business indicators

### Integrity and quality

#### Controls

##### J · Integrity checks

### G · Views and queries as tables

### H · Parameters

### I · PIVOT

### L · Lexer and aliases

### M · Scripts as tables

#### Products by line (script)

Groups products by line with a Map and returns one row per line.

Keywords: `enterprise`, `scripts`, `map`, `group-by`

```js
const products = tables["products"];
const lines = tables["product_lines"];
const groups = new Map();
products.forEach((product) => {
  const key = product.id_line;
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(product);
});
return lines.map((line) => {
  const list = groups.get(line.id_line) || [];
  const total = list.reduce((sum, product) => sum + product.unit_price, 0);
  return {
    id_line: line.id_line,
    line: line.name,
    products: list.length,
    avg_price: list.length ? Math.round((total / list.length) * 100) / 100 : 0,
  };
}).sort((a, b) => a.id_line - b.id_line);
```

{{script:Products by line (script)}}

#### Customer revenue (script)

Joins sales and sale lines with a Map and returns the ten best customers.

Keywords: `enterprise`, `scripts`, `map`, `join`, `revenue`

```js
const sales = tables["sales"];
const saleLines = tables["sale_lines"];
const customers = tables["customers"];
const bySale = new Map();
saleLines.forEach((line) => {
  const amount = line.quantity * line.unit_price * (1 - line.discount_pct / 100);
  bySale.set(line.id_sale, (bySale.get(line.id_sale) || 0) + amount);
});
const byCustomer = new Map();
sales.forEach((sale) => {
  const amount = bySale.get(sale.id_sale) || 0;
  byCustomer.set(sale.id_customer, (byCustomer.get(sale.id_customer) || 0) + amount);
});
return customers.map((customer) => ({
  id_customer: customer.id_customer,
  customer: customer.name,
  revenue: Math.round((byCustomer.get(customer.id_customer) || 0) * 100) / 100,
})).sort((a, b) => b.revenue - a.revenue).slice(0, 10);
```

{{script:Customer revenue (script)}}

#### Top products with flatMap (script)

Uses flatMap and destructuring to flatten sale lines.

Keywords: `enterprise`, `scripts`, `flatmap`, `destructuring`, `revenue`

```js
const products = new Map(tables["products"].map((product) => [product.id_product, product]));
const groups = new Map();
tables["sale_lines"].flatMap((line) => {
  const product = products.get(line.id_product);
  return product ? [{ name: product.name, units: line.quantity, revenue: line.quantity * line.unit_price * (1 - line.discount_pct / 100) }] : [];
}).forEach(({ name, units, revenue }) => {
  if (!groups.has(name)) groups.set(name, { units: 0, revenue: 0 });
  const group = groups.get(name);
  group.units += units;
  group.revenue += revenue;
});
return Array.from(groups.entries()).map(([product, group]) => ({
  product: product,
  units: group.units,
  revenue: Math.round(group.revenue * 100) / 100,
})).sort((a, b) => b.revenue - a.revenue).slice(0, 8);
```

{{script:Top products with flatMap (script)}}

#### Stock by warehouse (script)

Filters inventory for every warehouse and adds the units.

Keywords: `enterprise`, `scripts`, `filter`, `reduce`, `inventory`

```js
const inventory = tables["inventory"];
return tables["warehouses"].map((warehouse) => {
  const rows = inventory.filter((row) => row.id_warehouse === warehouse.id_warehouse);
  return {
    id_warehouse: warehouse.id_warehouse,
    warehouse: warehouse.name,
    products: rows.length,
    units: rows.reduce((sum, row) => sum + row.quantity, 0),
  };
}).sort((a, b) => b.units - a.units);
```

{{script:Stock by warehouse (script)}}

#### Supplier spend (script)

Joins purchases and purchase lines to rank suppliers by spend.

Keywords: `enterprise`, `scripts`, `join`, `map`, `purchases`

```js
const suppliers = new Map(tables["suppliers"].map((supplier) => [supplier.id_supplier, supplier.name]));
const purchases = new Map(tables["purchases"].map((purchase) => [purchase.id_purchase, purchase]));
const spend = new Map();
tables["purchase_lines"].forEach((line) => {
  const purchase = purchases.get(line.id_purchase);
  if (!purchase) return;
  const amount = line.quantity * line.unit_cost * (1 - line.discount_pct / 100);
  spend.set(purchase.id_supplier, (spend.get(purchase.id_supplier) || 0) + amount);
});
return Array.from(spend.entries()).map(([id, amount]) => ({
  supplier: suppliers.get(id) || "—",
  spend: Math.round(amount * 100) / 100,
})).sort((a, b) => b.spend - a.spend).slice(0, 10);
```

{{script:Supplier spend (script)}}

#### Invoice balances (script)

Computes invoice totals and payments with two Maps.

Keywords: `enterprise`, `scripts`, `map`, `invoices`, `payments`

```js
const saleLines = new Map(tables["sale_lines"].map((line) => [line.id_sale_line, line]));
const totals = new Map();
tables["invoice_lines"].forEach((invoiceLine) => {
  const line = saleLines.get(invoiceLine.id_sale_line);
  if (!line) return;
  const amount = line.quantity * line.unit_price * (1 - line.discount_pct / 100);
  totals.set(invoiceLine.id_invoice, (totals.get(invoiceLine.id_invoice) || 0) + amount);
});
const paid = new Map();
tables["payments"].forEach((payment) => {
  paid.set(payment.id_invoice, (paid.get(payment.id_invoice) || 0) + payment.amount);
});
return tables["invoices"].slice(0, 15).map((invoice) => {
  const total = totals.get(invoice.id_invoice) || 0;
  const received = paid.get(invoice.id_invoice) || 0;
  return {
    invoice_number: invoice.invoice_number,
    total: Math.round(total * 100) / 100,
    paid: Math.round(received * 100) / 100,
    balance: Math.round((total - received) * 100) / 100,
  };
});
```

{{script:Invoice balances (script)}}

#### Delivery performance (script)

Compares each delivery date with the required date of its order.

Keywords: `enterprise`, `scripts`, `date`, `join`, `delivery`

```js
const orders = new Map(tables["customer_orders"].map((order) => [order.id_customer_order, order]));
const sales = new Map(tables["sales"].map((sale) => [sale.id_sale, sale]));
return tables["delivery_notes"].map((delivery) => {
  const sale = sales.get(delivery.id_sale);
  const order = sale && sale.id_customer_order ? orders.get(sale.id_customer_order) : null;
  let daysLate = null;
  if (order) {
    daysLate = Math.round((Date.parse(delivery.delivery_date) - Date.parse(order.required_date)) / 86400000);
  }
  return {
    delivery_number: delivery.delivery_number,
    delivery_date: delivery.delivery_date,
    required_date: order ? order.required_date : null,
    days_late: daysLate,
    late: daysLate !== null && daysLate > 0,
  };
}).filter((row) => row.late).slice(0, 15);
```

{{script:Delivery performance (script)}}

#### Product margin bands (script)

Uses switch, Math and a Set to classify product margins.

Keywords: `enterprise`, `scripts`, `switch`, `set`, `margin`

```js
const bands = new Set(["low", "medium", "high"]);
return tables["products"].map((product) => {
  const margin = product.unit_price - product.unit_cost;
  const percentage = Math.round((margin / product.unit_price) * 1000) / 10;
  let band;
  switch (true) {
    case percentage < 40: band = "low"; break;
    case percentage < 60: band = "medium"; break;
    default: band = "high";
  }
  return {
    product: product.name,
    margin: Math.round(margin * 100) / 100,
    percentage: percentage,
    band: bands.has(band) ? band : "unknown",
  };
}).sort((a, b) => a.percentage - b.percentage).slice(0, 12);
```

{{script:Product margin bands (script)}}

#### Customer segments (script)

Groups customers with a Map and returns Object.fromEntries.

Keywords: `enterprise`, `scripts`, `map`, `fromentries`, `customers`

```js
const groups = new Map();
tables["customers"].forEach((customer) => {
  const key = customer.segment || "—";
  const current = groups.get(key) || { customers: 0, credit: 0 };
  current.customers += 1;
  current.credit += customer.credit_limit || 0;
  groups.set(key, current);
});
return Object.fromEntries(Array.from(groups.entries()).map(([segment, group]) => [segment, group.customers]));
```

{{script:Customer segments (script)}}

#### Monthly sales (script)

Reduces sales by month and sorts the result.

Keywords: `enterprise`, `scripts`, `reduce`, `sort`, `date`

```js
const groups = tables["sales"].reduce((accumulator, sale) => {
  const month = sale.sale_date.slice(0, 7);
  accumulator[month] = (accumulator[month] || 0) + 1;
  return accumulator;
}, {});
return Object.keys(groups).sort().map((month) => ({ month: month, sales: groups[month] }));
```

{{script:Monthly sales (script)}}

#### Payment methods (script)

Computes counts and percentages with toFixed.

Keywords: `enterprise`, `scripts`, `reduce`, `tofixed`, `payments`

```js
const groups = tables["sales"].reduce((accumulator, sale) => {
  const key = sale.payment_method || "—";
  accumulator[key] = (accumulator[key] || 0) + 1;
  return accumulator;
}, {});
const total = Object.values(groups).reduce((sum, value) => sum + value, 0);
return Object.entries(groups).map(([method, count]) => ({
  method: method,
  sales: count,
  percentage: total ? ((count / total) * 100).toFixed(1) : "0.0",
})).sort((a, b) => b.sales - a.sales);
```

{{script:Payment methods (script)}}

#### Warehouse utilization (script)

Combines optional chaining and nullish coalescing.

Keywords: `enterprise`, `scripts`, `optional-chaining`, `nullish`, `warehouses`

```js
const inventory = tables["inventory"];
return tables["warehouses"].map((warehouse) => {
  const units = inventory
    .filter((row) => row?.id_warehouse === warehouse.id_warehouse)
    .reduce((sum, row) => sum + (row.quantity ?? 0), 0);
  const capacity = warehouse.capacity ?? 0;
  return {
    warehouse: warehouse.name,
    units: units,
    capacity: capacity,
    utilization: capacity > 0 ? Math.round((units / capacity) * 1000) / 10 : null,
  };
});
```

{{script:Warehouse utilization (script)}}

#### Products never sold (script)

Uses a Set and includes to find unsold products.

Keywords: `enterprise`, `scripts`, `set`, `includes`, `products`

```js
const sold = new Set(tables["sale_lines"].map((line) => line.id_product));
return tables["products"].filter((product) => !sold.has(product.id_product)).map((product) => ({
  id_product: product.id_product,
  product: product.name,
}));
```

{{script:Products never sold (script)}}

#### Customers without orders (script)

Uses a Set, filter and map.

Keywords: `enterprise`, `scripts`, `set`, `filter`, `customers`

```js
const withOrders = new Set(tables["customer_orders"].map((order) => order.id_customer));
return tables["customers"].filter((customer) => !withOrders.has(customer.id_customer)).map((customer) => ({
  id_customer: customer.id_customer,
  customer: customer.name,
}));
```

{{script:Customers without orders (script)}}

#### Suppliers without purchases (script)

Uses a Set and an every check.

Keywords: `enterprise`, `scripts`, `set`, `every`, `suppliers`

```js
const suppliers = new Set(tables["suppliers"].map((supplier) => supplier.id_supplier));
tables["purchases"].forEach((purchase) => suppliers.delete(purchase.id_supplier));
return Array.from(suppliers).map((id) => {
  const supplier = tables["suppliers"].find((row) => row.id_supplier === id);
  return { id_supplier: id, supplier: supplier ? supplier.name : "—" };
});
```

{{script:Suppliers without purchases (script)}}

#### Low stock (script)

Filters rows below their reorder level and sorts by quantity.

Keywords: `enterprise`, `scripts`, `filter`, `sort`, `inventory`

```js
const products = new Map(tables["products"].map((product) => [product.id_product, product.name]));
return tables["inventory"].filter((row) => row.quantity < row.reorder_level).map((row) => ({
  warehouse_id: row.id_warehouse,
  product: products.get(row.id_product) || "—",
  quantity: row.quantity,
  reorder_level: row.reorder_level,
})).sort((a, b) => a.quantity - b.quantity).slice(0, 15);
```

{{script:Low stock (script)}}

#### Low total stock (script)

Uses a Map and every product to find products with less than 100 units in all warehouses.

Keywords: `enterprise`, `scripts`, `every`, `inventory`, `products`

```js
const stock = new Map();
tables["inventory"].forEach((row) => {
  const current = stock.get(row.id_product) || { units: 0, rows: 0 };
  current.units += row.quantity;
  current.rows += 1;
  stock.set(row.id_product, current);
});
return tables["products"].filter((product) => {
  const current = stock.get(product.id_product);
  return !current || current.units < 100;
}).map((product) => ({ product: product.name, sku: product.sku })).slice(0, 15);
```

{{script:Low total stock (script)}}

#### Order priorities (script)

Summarises order priorities with a Map; the labels come from the data.

Keywords: `enterprise`, `scripts`, `map`, `orders`

```js
const groups = new Map();
tables["customer_orders"].forEach((order) => {
  const key = order.priority || "—";
  groups.set(key, (groups.get(key) || 0) + 1);
});
return Array.from(groups.entries()).map(([priority, orders]) => ({ priority: priority, orders: orders })).sort((a, b) => b.orders - a.orders);
```

{{script:Order priorities (script)}}

#### Sales rep performance (script)

Joins sales, sale lines and employees to rank sales representatives.

Keywords: `enterprise`, `scripts`, `join`, `map`, `sales`

```js
const employees = new Map(tables["employees"].map((employee) => [employee.id_employee, employee.name]));
const bySale = new Map();
tables["sale_lines"].forEach((line) => {
  const amount = line.quantity * line.unit_price * (1 - line.discount_pct / 100);
  bySale.set(line.id_sale, (bySale.get(line.id_sale) || 0) + amount);
});
const byRep = new Map();
tables["sales"].forEach((sale) => {
  byRep.set(sale.id_sales_rep, (byRep.get(sale.id_sales_rep) || 0) + (bySale.get(sale.id_sale) || 0));
});
return Array.from(byRep.entries()).map(([id, revenue]) => ({
  employee: employees.get(id) || "—",
  revenue: Math.round(revenue * 100) / 100,
})).sort((a, b) => b.revenue - a.revenue);
```

{{script:Sales rep performance (script)}}

#### Basket analysis (script)

Pairs products sold in the same sale.

Keywords: `enterprise`, `scripts`, `map`, `pairs`, `sales`

```js
const bySale = new Map();
tables["sale_lines"].forEach((line) => {
  if (!bySale.has(line.id_sale)) bySale.set(line.id_sale, []);
  bySale.get(line.id_sale).push(line.id_product);
});
const pairs = new Map();
bySale.forEach((products) => {
  const unique = Array.from(new Set(products)).sort((a, b) => a - b);
  for (let i = 0; i < unique.length; i += 1) {
    for (let j = i + 1; j < unique.length; j += 1) {
      const key = unique[i] + "-" + unique[j];
      pairs.set(key, (pairs.get(key) || 0) + 1);
    }
  }
});
const names = new Map(tables["products"].map((product) => [product.id_product, product.name]));
return Array.from(pairs.entries()).map(([key, count]) => {
  const parts = key.split("-").map(Number);
  return { first: names.get(parts[0]) || "—", second: names.get(parts[1]) || "—", sales: count };
}).sort((a, b) => b.sales - a.sales).slice(0, 10);
```

{{script:Basket analysis (script)}}

#### Monthly growth (script)

Computes month-over-month growth with previous and current values.

Keywords: `enterprise`, `scripts`, `growth`, `date`, `sales`

```js
const groups = tables["sales"].reduce((accumulator, sale) => {
  const month = sale.sale_date.slice(0, 7);
  accumulator[month] = (accumulator[month] || 0) + 1;
  return accumulator;
}, {});
const months = Object.keys(groups).sort();
return months.map((month, index) => {
  const current = groups[month];
  const previous = index > 0 ? groups[months[index - 1]] : null;
  return {
    month: month,
    sales: current,
    previous: previous,
    growth: previous ? Math.round(((current - previous) / previous) * 1000) / 10 : null,
  };
});
```

{{script:Monthly growth (script)}}

#### Customer credit usage (script)

Compares revenue with the credit limit and filters customers over 50 %.

Keywords: `enterprise`, `scripts`, `credit`, `filter`, `customers`

```js
const bySale = new Map();
tables["sale_lines"].forEach((line) => {
  bySale.set(line.id_sale, (bySale.get(line.id_sale) || 0) + line.quantity * line.unit_price * (1 - line.discount_pct / 100));
});
const byCustomer = new Map();
tables["sales"].forEach((sale) => {
  byCustomer.set(sale.id_customer, (byCustomer.get(sale.id_customer) || 0) + (bySale.get(sale.id_sale) || 0));
});
return tables["customers"].map((customer) => {
  const revenue = byCustomer.get(customer.id_customer) || 0;
  return {
    customer: customer.name,
    revenue: Math.round(revenue * 100) / 100,
    credit_limit: customer.credit_limit,
    usage: customer.credit_limit ? Math.round((revenue / customer.credit_limit) * 1000) / 10 : null,
  };
}).filter((row) => row.usage !== null && row.usage > 50).sort((a, b) => b.usage - a.usage);
```

{{script:Customer credit usage (script)}}

#### Tax summary (script)

Adds the tax of every sale line with reduce.

Keywords: `enterprise`, `scripts`, `tax`, `reduce`, `sales`

```js
return tables["sale_lines"].reduce((accumulator, line) => {
  const base = line.quantity * line.unit_price * (1 - line.discount_pct / 100);
  accumulator.base += base;
  accumulator.tax += base * line.tax_rate / 100;
  accumulator.lines += 1;
  return accumulator;
}, { base: 0, tax: 0, lines: 0 });
```

{{script:Tax summary (script)}}

#### Discount bands (script)

Counts sale lines by discount band with a switch.

Keywords: `enterprise`, `scripts`, `switch`, `discount`, `sales`

```js
const groups = { none: 0, low: 0, medium: 0, high: 0 };
tables["sale_lines"].forEach((line) => {
  switch (true) {
    case line.discount_pct === 0: groups.none += 1; break;
    case line.discount_pct <= 5: groups.low += 1; break;
    case line.discount_pct <= 10: groups.medium += 1; break;
    default: groups.high += 1;
  }
});
return Object.entries(groups).map(([band, lines]) => ({ band: band, lines: lines }));
```

{{script:Discount bands (script)}}

#### Product line revenue from a query (script)

Reads a saved query as data with queries[name]().

Keywords: `enterprise`, `scripts`, `query`, `script-as-table`

```js
return queries["G01 · Product revenue by line"]().map((row) => ({
  line: row.line,
  products: row.products,
  revenue: row.revenue,
})).sort((a, b) => b.revenue - a.revenue).slice(0, 6);
```

{{script:Product line revenue from a query (script)}}

#### Query and script together (script)

Reads a query and another script and joins their results.

Keywords: `enterprise`, `scripts`, `query`, `script`

```js
const lines = queries["G01 · Product revenue by line"]();
const products = scripts["Products by line (script)"]();
const summary = new Map(products.map((row) => [row.id_line, row.products]));
return lines.map((line) => ({
  line: line.line,
  products: summary.get(line.id_line) || 0,
  revenue: line.revenue,
}));
```

{{script:Query and script together (script)}}

#### Products by line with a parameter (script)

A script parameter filters the groups.

Keywords: `enterprise`, `scripts`, `parameters`, `filter`

```js
const minimum = {{ 0..10 | Minimum products }};
const groups = new Map();
tables["products"].forEach((product) => {
  groups.set(product.id_line, (groups.get(product.id_line) || 0) + 1);
});
return Array.from(groups.entries()).filter(([, count]) => count >= minimum).map(([id, count]) => ({
  id_line: id,
  products: count,
})).sort((a, b) => a.id_line - b.id_line);
```

{{script:Products by line with a parameter (script)}}

#### Sales between two amounts (script)

Two script parameters filter the sale lines.

Keywords: `enterprise`, `scripts`, `parameters`, `between`

```js
const minimum = {{ 1..1000 | Minimum amount }};
const maximum = {{ 500..1000 | Maximum amount }};
return tables["sale_lines"].map((line) => ({
  id_sale_line: line.id_sale_line,
  amount: Math.round(line.quantity * line.unit_price * (1 - line.discount_pct / 100) * 100) / 100,
})).filter((row) => row.amount >= minimum && row.amount <= maximum).slice(0, 15);
```

{{script:Sales between two amounts (script)}}

#### Array of arrays (script)

Returns an array of arrays instead of an array of objects.

Keywords: `enterprise`, `scripts`, `array-of-arrays`

```js
return tables["countries"].slice(0, 6).map((country) => [country.id_country, country.iso_code, country.name]);
```

{{script:Array of arrays (script)}}

#### Single object (script)

Returns one object; the engine turns it into one row.

Keywords: `enterprise`, `scripts`, `object`, `scalar`

```js
return {
  products: tables["products"].length,
  suppliers: tables["suppliers"].length,
  customers: tables["customers"].length,
};
```

{{script:Single object (script)}}

#### Scalar result (script)

Returns a single number.

Keywords: `enterprise`, `scripts`, `scalar`

```js
return tables["sales"].length;
```

{{script:Scalar result (script)}}

#### Empty script result (script)

Returns an empty array.

Keywords: `enterprise`, `scripts`, `empty`

```js
return tables["sales"].filter((sale) => sale.status === "impossible");
```

{{script:Empty script result (script)}}

#### JSON round-trip (script)

Serialises and parses the product rows.

Keywords: `enterprise`, `scripts`, `json`, `parse`, `stringify`

```js
const rows = JSON.parse(JSON.stringify(tables["products"].slice(0, 5)));
return rows.map((product) => ({ sku: product.sku, product: product.name }));
```

{{script:JSON round-trip (script)}}

#### Recursive sum (script)

Uses a recursive function to add stock units.

Keywords: `enterprise`, `scripts`, `recursion`, `inventory`

```js
function sum(list, index) {
  if (index >= list.length) return 0;
  return list[index].quantity + sum(list, index + 1);
}
const rows = tables["inventory"].slice(0, 20);
return { rows: rows.length, units: sum(rows, 0) };
```

{{script:Recursive sum (script)}}

#### Try and catch (script)

Catches a JSON parse error and returns a safe row.

Keywords: `enterprise`, `scripts`, `try`, `catch`, `error`

```js
let message = "ok";
try {
  JSON.parse("{not valid");
} catch (error) {
  message = error.name;
}
return { parsed: false, error: message };
```

{{script:Try and catch (script)}}

#### For of and while (script)

Counts statuses with for...of and a while loop.

Keywords: `enterprise`, `scripts`, `for-of`, `while`

```js
const counts = new Map();
for (const sale of tables["sales"]) {
  counts.set(sale.status, (counts.get(sale.status) || 0) + 1);
}
const rows = [];
const entries = Array.from(counts.entries());
let index = 0;
while (index < entries.length) {
  rows.push({ status: entries[index][0], sales: entries[index][1] });
  index += 1;
}
return rows.sort((a, b) => b.sales - a.sales);
```

{{script:For of and while (script)}}

#### Array from and Set (script)

Builds a sorted list of distinct cities.

Keywords: `enterprise`, `scripts`, `array-from`, `set`, `cities`

```js
const cities = new Set(tables["customers"].map((customer) => customer.id_city));
return Array.from(cities).sort((a, b) => a - b).map((id) => ({ id_city: id }));
```

{{script:Array from and Set (script)}}

#### FlatMap and destructuring (script)

Flattens order lines with destructuring and spread.

Keywords: `enterprise`, `scripts`, `flatmap`, `destructuring`, `spread`

```js
const rows = tables["customer_order_lines"].slice(0, 6).flatMap(({ id_customer_order, id_product, quantity }) => [
  { order: id_customer_order, product: id_product, quantity: quantity, sign: "+" },
]);
return rows;
```

{{script:FlatMap and destructuring (script)}}

#### Optional chaining and nullish (script)

Uses ?. and ?? to build a contact label.

Keywords: `enterprise`, `scripts`, `optional-chaining`, `nullish`, `suppliers`

```js
return tables["suppliers"].slice(0, 10).map((supplier) => ({
  supplier: supplier.name,
  contact: supplier?.contact_name ?? "No contact",
  phone: supplier?.phone ?? "No phone",
}));
```

{{script:Optional chaining and nullish (script)}}

#### Group by two keys (script)

Groups sale lines by sale and tax rate.

Keywords: `enterprise`, `scripts`, `map`, `group-by`, `tax`

```js
const groups = new Map();
tables["sale_lines"].forEach((line) => {
  const key = line.id_sale + "|" + line.tax_rate;
  const current = groups.get(key) || { id_sale: line.id_sale, tax_rate: line.tax_rate, lines: 0, amount: 0 };
  current.lines += 1;
  current.amount += line.quantity * line.unit_price * (1 - line.discount_pct / 100);
  groups.set(key, current);
});
return Array.from(groups.values()).map((group) => ({
  id_sale: group.id_sale,
  tax_rate: group.tax_rate,
  lines: group.lines,
  amount: Math.round(group.amount * 100) / 100,
})).sort((a, b) => a.id_sale - b.id_sale || a.tax_rate - b.tax_rate).slice(0, 12);
```

{{script:Group by two keys (script)}}


#### Sibyl · Revenue by line (script)

Chains join, group, project and orderBy from Sibyl to summarise the sale lines.

Keywords: `enterprise`, `scripts`, `sibyl`, `join`, `group`, `revenue`

```js
return sibyl(tables["sale_lines"])
  .joinBy(tables["products"], (line) => line.id_product, (product) => product.id_product)
  .group(
    (row) => ({ id_line: row.id_line }),
    {
      lines: (rows) => sibyl.count(rows),
      units: (rows) => sibyl.sum(rows, (row) => row.quantity),
      revenue: (rows) => Math.round(sibyl.sum(rows, (row) => row.quantity * row.unit_price * (1 - row.discount_pct / 100)) * 100) / 100,
    },
  )
  .joinBy(tables["product_lines"], (row) => row.id_line, (line) => line.id_line)
  .project({
    line: (row) => row.name,
    lines: (row) => row.lines,
    units: (row) => row.units,
    revenue: (row) => row.revenue,
  })
  .orderBy([(row) => row.revenue, "desc"])
  .toArray();
```

{{script:Sibyl · Revenue by line (script)}}

#### Sibyl · Customers by segment (script)

Groups customers with group and combines count, a filtered count and sum from Sibyl.

Keywords: `enterprise`, `scripts`, `sibyl`, `group`, `aggregates`, `customers`

```js
const segmentOf = (customer) => customer.segment || "No segment";
return sibyl(tables["customers"])
  .group(
    (customer) => ({ segment: segmentOf(customer) }),
    {
      customers: (rows) => sibyl.count(rows),
      active: (rows) => sibyl.count(rows.filter((row) => row.is_active)),
      credit: (rows) => Math.round(sibyl.sum(rows, (row) => row.credit_limit || 0) * 100) / 100,
    },
  )
  .orderBy([(row) => row.customers, "desc"], [(row) => row.segment, "asc"])
  .toArray();
```

{{script:Sibyl · Customers by segment (script)}}

#### Sibyl · Low stock by product (script)

Filters inventory, joins two tables with joinBy, derives a column and sorts.

Keywords: `enterprise`, `scripts`, `sibyl`, `filter`, `join`, `derive`, `inventory`

```js
return sibyl(tables["inventory"])
  .filter((row) => row.quantity < row.reorder_level)
  .joinBy(tables["products"], (row) => row.id_product, (product) => product.id_product)
  .derive({ product: (row) => row.name })
  .joinBy(tables["warehouses"], (row) => row.id_warehouse, (warehouse) => warehouse.id_warehouse)
  .project({
    warehouse: (row) => row.name,
    product: (row) => row.product,
    quantity: (row) => row.quantity,
    reorder_level: (row) => row.reorder_level,
    missing: (row) => row.reorder_level - row.quantity,
  })
  .orderBy([(row) => row.missing, "desc"], [(row) => row.product, "asc"])
  .take(10)
  .toArray();
```

{{script:Sibyl · Low stock by product (script)}}


#### Sibyl · Rows and sequences tour

Tours filter, map, pluck, flatMap, takeWhile, distinct, chunk, flatten, tap, debug and the rest of the row and sequence steps.

Keywords: `sibyl`, `tour`, `rows`, `sequences`, `filter`, `map`, `flatMap`, `tap`, `debug`

```js
const datos = tables["products"];
const nombre = (row) => row["name"];
const numero = (row) => row["unit_price"];
const bandera = (row) => row["is_active"];
const categoria = (row) => row["id_line"];
const out = [];
const add = (operacion, resultado) => out.push({ operacion: operacion, resultado: resultado });
const texto = (value) => Array.isArray(value) ? value.join(" · ") : String(value);

add("filter", sibyl(datos).filter((row) => bandera(row)).count());
add("map", texto(sibyl(datos).map((row) => nombre(row) + ":" + numero(row)).take(3).toArray()));
add("pluck", texto(sibyl(datos).pluck((row) => row["name"]).take(3).toArray()));
add("flatMap", texto(sibyl(datos).flatMap((row) => [nombre(row), categoria(row)]).take(4).toArray()));
add("unnest", texto(sibyl(datos).unnest((row) => [nombre(row)]).take(2).toArray()));
add("explode", texto(sibyl(datos).explode((row) => [nombre(row)]).take(2).toArray()));

const ordenados = sibyl(datos).sortBy(numero).toArray();
const mitad = ordenados[Math.floor(ordenados.length / 2)]["unit_price"];
add("takeWhile", sibyl(ordenados).takeWhile((row) => numero(row) <= mitad).count());
add("skipWhile", sibyl(ordenados).skipWhile((row) => numero(row) <= mitad).count());

add("distinct", sibyl(datos).distinct(categoria).count());
add("uniq", sibyl(datos).uniq(categoria).count());
add("unique", sibyl(datos).unique(categoria).count());
add("uniqWith", sibyl(datos).uniqWith((a, b) => categoria(a) === categoria(b)).count());
add("compact", texto(sibyl([0, 1, false, "", null, "x", 2]).compact().toArray()));
add("reject", sibyl(datos).reject((row) => bandera(row)).count());

add("tail", sibyl(datos).tail().count());
add("reverse", texto(sibyl(datos).reverse().take(2).pluck((row) => row["name"]).toArray()));
add("slice", texto(sibyl(datos).slice(1, 4).pluck((row) => row["name"]).toArray()));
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

{{script:Sibyl · Rows and sequences tour}}

#### Sibyl · Sets, windows, columns and nulls tour

Tours union, intersect, without, take/skip, rename, pick, omit, derive, dropNulls, fillNull and the rest of the set and column steps.

Keywords: `sibyl`, `tour`, `sets`, `columns`, `nulls`, `union`, `rename`, `fillNull`

```js
const datos = tables["products"];
const id = (row) => row["id_product"];
const nombre = (row) => row["name"];
const numero = (row) => row["unit_price"];
const nulo = (row) => row["description"];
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

add("rename", texto(Object.keys(sibyl(datos).rename({ "name": "nombre_visible", "unit_price": "valor" }).first())));
add("rename(fn)", texto(Object.keys(sibyl(datos).rename((key) => "x_" + key).first()).slice(0, 2)));
add("pick", texto(Object.keys(sibyl(datos).pick("id_product", "name").first())));
add("pick(object)", texto(Object.keys(Sibyl.pick(sibyl(datos).first(), "id_product", "name"))));
add("omit", texto(Object.keys(sibyl(datos).omit("description").first())));
add("omit(object)", texto(Object.keys(Sibyl.omit(sibyl(datos).first(), "description"))));
add("pickBy", texto(Object.keys(sibyl(datos).pickBy((value) => value != null).first())));
add("pickBy(object)", texto(Object.keys(Sibyl.pickBy(sibyl(datos).first(), (value) => value != null))));
add("derive", texto(Object.keys(sibyl(datos).derive({ doble: (row) => numero(row) * 2 }).first())));
add("project", texto(Object.keys(sibyl(datos).project({ id: id, nombre: nombre }).first())));
add("select", texto(Object.keys(sibyl(datos).select({ id: id }).first())));

add("dropNulls", sibyl(datos).dropNulls(nulo).count());
add("fillNull(map)", sibyl(datos).fillNull({ "description": "sin dato" }).filter((row) => nulo(row) === "sin dato").count());
add("fillNull(value)", texto(sibyl([null, "x", null]).fillNull("v").toArray()));
return out;
```

{{script:Sibyl · Sets, windows, columns and nulls tour}}

#### Sibyl · Grouping, aggregates, ordering and PIVOT tour

Tours group, groupBy, every aggregate, sort, orderBy and pivot with an aggregate name or a function.

Keywords: `sibyl`, `tour`, `aggregates`, `group`, `orderBy`, `pivot`

```js
const datos = tables["products"];
const lineas = tables["product_lines"];
const nombre = (row) => row["name"];
const numero = (row) => row["unit_price"];
const bandera = (row) => row["is_active"];
const categoria = (row) => row["id_line"];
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

const pivot = sibyl(datos).joinBy(lineas, categoria, (row) => row["id_line"]).pivot(
  (row) => ({ linea: row["name"] }),
  (row) => String(bandera(row)),
  numero,
  "avg",
).toArray();
add("pivot(avg)", pivot.length + " filas; " + Object.keys(pivot[0]).join(" · "));

const nombres = ["sum", "count", "avg", "min", "max", "countDistinct", "median", "stddev", "first", "last", "collect", "stringAgg"];
nombres.forEach((agg) => {
  const rows = sibyl(datos).joinBy(lineas, categoria, (row) => row["id_line"]).pivot(
    (row) => ({ linea: row["name"] }),
    (row) => String(bandera(row)),
    numero,
    agg,
  ).toArray();
  add("pivot(" + agg + ")", rows.length + " filas");
});

const pivotFn = sibyl(datos).joinBy(lineas, categoria, (row) => row["id_line"]).pivot(
  (row) => ({ linea: row["name"] }),
  (row) => String(bandera(row)),
  numero,
  (rows) => Math.round(Sibyl.sum(rows, numero) * 100) / 100,
).toArray();
add("pivot(fn)", pivotFn.length + " filas");
return out;
```

{{script:Sibyl · Grouping, aggregates, ordering and PIVOT tour}}

#### Sibyl · Joins, terminals and utilities tour

Tours join with every kind, joinBy, crossJoin, tee, the terminals, pipe/apply/use, debug, the value utilities and the documented errors.

Keywords: `sibyl`, `tour`, `join`, `tee`, `terminals`, `utilities`, `debug`

```js
const datos = tables["products"];
const lineas = tables["product_lines"];
const id = (row) => row["id_product"];
const nombre = (row) => row["name"];
const numero = (row) => row["unit_price"];
const bandera = (row) => row["is_active"];
const categoria = (row) => row["id_line"];
const out = [];
const add = (operacion, resultado) => out.push({ operacion: operacion, resultado: resultado });
const texto = (value) => Array.isArray(value) ? value.join(" · ") : String(value);
const errorTipo = (fn) => { try { fn(); return false; } catch (error) { return error instanceof TypeError; } };

const izquierda = sibyl(datos).take(10).toArray();
const derecha = sibyl(lineas).take(3).toArray();
const tipos = ["inner", "left", "right", "full", "semi", "anti"];
tipos.forEach((kind) => {
  add("join(" + kind + ")", sibyl(izquierda).join(derecha, (a, b) => categoria(a) === b["id_line"], kind).count());
});
add("join(cross)", sibyl(izquierda).join(derecha, null, "cross").count());
add("join(object)", sibyl(izquierda).join(derecha, { left: categoria, right: (row) => row["id_line"] }, "inner").count());
add("joinBy", sibyl(izquierda).joinBy(derecha, categoria, (row) => row["id_line"], "inner").count());
add("crossJoin", sibyl(izquierda).crossJoin(derecha).count());

const [sumas, cuentas] = sibyl(datos).tee(2);
add("tee", Math.round(sumas.reduce((acc, row) => acc + numero(row), 0) * 100) / 100 + " · " + cuentas.count());

add("toArray", sibyl(datos).take(2).toArray().length);
add("first", sibyl(datos).first()["id_product"]);
add("head", sibyl(datos).head()["id_product"]);
add("last", sibyl(datos).last()["id_product"]);
add("count", sibyl(datos).count());
add("find", sibyl(datos).find((row) => bandera(row))["id_product"]);
add("findIndex", sibyl(datos).findIndex((row) => bandera(row)));
add("indexOf", sibyl(datos).indexOf(datos[0]["id_product"], id));
add("lastIndexOf", sibyl(datos).lastIndexOf(datos[datos.length - 1]["id_product"], id));
add("includes", sibyl(datos).includes(datos[0]["id_product"], id));
add("every", sibyl(datos).every((row) => row["id_product"] > 0));
add("some", sibyl(datos).some((row) => bandera(row)));
add("size", sibyl(datos).size());
add("sample", datos.includes(sibyl(datos).sample()));
add("minBy", sibyl(datos).minBy(numero)["id_product"]);
add("maxBy", sibyl(datos).maxBy(numero)["id_product"]);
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

{{script:Sibyl · Joins, terminals and utilities tour}}

### N · EBNF limit cases

## Coverage beyond the health and education samples

### A · Basics and filtering

### B · Aggregation and grouping

### C · Joins

### D · Subqueries

### E · Set operations

### F · CASE, functions and expressions

### Business analysis

#### Indicators

##### K · Business indicators

### Integrity and quality

#### Controls

##### J · Integrity checks

### G · Views and queries as tables

### H · Parameters

### I · PIVOT

### L · Lexer and aliases

### M · Scripts as tables

### N · EBNF limit cases
