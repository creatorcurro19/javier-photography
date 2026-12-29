export interface RealPrintPhoto {
  id: string;
  src: string;
  width: number;
  height: number;
  focus: "paper" | "border" | "tube";
  altEs: string;
  altEn: string;
  captionEs: string;
  captionEn: string;
}

/**
 * Fotografías reales de la lámina física (textura del papel, margen blanco y tubo de envío).
 * Mientras este array esté vacío, el bloque «La copia real» no se renderiza en la web.
 * Para activarlo: sube las imágenes a `public/images/prints/` y añádelas aquí.
 */
export const REAL_PRINT_PHOTOS: RealPrintPhoto[] = [];
