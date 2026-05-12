# ADN Project

Este proyecto contiene herramientas para el procesamiento y visualización de datos genómicos.

## Ejecución

Para poner en marcha los servicios, sigue las instrucciones a continuación:

### 1. Servidor de Archivos Estáticos
Para servir la documentación o archivos front-end en el puerto 3000:

```bash
cd frontend
```

```bash
python3 -m http.server 3000
```

### 2. Backend (FastAPI / Uvicorn)
Para iniciar la API del backend. Asegúrate de estar en el directorio correspondiente (usualmente `genematrix/backend`):

```bash
cd backend
```

```bash
python3 -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```

---

*Desarrollado con ❤️ para el análisis genómico.*
