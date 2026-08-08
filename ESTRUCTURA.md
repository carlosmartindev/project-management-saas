# Estructura del repositorio (FASE 1)

```
project-management-saas/
│
├── docker-compose.yml
├── README.md
│
├── backend/
│   ├── Dockerfile.backend
│   ├── requirements.txt
│   ├── .env.example
│   ├── alembic.ini
│   └── app/
│       ├── __init__.py
│       ├── main.py                # (se completa en FASE 2)
│       ├── api/
│       ├── core/
│       ├── models/
│       ├── schemas/
│       ├── services/
│       └── tests/
│
└── frontend/
    ├── Dockerfile.frontend
    ├── package.json
    ├── tsconfig.json
    ├── tsconfig.node.json
    ├── vite.config.ts
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── index.html
    ├── .env.example
    └── src/
        ├── main.tsx                # (se completa en FASE 3)
        ├── App.tsx                 # (se completa en FASE 3)
        ├── index.css
        ├── components/
        ├── pages/
        ├── context/
        ├── services/
        └── hooks/
```

Las carpetas `app/api`, `app/core`, `app/models`, etc. del backend, y `src/components`,
`src/pages`, etc. del frontend, se llenan de código en la **FASE 2** y **FASE 3**
respectivamente. En esta fase solo se deja el esqueleto + configuración + dependencias.
