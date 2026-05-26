# Clase 2 — El Servidor y sus Primeros Endpoints

## Objetivo

Convertir el proyecto en una aplicación Spring Boot.
El servidor arranca en el puerto 8080 y dos recursos responden peticiones HTTP.

---

## Rama de trabajo

```bash
git checkout -b feat/servidor-web
```

> Esta rama parte de `feat/contratos`. Todos los cambios de la Clase 1 ya están disponibles.

---

## Parte 1 — Agregar Spring Boot al proyecto

### `pom.xml`

Se agrega el parent de Spring Boot y la dependencia web.
El parent gestiona versiones de todas las dependencias de Spring automáticamente.

```xml
<parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>3.4.5</version>
</parent>

<dependencies>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
</dependencies>

<build>
    <plugins>
        <plugin>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-maven-plugin</artifactId>
        </plugin>
    </plugins>
</build>
```

```bash
git add .
git commit -m "chore(deps): agregar spring-boot-starter-web"
```

---

## Parte 2 — Convertir Main a Spring Boot

### `app/Main.java`

`@SpringBootApplication` activa el servidor, el escaneo de componentes y la autoconfiguración.

```java
package co.edu.cesde.app;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class Main {

    public static void main(String[] args) {
        SpringApplication.run(Main.class, args);
    }
}
```

```bash
git add .
git commit -m "feat(app): convertir Main a SpringBootApplication"
```

---

## Parte 3 — Configuración del servidor

### `resources/application.properties`

```properties
server.port=8080
```

```bash
git add .
git commit -m "chore(config): agregar application.properties"
```

---

## Parte 4 — Exponer servicios como Beans de Spring

### `config/CreadorSistemaVentas.java`

Spring necesita conocer los objetos que va a gestionar.
`@Configuration` declara que esta clase contiene definiciones de beans.
`@Bean` le dice a Spring: "este método produce un objeto que yo administro".

Los controllers recibirán los servicios por inyección de dependencias — Spring los conecta automáticamente.

```java
package co.edu.cesde.config;

import co.edu.cesde.services.IClientesService;
import co.edu.cesde.services.IProductosService;
import co.edu.cesde.services.IVentasService;
import co.edu.cesde.services.impl.AlmacenVentas;
import co.edu.cesde.services.impl.ClientesServiceImpl;
import co.edu.cesde.services.impl.ProductosServiceImpl;
import co.edu.cesde.services.impl.VentasServiceImpl;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class CreadorSistemaVentas {

    @Bean
    public AlmacenVentas almacenVentas() {
        return new AlmacenVentas();
    }

    @Bean
    public IClientesService clientesService(AlmacenVentas almacenVentas) {
        return new ClientesServiceImpl(almacenVentas);
    }

    @Bean
    public IProductosService productosService(AlmacenVentas almacenVentas) {
        return new ProductosServiceImpl(almacenVentas);
    }

    @Bean
    public IVentasService ventasService(AlmacenVentas almacenVentas) {
        return new VentasServiceImpl(almacenVentas);
    }
}
```

```bash
git add .
git commit -m "feat(config): exponer servicios como beans de Spring"
```

---

## Parte 5 — Primer Controller: Clientes

### `controllers/ClienteController.java`

- `@RestController` = controller que responde JSON directamente.
- `@RequestMapping` define la ruta base del recurso.
- `@GetMapping` mapea GET a un método.
- `@PostMapping` mapea POST a un método.
- `@RequestBody` convierte el JSON de entrada al DTO.
- `ResponseEntity` permite controlar el código HTTP de la respuesta.

```java
package co.edu.cesde.controllers;

import co.edu.cesde.dto.ClienteRequest;
import co.edu.cesde.models.Cliente;
import co.edu.cesde.services.IClientesService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/clientes")
public class ClienteController {

    private final IClientesService clientesService;

    public ClienteController(IClientesService clientesService) {
        this.clientesService = clientesService;
    }

    @GetMapping
    public ResponseEntity<List<Cliente>> listar() {
        return ResponseEntity.ok(clientesService.listarClientes());
    }

    @PostMapping
    public ResponseEntity<String> registrar(@RequestBody ClienteRequest request) {
        clientesService.registrarCliente(new Cliente(request.getNombre()));
        return ResponseEntity.status(HttpStatus.CREATED).body("Cliente registrado");
    }
}
```

**Cómo probar:**

```bash
# Listar clientes
curl http://localhost:8080/clientes

# Registrar cliente
curl -X POST http://localhost:8080/clientes \
     -H "Content-Type: application/json" \
     -d '{"nombre": "Juan Perez"}'
```

```bash
git add .
git commit -m "feat(controller): agregar ClienteController"
```

---

## Parte 6 — Segundo Controller: Productos

### `controllers/ProductoController.java`

- `@PathVariable` extrae un valor de la URL (ej: `/productos/1` → `id = 1`).

```java
package co.edu.cesde.controllers;

import co.edu.cesde.dto.ProductoRequest;
import co.edu.cesde.models.Producto;
import co.edu.cesde.services.IProductosService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/productos")
public class ProductoController {

    private final IProductosService productosService;

    public ProductoController(IProductosService productosService) {
        this.productosService = productosService;
    }

    @GetMapping
    public ResponseEntity<List<Producto>> listar() {
        return ResponseEntity.ok(productosService.listarProductos());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Producto> obtener(@PathVariable int id) {
        return ResponseEntity.ok(productosService.getProducto(id));
    }

    @PostMapping
    public ResponseEntity<String> registrar(@RequestBody ProductoRequest request) {
        productosService.registrarProducto(
                new Producto(request.getNombre(), request.getPrecio(), request.getCantidad())
        );
        return ResponseEntity.status(HttpStatus.CREATED).body("Producto registrado");
    }
}
```

**Cómo probar:**

```bash
# Listar productos
curl http://localhost:8080/productos

# Obtener producto por id
curl http://localhost:8080/productos/1

# Registrar producto
curl -X POST http://localhost:8080/productos \
     -H "Content-Type: application/json" \
     -d '{"nombre": "Camisa", "precio": 45000, "cantidad": 10}'
```

```bash
git add .
git commit -m "feat(controller): agregar ProductoController"
```

---

## Resumen de la clase

| Concepto | Qué aprendió |
|---|---|
| `@SpringBootApplication` | Arranca el servidor y activa Spring |
| `@Configuration` + `@Bean` | Spring gestiona los objetos del sistema |
| `@RestController` | Controller que responde JSON |
| `@GetMapping` / `@PostMapping` | Mapeo de verbos HTTP a métodos |
| `@RequestBody` | JSON de entrada → objeto Java |
| `@PathVariable` | Valor de la URL → parámetro del método |
| `ResponseEntity` | Control del código HTTP de la respuesta |

## Árbol de archivos nuevos o modificados

```
app/
  Main.java                      (modificado)
config/
  CreadorSistemaVentas.java      (modificado)
controllers/
  ClienteController.java         (nuevo)
  ProductoController.java        (nuevo)
resources/
  application.properties         (nuevo)
pom.xml                          (modificado)
```

