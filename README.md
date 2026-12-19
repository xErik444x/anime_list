# Anime List

Sitio estático para anotar los animes que tengo pendientes, vistos o en curso. Se publica con GitHub Pages y lee los datos desde `animes.json`, mostrando imagen y título de cada anime.

## Agregar un anime

Editá `animes.json` y agregá un objeto al array:

```json
{
  "animes": [
    {
      "titulo": "Tierra, sangre, conocimiento: Sobre el movimiento de la Tierra",
      "tituloOriginal": "Chi: Chikyuu no Undou ni Tsuite",
      "imagen": "https://cdn.myanimelist.net/images/anime/1749/145922.jpg",
      "estado": "pendiente",
      "plataforma": "Netflix",
      "link": "https://www.netflix.com/title/81765022"
    }
  ]
}
```

- `titulo`: nombre del anime.
- `imagen`: URL de la imagen de portada.
- `estado`: `pendiente`, `viendo` o `visto`.
- `tituloOriginal`, `plataforma`, `link` (opcionales): título original, dónde verlo y link directo (botón "Ver en ...").

## Activar GitHub Pages

1. En el repositorio, ir a **Settings → Pages**.
2. En **Source**, elegir **GitHub Actions**.
3. Cada push a `main` despliega el sitio automáticamente.

## Vista previa local

Desde la raíz del repositorio:

```bash
python3 -m http.server
```

Luego abrir `http://localhost:8000` en el navegador.
