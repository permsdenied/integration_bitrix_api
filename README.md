# Installation

1. Build Docker image
   docker build -t nestjs .

2. Run container
   docker run --name nestjs --env-file .env -p 3000:3000 nestjs

3. Check logs
   После запуска в логах должно появиться:
   🚀 Server is running on http://localhost:3000

   Теперь API доступно по адресу:
   http://localhost:3000/api

4. Manage container
   - Остановить контейнер:
     docker stop nestjs
   - Запустить снова:
     docker start nestjs
   - Удалить контейнер:
     docker rm -f nestjs


# Swagger Documentation

После запуска контейнера с NestJS, документация Swagger доступна по адресу:

http://localhost:3000/api/docs

## Примечания

1. В `/api/docs` можно:
   - Просматривать все эндпоинты API
   - Смотреть структуры DTO
   - Пробовать запросы прямо из браузера (try it out)

2. Для корректного отображения Swagger:
   - Контейнер должен быть запущен
   - Порт, указанный в .env (например 3000), должен совпадать с портом в URL

3. Swagger интегрирован с DTO и `@nestjs/swagger`:
   - Все поля с `@ApiProperty` или `@ApiPropertyOptional` отображаются в документации
   - Эндпоинты с `@ApiOperation`, `@ApiParam` и `@ApiOkResponse` имеют описание и примеры ответа



# Bitrix → Normalized DTO Mapping


## 1. Задачи (Tasks)

| Поле Bitrix API | Поле NormalizedTask | Тип / Преобразование | Примечание |
|-----------------|-------------------|-------------------|-----------|
| task.id | id | Number | Приводим к числу |
| task.title | title | string | 그대로 |
| task.description | description | string | 그대로 |
| task.responsibleId | assignee | Number | Приводим к числу |
| task.status | status | TaskStatus enum | Маппим через `mapStatus` |
| task.priority | priority | TaskPriorities enum | Маппим через `mapPriority` |
| task.createdDate | created_at | string (ISO8601 UTC) | Преобразуем через `new Date().toISOString()` |
| task.changedDate | updated_at | string (ISO8601 UTC) | Преобразуем через `new Date().toISOString()` |
| task.deadline | due_at | string (ISO8601 UTC) | Преобразуем через `new Date().toISOString()` |
| task.closedDate | closed_at | string (ISO8601 UTC) | Преобразуем через `new Date().toISOString()` |
| raw | raw | object | Оригинальный объект Bitrix |

---

## 2. Комментарии (Comments)

| Поле Bitrix API | Поле NormalizedComment | Тип / Преобразование | Примечание |
|-----------------|----------------------|--------------------|-----------|
| ID | id | Number | Приводим к числу |
| TASK_ID | task_id | Number | Приводим к числу |
| AUTHOR_ID | author_id | Number | Приводим к числу |
| POST_MESSAGE | message | string | 그대로 |
| CREATED_DATE | created_at | string (ISO8601 UTC) | Преобразуем через `new Date().toISOString()` |
| CHANGED_DATE | updated_at | string (ISO8601 UTC) | Преобразуем через `new Date().toISOString()` |
| raw | raw | object | Оригинальный объект Bitrix |

---

## 3. Статусы задач (TaskStatus enum)

| Enum | Значение Bitrix | Значение для клиента | Описание |
|------|----------------|--------------------|-----------|
| NEW_PENDING | 2 | 2 | Ждёт выполнения |
| PENDING | 3 | 3 | Выполняется |
| IN_PROGRESS | 4 | 4 | Выполняется |
| SUPPOSEDLY_COMPLETED | 5 | 5 | Ждёт контроля |
| COMPLETED | 6 | 6 | Завершена |
| DEFERRED | 6 | 6 | Отложена / fallback |


---

## 4. Приоритеты задач (TaskPriorities enum)

| Enum | Значение Bitrix | Значение для клиента | Описание |
|------|----------------|--------------------|-----------|
| LOW | 1 | 1 | Низкий |
| HIGH | 2 | 2 | Высокий |

