# Consulta de stock

App estática de RÍO Tools: `apps/consulta-stock/`. Acceso desde Depósito con Supervisión, igual que Stock para proveedores.

Consume el reporte completo de `revision-stock/api-config.js` y las listas 1 y 3 de `precios-web/api-config.js`. No cambia ninguna fuente. Agrupa por código de artículo, suma todas las variantes y locales, conserva negativos y omite la columna total Stock. El detalle considera Avellaneda 3249 y Web como un solo local: «Avellaneda 3249 + Web». Suma ambos stocks, incluidos negativos, antes de mostrarlo; Avellaneda 2900 sigue separado.

Cruza precios por artículo y proveedor (ignorando código numérico inicial del proveedor). Conserva cada talle; presenta rangos cuando hay distintos precios y calcula la diferencia por cada par: `(lista3-lista1)/lista1`. Precios ausentes y base cero se muestran sin diferencia. Los filtros seleccionan artículos completos, sin reducir su stock a una variante. Paginación de 50 artículos, orden descendente de stock.

Validación: `node --test tools/test-consulta-stock.cjs tools/test-stock-proveedores.cjs tools/test-stock-negativos.cjs`.

Verificación con fuentes reales el 08/12/2026: 52.704 registros de stock del 07/12; 6.418 artículos unificados; 14.004 filas de precios del 08/12; 6.112 artículos con coincidencia de precios. La interfaz informa fechas y avisa si el stock es anterior al día actual.

Categorías: toma el campo `group` del reporte de stock, muestra su descripción y permite filtrar y buscar por categoría. Los valores ausentes se identifican como «Sin categoría»; si las variantes difieren se conservan todas las categorías y el stock total del artículo.
