import { UnadClass } from '../types/unadGp.types';

export const METODOS_CLASSES: UnadClass[] = [
  {
    id: 10,
    courseId: 'metodos',
    courseShortName: 'Métodos',
    phase: 1,
    phaseLabel: 'Fase 1',
    title: 'Formulación Canónica de Programación Lineal y Supuestos',
    objective:
      'Construir correctamente modelos de programación lineal identificando variables de decisión, función objetivo, restricciones y los cuatro supuestos matemáticos clásicos.',
    referenceBasis: 'Métodos Estadísticos y de Optimización (203428679) · Fase 1 · Hillier & Lieberman (2014)',
    conceptCapsule:
      'Un modelo de programación lineal (PL) optimiza (minimiza costos o maximiza utilidad) una función objetivo lineal sujeta a un conjunto de restricciones lineales y condiciones de no negatividad. Su validez depende de cuatro supuestos: proporcionalidad (contribución lineal por unidad), aditividad (efectos totales = suma de aportes individuales), divisibilidad (las variables pueden tomar valores fraccionarios) y certidumbre (parámetros conocidos y constantes).',
    keyFacts: [
      '3 componentes esenciales: variables de decisión (x), función objetivo (Z) y restricciones.',
      'Supuestos clásicos: proporcionalidad, aditividad, divisibilidad y certidumbre.',
      'Diferencia entre parámetro (dato fijo como costo $c_j$) y variable (decisión que halla el solver).',
      'Si las variables deben ser estrictamente binarias o enteras, se pasa a Programación Entera/Mixta.',
    ],
    appliedCase: {
      title: 'Asignación de capacidad en planta logística',
      situation:
        'Un gerente necesita decidir cuántas toneladas despachar desde dos centros de distribución minimizando el costo total sin superar el stock ni incumplir la demanda.',
      resolution:
        'Define variables continuas x_ij ≥ 0, función Z = Σ c_ij·x_ij y restricciones lineales de oferta (≤) y demanda (≥ o =), validando que los fletes no tengan descuentos no lineales por volumen.',
    },
    examTrap: {
      title: 'Confundir un producto entre variables con un modelo lineal',
      trap: 'Plantear una restricción como x₁ · x₂ ≤ 100 dentro de un modelo de PL estándar.',
      rule: 'En PL solo se admiten sumas ponderadas de variables a la primera potencia (a₁x₁ + a₂x₂ ≤ b).',
    },
    checkpoint: {
      id: 'met-c10',
      question:
        '¿Cuál de los siguientes NO es uno de los cuatro supuestos fundamentales de la programación lineal?',
      options: [
        { key: 'A', text: 'Proporcionalidad.' },
        { key: 'B', text: 'Aditividad.' },
        { key: 'C', text: 'Estocasticidad aleatoria de la función objetivo.' },
        { key: 'D', text: 'Divisibilidad.' },
      ],
      correctKey: 'C',
      justification: {
        correct:
          'La PL estándar asume certidumbre (parámetros determinísticos conocidos), no aleatoriedad estocástica.',
        incorrect:
          'Proporcionalidad, aditividad, divisibilidad y certidumbre son los cuatro supuestos clásicos de Hillier & Lieberman.',
      },
    },
  },
  {
    id: 11,
    courseId: 'metodos',
    courseShortName: 'Métodos',
    phase: 1,
    phaseLabel: 'Fase 1',
    title: 'Región Factible, Método Gráfico y Puntos Extremos',
    objective:
      'Interpretar geométricamente la región factible, el teorema fundamental de los vértices y los cuatro posibles estados de salida de un optimizador lineal.',
    referenceBasis: 'Hillier & Lieberman (2014) · Taha (2017) · Fase 1',
    conceptCapsule:
      'La intersección de todas las restricciones forma la región factible (un conjunto convexo). El teorema de puntos extremos establece que, si existe una solución óptima acotada, al menos una se encuentra en un vértice (esquina) de dicha región. Un modelo puede arrojar: óptimo único, óptimos alternativos (cuando la pendiente de Z es paralela a una restricción activa), infactibilidad (región vacía por restricciones contradictorias) o solución no acotada.',
    keyFacts: [
      'Restricción activa (vinculante): holgura = 0; limita directamente el valor óptimo Z*.',
      'Restricción redundante: puede eliminarse sin cambiar la región factible.',
      'Óptimos alternativos: mismo valor Z* alcanzable con distintas combinaciones de variables.',
      'Infactibilidad: suele aparecer al exigir demanda mínima superior a la capacidad disponible.',
    ],
    appliedCase: {
      title: 'Diagnóstico de un modelo infactible',
      situation:
        'Un planificador exige producir 1,000 unidades mínimas, pero la suma de horas disponibles en máquina solo permite fabricar 850.',
      resolution:
        'El solver reporta región factible vacía (infeasible); se debe revisar si existe capacidad extra, subcontratación o error de unidades en los parámetros.',
    },
    examTrap: {
      title: 'Confundir infactibilidad con no acotamiento',
      trap: 'Decir que un problema es "no acotado" cuando ninguna solución cumple las restricciones.',
      rule: 'Infactible = cero soluciones válidas. No acotado = Z puede mejorar infinitamente por falta de restricciones.',
    },
    checkpoint: {
      id: 'met-c11',
      question:
        '¿Cuándo presenta un problema de programación lineal múltiples soluciones óptimas alternativas?',
      options: [
        { key: 'A', text: 'Cuando la región factible está completamente vacía.' },
        { key: 'B', text: 'Cuando la función objetivo es paralela a una restricción activa en la frontera óptima.' },
        { key: 'C', text: 'Cuando todas las restricciones son redundantes.' },
        { key: 'D', text: 'Cuando alguna variable es negativa.' },
      ],
      correctKey: 'B',
      justification: {
        correct:
          'Si la pendiente de Z coincide con una restricción vinculante en la frontera óptima, todo el segmento entre dos vértices alcanza el mismo Z*.',
        incorrect:
          'Región vacía significa infactibilidad, no óptimos alternativos.',
      },
    },
  },
  {
    id: 12,
    courseId: 'metodos',
    courseShortName: 'Métodos',
    phase: 1,
    phaseLabel: 'Fase 1',
    title: 'Lectura Gerencial de Holguras y Cuellos de Botella',
    objective:
      'Traducir resultados matemáticos de optimización (holgura, excedente y restricciones activas) en decisiones prácticas para la operación logística.',
    referenceBasis: 'Métodos Estadísticos y de Optimización · Fase 1 y 2',
    conceptCapsule:
      'Resolver un modelo matemático es apenas la mitad del trabajo en la gerencia logística. Una restricción de tipo ≤ tiene holgura (slack = recurso disponible sin usar), mientras una restricción ≥ tiene excedente (surplus = cantidad producida o entregada por encima del mínimo). El cuello de botella real de la red siempre se ubica en las restricciones con holgura cero y precio sombra distinto de cero.',
    keyFacts: [
      'Holgura > 0 en recurso ≤ indica capacidad o materia prima sobrante (precio sombra = $0).',
      'Holgura = 0 indica recurso agotado al 100% (restricción activa o vinculante).',
      'Costo total mínimo nunca mejora si se agrega una restricción adicional (a lo sumo empeora o iguala).',
      'La verificación dimensional (kg, $/kg, h/u) previene el 80% de errores en modelos reales.',
    ],
    appliedCase: {
      title: '¿En qué almacén o insumo conviene invertir?',
      situation:
        'Un equipo propone comprar más de un insumo que tiene 21,900 kg sobrantes en bodega porque "siempre se ha comprado igual".',
      resolution:
        'El informe de holguras demuestra que ese insumo ya sobra; la inversión debe dirigirse únicamente a los recursos con holgura cero y mayor magnitud de precio sombra.',
    },
    examTrap: {
      title: 'Invertir en recursos con holgura positiva',
      trap: 'Aumentar la disponibilidad de una restricción no activa esperando reducir el costo Z*.',
      rule: 'Aumentar un recurso que ya sobra (holgura > 0) no cambia Z* en absoluto.',
    },
    checkpoint: {
      id: 'met-c12',
      question:
        'Si una restricción de disponibilidad de materia prima (≤) presenta holgura de 500 kg en el óptimo, ¿cuál es su precio sombra?',
      options: [
        { key: 'A', text: '$0.00/kg, porque hay recurso sin usar.' },
        { key: 'B', text: 'Igual al costo total Z*.' },
        { key: 'C', text: 'Necesariamente -$500/kg.' },
        { key: 'D', text: 'Infinito positivo.' },
      ],
      correctKey: 'A',
      justification: {
        correct:
          'Por holgura complementaria, toda restricción con holgura estrictamente positiva tiene precio sombra igual a cero.',
        incorrect:
          'Conseguir más de un recurso que ya sobra no genera ahorro marginal.',
      },
    },
  },
  {
    id: 13,
    courseId: 'metodos',
    courseShortName: 'Métodos',
    phase: 2,
    phaseLabel: 'Fase 2',
    title: 'Arquitectura de FICO Xpress IVE y Lenguaje Mosel',
    objective:
      'Estructurar correctamente un script en Mosel (.mos) utilizando conjuntos de cadenas, declaraciones tipadas, restricciones nombradas y salidas formateadas.',
    referenceBasis: 'Rodríguez (2022) Instructivo Xpress IVE UNAD · Fase 2 & Fase 3',
    conceptCapsule:
      'FICO Xpress IVE emplea el lenguaje declarativo Mosel para separar datos, lógica y resolución. Todo modelo inicia con `model "Nombre"` y `uses "mmxprs"`; en `declarations` se definen conjuntos (`RAW = {"Avena","Maiz"}`), parámetros (`array`), variables (`mpvar`) y restricciones nombradas (`linctr`). Nombrar restricciones permite consultar después `getslack`, `getdual` y `getrcost` y presentar reportes alineados con `strfmt`.',
    keyFacts: [
      '`uses "mmxprs"` habilita el motor de optimización lineal y entera.',
      '`mpvar` declara variables de decisión; `linctr` declara restricciones nombradas para dualidad.',
      '`forall(i in SET) do ... end-do` genera familias completas de restricciones sin errores manuales.',
      '`if(condicion, valor_si, valor_no)` permite balances dinámicos en línea (ej. mes t=1 vs t>1).',
    ],
    appliedCase: {
      title: 'Migración de hojas de cálculo a Mosel',
      situation:
        'Un modelo de mezcla en Excel presenta errores al copiar fórmulas cuando se agregan nuevos insumos o productos.',
      resolution:
        'En Mosel se declaran conjuntos dinámicos `RAW` y `FOOD` y la restricción `sum(r in RAW) use(r,f) = produce(f)`, evitando editar manualmente cada fila al escalar.',
    },
    examTrap: {
      title: 'Usar restricciones anónimas y perder el análisis dual',
      trap: 'Escribir restricciones sin asignarles nombre `linctr` cuando luego se requiere leer precios sombra.',
      rule: 'Si no declaras la restricción como `linctr` nombrada (ej. `Disp(r) := ...`), no podrás invocar `getdual(Disp(r))` ni `getslack(Disp(r))`.',
    },
    checkpoint: {
      id: 'met-c13',
      question:
        'En FICO Xpress Mosel, ¿qué librería se declara con `uses` para habilitar el solver de programación lineal?',
      options: [
        { key: 'A', text: 'uses "mmxprs"' },
        { key: 'B', text: 'uses "pandas"' },
        { key: 'C', text: 'uses "sklearn"' },
        { key: 'D', text: 'uses "leaflet"' },
      ],
      correctKey: 'A',
      justification: {
        correct:
          '`uses "mmxprs"` carga el optimizador FICO Xpress Optimizer dentro del modelo Mosel.',
        incorrect:
          'Las demás corresponden a librerías de Python o JavaScript.',
      },
    },
  },
  {
    id: 14,
    courseId: 'metodos',
    courseShortName: 'Métodos',
    phase: 2,
    phaseLabel: 'Fase 2',
    title: 'Modelamiento de Capacidad y Proveedores (Almavista / Proveedores)',
    objective:
      'Aplicar formulación indexada en Mosel a decisiones de asignación de capacidad productiva y abastecimiento multi-proveedor (Fase 2).',
    referenceBasis: 'Métodos Estadísticos y de Optimización · Fase 2 (Caso1_Almavista.mos, Caso2_Proveedores.mos)',
    conceptCapsule:
      'En la Fase 2 del curso se consolida la transición del planteamiento teórico a la implementación real en Xpress mediante los casos Almavista y Proveedores. Estos modelos integran múltiples períodos o fuentes de suministro, costos unitarios diferenciados, límites de capacidad y cobertura obligatoria de demanda, demostrando cómo el modelo indexado garantiza reproducibilidad y trazabilidad en el informe colaborativo.',
    keyFacts: [
      'Modelamiento multi-proveedor: balancear costo unitario contra capacidad máxima de cada oferente.',
      'Integridad de archivos: conservar `.mos` compilable junto con los `.bim` y capturas de consola.',
      'Verificación cruzada: comparar suma de variables de asignación contra oferta/demanda total.',
      'En problemas de minimización de costos, usar siempre `getprobstat = XPRS_OPT` antes de leer resultados.',
    ],
    appliedCase: {
      title: 'Selección óptima de mezcla de proveedores',
      situation:
        'El proveedor más barato tiene cupo limitado que solo cubre el 45% de la demanda mensual, obligando a repartir el saldo entre proveedores alternos.',
      resolution:
        'El solver satura primero la capacidad del proveedor de menor tarifa y asigna el excedente al segundo mejor, cuantificando el sobrecosto exacto por restricción de cupo.',
    },
    examTrap: {
      title: 'Leer `getsol` sin validar el estado `getprobstat`',
      trap: 'Reportar ceros de `getsol` cuando el modelo en realidad quedó infactible o mal escrito.',
      rule: 'Verifica siempre `getprobstat = XPRS_OPT` para confirmar que se alcanzó un óptimo global válido.',
    },
    checkpoint: {
      id: 'met-c14',
      question:
        '¿Qué constante en Mosel verifica que el optimizador encontró efectivamente una solución óptima?',
      options: [
        { key: 'A', text: 'XPRS_INF' },
        { key: 'B', text: 'XPRS_OPT' },
        { key: 'C', text: 'XPRS_ERR' },
        { key: 'D', text: 'XPRS_NULL' },
      ],
      correctKey: 'B',
      justification: {
        correct:
          '`getprobstat = XPRS_OPT` confirma que FICO Xpress convergió al óptimo global del modelo.',
        incorrect:
          'Los demás estados no indican optimalidad.',
      },
    },
  },
  {
    id: 15,
    courseId: 'metodos',
    courseShortName: 'Métodos',
    phase: 2,
    phaseLabel: 'Fase 2',
    title: 'Análisis Postóptimo: Precios Sombra, Dualidad y Costos Reducidos',
    objective:
      'Interpretar correctamente `getdual` (precios sombra) y `getrcost` (costos reducidos) para respaldar negociaciones de tarifas y ampliaciones de capacidad.',
    referenceBasis: 'Hillier & Lieberman (2014) · Taha (2017) · Fases 2 y 3',
    conceptCapsule:
      'El precio sombra (variable dual) mide cuánto mejora o empeora el valor óptimo Z* ante un cambio de +1 unidad en el lado derecho (RHS) de una restricción, dentro del rango de factibilidad. Por su parte, el costo reducido (`getrcost`) de una variable que vale 0 en un problema de minimización indica cuánto debería bajar su costo unitario para que convenga activarla. Si una variable no básica tiene `rc = 0`, pueden existir soluciones óptimas alternativas.',
    keyFacts: [
      'En minimización, un dual negativo en restricción ≤ (ej. -$0.30/kg) significa que +1 kg disponible REDUCE el costo en $0.30.',
      'Costo reducido (rc) > 0 en ruta inactiva = pérdida unitaria si se fuerza a usar 1 unidad.',
      'Variable no básica con rc = 0 es señal clásica de múltiples soluciones óptimas con igual Z*.',
      'Las variables duales u_i y v_j en transporte satisfacen c_ij − u_i − v_j ≥ 0 en todas las rutas.',
    ],
    appliedCase: {
      title: 'Negociación de materia prima escasa',
      situation:
        'Un proveedor ofrece vender Melaza extra con un recargo de $0.20/kg sobre la tarifa normal cuando su precio sombra es -$0.30/kg.',
      resolution:
        'Sí conviene aceptar el recargo dentro del rango de validez, porque genera un ahorro neto de $0.10/kg ($0.30 de beneficio dual − $0.20 de sobrecosto).',
    },
    examTrap: {
      title: 'Pagar más que el precio sombra por un recurso adicional',
      trap: 'Aceptar un sobrecosto de $0.45/kg cuando el ahorro dual máximo es $0.30/kg.',
      rule: 'Solo es rentable adquirir capacidad/insumo extra si su sobrecosto es estrictamente menor que la magnitud de su precio sombra.',
    },
    checkpoint: {
      id: 'met-c15',
      question:
        'En un modelo de minimización de costos de transporte, si la ruta inactiva P4 → T1 tiene costo reducido rc = $3.00/u, significa que:',
      options: [
        { key: 'A', text: 'El flete de P4 → T1 debe bajar al menos $3.00/u para resultar atractivo.' },
        { key: 'B', text: 'Conviene enviar inmediatamente toda la oferta por P4 → T1.' },
        { key: 'C', text: 'La solución óptima es infactible.' },
        { key: 'D', text: 'El modelo tiene un error de sintaxis.' },
      ],
      correctKey: 'A',
      justification: {
        correct:
          'Un costo reducido de $3.00/u indica que usar 1 unidad en esa ruta encarece Z* en $3.00; por ello su tarifa debe caer al menos $3.00/u para entrar a la base.',
        incorrect:
          'No indica infactibilidad ni error, ni que convenga enviarla ahora.',
      },
    },
  },
  {
    id: 16,
    courseId: 'metodos',
    courseShortName: 'Métodos',
    phase: 3,
    phaseLabel: 'Fase 3',
    title: 'Problemas de Asignación y Método Húngaro',
    objective:
      'Explicar los elementos característicos del problema de asignación y aplicar paso a paso el Método Húngaro como alternativa superior al Simplex degenerado.',
    referenceBasis: 'Fase 3 · Taller 3 Punto 1 · Hillier & Lieberman (2014, Cap. 5)',
    conceptCapsule:
      'El problema de asignación es un caso especial del modelo de transporte donde m recursos se emparejan uno a uno con n tareas (m = n, oferta a_i = 1, demanda b_j = 1, variables binarias x_ij ∈ {0,1}). Por unimodularidad, aun resolviéndolo como PL continua entrega soluciones enteras. Sin embargo, el Simplex sufre alta degeneración (muchas básicas en 0), por lo que en la práctica se aplica el Método Húngaro directamente sobre la matriz de costos en 5 pasos.',
    keyFacts: [
      'Matriz cuadrada n×n: si no está balanceada se agrega fila o columna ficticia de costo $0.',
      'Incompatibilidad técnica: se penaliza la celda con costo muy alto (+M en minimización).',
      '5 pasos del Método Húngaro: balancear → restar mínimo por fila → restar mínimo por columna → cubrir ceros con mínimo de líneas → ajustar con θ hasta n líneas.',
      'Al ajustar por θ: se resta a no cubiertos, se suma en intersecciones y los cubiertos simples no cambian.',
    ],
    appliedCase: {
      title: 'Asignación de rutas a vehículos de flota',
      situation:
        'Una flota de 4 vehículos debe cubrir 4 rutas distintas donde un vehículo pequeño no puede asumir la ruta de carga pesada.',
      resolution:
        'Se coloca +M en la celda incompatible y se ejecuta el Método Húngaro hasta cubrir los ceros con exactamente 4 líneas y leer la asignación óptima uno a uno.',
    },
    examTrap: {
      title: 'Olvidar sumar θ en las intersecciones de líneas',
      trap: 'Restar el menor valor no cubierto θ a todos los elementos no cubiertos pero dejar intactas las intersecciones.',
      rule: 'Paso 5 Húngaro: no cubiertos (−θ), cubiertos por 1 línea (igual), intersecciones de 2 líneas (+θ).',
    },
    checkpoint: {
      id: 'met-c16',
      question:
        'En un problema de asignación según Hillier & Lieberman (Cap. 5), ¿por qué suele preferirse el Método Húngaro frente al Simplex tradicional?',
      options: [
        { key: 'A', text: 'Porque el Simplex no admite matrices de costos.' },
        { key: 'B', text: 'Porque el Simplex sufre alta degeneración al tener la mayoría de variables básicas iguales a cero.' },
        { key: 'C', text: 'Porque el Método Húngaro solo funciona con variables negativas.' },
        { key: 'D', text: 'Porque elimina la necesidad de balancear la matriz cuadrada.' },
      ],
      correctKey: 'B',
      justification: {
        correct:
          'Al valer todas las ofertas y demandas 1, el Simplex produce muchas variables básicas en cero (degeneración); el Método Húngaro opera directo sobre la matriz de costos.',
        incorrect:
          'El Simplex sí admite matrices y el Método Húngaro también requiere balancear la matriz cuadrada.',
      },
    },
  },
  {
    id: 17,
    courseId: 'metodos',
    courseShortName: 'Métodos',
    phase: 3,
    phaseLabel: 'Fase 3',
    title: 'Casos Mosel Fase 3: Mezcla de Alimentos y Bicicletas',
    objective:
      'Analizar la formulación, resultados óptimos y sensibilidad económica de los dos casos productivos del Punto 2 del Taller 3 en FICO Xpress IVE.',
    referenceBasis: 'Punto2_Caso1_Mezcla_Alimentos.mos · Punto2_Caso2_Bicicletas.mos · Fase 3 (203428679_1)',
    conceptCapsule:
      'En el Caso 1 (Mezcla diaria: 9,000 kg Prod. 1 y 12,000 kg Prod. 2; ≥9.5% proteína, ≥2.6% lípidos) el costo mínimo es Z* = $12,964.00/día. Avena (11,900 kg) y Melaza (7,500 kg) se agotan al límite, mientras Maíz solo usa 1,600 de 23,500 kg. En el Caso 2 (Bicicletas, 12 meses, usando `if(t > 1, store(t-1), 2000)`), con CAP = 3,000 u/mes frente a demanda anual de 343,000 u, el inventario final queda en 0 y el 89.4% va a horas extra (Z* = $13,352,000/año).',
    keyFacts: [
      'Caso 1: Melaza dual = -$0.30/kg (sin molienda $0.25/kg y 5.0% prot vs 4.1% maíz); Avena dual = -$0.04/kg.',
      'Caso 1 costos: MP $2,719 + Molienda $3,375 + Mezcla $1,050 + Granulación $3,780 + Tamizado $2,040 = $12,964.',
      'Caso 2 base (CAP 3,000): normal 36,000 u ($1,152,000) + extra 305,000 u ($12,200,000); dual capacidad = -$8.00/u.',
      'Caso 2 sensibilidad (CAP 30,000): pre-produce 3,000 u en abril ($32+$5=$37 < $40) y baja Z* a $11,247,000 (ahorro $2,105,000).',
    ],
    appliedCase: {
      title: 'Decisión de pre-producción e inventario en bicicletas',
      situation:
        'En el escenario ampliado (CAP = 30,000 u/mes), abril tiene capacidad sobrante y mayo supera los 30,000 pedidos (33,000 u).',
      resolution:
        'El modelo compara almacenar desde abril ($32 normal + $5 almacén = $37/u) frente a fabricar en hora extra en mayo ($40/u) y elige almacenar 3,000 u ahorrando $3/u.',
    },
    examTrap: {
      title: 'Aplicar costo de molienda a la Melaza en el Caso 1',
      trap: 'Sumar los $0.25/kg de molienda a los tres insumos incluyendo la Melaza líquida.',
      rule: 'La molienda solo aplica a los granos {"Avena", "Maiz"}; por eso la Melaza tiene el precio sombra más alto (-$0.30/kg).',
    },
    checkpoint: {
      id: 'met-c17',
      question:
        'En el Caso 1 (Mezcla de Alimentos), ¿por qué la Melaza registra el mayor precio sombra en magnitud (-$0.30/kg)?',
      options: [
        { key: 'A', text: 'Porque se desperdicia sin entrar a la mezcla.' },
        { key: 'B', text: 'Porque entra directo sin pagar molienda ($0.25/kg) y aporta más proteína que el maíz (5.0% vs 4.1%).' },
        { key: 'C', text: 'Porque tiene la mayor disponibilidad diaria (23,500 kg).' },
        { key: 'D', text: 'Porque su costo unitario es superior al del maíz.' },
      ],
      correctKey: 'B',
      justification: {
        correct:
          'Al omitir la molienda ($0.25/kg) y aportar 5.0% de proteína frente a 4.1% del maíz, cada kg adicional de Melaza ahorra $0.30/día.',
        incorrect:
          'La Melaza cuesta menos ($0.12 vs $0.17), tiene cupo de 7,500 kg y se consume al 100%.',
      },
    },
  },
  {
    id: 18,
    courseId: 'metodos',
    courseShortName: 'Métodos',
    phase: 3,
    phaseLabel: 'Fase 3',
    title: 'Transporte, Destino Ficticio (p. 158) y Red 4×4 en Xpress',
    objective:
      'Formular redes de transporte balanceadas y desbalanceadas usando destino ficticio (Better Products Co.) y auditar la solución óptima 4×4 del Punto 5.',
    referenceBasis: 'Hillier & Lieberman (2014, p. 158) · Punto5_Caso1_Transporte.mos · Fase 3',
    conceptCapsule:
      'El modelo de transporte minimiza el costo de envío desde m orígenes (oferta a_i) hasta n destinos (demanda b_j). Exige balance global Σa_i = Σb_j y típicamente tiene m + n − 1 variables básicas. Si sobra oferta, como en Better Products Co. (p. 158: 195 u > 120 u), se crea un destino ficticio con demanda de 75 u y costo $0 para registrar capacidad ociosa. En el Punto 5 (4×4 balanceado: 900 = 900), la red alcanza Z* = $10,120.00 con 7 rutas básicas activas sin degeneración.',
    keyFacts: [
      'Better Products p. 158: oferta (75+75+45 = 195) > demanda (20+30+30+40 = 120) → ficticio = 75 u ($0).',
      'Celda prohibida (Planta 2, Producto 3) penalizada con M; óptimo Z* = $3,260 (15 u ociosas en P1, 60 u en P2).',
      'Punto 5 (4×4): P1→T1 (150), P2→T1 (50), P2→T2 (270), P3→T3 (180), P4→T2 (30), P4→T3 (70), P4→T4 (150).',
      'Solución única en 4×4: todos los costos reducidos inactivos ≥ $3.00/u (mínimo: P4→T1 con rc = $3.00/u).',
    ],
    appliedCase: {
      title: 'Interpretación de la columna ficticia en Better Products Co.',
      situation:
        'Al resolver la tabla 3×5, 15 unidades de la Planta 1 y 60 de la Planta 2 terminan asignadas al "Destino Ficticio".',
      resolution:
        'No se realiza ningún envío físico ficticio: significa que la Planta 3 opera al 100% (45 u) mientras P1 deja 15 u de capacidad ociosa y P2 deja 60 u disponibles.',
    },
    examTrap: {
      title: 'Asignar un costo positivo al destino ficticio',
      trap: 'Colocar el costo promedio de flete en la columna ficticia en lugar de $0.',
      rule: 'El origen o destino ficticio solo balancea ecuaciones y registra holgura; su costo unitario debe ser siempre $0 (salvo penalizaciones explícitas).',
    },
    checkpoint: {
      id: 'met-c18',
      question:
        'En el ejemplo Better Products Co. (Hillier & Lieberman, p. 158), ¿por qué se añade un destino ficticio de 75 unidades?',
      options: [
        { key: 'A', text: 'Porque la demanda supera a la oferta en 75 unidades.' },
        { key: 'B', text: 'Porque la oferta (195 u) supera a la demanda (120 u) en 75 u y se debe equilibrar el modelo.' },
        { key: 'C', text: 'Para prohibir la fabricación del Producto 1.' },
        { key: 'D', text: 'Para duplicar el costo óptimo total.' },
      ],
      correctKey: 'B',
      justification: {
        correct:
          'Con 195 unidades de capacidad y 120 requeridas, el destino ficticio absorbe el excedente de 75 u a costo $0 y muestra dónde queda capacidad ociosa.',
        incorrect:
          'La prohibición técnica (P2, Prod. 3) se resuelve con M, no con el destino ficticio.',
      },
    },
  },
];
