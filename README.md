# VESTA Restaurante · Domicilios

Tienda digital de VESTA para explorar el menú, armar un carrito y enviar la solicitud de pedido directamente a WhatsApp. La venta se confirma en la conversación con el restaurante.

## Cómo funciona

- El menú, las categorías, los precios, las imágenes, los horarios, la cobertura y el número de WhatsApp se administran desde Pages CMS.
- El carrito vive en el navegador del cliente. Al enviar el formulario, la página abre WhatsApp con el resumen del pedido y los datos de entrega.
- El sitio no crea, almacena ni contabiliza pedidos; tampoco guarda el formulario. El cliente confirma con VESTA el precio final, la disponibilidad y el costo del domicilio.
- Los productos y precios marcados como referencia se pueden agregar al carrito. El mensaje de WhatsApp deja claro que se deben confirmar.

## Contenido y publicación

Conecta este repositorio en [Pages CMS](https://app.pagescms.org/AURENSISTEM/VESTA-RESTAURANTE). Los cambios de `content/` se publican automáticamente mediante GitHub Actions y GitHub Pages. La cobertura inicial es Mesa de los Santos, Santander; el costo del domicilio y los horarios son editables.

## Vista local

Necesitas Node.js 20 o superior. En la carpeta del proyecto ejecuta:

```sh
npm run build:static
npm start
```

Luego abre `http://localhost:3000`. El servidor local solo entrega los archivos de la página; no procesa ni almacena pedidos.

