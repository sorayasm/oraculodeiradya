# Oráculo de Iradya

Aplicación web estática con 22 cartas de la autora Iradya, ilustraciones inspiradas en las Pléyades, tiradas, catálogo y libro guía.

## Estructura

- `index.html`: estructura y navegación.
- `styles.css`: diseño adaptable a móviles y computadores.
- `data.js`: fichas de las 22 cartas.
- `app.js`: catálogo, búsqueda, fichas y tiradas.
- `motor.js`: selección sin sesgo, clasificación básica de preguntas e interpretación simbólica original.
- `assets/cards/`: 22 ilustraciones con correspondencias de planta, cristal y aceite y un reverso.
- `assets/fonts/`: tipografías Caveat y Lato y licencias.
- `assets/logo.webp`: logo de Iradya.
- `Oráculo de Iradya.pdf`: libro guía actualizado.
- `CNAME`, `.nojekyll`: configuración de publicación estática.

## Desarrollo local

Puedes abrir `index.html` en tu navegador, o usar Live Server en VS Code. No se requieren dependencias, npm ni API.

## GitHub Pages

Copia el contenido de la carpeta a la raíz de tu repositorio existente. Reemplaza los archivos anteriores. Mantén la rama de publicación configurada en Settings > Pages (por ejemplo, main, /(root)). El archivo CNAME conserva el dominio oraculo.iradyamusic.com. Si publicas en otro dominio, ajusta o elimina ese archivo.

La selección usa crypto.getRandomValues() y permite elegir manualmente o al azar. No se envían ni se guardan preguntas o datos personales. La clasificación de consultas utiliza reglas limitadas, no inteligencia artificial ni evaluación profesional. Las cartas se utilizan para reflexión simbólica, no predicción.

## Créditos

Autora: Iradya.
Fondo de interfaz: degradado violeta nocturno y mesa ciruela.
Tipografías: Caveat y Lato (SIL Open Font License; licencias en assets/fonts).

## Consulta guiada

El tema se elige en la portada. La consulta continúa con una pregunta opcional, la modalidad de tirada, la elección manual o automática de cartas y la lectura progresiva. La baraja y el libro siguen disponibles desde el menú. El pie de página explica los límites de las lecturas y el procesamiento local de las preguntas.

Cada carta cuenta con un mensaje reflexivo en segunda persona, tanto en su ficha como en las tiradas y el libro.

## Bilingual edition / Edición bilingüe
- Español: página raíz. English: /en/. El selector ES/EN conserva la sección o carta cuando es posible; no transfiere preguntas ni tiradas.
- Each card has a public share page with Open Graph preview and a downloadable 1080 × 1920 JPEG with its message. Use the share menu to open Facebook, LinkedIn, X, WhatsApp or email, download the image, or copy its public link.
- Compartir únicamente envía el nombre, mensaje fijo y enlace público de una carta, nunca la pregunta ni el resultado completo. Las redes externas tienen sus propias políticas.
- Ambos libros PDF están incluidos. Publica el ZIP completo, incluidas las rutas en/, cards/ y assets/.
