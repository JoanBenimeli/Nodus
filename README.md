<div align="center">

<img src="assets/icon.png" width="120" alt="Nodus" />

# Nodus

**Hábitos, dieta, entrenamiento y finanzas. Tus datos se quedan en el dispositivo.**

![Expo](https://img.shields.io/badge/Expo-58-000020?logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React_Native-0.88-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Offline](https://img.shields.io/badge/datos-en_tu_móvil-19C39B)

</div>

---

## Módulos

| | Módulo | Qué hace |
|---|---|---|
| 🟣 | **Hábitos** | Tira semanal, botones grandes para marcar el día y creación, edición y borrado de hábitos. |
| 📈 | **Dashboard** | Gráfico mensual de cumplimiento, media, días al 100 %, mejor racha y porcentaje por hábito. |
| 🟢 | **Dieta** | Platos con macros opcionales, buscador, raciones repetidas y totales diarios frente a tus objetivos. |
| 🏋️ | **Gym** | Grupos de entrenamiento, ejercicios y registro de series, repeticiones y peso. |
| 🔵 | **Finanzas** | Ingreso mensual, presupuesto por categoría, gastos, margen restante y gráfico donut. |

Además: modo claro y oscuro con transición suave, y animaciones discretas.

## Stack

- **Expo** + **React Native** + **TypeScript**
- **Zustand** con `persist` y **AsyncStorage**, sin servidores ni cuentas
- **React Native Reanimated** para las animaciones
- **react-native-gifted-charts** para los gráficos
- **React Navigation** (pestañas inferiores)

## Empezar

```bash
npm install
npx expo start
```

Escanea el QR con **Expo Go** o pulsa `a` para abrir un emulador Android.

## Instalar en el móvil (Android)

```bash
npm install -g eas-cli
eas login
eas init
eas build --platform android --profile preview
```

Al terminar, descarga el `.apk` desde el enlace que muestra la terminal e instálalo.

## Escritorio (web instalable)

Inicia la versión web para probarla en el navegador:

```bash
npm run web
```

Para generar la versión que se puede publicar como aplicación web progresiva (PWA):

```bash
npm run build:web
```

Los archivos listos quedan en `dist/`. Al servir esa carpeta desde un sitio HTTPS, Chrome o Edge permiten instalar Nodus desde el menú del navegador. La PWA guarda los datos en el almacenamiento local de ese navegador, separado del móvil; no hay cuenta ni sincronización. Después de la primera carga, los recursos de la app quedan disponibles sin conexión.

## Estructura

```
App.tsx
src/
├─ theme/         paletas, acentos y useTheme()
├─ store/         stores de Zustand (ajustes, hábitos, dieta, gym, finanzas)
├─ utils/         fechas y cálculos
├─ components/    componentes compartidos (Card, Sheet, ProgressBar…)
├─ navigation/    pestañas principales
└─ screens/
   ├─ habits/     hábitos y dashboard
   ├─ diet/       platos, ingredientes, buscador y objetivos
   ├─ gym/        grupos y registros de entrenamiento
   └─ finance/    presupuestos, gastos y donut
```

## Datos

En móvil se guarda con AsyncStorage. En escritorio se usa el almacenamiento local del navegador. Cada instalación conserva sus propios datos; borrar los datos del sitio o desinstalar la app móvil puede eliminarlos. Los stores comparten el adaptador de `src/store/storage.ts`, que deja aislada la persistencia para poder incorporar sincronización en el futuro.

---

<div align="center"><sub>Hecho con React Native y Expo</sub></div>
