# CRM Backend (NestJS + TypeORM + MySQL)

## Встановлення залежностей

```bash
npm install
```

## Налаштування змінних середовища

Скопіюйте `.env.example` у `.env` та заповніть параметри підключення до MySQL, JWT і SMTP:

```bash
cp .env.example .env
```

## Міграції та створення адміністратора

```bash
# Застосувати міграції БД
npm run migration:run

# Відкотити останню міграцію
npm run migration:revert

# Створити суперадміністратора за замовчуванням
npm run seed
```

## Запуск та збірка

```bash
# Запуск у режимі розробки (watch)
npm run start:dev

# Збірка проєкту
npm run build

# Запуск зібраного додатку
npm run start:prod

# Перевірка лінтером та форматування
npm run lint
npm run format
```

## Документація API

- **Swagger UI:** `http://localhost:3000/docs`
- **Postman-колекція:** `postman/crm.postman_collection.json`