# Anime List

Sitio estático para anotar los animes que tengo pendientes, vistos o en curso. Se publica con GitHub Pages y lee los datos desde `animes.json`, mostrando imagen y título de cada anime.

## Agregar un anime

Editá `animes.json` y agregá un objeto al array:

```json
[
  {
    "titulo": "Frieren: Beyond Journey's End",
    "imagen": "https://example.com/frieren.jpg",
    "estado": "pendiente",
    "nota": "Recomendado por un amigo"
  }
]
```

- `titulo`: nombre del anime.
- `imagen`: URL de la imagen de portada.
- `estado`: `pendiente`, `viendo` o `visto`.
- `nota`: texto libre.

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
