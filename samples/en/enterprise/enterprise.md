# Sample report · Enterprise management

> A **sibylmarkdown** sample using the enterprise management project. Load the JSON project with the **Data** button before opening or previewing this report.

The sample is a normalised commercial database: catalogues, purchasing, sales, invoicing, deliveries and payments. It is deliberately large enough to exercise joins, aggregation, subqueries, set operations, views, parameters and **PIVOT**.

## 1. Tables

### Products and catalogue

Products with price, cost and margin:

{{table:products|columns:sku,name,unit_price,unit_cost|format:unit_price=#,##0.00 €;unit_cost=#,##0.00 €|rows:8|title:Products (8 of 40)|totals:count(*)=Products;sum(unit_price)=List price}}

Suppliers and their city:

{{table:suppliers|columns:id_supplier,name,contact_name,email,phone,id_city|rows:6|title:Suppliers|totals:count(*)=Suppliers}}

Customers by segment:

{{table:customers|columns:id_customer,name,segment,credit_limit,is_active|format:credit_limit=#,##0.00 €|rows:8|title:Customers|totals:count(*)=Customers}}

### Purchasing and sales

Purchases with supplier and warehouse:

{{table:purchases|columns:purchase_number,id_supplier,id_warehouse,purchase_date,status,payment_method|rows:8|title:Purchases (8 of 110)|totals:count(*)=Purchases}}

Sales with customer and total amount:

{{table:sales|columns:sale_number,id_customer,id_warehouse,sale_date,status,payment_method|rows:8|title:Sales (8 of 120)|totals:count(*)=Sales}}

Invoices and their status:

{{table:invoices|columns:invoice_number,id_sale,invoice_date,due_date,status,payment_method|rows:8|title:Invoices (8 of 100)|totals:count(*)=Invoices}}

### Stock and payments

Stock rows with product and warehouse:

{{table:inventory|columns:id_warehouse,id_product,quantity,reorder_level,last_count_date|rows:8|title:Inventory|totals:sum(quantity)=Units}}

Payments against invoices:

{{table:payments|columns:id_invoice,payment_date,amount,method,reference|format:amount=#,##0.00 €|rows:8|title:Payments|totals:sum(amount)=Paid}}

## 2. Queries

### Basics, filters and expressions

{{query:A01 · All products|rows:4|title:First products|totals:count(*)=Rows}}

{{query:A12 · Product margin percentage|rows:6|format:margin_pct=0.0|title:Margin percentage}}

{{query:A24 · Product names with a percent sign|title:Products with a percent sign|totals:count(*)=Rows}}

{{query:A50 · A supplier with an apostrophe|title:Escaped apostrophe}}

### Aggregation and joins

{{query:B08 · Products per line|rows:0|title:Products per line|totals:sum(products)=Products}}

{{query:B20 · Revenue by month|rows:0|format:revenue=#,##0.00 €|title:Revenue by month|totals:sum(revenue)=Revenue}}

{{query:C02 · Suppliers with city and country|rows:6|title:Suppliers with city and country}}

{{query:C21 · Customers without orders|title:Customers without orders|totals:count(*)=Customers}}

### Subqueries, sets and functions

{{query:D03 · Orders per customer (correlated)|rows:6|title:Orders per customer}}

{{query:D08 · Not exists: products with no sales|title:Products with no sales}}

{{query:E18 · Products never sold (EXCEPT)|title:Products never sold}}

{{query:F20 · REGEXPR_REPLACE|rows:6|title:Regular expressions}}

### Views, parameters and PIVOT

{{query:G03 · Top lines by revenue|rows:6|format:revenue=#,##0.00 €|title:Top lines by revenue}}

{{query:G12 · Read a view with duplicate names|rows:4|title:A view with duplicate column names}}

{{query:H04 · Query reference parameter|rows:5|title:Parameter from a query}}

{{query:I02 · Revenue by warehouse and status|title:PIVOT: revenue by warehouse and status}}

{{query:I37 · Totals on both axes|title:PIVOT: totals on both axes}}

{{query:I44 · Fill empty cells|title:PIVOT: fill empty cells}}

{{query:I48 · Percentage of row|title:PIVOT: percentage of row}}

### Integrity and business indicators

{{query:J21 · Duplicated SKUs|title:Duplicated SKUs (should be empty)|totals:count(*)=Rows}}

{{query:K01 · Top products by revenue|rows:6|format:revenue=#,##0.00 €|title:Top products by revenue}}

{{query:K09 · Revenue by month|rows:0|format:revenue=#,##0.00 €|title:Revenue by month|totals:sum(revenue)=Revenue}}

{{query:K24 · Customer credit usage|rows:6|format:usage_pct=0.0 %|title:Credit usage}}

{{query:K51 · Sales billed to another customer|rows:5|title:Sales billed to another customer}}

## 3. Scripts

{{script:Products by line (script)|rows:0|title:Products by line (script)}}

{{script:Customer revenue (script)|rows:5|format:revenue=#,##0.00 €|title:Customer revenue (script)}}

{{script:Top products with flatMap (script)|rows:5|format:revenue=#,##0.00 €|title:Top products with flatMap}}

{{script:Delivery performance (script)|rows:6|title:Late deliveries (script)}}

{{script:Monthly growth (script)|rows:0|format:growth=0.0 %|title:Monthly growth (script)}}

{{script:Basket analysis (script)|rows:5|title:Basket pairs (script)}}

{{script:Array of arrays (script)|rows:4|title:Array of arrays}}

{{script:Empty script result (script)|title:Empty result}}

## 4. Parameters

Queries and scripts can carry `{{ … }}` parameters. The report shows the default value (the first option). Open the query or script in sibyljson to see the drop-downs.

{{query:H02 · Two ranges in BETWEEN|rows:5|title:Two ranges in BETWEEN}}

{{query:H04 · Query reference parameter|rows:5|title:Reference to a query}}

{{query:H08 · Parameter in HAVING|rows:0|title:Parameter in HAVING}}

## 5. PIVOT

The PIVOT section of the project covers every clause of the grammar: axes, measures, filters, totals, fill, ranking, null handling and percentages. These four examples show the range.

{{query:I02 · Revenue by warehouse and status|title:Revenue by warehouse and status}}

{{query:I31 · Top statuses within each warehouse|title:Top statuses within each warehouse}}

{{query:I40 · Subtotal by warehouse|title:Subtotal by warehouse}}

{{query:I52 · Percentage of parent column|title:Percentage of parent column}}

## 6. Verification

The expected results are stored as tests in the project. They were also checked with SQLite: 408 of the 418 SQLite-compatible queries match exactly, the 40 original scripts match and the 7 new Sibyl examples are checked against their asserted result; the remaining 10 differences are documented dialect details (numeric text, boolean vs number, INTERSECT precedence and duplicate column names). The other 81 queries use PIVOT or syntax that SQLite does not implement. See `verification-sqlite.md`.

The project has 546 asserted tests (499 queries and 47 scripts). Open it in sibyljson or sibylmarkdown and use the **Tests** button to run the whole battery.

