# Stock valorizado

Cargar el CSV adjunto de «Cubo zNube - Stock Valorizado diario mail». Las columnas Stock y Stock Valorizado por proveedor/local se suman para CR y CB, incluyendo negativos, fracciones y proveedor vacío. La fila Total General se excluye. Avellaneda 3249 y Web se consolidan. Exportación PDF completa o por local, con CR y CB juntos, logo, fecha, totales y detalle de proveedores. Las filas con cantidad cero se omiten y los totales conservan todos los registros. La fecha se obtiene del nombre del CSV; si no está disponible, se informa la fecha del correo o se indica que falta.

## Correo automático

Crear un proyecto de Google Apps Script en la cuenta receptora, copiar `apps-script.gs`, implementar como aplicación web ejecutada como el propietario y con acceso apropiado para la página, autorizar Gmail y pegar la URL `/exec` en `api-config.js`. La página solicita el último CSV recibido en los últimos 60 días al abrirse y al pulsar Actualizar. La URL da acceso a datos sensibles del reporte a quien pueda utilizarla; elegir el acceso de implementación acorde. Sin configuración funciona la carga manual.
