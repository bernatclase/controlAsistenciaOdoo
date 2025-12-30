# Control de Asistencia Odoo - React Native

Este proyecto es una aplicación móvil desarrollada en **React Native con Expo** para la gestión de asistencia de empleados, conectándose a un servidor **Odoo Community** mediante el módulo `hr_attendance` y la API JSON-RPC.

## 🚀 Instrucciones de Ejecución

### Prerrequisitos
- Node.js instalado.
- Dispositivo móvil con la app **Expo Go** o un Emulador (Android Studio / Xcode).
- Servidor Odoo accesible (asegúrese de que el móvil/emulador tenga acceso a la IP del servidor).

### Pasos
1.  **Instalar dependencias**:
    ```bash
    npm install
    ```
2.  **Iniciar la aplicación**:
    ```bash
    npx expo start
    ```
3.  **Abrir en el dispositivo**:
    -   Escanee el código QR con Expo Go (Android/iOS).
    -   O presione `a` para abrir en Android Emulator.
    -   O presione `i` para abrir en iOS Simulator.

### Configuración en la App
-   **Server URL**: Introduzca la dirección de su Odoo (ej. `http://192.168.1.50:8069`).
    -   *Nota*: Si usa el emulador de Android y Odoo corre en su PC, use `http://10.0.2.2:8069`.
-   **Database**: El nombre exacto de la base de datos Odoo.
-   **Email/Password**: Credenciales de un usuario válido en Odoo.

## 🏗️ Arquitectura del Sistema

La aplicación sigue una arquitectura **Cliente-Servidor Modular**.

### Estructura de Carpetas
-   `src/services/`: **Capa de Red**. Contiene `OdooService.js`, encargado de toda la comunicación JSON-RPC (autenticación, lecturas, escrituras). Desacopla la lógica de negocio de la UI.
-   `src/contexts/`: **Gestión de Estado**. `AuthContext.js` utiliza React Context API para mantener la sesión del usuario (UID, Token) accesible en toda la app y gestionar la persistencia.
-   `src/screens/`: **Interfaz de Usuario**. Pantallas funcionales (`LoginScreen`, `HomeScreen`, `HistoryScreen`).
-   `src/components/`: **UI Reutilizable**. Componentes estilizados (`Button`, `Input`, `Loading`) para mantener consistencia visual.
-   `src/navigation/`: **Navegación**. Configuración de `AppNavigator` usando React Navigation (Stack) para el flujo entre pantallas.

### Decisiones Técnicas
1.  **React Context vs Redux**: Se eligió Context API por ser nativo y suficiente para la complejidad del estado (principalmente sesión de usuario), evitando el "boilerplate" de Redux.
2.  **JSON-RPC Manual**: En lugar de librerías de terceros pesadas, se implementó un cliente ligero en `OdooService.js` usando `fetch`, lo que ofrece control total sobre las peticiones y manejo de errores.
3.  **Persistencia**: Se utiliza `AsyncStorage` para recordar la sesión del usuario, mejorando la UX al evitar logeos repetitivos.
4.  **Separación de Intereses (SoC)**: La lógica de comunicación con Odoo está estrictamente separada de los componentes visuales, facilitando el mantenimiento y las pruebas.

## 📱 Funcionalidades
-   **Autenticación**: Login contra `res.users` verificando base de datos y credenciales.
-   **Control de Asistencia**:
    -   Detección automática de estado (Entrada/Salida) consultando el último registro de `hr.attendance`.
    -   Fichaje de entrada (Check-in) creando un nuevo registro.
    -   Fichaje de salida (Check-out) actualizando el registro activo.
-   **Historial**: Visualización listada de los registros obtenidos mediante `search_read`.

## 🛡️ Seguridad y Buenas Prácticas
-   Manejo de errores con bloques `try/catch` y feedback visual (`Alert`, `ActivityIndicator`).
-   Validación de campos obligatorios antes de realizar peticiones.
-   Código limpio y estructurado siguiendo estándares de React Native.
