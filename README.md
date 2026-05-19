# ⚙️ OPTIRUTA+: Sistema Híbrido de Optimización de Rutas y Carga
**Estructura de la Materia:** Análisis y Diseño de Algoritmos  
**Sede:** UNIMINUTO - Ibagué  
**Entrega:** Hito Intermedio (Día 7) - Avance del Proceso (30%)

---

## 📌 1. Descripción del Proyecto
**OPTIRUTA+** es una solución de software diseñada para resolver una variante simplificada pero desafiante del problema de **Ruteo de Vehículos con Capacidad Restringida (CVRP)**. El sistema integra múltiples paradigmas de diseño algorítmico estudiados en el curso para generar rutas logísticas de última milla que minimicen la distancia total recorrida por una flota de vehículos, respetando los límites de carga útil de cada uno.

En este **Hito Intermedio**, se presenta el motor algorítmico base implementado en **Node.js**, el cual utiliza el paradigma de **Backtracking (Vuelta Atrás)** para hallar la solución exacta óptima en una instancia controlada de **$N = 6$ clientes**.

---

## 🧠 2. Modelado del Espacio de Estados
Para la exploración combinatoria de las rutas, el problema se modeló de forma análoga al diseño de estructuras como el *Ciclo Hamiltoniano* y el problema de las *N-Reinas*:

*   **Raíz del Árbol (Nivel 0):** Representa el punto de origen logístico: el **Depósito Central (Nodo 0)**.
*   **Niveles del Árbol (Nivel 1 a $N$):** Cada nivel del árbol representa una posición secuencial en la agenda de entregas (ej. Nivel 1 = Primera parada, Nivel 2 = Segunda parada).
*   **Hijos / Ramas:** Las opciones de ramificación de cada nodo corresponden a los clientes ($1$ al $6$) que aún no han sido visitados en la secuencia actual.

---

## 🛠️ 3. Funciones de Validación (Restricciones de Factibilidad)
Antes de realizar una llamada recursiva hacia un nivel más profundo del árbol de decisiones, el algoritmo valida estrictamente dos tipos de restricciones:

1.  **Restricción Implícita (De Circuito / Ciclo):** Evita que el vehículo visite un cliente ya atendido en el viaje en curso. Se controla en tiempo constante $O(1)$ mediante un arreglo booleano de rastreo (`visitados`).
2.  **Restricción Explícita (De Recurso / Capacidad):** Evalúa si añadir el cliente objetivo $v$ viola la capacidad máxima de carga útil del vehículo ($Q = 25\text{ kg}$):
    $$\text{cargaAcumulada} + \text{demanda}[v] \le Q$$
    Si la condición es falsa, el estado se declara **no factible** y la rama es descartada de inmediato.

---

## ✂️ 4. Estrategia de Poda (Pruning) Implementada
Para contrarrestar la explosión exponencial del espacio de búsqueda, se incorporó una **Poda por Cota Superior**:

*   **Mecanismo:** El sistema mantiene una variable global (`mejorDistancia`) que almacena la distancia del circuito completo más corto hallado hasta el momento.
*   **Lógica de Poda:** Si en medio de una ruta parcial la `distanciaAcumulada` iguala o supera a la `mejorDistancia` registrada en nuestro récord, el algoritmo detiene la exploración de ese subárbol mediante un retorno anticipado (`return`). Esto evita procesar miles de permutaciones que matemáticamente serán peores que la solución óptima actual.

---

## 📊 5. Análisis de Complejidad Algorítmica (Borrador Teórico)

### Temporal (Big O)
*   **Peor Caso Teorico:** En ausencia de podas y restricciones, el algoritmo debe evaluar todas las permutaciones posibles de los clientes, lo que genera una complejidad de **$O(N!)$** (O de N factorial). Esto demuestra la naturaleza **NP-difícil** del problema base.
*   **Caso Práctico (Con Poda):** La introducción de las funciones de factibilidad de carga y la cota superior reducen drásticamente el árbol de estados. En la prueba con $N = 6$, en lugar de recorrer las combinaciones a ciegas, el contador del motor registró únicamente **349 nodos explorados** para asegurar la optimización absoluta.

### Espacial (Big O)
La complejidad espacial es de **$O(N)$** debido al uso del arreglo de la ruta actual y el vector de estados de visita, requiriendo un consumo de memoria lineal y controlado que depende directamente de la cantidad de clientes de la instancia.

---

## 💻 6. Estructura del Dataset e Instancia de Prueba ($N=6$)

El entorno de pruebas del Hito Intermedio utiliza una matriz de distancias simétrica (en km) y un vector de demandas asociadas por cliente:

```javascript
// Matriz de adyacencia (0: Depósito, 1-6: Clientes)
const MATRIZ_DISTANCIAS = [
    [0, 10, 15, 20, 25, 30, 35],
    [10, 0,  12, 25, 18, 22, 30],
    [15, 12,  0, 10, 32, 15, 20],
    [20, 25, 10,  0, 14, 28, 15],
    [25, 18, 32, 14,  0, 12, 22],
    [30, 22, 15, 28, 12,  0, 11],
    [35, 30, 20, 15, 22, 11,  0]
];

const DEMANDAS = [0, 4, 3, 5, 2, 6, 3]; // Suma de demandas = 23 kg
const CAPACIDAD_MAXIMA = 25;            // Capacidad del camión (Q)
