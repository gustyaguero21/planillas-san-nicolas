# Colegio San Nicolás · Sistema escolar
© 2026 Gustavo Aguero Ferrari MCC. Todos los derechos reservados.

Planillas de notas, libros de temas y asistencia. La página está en GitHub Pages y los datos en Supabase.

Archivos:
- `index.html`: toda la página, con el logo incluido. Se sube a GitHub y reemplaza al anterior.
- `supabase.sql`: crea o actualiza las tablas y la seguridad. No borra datos ya cargados.

## Actualizar desde la versión anterior
1. En Supabase → **SQL Editor** → **New query**, pegá todo `supabase.sql` y tocá **Run**.
2. **Nombrarte superadmin (una sola vez):** con tu cuenta ya creada en la página, ejecutá en una consulta nueva:
   ```sql
   update public.profesores set rol = 'superadmin' where email = 'tu-email@ejemplo.com';
   ```
   Desde ahí, en la página → **Profesores**, podés elegir el rol de cada uno: Profesor o Administrador.
3. Subí el `index.html` nuevo a GitHub.

Las planillas de notas que ya existían quedan asignadas al profesor que las creó.

## Roles
| Rol | Quién lo da | Puede |
|---|---|---|
| **Superadmin** (vos, uno solo) | Solo desde Supabase | Todo, y además nombrar administradores |
| **Administrador** | El superadmin | Crear planillas de notas y libros de temas y asignarlos a profesores, cursos y alumnos, asistencia, dar el rol Preceptor, eliminar |
| **Preceptor** | Cualquier administrador | Crear cursos, cargar la lista de alumnos y tomar asistencia. Ver los libros de temas de todos los cursos (solo lectura). No puede eliminar cursos |
| **Profesor** | Rol de todos al registrarse | Usar las planillas y libros asignados, **ver** la asistencia de sus cursos (sin modificarla). No agrega alumnos ni crea o borra planillas |

Los roles se cambian en la página → **Usuarios**. Los permisos los controla la base de datos (RLS en Supabase), no solo la página.

## Códigos de invitación (quién puede crear cuenta)
- Para crear una cuenta hace falta un **código de invitación** vigente. Lo controla Supabase: sin código, la cuenta no se crea.
- Los administradores generan códigos en **Usuarios → + Generar código**. Cada código da un rol (Profesor o Preceptor) y puede tener vencimiento o un máximo de usos.
- **Copiar invitación** copia un texto con el enlace (que ya trae el código cargado) para mandar por WhatsApp o mail.
- Si un código se filtra, **Desactivar**. Las cuentas ya creadas siguen funcionando.
- Las cuentas que se crearon antes de los códigos siguen activas. Si hay alguna que no corresponde, se borra en Supabase → Authentication → Users.
- Crear usuarios desde Supabase con "Add user" ya no funciona (no traen código): usá siempre una invitación.

## Pausar y eliminar usuarios
En **Usuarios**, cada fila tiene **Pausar/Reactivar** y el tacho para **Eliminar**.
- **Pausar:** la persona no puede entrar (se cierran sus sesiones). Su cuenta y lo que cargó quedan intactos. Se reactiva con un clic.
- **Eliminar:** borra la cuenta y la quita de las planillas y libros asignados. Las notas, temas y asistencia que cargó **se conservan**. No se puede deshacer.
- Un administrador puede pausar o eliminar profesores y preceptores. Solo el superadmin puede hacerlo con administradores. Nadie puede pausarse o eliminarse a sí mismo, ni tocar al superadmin.

## Cambio de contraseña por mail
- En Supabase → Authentication → URL Configuration → **Redirect URLs**, agregá la dirección de la página con `**` al final, por ejemplo `https://gustyaguero21.github.io/**`. Así el enlace del mail vuelve a la pantalla **"Elegí tu nueva contraseña"** y no entra directo al sistema.

## Seguridad
- **Inyección SQL:** la página nunca arma SQL con texto escrito por el usuario. Todo pasa por la API de Supabase, que envía los datos como parámetros, y ninguna función de la base usa SQL dinámico.
- **Permisos:** cada tabla tiene reglas RLS. Aunque alguien use la API por fuera de la página, solo puede ver o cambiar lo que le corresponde según su rol.
- **Límites de tamaño** en la base para nombres, DNI, teléfono y datos de planillas.
- **Política de seguridad del navegador (CSP):** la página solo puede cargar código de la propia página y de jsDelivr (la librería de Supabase), y solo se conecta con tu proyecto de Supabase.
- Todo texto que se muestra en pantalla se escapa (protección contra inyección de HTML/JavaScript).

## App instalable (Android y iPhone)
Subí a GitHub, en la raíz del repositorio (al lado de `index.html`), estos archivos:
`manifest.webmanifest`, `sw.js`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`.
- **Android (Chrome):** aparece el aviso **Instalar** → queda el ícono del colegio en la pantalla de inicio.
- **iPhone (Safari):** el aviso explica: **Compartir → Agregar a inicio**.
- Se abre a pantalla completa. Cada vez que subís un `index.html` nuevo, la app se actualiza sola.
- Si se cierra el aviso con ✕, no vuelve a aparecer en ese celular.

## Cómo fluye el trabajo
1. **Preceptoría** crea el curso y carga la lista de alumnos (Cursos y alumnos).
2. **Administración** crea el **libro de temas** del espacio curricular en ese curso y le asigna uno o más docentes. **La planilla de notas se crea sola** con los mismos docentes, y si después se cambian los docentes del libro, la planilla se actualiza.
3. **El profesor** usa esa lista: carga notas y temas. Al lado de cada alumno ve sus inasistencias del año, y con **Ver asistencia** abre la grilla completa en solo lectura.
4. **Preceptoría** toma asistencia todos los días.

## Asistencia
- Una grilla por curso, con pestañas de febrero a diciembre y los días hábiles (lunes a viernes) como columnas.
- Cada casilla es un desplegable: **P** Presente (verde), **A** Ausente (rojo), **J** Justificado (naranja). Vacía = no hubo clase.
- El botón **✓** de cada día pone Presente a todos los que están sin marcar. Después se cambian solo los que faltaron.
- A la derecha se ven los totales del mes (P, A, J) y del año (A, J).
- **Imprimir** sale apaisado con la grilla del mes.

## Libro de temas
- Tiene el mismo formato que el registro del colegio: encabezado verde, espacio curricular, turno, año y división, profesor, y columnas Fecha · Nº clase · Cuatrimestre · Carácter · Contenidos · Actividades.
- Las pestañas **PRIMER** y **SEGUNDO** corresponden a cada cuatrimestre.
- **+ Agregar clase** pone la fecha de hoy y el número siguiente. **+ Misma fecha** sirve para módulos dobles.
- **Imprimir** sale en A4 apaisado, solo con la tabla.
- Varios profesores pueden completar el mismo libro a la vez: cada clase se guarda por separado.

## Configuración de Supabase (si es una instalación nueva)
- **Authentication → URL Configuration:** Site URL y Redirect URLs con la dirección de la página.
- **Authentication → Sign In / Providers → Email:** "Confirm email" activado o desactivado, según prefieran.

## Ajustes en `index.html`
- `COLEGIO_CODIGO = "S-107"`: aparece en el encabezado del libro de temas.
- `REGLAS`: nota de aprobación, tipo de redondeo y si se permite crear cuentas.
- `CARACTERES` y `TURNOS`: las opciones de las listas del libro de temas.
