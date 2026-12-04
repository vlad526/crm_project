# CRM Frontend (React + TypeScript + Vite)

## Встановлення залежностей

```bash
npm install
```

## Налаштування змінних середовища

Скопіюйте `.env.example` у `.env` та вкажіть адресу бекенду (`VITE_API_URL=http://localhost:3000`):

```bash
cp .env.example .env
```

## Запуск та збірка

```bash
# Запуск dev-сервера (http://localhost:5173)
npm run dev

# Збірка для продакшену
npm run build

# Попередній перегляд зібраної версії
npm run preview

# Перевірка ESLint
npm run lint
```