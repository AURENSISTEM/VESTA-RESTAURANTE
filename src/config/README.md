# Configuración editable de VESTA

## Datos operativos

Editar `src/config/vesta.ts` antes del lanzamiento:

- `whatsappNumber`: solo dígitos, incluido indicativo de país. Vacío mantiene el aviso de canal pendiente y deshabilita enlaces de WhatsApp.
- `instagramUrl`: URL pública completa. Vacío muestra el placeholder de Instagram.
- `deliveryFee`: tarifa numérica en COP o `null` para mostrar “Domicilio por confirmar” y dejar el total general pendiente.
- `contact`: teléfono, correo, dirección, horarios y cobertura; `null` significa pendiente.
- `promotion`: texto y porcentaje ilustrativos. La activación comercial exige aprobar términos, vigencia y condiciones.

## Catálogo y precios

Editar `src/data/catalog.ts` para cambiar categorías, productos, descripciones, ingredientes, variantes y precios. Todo el contenido actual es demostrativo. Las páginas y tarjetas consumen este módulo y no contienen una segunda lista de precios.

## Comportamiento comercial

El checkout valida en el navegador y crea un mensaje estructurado. No cobra, no almacena datos personales en servidor y no envía automáticamente. El pedido sigue requiriendo confirmación manual de disponibilidad, precios, cobertura, domicilio y tiempo de entrega.
