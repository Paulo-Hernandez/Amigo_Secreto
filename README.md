# 🎁 Amigo Secreto - Organizador de Sorteos

Una sencilla pero potente aplicación web para organizar sorteos de "Amigo Secreto" (o *Secret Santa*). Permite añadir participantes, establecer restricciones, realizar el sorteo de forma automática y notificar a cada persona por correo electrónico a quién debe regalar.

---

## ✨ Características Principales

-   **Gestión de Participantes**: Añade o elimina participantes con su nombre, correo electrónico y una lista de deseos personalizada.
-   **Restricciones/Exclusiones**: Configura quién **no** puede regalar a quién (ideal para parejas o convivientes) mediante un sistema de exclusiones visual.
-   **Sorteo Inteligente**: Algoritmo optimizado que garantiza un sorteo válido respetando todas las reglas y evitando que alguien se regale a sí mismo.
-   **Notificación Secuencial**: Utiliza **EmailJS** para enviar correos personalizados. El envío es secuencial con pequeñas pausas para asegurar la entrega y evitar bloqueos de spam.
-   **Respaldo en CSV**: Descarga automática de un archivo `.csv` con los resultados para que el organizador tenga un registro en caso de errores de red.
-   **Configuración Local Segura**: Las claves de API se guardan en el `localStorage` del navegador, manteniéndolas privadas y evitando su exposición en el código.
-   **Consola de Estado**: Registro en tiempo real del progreso de envío de correos.

---

## 🚀 Cómo Empezar

Para usar la aplicación, solo necesitas un navegador web y una cuenta de EmailJS.

### 1. Configuración de EmailJS

1.  **Crea una cuenta**: Regístrate en [EmailJS.com](https://www.emailjs.com/).
2.  **Añade un servicio**: Vincula tu cuenta de correo (ej. Gmail) en `Email Services`. Copia el **Service ID**.
3.  **Crea una plantilla**: En `Email Templates`, usa las siguientes variables dinámicas:
    * `{{to_name}}`: Nombre del destinatario.
    * `{{friend_name}}`: Nombre de la persona asignada.
    * `{{friend_wishlist}}`: Deseos de la persona asignada.
4.  **Obtén tus credenciales**: Copia el **Template ID** y tu **Public Key** (en la sección Account).

### 2. Uso de la Aplicación

1.  **Configura la App**: Toca el engranaje (⚙️) e ingresa tus claves de EmailJS.
2.  **Carga la Lista**: Ingresa los datos de los participantes (mínimo 3).
3.  **Establece Restricciones**: Usa el botón `🚫` para marcar a quién no debe regalarle cada persona.
4.  **Sorteo y Envío**: Haz clic en "Sortear y Enviar". La app hará lo siguiente:
    * Validará el sorteo según las reglas.
    * Descargará el archivo `resultados_amigo_secreto.csv`.
    * Enviará los correos uno a uno con una pausa de 1.5 segundos entre ellos.

---

## 🛠️ Tecnologías Utilizadas

-   **HTML5 & CSS3**: Diseño responsivo con variables CSS.
-   **JavaScript (ES6+)**: Lógica de sorteo asíncrona (`async/await`).
-   **EmailJS SDK**: Integración directa para envío de correos desde el cliente.
-   **Blob API**: Para la generación y descarga del archivo de respaldo CSV.