# PandaCars — Система обліку фінансової діяльності пункту прокату автомобілів

Курсова робота з дисципліни **«Документування програмного забезпечення та шаблони проектування»** (НУ «Львівська політехніка», **Варіант 19**).

## Функціонал системи

### Клієнтська частина (Гість та Зареєстрований клієнт)
- Перегляд каталогу автомобілів із фільтрацією за маркою, типом кузова, статусом доступності та сортуванням за ціною і роком випуску.
- Попередній розрахунок вартості прокату та заставної суми в реальному часі залежно від автомобіля, тривалості оренди та року випуску.
- Обов'язкова реєстрація нового клієнта (ПІБ, адреса, телефон) та вхід за телефоном для повторних звернень.
- Оформлення угоди прокату з фіксацією заставної суми.
- Особистий кабінет («Мій профіль»): персональна статистика, історія всіх звернень, статуси застав та деталізація штрафів.

### Адміністративна панель (прихований вхід для менеджера)
- Оформлення повернення автомобілів: автоматичний розрахунок штрафу за прострочення, додавання штрафів за пошкодження, контроль повернення застави та можливість відправити пошкоджене авто на ремонт (із подальшим поверненням у каталог).
- Керування автопарком (додавання, редагування параметрів/ціни/фото, видалення авто).
- Перегляд бази зареєстрованих клієнтів та кількості їхніх звернень.
- Два аналітичні звіти:
  1. **Звіт по автопарку в розрізі зайнятості**;
  2. **Звіт по автомобілях у розрізі фінансових показників**.

## Архітектура та технологічний стек

- **Архітектура:** Клієнт-серверна архітектура (**REST**) + Ієрархічна багаторівнева архітектура (**3 рівні**: *Presentation/API → Domain/Business Logic → Data Access*) + **IoC / Dependency Injection (Constructor Injection)**.
- **Backend:** Python 3, FastAPI, SQLAlchemy 2, Pydantic v2, PostgreSQL (`psycopg`).
- **Frontend:** React (Vite), Tailwind CSS, Lucide Icons.

### Застосовані патерни проєктування та принципи

| Патерн (GoF) | Категорія | Реалізація в коді | Призначення |
| :--- | :--- | :--- | :--- |
| **Strategy** | Поведінковий | `backend/app/patterns/strategy_pricing.py` | Розрахунок тарифу (`StandardPricing`, `LongTermPricing`, `YearAdjustedPricing`) |
| **Decorator** | Структурний | `backend/app/patterns/decorator_fines.py` | Динамічне додавання штрафів (`DamageFineCharge`, `LateReturnFineCharge`) |
| **State** | Поведінковий | `backend/app/patterns/state_lifecycle.py` | Життєвий цикл угоди та повернення застави (`ActiveRental`, `CompletedRental`, `ReturnedWithFine`) |
| **Factory Method** | Породжувальний | `backend/app/patterns/factory_reports.py` | Генерація звітів (`OccupancyReportCreator`, `FinancialReportCreator`) |
| **Facade** | Структурний | `backend/app/services/rental_service.py` | Єдина точка входу `RentalService` до бізнес-логіки з Constructor Injection |

Також у проєкті дотримано **GRASP** (`Controller`, `Pure Fabrication`, `Information Expert`, `Creator`, `Polymorphism`, `Low Coupling`, `High Cohesion`, `Protected Variations`), усіх 5 принципів **SOLID**, **IoC/DI** (`backend/app/dependencies.py`) та **KISS / DRY / YAGNI**.

## Структура репозиторію

```text
car-rental-system/
├── backend/
│   ├── app/
│   │   ├── models/          # ORM-сутності SQLAlchemy (Car, Client, Rental, Fine)
│   │   ├── repositories/    # Інтерфейси (I...) та реалізації репозиторіїв
│   │   ├── patterns/        # GoF-патерни (Strategy, Decorator, State, Factory Method)
│   │   ├── services/        # RentalService (Facade + Constructor Injection)
│   │   ├── schemas/         # Pydantic DTO
│   │   ├── routers/         # REST API ендпоінти (/api/v1/...)
│   │   ├── database.py      # Підключення до PostgreSQL
│   │   ├── dependencies.py  # DI-контейнер FastAPI (Depends)
│   │   ├── seed.py          # Початкове наповнення автопарку
│   │   └── main.py          # Точка входу FastAPI
│   └── requirements.txt
├── frontend/
│   └── src/
│       ├── api/             # REST-клієнт (api.js)
│       └── components/      # Вітрина, профіль клієнта та модульна адмін-панель (admin/)
├── uml_diagrams/            # UML-діаграми (SVG) та ER-діаграма БД
└── README.md
```

## UML-діаграми

Усі діаграми проєктування зберігаються в папці `uml_diagrams/`:
- `use_case_diagram.svg` — діаграма прецедентів;
- `class_diagram.svg` — діаграма класів із кольоровим кодуванням GoF-патернів;
- `activity_diagram_rental_process.svg` — діаграма діяльності оформлення прокату;
- `sequence_diagram_car_return.svg` — діаграма послідовності повернення авто (`Decorator` + `State`);
- `sequence_diagram_report_generation.svg` — діаграма послідовності генерації звітів (`Factory Method`);
- `component_diagram_architecture.svg` — діаграма компонентів системи;
- `er_diagram_db.png` — схема таблиць та зв'язків PostgreSQL (pgAdmin 4).

## Інструкція із запуску

### 1. База даних PostgreSQL
Створіть базу даних **`car_rental_db`** у pgAdmin 4 або через `psql`.

### 2. Запуск Backend (FastAPI)
```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt

Створіть файл `backend/.env`:
```env
DATABASE_URL=postgresql://postgres:ВАШ_ПАРОЛЬ@localhost:5432/car_rental_db
```

Запустіть сервер (таблиці та початковий автопарк створяться автоматично):
```powershell
uvicorn app.main:app --reload
```
- Документація REST API (Swagger UI): `http://localhost:8000/docs`

### 3. Запуск Frontend (React + Vite)
В окремому терміналі:
```powershell
cd frontend
npm install
npm run dev
```
- Веб-застосунок: `http://localhost:5173`

## Тестові облікові записи
- **Клієнт (повторний вхід за телефоном):** `+380671234567` або реєстрація нового клієнта.
- **Адміністратор (через «Вхід для персоналу» у футері або у вікні входу):** логін `admin`, пароль `admin123`.
