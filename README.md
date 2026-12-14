# VESTA Restaurante · Domicilios

Tienda web y CMS de VESTA construidos desde cero con Node.js y JavaScript nativo. No requiere paquetes externos.

## Incluye

- Sitio responsive con menú por categorías, fichas de producto, carrito persistente en el navegador y formulario de entrega.
- Confirmación del pedido por WhatsApp con mensaje organizado y precios recalculados en el servidor.
- Pages CMS conectado al repositorio para editar productos, categorías, textos, horarios, cobertura, WhatsApp e imágenes. La configuración está en `.pages.yml`.
- Panel privado separado para revisar pedidos y cambiar sus estados.
- Contenido editable en `content/`; pedidos guardados en `data/orders.json`.
- Identidad VESTA: azul noche, marfil, verde botánico, terracota, dorado champagne y carbón.

## Ejecutar en el computador

Requiere Node.js 20 o superior.

1. Copia `.env.example` como `.env`.
2. Cambia `ADMIN_PASSWORD` por una contraseña privada de al menos 12 caracteres.
3. En la carpeta del proyecto ejecuta `npm start`.
4. Abre `http://localhost:3000` para la tienda y `http://localhost:3000/#admin` para revisar pedidos.
5. Conecta el repositorio de GitHub a Pages CMS para editar el menú, las páginas y los datos del restaurante.

El contenido inicial está en `content/`. El catálogo empieza sin productos ni precios: ingresa la información confirmada desde Pages CMS.

## Configurar pedidos

En **Pages CMS → Datos del restaurante**, completa WhatsApp con indicativo de país y números (Colombia: `57` + número), horarios, zonas, redes y, si ya se conoce, el costo del domicilio y pedido mínimo. Sin WhatsApp configurado, el checkout no envía un pedido.

Cuando el domicilio no tiene una tarifa configurada, el pedido lo muestra como pendiente de confirmación. El sitio no ofrece cobro en línea; el cliente confirma disponibilidad, domicilio y forma de pago directamente con VESTA por WhatsApp.

## Publicación

Despliega como servicio Node.js, con HTTPS y almacenamiento persistente montado para la carpeta `data/`. Configura `ADMIN_PASSWORD`, `NODE_ENV=production` y el puerto entregado por el proveedor. No uses alojamiento estático: el servidor recibe pedidos y protege el panel de pedidos. Haz respaldos regulares de `data/orders.json`.

La versión actual no integra procesador de pagos ni base de datos externa. Si se esperan pedidos simultáneos sostenidos, migrar `data/store.json` a una base de datos administrada antes del lanzamiento comercial.

