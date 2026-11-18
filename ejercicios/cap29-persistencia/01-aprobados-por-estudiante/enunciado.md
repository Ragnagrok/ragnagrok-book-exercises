# Aprobados por estudiante

Capítulo 29 · Persistencia y bases de datos

## A mano

Esta consulta, de la sección 29.5, describe cuántos ejercicios distintos aprobó cada estudiante del
taller:

```sql
SELECT students.name, COUNT(DISTINCT submissions.exercise_id) AS passed
FROM students
LEFT JOIN submissions
  ON submissions.student_id = students.id AND submissions.passed = 1
GROUP BY students.id
ORDER BY students.name;
```

La tarea es escribir `passedPerStudent` en [`skeleton.ts`](skeleton.ts): la misma descripción, en
TypeScript, sobre las tablas como listas de registros. Sin base de datos y sin agente.

Antes de escribir, conviene leer la consulta cláusula por cláusula y anotar qué te pide cada una:

1. `FROM students`: ¿cuántas filas tiene el resultado?
2. `LEFT JOIN … ON … AND submissions.passed = 1`: ¿qué entregas se juntan con cada estudiante? ¿Qué
   pasa con quien no tiene ninguna?
3. `COUNT(DISTINCT submissions.exercise_id)`: ¿qué se cuenta, entregas o ejercicios? ¿Qué
   estructura del capítulo 16 cuenta cosas distintas sin repetir?
4. `ORDER BY students.name`: ¿en qué orden salen?

Después podés correr el juez:

```sh
pnpm judge ejercicios/cap29-persistencia/01-aprobados-por-estudiante
```

## Para pensar

Si la consulta dijera `JOIN` en lugar de `LEFT JOIN`, ¿qué estudiantes desaparecerían del resultado?
¿Y si la condición `submissions.passed = 1` estuviera en un `WHERE` en lugar de estar en el `ON`?
Podés probarlo en papel con Tomás, que no entregó nada.
