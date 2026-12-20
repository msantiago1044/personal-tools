import { UnadClass } from '../types/unadGp.types';

export const SCM_CLASSES: UnadClass[] = [
  {
    id: 19,
    courseId: 'scm',
    courseShortName: 'SCM',
    phase: 1,
    phaseLabel: 'Escenario 1',
    title: 'Logística vs. Supply Chain Management y Redes de Valor',
    objective:
      'Distinguir el alcance operativo de la logística interna frente a la coordinación estratégica interorganizacional propia del Supply Chain Management.',
    referenceBasis: 'Supply Chain Management y Logística (228001) · Escenario 1 (Presaberes)',
    conceptCapsule:
      'La logística se enfoca en planear, implementar y controlar de manera eficiente el flujo físico y almacenamiento de bienes e información dentro y fuera de la empresa. El Supply Chain Management (SCM) abarca un horizonte más amplio: integra procesos clave de negocio desde el proveedor del proveedor hasta el cliente final, coordinando flujos físicos, de información y financieros entre múltiples organizaciones independientes para crear valor compartido.',
    keyFacts: [
      'Tres flujos sincronizados: físico (bienes/servicios), información (demanda/visibilidad) y financiero (pagos/capital).',
      'Logística = función integradora operativa; SCM = estrategia interempresarial punta a punta.',
      'Red de valor: sustituye la relación puramente transaccional por cooperación a largo plazo.',
      'Competencia actual: ya no compiten empresas aisladas, sino cadenas de suministro completas.',
    ],
    appliedCase: {
      title: 'De bodega aislada a red colaborativa',
      situation:
        'Una empresa agroindustrial reduce costos de bodega individual, pero sus entregas a supermercados fallan porque no coordina cosechas con los transportadores.',
      resolution:
        'Al pasar de óptica logística local a SCM, comparte pronósticos de cosecha y capacidad de flota en tiempo real con proveedores y clientes, elevando el nivel de servicio OTIF.',
    },
    examTrap: {
      title: 'Usar logística y SCM como sinónimos exactos',
      trap: 'Limitar el SCM únicamente al transporte y almacenamiento propio de la compañía.',
      rule: 'La logística es un componente central dentro del SCM, que además integra compras, I+D, manufactura, finanzas y relación con clientes y proveedores.',
    },
    checkpoint: {
      id: 'scm-c19',
      question:
        '¿Qué caracteriza al Supply Chain Management (SCM) frente a una gestión logística estrictamente interna?',
      options: [
        { key: 'A', text: 'Se limita a controlar el inventario de producto terminado en la bodega propia.' },
        { key: 'B', text: 'Coordina procesos y flujos físicos, de información y financieros entre múltiples organizaciones desde el proveedor hasta el cliente final.' },
        { key: 'C', text: 'Elimina la participación de proveedores y transportadores externos.' },
        { key: 'D', text: 'Ignora los requerimientos del consumidor final.' },
      ],
      correctKey: 'B',
      justification: {
        correct:
          'El SCM integra estratégicamente procesos clave a lo largo de toda la red de valor interorganizacional.',
        incorrect:
          'El control interno aislado de bodegas corresponde solo a una visión reducida de logística.',
      },
    },
  },
  {
    id: 20,
    courseId: 'scm',
    courseShortName: 'SCM',
    phase: 1,
    phaseLabel: 'Escenario 1',
    title: 'Integración Punta a Punta y Efecto Látigo (Bullwhip Effect)',
    objective:
      'Explicar las causas del efecto látigo en cadenas fragmentadas y cómo la visibilidad de la demanda reduce inventarios y quiebres de stock.',
    referenceBasis: 'Supply Chain Management y Logística · Escenario 1 y 2',
    conceptCapsule:
      'El efecto látigo ocurre cuando pequeñas variaciones en la demanda del consumidor final se amplifican progresivamente en pedidos cada vez más volátiles aguas arriba (minorista → distribuidor → fábrica → proveedor). Sus causas principales son el pronóstico aislado por eslabón, pedidos por lotes, fluctuaciones de precio y racionamiento. Se mitiga compartiendo datos reales de punto de venta (POS), reduciendo lead times y coordinando reposición.',
    keyFacts: [
      'Aguas arriba aumenta la varianza de los pedidos aunque el consumo final sea estable.',
      '4 causas clásicas: actualización de pronósticos, agrupamiento de pedidos, promociones y juego de escasez.',
      'Impactos: exceso de inventario, costos de urgencia, capacidad ociosa y quiebres de servicio.',
      'Mitigación: visibilidad compartida (POS/EDI/nube), VMI y lotes más frecuentes.',
    ],
    appliedCase: {
      title: 'Amplificación de pedidos en retail',
      situation:
        'Una promoción de fin de semana sube las ventas reales un 10%, pero la fábrica recibe un incremento súbito de 65% en órdenes de compra.',
      resolution:
        'Compartiendo datos reales de salida al cliente y acordando políticas de reposición continua (sin pedidos por pánico), se estabiliza la producción y el inventario.',
    },
    examTrap: {
      title: 'Culpar solo al cliente final por la volatilidad',
      trap: 'Resolver el efecto látigo aumentando el stock de seguridad en cada eslabón de forma independiente.',
      rule: 'Aumentar stock sin compartir información real empeora la distorsión; la cura raíz es la visibilidad de demanda y coordinación.',
    },
    checkpoint: {
      id: 'scm-c20',
      question:
        '¿Cuál es la causa raíz principal que amplifica el efecto látigo aguas arriba en una cadena de suministro?',
      options: [
        { key: 'A', text: 'Compartir datos de punto de venta (POS) en tiempo real.' },
        { key: 'B', text: 'Tomar decisiones de pronóstico y pedidos aislados en cada eslabón sin visibilidad de la demanda real.' },
        { key: 'C', text: 'Reducir el tamaño de lote de entrega.' },
        { key: 'D', text: 'Mantener acuerdos colaborativos de largo plazo.' },
      ],
      correctKey: 'B',
      justification: {
        correct:
          'La falta de visibilidad compartida y la reacción en cadena de pronósticos locales amplifican pequeñas variaciones de consumo.',
        incorrect:
          'Compartir datos POS, lotes pequeños y colaboración precisamente reducen el efecto látigo.',
      },
    },
  },
  {
    id: 21,
    courseId: 'scm',
    courseShortName: 'SCM',
    phase: 1,
    phaseLabel: 'Escenario 1',
    title: 'Planeación Estratégica en Entornos de Incertidumbre',
    objective:
      'Reconocer la disrupción como condición estructural permanente y balancear eficiencia operativa con resiliencia y flexibilidad.',
    referenceBasis: 'Supply Chain Management y Logística · Escenario 1 · IBM (2022b)',
    conceptCapsule:
      'Las cadenas diseñadas exclusivamente para el mínimo costo unitario (offshoring extremo e inventario cero sin respaldo) colapsan fácilmente frente a disrupciones climáticas, geopolíticas o sanitarias. En entornos de incertidumbre permanente, la planeación moderna combina eficiencia con resiliencia (dual sourcing, nearshoring, inventarios estratégicos selectivos y analítica/IA) alineando estrategia, tecnología y propósito.',
    keyFacts: [
      'Disrupción = línea base permanente, no evento aislado excepcional.',
      'Trade-off clásico: eficiencia de costos vs. resiliencia ante choques externos.',
      'Estrategias de mitigación: doble abastecimiento, rutas alternas y visibilidad digital.',
      'IBM (2022): 47% de los CSCO aceleró automatización/IA en dos años para gestionar incertidumbre.',
    ],
    appliedCase: {
      title: 'Dependencia de un único proveedor lejano',
      situation:
        'Un fabricante mantiene 100% de sus empaques importados de un solo puerto; un cierre temporal paraliza toda la planta.',
      resolution:
        'Implementa estrategia dual-sourcing incorporando un proveedor regional secundario y un buffer selectivo de empaques críticos.',
    },
    examTrap: {
      title: 'Pensar que inventario cero sirve para toda categoría',
      trap: 'Eliminar todo inventario de seguridad incluso en insumos críticos de largo lead time.',
      rule: 'La eficiencia extrema sin resiliencia eleva el riesgo total de parada operativa.',
    },
    checkpoint: {
      id: 'scm-c21',
      question:
        '¿Qué decisión estratégica fortalece la resiliencia de una cadena ante disrupciones portuarias o climáticas?',
      options: [
        { key: 'A', text: 'Depender de un solo proveedor global sin inventario de seguridad.' },
        { key: 'B', text: 'Adoptar abastecimiento dual (dual sourcing), visibilidad digital y rutas alternas.' },
        { key: 'C', text: 'Suspender todo pronóstico y monitoreo de riesgos.' },
        { key: 'D', text: 'Ocultar tiempos de entrega reales a los clientes.' },
      ],
      correctKey: 'B',
      justification: {
        correct:
          'Diversificar fuentes de suministro y contar con visibilidad y rutas redundantes permite absorber disrupciones sin detener el servicio.',
        incorrect:
          'La dependencia única y la falta de monitoreo maximizan la fragilidad operativa.',
      },
    },
  },
  {
    id: 22,
    courseId: 'scm',
    courseShortName: 'SCM',
    phase: 2,
    phaseLabel: 'Escenario 2',
    title: 'Modelo SCOR: Procesos Estándar y Métricas Diagnósticas',
    objective:
      'Dominar los procesos principales del modelo SCOR, su estructura jerárquica de niveles 1–3 y sus cinco atributos de desempeño.',
    referenceBasis: 'Supply Chain Management y Logística · Escenario 2 (5W1H)',
    conceptCapsule:
      'El modelo SCOR (Supply Chain Operations Reference) estandariza la evaluación y mejora de la eficiencia operativa a través de procesos clave: Plan, Source, Make, Deliver, Return y Enable. Permite diagnosticar y comparar desempeño en tres niveles (Nivel 1: alcance/KPIs; Nivel 2: configuración; Nivel 3: actividades y prácticas) evaluando cinco atributos: confiabilidad (ej. Perfect Order), capacidad de respuesta, agilidad, costos y eficiencia de activos.',
    keyFacts: [
      'Procesos SCOR: Plan, Source, Make, Deliver, Return (logística inversa) y Enable.',
      'Foco principal: eficiencia operativa y benchmarking estandarizado con KPIs Niveles 1–3.',
      '5 atributos de desempeño: Confiabilidad, Respuesta, Agilidad, Costos y Activos.',
      'El proceso Return habilita la circularidad, recuperación de producto y reutilización de empaques.',
    ],
    appliedCase: {
      title: 'Diagnóstico de entregas incompletas en distribución',
      situation:
        'Un operador logístico sufre reclamos frecuentes por pedidos tardíos o con referencias faltantes, pero no tiene KPIs estandarizados.',
      resolution:
        'Adopta SCOR Nivel 1 midiendo Perfect Order Fulfillment (confiabilidad) y Order Fulfillment Cycle Time (respuesta), y baja a Nivel 3 para rediseñar el picking en Deliver.',
    },
    examTrap: {
      title: 'Confundir el foco de SCOR con el de GSCF o Gattorna',
      trap: 'Decir que el principal aporte de SCOR es definir arquetipos culturales de liderazgo.',
      rule: 'SCOR = eficiencia operativa y métricas estándar; GSCF = integración colaborativa por relaciones; Gattorna = alineación dinámica y comportamiento.',
    },
    checkpoint: {
      id: 'scm-c22',
      question:
        '¿Cuál proceso del modelo SCOR estructura los flujos de logística inversa para recuperación, remanufactura y reutilización de empaques?',
      options: [
        { key: 'A', text: 'Source.' },
        { key: 'B', text: 'Make.' },
        { key: 'C', text: 'Return.' },
        { key: 'D', text: 'Plan.' },
      ],
      correctKey: 'C',
      justification: {
        correct:
          'El proceso Return del modelo SCOR gestiona devoluciones, logística inversa y recuperación circular.',
        incorrect:
          'Source aborda abastecimiento, Make manufactura y Plan balance de oferta-demanda.',
      },
    },
  },
  {
    id: 23,
    courseId: 'scm',
    courseShortName: 'SCM',
    phase: 2,
    phaseLabel: 'Escenario 2',
    title: 'Modelo GSCF / GCF: 8 Procesos Guiados por Relaciones',
    objective:
      'Explicar la arquitectura interfuncional del Global Supply Chain Forum (GSCF) y el papel estratégico de CRM, SRM y acuerdos PSA.',
    referenceBasis: 'Lambert, García-Dastugue & Croxton (2008) · Escenario 2',
    conceptCapsule:
      'A diferencia de la óptica estrictamente operativa, el modelo GSCF (o GCF) de Lambert et al. (2008) entiende el SCM como la integración de procesos clave de negocio gobernados por relaciones interfuncionales. Incluye 8 procesos: CRM, SRM, Gestión del Servicio al Cliente, Gestión de la Demanda, Cumplimiento de Órdenes, Gestión del Flujo de Manufactura, Desarrollo y Comercialización de Productos (PD&C) y Gestión de Devoluciones.',
    keyFacts: [
      'CRM (Customer Relationship Management) y SRM (Supplier Relationship Management) son los ejes que enlazan la red.',
      'Los PSAs (Product and Service Agreements) formalizan condiciones, KPIs y beneficios con clientes/proveedores clave.',
      'PD&C integra I+D con logística desde el diseño inicial del producto y empaque.',
      'Foco principal: integración colaborativa y creación conjunta de valor.',
    ],
    appliedCase: {
      title: 'Implementación de auditorías ESG con proveedores clave',
      situation:
        'Una empresa necesita elevar estándares laborales y ambientales en sus proveedores estratégicos de empaques.',
      resolution:
        'Canaliza las cláusulas, auditorías conjuntas y planes de capacitación dentro del proceso SRM (Supplier Relationship Management) y sus acuerdos PSA.',
    },
    examTrap: {
      title: 'Ignorar la dimensión interfuncional de GSCF',
      trap: 'Encerrar los 8 procesos de GSCF únicamente dentro del área de compras o bodega.',
      rule: 'Cada proceso GSCF cruza marketing, ventas, finanzas, producción, compras, logística e I+D.',
    },
    checkpoint: {
      id: 'scm-c23',
      question:
        'Según el modelo GSCF (Lambert et al., 2008), ¿qué proceso alinea directamente las cláusulas de sostenibilidad y auditorías conjuntas con proveedores estratégicos?',
      options: [
        { key: 'A', text: 'Supplier Relationship Management (SRM).' },
        { key: 'B', text: 'Procesamiento de nómina.' },
        { key: 'C', text: 'Publicidad exterior.' },
        { key: 'D', text: 'Mantenimiento locativo.' },
      ],
      correctKey: 'A',
      justification: {
        correct:
          'SRM gobierna la segmentación de proveedores estratégicos, los acuerdos PSA y la gestión conjunta de desempeño y sostenibilidad.',
        incorrect:
          'Las otras opciones no son procesos del marco GSCF.',
      },
    },
  },
  {
    id: 24,
    courseId: 'scm',
    courseShortName: 'SCM',
    phase: 2,
    phaseLabel: 'Escenario 2',
    title: 'Alineación Dinámica de Gattorna y Diagnóstico 5W1H',
    objective:
      'Contrastar los modelos SCOR, GSCF y Gattorna usando el análisis 5W1H y vincular cada segmento de cliente con su cultura y liderazgo adecuado.',
    referenceBasis: 'Gattorna (2009) Dynamic Supply Chain Alignment · Escenario 2 (5W1H y Ensayo Reflexivo)',
    conceptCapsule:
      'El modelo de Alineación Dinámica de Gattorna (2009) parte de un principio conductual: no existe una cadena única válida para todos los clientes. Propone alinear cuatro niveles (Mercado → Estrategia → Cultura Interna → Liderazgo) según 4 segmentos típicos de comportamiento: Colaborativa, Eficiente (Lean), Dinámica (Ágil) y Soluciones Innovadoras (alta incertidumbre y disrupción). El análisis 5W1H (What, Why, Who, When, Where, How) permite comparar y complementar SCOR, GSCF y Gattorna.',
    keyFacts: [
      '4 arquetipos de Gattorna: Colaborativa, Eficiente (Lean), Dinámica (Ágil) y Soluciones Innovadoras.',
      'Soluciones Innovadoras exige cultura emprendedora y liderazgo visionario (clave para eco-innovación).',
      'Eficiencia (Lean) encaja con demanda predecible y liderazgo enfocado en procesos y costos.',
      'Complemento perfecto: SCOR (métricas) + GSCF (relaciones) + Gattorna (comportamiento/flexibilidad).',
    ],
    appliedCase: {
      title: 'Diseño de una cadena dual para un mismo fabricante',
      situation:
        'Una compañía vende productos básicos de alta rotación y a la vez desarrolla envases biodegradables experimentales para clientes pioneros.',
      resolution:
        'Opera una sub-cadena Eficiente (Lean) para los básicos y una sub-cadena de Soluciones Innovadoras con cultura emprendedora para los nuevos desarrollos sostenibles.',
    },
    examTrap: {
      title: 'Aplicar burocracia rígida a segmentos de innovación',
      trap: 'Gestionar un proyecto disruptivo de sostenibilidad bajo control jerárquico rígido orientado solo a recortar costos.',
      rule: 'La desalineación entre comportamiento del cliente y cultura/liderazgo interno destruye valor.',
    },
    checkpoint: {
      id: 'scm-c24',
      question:
        'En la Alineación Dinámica de Gattorna (2009), ¿qué perfil cultural corresponde a innovaciones radicales de sostenibilidad?',
      options: [
        { key: 'A', text: 'Control jerárquico rígido.' },
        { key: 'B', text: 'Cultura emprendedora y liderazgo visionario (Soluciones Innovadoras).' },
        { key: 'C', text: 'Burocracia pasiva.' },
        { key: 'D', text: 'Auditoría exclusiva de costos mínimos.' },
      ],
      correctKey: 'B',
      justification: {
        correct:
          'Los avances disruptivos e innovadores requieren flexibilidad conductual, cultura emprendedora y liderazgo visionario.',
        incorrect:
          'Las estructuras rígidas o burocráticas bloquean la innovación sostenible.',
      },
    },
  },
  {
    id: 25,
    courseId: 'scm',
    courseShortName: 'SCM',
    phase: 3,
    phaseLabel: 'Escenario 3',
    title: 'ESG, SCM Consciente y Evidencia Empírica IBM (2022)',
    objective:
      'Integrar los hallazgos cuantitativos de IBM (2022a, 2022b) sobre sostenibilidad, consumidores con propósito, Scope 3 y el dilema de los datos ESG.',
    referenceBasis: 'IBM Institute for Business Value (2022a, 2022b) · Escenario 3 (Quiz 117 pts)',
    conceptCapsule:
      'El SCM Consciente trasciende el mero cumplimiento legal para integrar ética, equidad social y cuidado ambiental con rentabilidad. Según IBM (2022), entre 85% y 90% de la huella ESG de una empresa (incluyendo emisiones Scope 3) nace en su cadena de suministro. Aunque los líderes ESG tienen +43% de probabilidad de superar a sus pares en rentabilidad, solo ~10% logra avances sustanciales debido a datos ESG fragmentados e inconfiables ("ESG data conundrum").',
    keyFacts: [
      '85%–90% de la huella ESG (Scope 3: proveedores, transporte tercero, uso y fin de vida) reside en la cadena.',
      'Consumidores IBM/NRF: 44% purpose-driven (segmento más grande); 82% elige entrega verde; 73% valora trazabilidad (71% paga prima).',
      'Brecha intención–acción: 50% dice pagar prima por sostenibilidad, pero <1 de cada 3 compra mayormente sostenible.',
      '47% de CSCO adoptó automatización/IA en 2 años; líderes ESG = +43% probabilidad de mayor rentabilidad.',
    ],
    appliedCase: {
      title: 'Cierre de la brecha de datos Scope 3',
      situation:
        'Una empresa de consumo fija metas carbono-cero pero no logra reportar emisiones verificables de sus proveedores Tier-2.',
      resolution:
        'Prioriza plataformas de trazabilidad y datos unificados para auditar emisiones Scope 3, combatiendo el greenwashing y respaldando el 73% de demanda por transparencia.',
    },
    examTrap: {
      title: 'Confundir Scope 3 con emisiones internas de oficina',
      trap: 'Afirmar que el 90% de la huella ESG proviene de la electricidad de las oficinas corporativas.',
      rule: 'Scope 3 abarca emisiones indirectas aguas arriba y aguas abajo (proveedores, transporte tercero, uso y disposición final).',
    },
    checkpoint: {
      id: 'scm-c25',
      question:
        'Según los estudios IBM (2022), ¿qué porcentaje aproximado de la huella ESG de una organización se origina en su cadena de suministro?',
      options: [
        { key: 'A', text: '10%–15%.' },
        { key: 'B', text: '35%–40%.' },
        { key: 'C', text: '85%–90%.' },
        { key: 'D', text: 'Menos del 5%.' },
      ],
      correctKey: 'C',
      justification: {
        correct:
          'Entre el 85% y el 90% de la huella ESG (incluyendo emisiones Scope 3) se genera en la cadena de suministro.',
        incorrect:
          'Valores inferiores subestiman gravemente el impacto indirecto de proveedores y transporte.',
      },
    },
  },
  {
    id: 26,
    courseId: 'scm',
    courseShortName: 'SCM',
    phase: 3,
    phaseLabel: 'Escenario 3',
    title: 'BMUB (2017), Ciclo de Vida (LCA) y Eco-Diseño (DfD)',
    objective:
      'Traducir la estrategia ESG en decisiones concretas de gestión de proveedores (BMUB), ciclo de vida (Kačmáry & Fedorko) y manufactura consciente (Watkins & Kleban).',
    referenceBasis: 'BMUB (2017) · Kačmáry & Fedorko (2015) · Watkins & Kleban (1995) · Escenario 3',
    conceptCapsule:
      'Tres guías aterrizan la sostenibilidad en la operación: (1) BMUB (2017) propone mapear hotspots ambientales/sociales en proveedores Tier-1 y Tier-2, incluir cláusulas en contratos SRM y construir capacidad conjunta antes que cortar relaciones a ciegas; (2) Kačmáry y Fedorko (2015) aplican la perspectiva de ciclo de vida (cuna-a-tumba / cuna-a-cuna), empaques reciclables y logística inversa; (3) Watkins y Kleban (1995) demuestran que el punto más rentable para eliminar residuos es el diseño (Design for Disassembly - DfD y sustitución de tóxicos).',
    keyFacts: [
      'BMUB (2017): KPIs = % proveedores Tier-1/2 auditados, cierre de acciones correctivas, seguridad laboral y energía/unidad.',
      'Ciclo de vida (LCA): evalúa CO₂e por unidad funcional, % empaques retornables y tasa de recuperación inversa.',
      'Eco-diseño (DfD): elimina materiales peligrosos en I+D en lugar de tratar desechos al final del tubo.',
      'Conexión con GSCF: BMUB → SRM; LCA/reversa → Returns Management; Eco-diseño → PD&C.',
    ],
    appliedCase: {
      title: 'Remediación colaborativa frente a despido inmediato',
      situation:
        'Una auditoría en un proveedor agrícola Tier-2 detecta incumplimientos de seguridad laboral e ineficiencia en agua.',
      resolution:
        'Siguiendo a BMUB (2017), la empresa acuerda un plan correctivo con metas y capacitación técnica conjunta en lugar de terminar el contrato abruptamente.',
    },
    examTrap: {
      title: 'Tratar la contaminación solo en el relleno sanitario',
      trap: 'Asumir que corregir residuos al final de la vida útil es más barato que rediseñar el producto.',
      rule: 'Watkins y Kleban (1995) enfatizan que diseñar para el desensamble (DfD) y eliminar tóxicos en origen es la opción más costo-efectiva.',
    },
    checkpoint: {
      id: 'scm-c26',
      question:
        'De acuerdo con BMUB (2017), ¿cuál debe ser la primera respuesta cuando se detectan brechas ambientales o sociales en un proveedor Tier-1/Tier-2?',
      options: [
        { key: 'A', text: 'Terminación inmediata del contrato sin diálogo.' },
        { key: 'B', text: 'Ocultar los resultados de la auditoría.' },
        { key: 'C', text: 'Mapeo de puntos críticos, planes de acción correctiva conjunta y fortalecimiento de capacidades.' },
        { key: 'D', text: 'Ignorar los hallazgos hasta que exista una multa penal.' },
      ],
      correctKey: 'C',
      justification: {
        correct:
          'BMUB (2017) promueve la remediación colaborativa y el desarrollo de capacidades del proveedor para construir cadenas resilientes y éticas.',
        incorrect:
          'Desvincular sin diálogo ni remediar traslada el riesgo a otro eslabón informal.',
      },
    },
  },
  {
    id: 27,
    courseId: 'scm',
    courseShortName: 'SCM',
    phase: 3,
    phaseLabel: 'Escenario 3',
    title: 'Transporte Verde, KPIs Ambientales y Contexto OIR Colombia',
    objective:
      'Aplicar el marco de evaluación de transporte verde y KPIs ambientales a cadenas latinoamericanas y problemáticas territoriales UNAD OIR.',
    referenceBasis: 'Kačmáry & Fedorko (2015) · Escenario 3 Guías y Quiz 117 pts (CuVUnAD)',
    conceptCapsule:
      'Kačmáry y Fedorko (2015) analizan soluciones reales de logística verde en empresas polacas y un marco para evaluar el nivel de transporte verde mediante KPIs auditables: factor de carga (%), ratio de km en vacío (%), litros/ton-km, emisiones CO₂e y NOₓ por envío, % flota Euro 5/6 y kWh/m² en almacenes. Para adaptarlo a PyMEs en Colombia/LatAm (problemáticas OIR), deben priorizarse victorias rápidas de bajo costo (consolidación, eco-conducción y empaques retornables RTIs) frente a barreras de capital e infraestructura.',
    keyFacts: [
      'Victorias rápidas de bajo capex: consolidación de carga, eco-conducción y empaques retornables (RTIs).',
      'KPIs clave de transporte verde: factor de carga (%), km en vacío (%), L/ton-km y CO₂e/envío.',
      'Barreras en LatAm: alto costo inicial de flotas eléctricas, falta de intermodalidad y vacíos de datos Scope 3 en PyMEs.',
      'Evaluación Escenario 3 CuVUnAD: Quiz individual en campus (117 puntos) + Autoevaluación (Paso 5).',
    ],
    appliedCase: {
      title: 'Cooperación horizontal agroindustrial en Colombia',
      situation:
        'Pequeños productores regionales pagan fletes elevados y regresan camiones vacíos en carreteras andinas.',
      resolution:
        'Aplican consolidación horizontal compartida, tableros simples de Excel para medir factor de carga y km en vacío, y sustituyen cajas de un solo uso por canastillas retornables (RTIs).',
    },
    examTrap: {
      title: 'Exigir flotas eléctricas inmediatas a PyMEs sin capital',
      trap: 'Ignorar barreras financieras y de infraestructura al transferir marcos europeos a Colombia.',
      rule: 'La adaptación latinoamericana exitosa es gradual: inicia con optimización de rutas, consolidación y empaques retornables con retorno rápido.',
    },
    checkpoint: {
      id: 'scm-c27',
      question:
        '¿Qué par de indicadores mide directamente la eficiencia operativa del transporte y reduce emisiones innecesarias de CO₂e por unidad transportada?',
      options: [
        { key: 'A', text: 'Color del papel de oficina y número de vallas publicitarias.' },
        { key: 'B', text: 'Ratio de kilómetros en vacío y factor de carga vehicular (%).' },
        { key: 'C', text: 'Número de reuniones presenciales por trimestre.' },
        { key: 'D', text: 'Tamaño del logotipo corporativo en el camión.' },
      ],
      correctKey: 'B',
      justification: {
        correct:
          'Aumentar el factor de carga y disminuir los kilómetros recorridos en vacío reduce directamente el consumo de combustible y las emisiones por tonelada-km.',
        incorrect:
          'Las otras alternativas no tienen impacto medible sobre la eficiencia energética del transporte.',
      },
    },
  },
];
