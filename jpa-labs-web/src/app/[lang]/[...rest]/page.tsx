import { notFound } from 'next/navigation';

/** Cualquier ruta desconocida dentro de un idioma muestra la página 404 con el diseño de la web. */
export default function CatchAll() {
  notFound();
}
