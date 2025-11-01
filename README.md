# Project Management - Frontend (Vue 3 + Vite)

Frontend desarrollado con Vue 3 y Vite para consumir una API de gestión de proyectos y tareas. Este repositorio contiene la interfaz que se integra con un backend (Laravel/Sanctum) alojado en otro repositorio.

## 🌟 Características Principales

- CRUD completo para User, Project y Task.
- Asignación de usuarios a tareas.
- Filtrado de tareas por estado, proyecto y usuario asignado.
- Dashboard Dev: mostrar los proyectos del usuario y el número de tareas por estado.
- Dashboard admin: mostrar todos los proyectos, mostrar todos los usuarios dev.
- Vista de Proyecto: listar y gestionar tareas del proyecto.
- Formulario: para crear y editar proyectos y tareas (incluyendo asignación a usuarios).
- Mostrar mensajes de error y validación.
- Controlar el flujo de login/logout y acceso con token.
- Incluye los archivos .http (para la extensión REST Client de VS Code) pre-configurados para probar los endpoints de autenticación de forma inmediata.

## Características a implementar

## Quick Started

### Requisitos

- Node.js (>=18 recomendado)
- npm (o pnpm/yarn)
- Navegador moderno (Chrome, Edge, Firefox)

### Clona el repositorio y entra en la carpeta del frontend:

```sh
git clone https://github.com/israeldavidvm/project-management-application-frontend.git

cd project-management-application-frontend
```

### Instala dependencias:

```sh
npm install
# o
# pnpm install
# yarn install
```

### Configuración de entorno (Frontend)

Copia el ejemplo de variables de entorno y ajusta la URL de la API (apunta al backend):

```sh
cp .env.example .env
```

En .env define la URL del backend (ejemplo):

```
VITE_BACKEND_BASE_URL=http://localhost:80
```

### Desarrollo (Hot-reload)

Inicia el servidor de desarrollo de Vite:

```sh
npm run dev
```

Abre la URL que muestra Vite 

### Build para producción

Genera los archivos estáticos:

```sh
npm run build
```

## Licencia

Este código tiene licencia bajo la licencia pública general de GNU versión 3.0 o posterior (LGPLv3+). Puedes encontrar una copia completa de la licencia en https://www.gnu.org/licenses/lgpl-3.0-standalone.html


## Uso de la app

### Login

![alt text](images/project-management-application-frontend.png)

Para acceder a la App debes autenticarte con un usuario. Para pruebas se creó un usuario de ejemplo:
- Email: israeldavidvm@gmail.com
- Password: Password1234.

![alt text](images/login.png)


### adminWelcome

![alt text](images/adminWelcome.png)

### dashboardAdmin

![alt text](images/dashboardAdmin.png)

#### dashboardAdminProyectCreate

![alt text](images/dashboardAdminProyectCreate.png)

#### dashboardAdminFilter

![alt text](images/dashboardAdminFilter.png)

![alt text](images/dashboardAdminFilter2.png)

#### dashboardAdminUsers

![alt text](images/dashboardAdminUsers.png)

#### dashboardAdminProyectManager

![alt text](images/dashboardAdminProyectManager.png)

#### dashboardAdminUserManager

![alt text](images/dashboardAdminUserManager.png)

### devWelcome

![alt text](images/devWelcome.png)

### dashboardDev

![alt text](images/dashboardDev.png)

#### dashboardDevProyectManager

![alt text](images/dashboardDevProyectManager.png)

![alt text](images/dashboardDevProyectManagerNotCreator.png)


## Engineering decisions



### Planificación, Ingeniería de Requerimientos y Gestión de Riesgos

Estas secciones del proyecto se llevarán a cabo mediante un sitio en Notion, de forma que puedan ser fácilmente accesibles por el personal no técnico.

Solicita el link de acceso al personal autorizado.

### Proposed Systems and Subsystems Based on Requirements.

La visión a alto nivel del sistema desarrollado y sus subsistemas junto a sus requerimientos se detalla en la sesión de sistemas y subsistemas del notion

### Folder Structured

La estructura del proyecto va a seguir las convenciones de vue3 e incorporará los siguientes directorios y archivos

#### /israeldavidvm 

Para la incorporación de código que se planea convertir a librerias o paquetes

#### /documentation

Directorio que almacena toda la documentación del proyecto que no se incluyó en el readme para no ser tan extensiva su extensión

#### /documentation/diagrams

Directorio que almacena los diagramas que serán usados durante el proyecto como MER, Modelo relacional, diagramas de arquitectura etc

#### /documentation/DR

Directorio donde serán almacenados los Registros de decisión (Decision Records) utilizados para registrar las decisiones técnicas

#### /request.http

Contiene un archivo que puede usarse para probar las api por medio de rest client


### Decisiones tecnicas

Las decisiones técnicas se van a registrar por medio del Registros de decisión (Decision Records), y estarán almacenados en el directorio

```documentation/DR```

[Ejemplo de Registro de decision](<documentation/DR/DR-xx: Estandarización de la Validación e Inicialización de Atributos de Modelos con un Trait.md>)

### Diseño de Software

#### Diseño de Base de Datos

#### Diseño AttributesTrait

##### Diagrama vista Lógica para el Attributes Trait

##### Perspectiva de interacción

### Verification and Validation / Validación y Verificación

#### Test

Los test serán realizados por medio de 

##### Ejecución de test
```sh
npm test
```
