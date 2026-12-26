# TitulacIA

De los datos a la defensa del trabajo de titulación. Aplicación web de un solo fichero: descarga `index.html` y ábrelo en el navegador.

**Usar la app:** https://fborrasumh.github.io/titulacia/

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25671134.svg)](https://doi.org/10.5281/zenodo.25671134)

**Idiomas:** español (por defecto), inglés y portugués; selector en la barra superior (o `?lang=en` / `?lang=pt` en la URL).

## Qué hace

- **Proyecto:** abre la copia JSON de AnteproyectIA o escribe introducción, marco y metodología, con los cambios desde el anteproyecto.
- **Datos:** pega una tabla o abre un CSV. Revisa ausentes, valores fuera de rango, filas repetidas y columnas que parecen identificar a personas. Calcula el alfa de Cronbach.
- **Resultados:** un análisis por objetivo: descriptivos, dos grupos (Welch y Mann-Whitney), tres o más (ANOVA y Kruskal-Wallis), tablas (ji-cuadrado y Fisher en 2×2), correlación (Pearson y Spearman) y medidas repetidas (t y Wilcoxon). Avisa si escribes una cifra que no sale en tus tablas. Admite categorías cualitativas.
- **Discusión:** contraste, explicación, conclusión y recomendación para cada objetivo. Avisa si una frase suena a causa y el diseño no lo permite.
- **Referencias:** cruza citas y lista, comprueba DOI en Crossref, busca coincidencias literales de 8 palabras con las fuentes que pegues y repasa la elección de revista.
- **Entrega:** avance de las nueve actividades, rúbrica literal, Word del trabajo, guion de la defensa y preguntas para prepararla, sacadas de tus propios datos.

El ejemplo funciona sin clave. Es ficticio y lleva tres descuidos a propósito, para ver qué señala la app.

## Cómo se usa la IA

Es opcional: todo lo anterior lo hace el código. Con tu propia clave de OpenAI, Google Gemini o Anthropic Claude puedes pedir comentarios de un apartado. La IA comenta con citas de tu texto y hace preguntas. Se le pide que no redacte y que no ponga nota. El código busca cada cita en tu texto y marca con ⚠ las que no encuentra, y retira los comentarios que incluyen una nota.

## Privacidad

- El trabajo y la clave se guardan solo en tu navegador.
- Antes de cada envío a la IA ves una muestra y puedes cancelar. Los correos, teléfonos, cédulas y el nombre que escribas como autoría se enmascaran. Otros nombres propios pueden no detectarse: revisa la muestra.
- **La tabla de datos nunca se envía a la IA.** Al comentar los resultados viaja el resumen de los análisis, no las filas.
- La copia JSON normal incluye la tabla; hay otra copia sin ella para compartir.
- A Crossref solo va el DOI que quieras comprobar.
- Con conexión, la página carga sus tipos de letra de Google Fonts.

## Límites

- La búsqueda de coincidencias solo compara con los textos que pegues. No sustituye al informe de similitud de la universidad.
- No hace regresión, ANOVA factorial, modelos mixtos ni correcciones por comparaciones múltiples: avisa cuando hay muchos contrastes.
- La detección de columnas que identifican a personas es orientativa. La tabla debe llegar ya anonimizada.
- Leer Word o PDF necesita conexión: carga la librería de un CDN. El resto funciona sin red.
- Las comprobaciones son reglas: señalan descuidos y pueden equivocarse. No miden la calidad del trabajo.
- La app no calcula una nota. El sílabo no fija cuántos puntos vale cada nivel.
- La rúbrica y las actividades están en `src/curriculum.js`, copiadas literalmente del sílabo y solo en español.

## Pruebas

`tests/app_test.py` recorre la app en Chromium con una **IA simulada**: ejemplo, envío, enmascarado, citas inventadas, ficheros manipulados, descargas, tres idiomas, móvil, teclado, sin red y axe-core (WCAG 2.2 A/AA, sin infracciones automáticas detectadas). No se ha probado con claves reales, ni en Safari o Firefox, ni con lectores de pantalla, ni con estudiantes.

La estadística se contrastó con SciPy en 300 conjuntos de datos aleatorios (`tests/stats_test.py`): 20 medidas, error relativo máximo del orden de 10⁻¹³.

## Autoría

Carmen María Alarcón Dalgo (Pontificia Universidad Católica del Ecuador) · ORCID [0000-0003-3241-0453](https://orcid.org/0000-0003-3241-0453)

Fernando Borrás Rocher (Universidad Miguel Hernández de Elche) · ORCID [0000-0002-5519-4573](https://orcid.org/0000-0002-5519-4573)

A partir del sílabo de Trabajo de Titulación (Seminario de Titulación II) de la Maestría en Gestión del Cuidado con mención en Unidades de Emergencia y Unidades de Cuidados Intensivos.

## Cómo citar

Alarcón Dalgo, C. M. y Borrás Rocher, F. (2026). *TitulacIA* (v1.0.0) [Software]. Zenodo. https://doi.org/10.5281/zenodo.25671134

## Licencia

MIT. Véase [LICENSE](LICENSE).
