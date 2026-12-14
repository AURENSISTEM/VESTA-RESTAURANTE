# Fotografías provisionales de VESTA

Todas las imágenes de esta carpeta son assets independientes generados para la versión de demostración. No representan fotografía oficial de productos o instalaciones.

## Hero

- Archivo: `vesta-hero-pizza.jpg`
- Uso: importado directamente en `src/routes/index.tsx`.
- Sustitución: reemplazar este archivo por una fotografía propia horizontal con el mismo nombre, idealmente 1792 × 1008 px o superior. Mantener el sujeto principal a la derecha y espacio negativo a la izquierda para el titular.
- Si se cambia el nombre o formato, actualizar el import del hero en `src/routes/index.tsx`.

## Catálogo

Las imágenes de productos se importan y asignan centralmente en `src/data/catalog.ts`. Para usar fotografía propia, copiar los archivos a esta carpeta y cambiar los imports de ese módulo; no hace falta editar tarjetas ni páginas.

La marca tipográfica provisional se aísla en `src/components/vesta/brand-mark.tsx` para sustituirla por los archivos maestros aprobados sin redibujar el isotipo.
