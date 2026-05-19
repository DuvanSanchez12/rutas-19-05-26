
// === 1. DEFINICIÓN DEL DATASET DE PRUEBA (N = 6 Clientes + Depósito) ===
// El índice 0 representa el depósito central de mensajería.
const MATRIZ_DISTANCIAS = [
    [0, 10, 15, 20, 25, 30, 35],  // 0: Depósito Central
    [10, 0,  12, 25, 18, 22, 30],  // 1: Cliente 1
    [15, 12,  0, 10, 32, 15, 20],  // 2: Cliente 2
    [20, 25, 10,  0, 14, 28, 15],  // 3: Cliente 3
    [25, 18, 32, 14,  0, 12, 22],  // 4: Cliente 4
    [30, 22, 15, 28, 12,  0, 11],  // 5: Cliente 5
    [35, 30, 20, 15, 22, 11,  0]   // 6: Cliente 6
];

// Demandas de carga de cada cliente (en kg/volumen). El depósito no tiene demanda.
const DEMANDAS = [0, 4, 3, 5, 2, 6, 3]; 
const CAPACIDAD_MAXIMA = 25; // Capacidad límite del vehículo de transporte (Q)

class OptiRutaBacktracking {
    constructor(distancias, demandas, capacidadMax) {
        this.distancias = distancias;
        this.demandas = demandas;
        this.capacidadMax = capacidadMax;
        this.numClientes = demandas.length - 1;

        // Variables de estado global para registrar la optimización
        this.mejorRuta = [];
        this.mejorDistancia = Number.MAX_SAFE_INTEGER;
        this.nodosExplorados = 0; // Métrica de control computacional
    }

    resolver() {
        const rutaInicial = [0]; // La ruta arranca obligatoriamente en el depósito
        const visitados = new Array(this.demandas.length).fill(false);
        visitados[0] = true; // El depósito se marca como visitado inicialmente

        // Iniciamos la exploración recursiva desde el nivel 0
        this._backtracking(rutaInicial, visitados, 0, 0);

        return {
            mejorRuta: this.mejorRuta,
            mejorDistancia: this.mejorDistancia,
            nodosExplorados: this.nodosExplorados
        };
    }

    _backtracking(rutaActual, visitados, distanciaAcumulada, cargaAcumulada) {
        this.nodosExplorados++;
        const u = rutaActual[rutaActual.length - 1]; // Último nodo visitado en la secuencia actual

        // === REGLA DE PODA 1: Cota Superior (Pruning) ===
        // Si el costo parcial ya supera o iguala la mejor solución completa hallada,
        // no tiene sentido seguir explorando este subárbol. Rompemos la rama.
        if (distanciaAcumulada >= this.mejorDistancia) {
            return;
        }

        // === CASO BASE: Todos los clientes han sido incluidos en la permutación ===
        if (rutaActual.length === this.numClientes + 1) {
            // Cierre del Ciclo Hamiltoniano: Retorno obligatorio al depósito central (0)
            const distanciaTotal = distanciaAcumulada + this.distancias[u][0];
            
            // Si encontramos una ruta completa más corta, actualizamos el óptimo global
            if (distanciaTotal < this.mejorDistancia) {
                this.mejorDistancia = distanciaTotal;
                this.mejorRuta = [...rutaActual, 0];
            }
            return;
        }

        // === EXPLORACIÓN DEL ESPACIO DE ESTADOS (Generación de hijos) ===
        for (let v = 1; v <= this.numClientes; v++) {
            // Verificación de Restricción Implícita: No haber visitado al cliente aún
            if (!visitados[v]) {
                
                // === VALIDACIÓN DE RESTRICCIÓN EXPLÍCITA (Factibilidad de Carga) ===
                const nuevaCarga = cargaAcumulada + this.demandas[v];

                if (nuevaCarga <= this.capacidadMax) {
                    // 1. ACCIÓN: Registrar decisión en el camino actual y marcar como visitado
                    rutaActual.push(v);
                    visitados[v] = true;
                    const nuevaDistancia = distanciaAcumulada + this.distancias[u][v];

                    // 2. RECURSIÓN: Profundizar al siguiente nivel del árbol de decisiones
                    this._backtracking(rutaActual, visitados, nuevaDistancia, nuevaCarga);

                    // 3. RETROCESO (Backtrack): Deshacer la acción para liberar el estado
                    // Esto permite explorar otras combinaciones en el siguiente ciclo del bucle
                    rutaActual.pop();
                    visitados[v] = false;
                }
            }
        }
    }
}

// === EJECUCIÓN DEL MÓDULO ===
const optimizador = new OptiRutaBacktracking(MATRIZ_DISTANCIAS, DEMANDAS, CAPACIDAD_MAXIMA);
const reporte = optimizador.resolver();

console.log("======================================================");
console.log("       OPTIRUTA+: REPORTE DE HITO INTERMEDIO (DÍA 7)  ");
console.log("======================================================");
console.log("▶ Estatus del Motor: FUNCIONAL / EN EXPLORACIÓN EXACTA");
console.log("▶ Clientes Evaluados (N) :", DEMANDAS.length - 1);
console.log("▶ Ruta Óptima Hallada    :", reporte.mejorRuta.join(" ➔ "));
console.log("▶ Distancia Mínima       :", reporte.mejorDistancia, "km");
console.log("▶ Espacio de Estados     :", reporte.nodosExplorados, "nodos analizados");
console.log("======================================================");