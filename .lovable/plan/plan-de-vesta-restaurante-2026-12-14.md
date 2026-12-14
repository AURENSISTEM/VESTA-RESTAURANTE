# Plan de VESTA RESTAURANTE

## Experiencia y diseño
- Crear un sistema visual premium, cálido y botánico con la paleta aprobada, tipografía editorial, fotografía gastronómica generada y una marca tipográfica provisional fácilmente reemplazable.
- Construir un header responsive, navegación real, footer y CTAs funcionales, con especial cuidado en móvil, accesibilidad y estados de foco.
- Añadir metadatos SEO propios a cada página y mantener el favicon provisional.

## Páginas
- **Inicio:** hero editorial, categorías, destacados, concepto, promoción ilustrativa y cierre comercial.
- **Menú:** catálogo provisional con cinco categorías, filtros, búsqueda y tarjetas con imagen y precio de ejemplo.
- **Detalle:** variantes demostrativas, cantidad, descripción e ingredientes y agregado al carrito.
- **Carrito:** persistencia local, cantidades, eliminación, observaciones y subtotal.
- **Checkout:** validación, datos de entrega, pago sin transacción online, domicilio por confirmar, resumen estructurado, copiado y apertura manual de WhatsApp solo cuando exista número configurado.
- **QR / gracias:** promoción ilustrativa del 10%, instrucciones y condiciones pendientes de aprobación.
- **Nosotros, Promociones y Contacto:** contenido de marca editable y datos operativos claramente pendientes.

## Arquitectura técnica
- Centralizar catálogo, textos provisionales, tarifas, WhatsApp e Instagram en módulos de configuración/datos.
- Implementar el carrito en frontend con contexto React y localStorage, sin base de datos, autenticación, pagos ni almacenamiento de datos personales en servidor.
- Crear componentes reutilizables para marca, productos, cantidades, avisos editoriales y acciones del pedido.
- Mantener el hero como asset independiente en `src/assets/vesta-hero-pizza.jpg`, documentado para sustituirlo por fotografía propia.

## Verificación
- Añadir pruebas para reglas de carrito, validación del checkout, domicilio pendiente y construcción del mensaje en español.
- Revisar build, consola y flujos principales en navegador: navegación, agregar, editar carrito, validar, copiar pedido y comportamiento sin WhatsApp.
- Revisar visualmente Inicio, Menú, detalle, checkout y QR en móvil y desktop; corregir problemas evidentes.
- No publicar el sitio ni activar integraciones comerciales.

## Supuestos explícitos
- El menú, precios, variantes y promociones serán contenido demostrativo visible como tal.
- WhatsApp, Instagram, contacto, horarios, cobertura y tarifa de domicilio quedarán pendientes, sin valores inventados.
- La promoción se ubicará también en una página propia de Promociones para que su enlace de navegación sea real.
