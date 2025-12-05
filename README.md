# 🎁 Amigo Secreto - Organizador de Sorteos

Una sencilla pero potente aplicación web para organizar sorteos de "Amigo Secreto" (o *Secret Santa*). Permite añadir participantes, establecer restricciones, realizar el sorteo de forma automática y notificar a cada persona por correo electrónico a quién debe regalar.

---

## ✨ Características Principales

-   **Gestión de Participantes**: Añade o elimina participantes fácilmente con su nombre, correo electrónico y una lista de deseos.
-   **Restricciones/Exclusiones**: ¿No quieres que una persona le regale a otra específica? ¡Puedes configurar exclusiones para evitar parejas no deseadas!
-   **Sorteo Inteligente**: El algoritmo se asegura de que nadie se regale a sí mismo y respeta todas las exclusiones configuradas.
-   **Notificación por Email**: Utiliza **EmailJS** para enviar un correo personalizado a cada participante, revelando quién es su "amigo secreto" y su lista de deseos.
-   **Respaldo en CSV**: Descarga automáticamente un archivo `.csv` con los resultados del sorteo como respaldo.
-   **Configuración Segura**: Tus claves de EmailJS se guardan localmente en tu navegador (`localStorage`) y no se exponen en el código fuente.
-   **Diseño Responsivo**: Funciona tanto en dispositivos de escritorio como móviles.

---

## 🚀 Cómo Empezar

Para usar la aplicación, solo necesitas un navegador web y una cuenta de EmailJS para el envío de correos.

### 1. Configuración de EmailJS

Este es el paso más importante. La aplicación necesita credenciales de EmailJS para funcionar.

1.  **Crea una cuenta**: Ve a EmailJS.com y regístrate para obtener una cuenta (el plan gratuito es suficiente para empezar).

2.  **Añade un servicio de correo**: En tu panel de EmailJS, ve a `Email Services` y añade un nuevo servicio (por ejemplo, Gmail si vas a enviar los correos desde tu cuenta de Google).

3.  **Obtén tu Service ID**: Una vez creado el servicio, copia el **Service ID**. Lo necesitarás en la aplicación.

4.  **Crea una plantilla de correo**:
    *   Ve a `Email Templates` y crea una nueva plantilla.
    *   Esta plantilla es el cuerpo del correo que recibirán los participantes. Debes usar unas variables específicas para que la aplicación funcione.
    *   **Configura tu plantilla** con las siguientes variables dinámicas:
        *   `{{to_name}}`: El nombre del participante que recibe el correo.
        *   `{{friend_name}}`: El nombre de la persona a la que debe regalar.
        *   `{{friend_wishlist}}`: La lista de deseos de su amigo secreto.

    *   **Ejemplo de plantilla en EmailJS:**
        > **Asunto**: ¡Tu amigo secreto ha sido revelado! 🤫
        >
        > ¡Hola, `{{to_name}}`!
        >
        > El sorteo del Amigo Secreto ha finalizado. La persona a la que debes hacerle un regalo es...
        >
        > **¡`{{friend_name}}`!**
        >
        > Para ayudarte un poco, aquí tienes su lista de deseos:
        > *`{{friend_wishlist}}`*
        >
        > ¡Que te diviertas buscando el regalo perfecto!

5.  **Obtén tu Template ID**: Guarda la plantilla y copia el **Template ID**.

6.  **Obtén tu Public Key**: Ve a la sección `Account` en tu panel de EmailJS y copia tu **Public Key**.

### 2. Uso de la Aplicación

Con tus tres claves de EmailJS (`Service ID`, `Template ID` y `Public Key`), ya puedes usar la aplicación.

1.  **Abre `index.html`** en tu navegador.
2.  **Configura la App**: Haz clic en el icono del engranaje (⚙️) en la esquina superior derecha. Introduce las tres claves que obtuviste de EmailJS y haz clic en "Guardar".
3.  **Añade Participantes**: Ingresa el nombre, correo y, opcionalmente, una lista de deseos para cada persona. Necesitas un mínimo de 3 participantes.
4.  **(Opcional) Añade Exclusiones**: Al lado de cada participante, haz clic en el botón `🚫` para abrir un menú donde puedes seleccionar a qué personas **no** debe regalarle.
5.  **Realiza el Sorteo**: Cuando la lista esté completa, haz clic en "Siguiente".
6.  **Envía los Correos**: Haz clic en "Sortear y Enviar Correos". La aplicación buscará una combinación válida, descargará el respaldo en CSV y enviará los correos. Podrás ver el progreso en la consola de estado.

---

## 🛠️ Tecnologías Utilizadas

-   **HTML5**
-   **CSS3** (con variables para una fácil personalización)
-   **JavaScript (ES6+)**
-   **EmailJS** - Para el servicio de envío de correos.

---
