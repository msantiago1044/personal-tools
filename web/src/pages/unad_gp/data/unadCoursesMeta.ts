import { UnadCourseMeta, UnadCheatsheetItem } from '../types/unadGp.types';

export const UNAD_COURSES: UnadCourseMeta[] = [
  {
    id: 'hsc',
    code: '203428682',
    name: 'Humanitarian Smart Cities',
    shortName: 'HSC',
    emoji: '🏙️',
    description:
      'Logística humanitaria, gobernanza nacional e internacional del riesgo (Ley 1523, Sendai, INFORM), estándares Esfera e Industria 5.0 aplicada a Mocoa y Barranquilla.',
    phaseTitles: {
      1: 'Contexto de Logística Humanitaria',
      2: 'Ecosistemas DRM e Índice INFORM',
      3: 'Industria 5.0 y CMGRD Mocoa/Barranquilla',
    },
    classRange: [1, 9],
    accentClass: 'border-sky-500/30 hover:border-sky-500/60',
    badgeClass: 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/20',
  },
  {
    id: 'metodos',
    code: '203428679',
    name: 'Métodos Estadísticos y de Optimización',
    shortName: 'Métodos',
    emoji: '📐',
    description:
      'Programación lineal, modelamiento en FICO Xpress Mosel, dualidad y sensibilidad, problemas de asignación (Método Húngaro), mezcla, producción y redes de transporte.',
    phaseTitles: {
      1: 'Fundamentos de Programación Lineal',
      2: 'Modelamiento en FICO Xpress Mosel',
      3: 'Asignación, Mezcla, Inventarios y Transporte',
    },
    classRange: [10, 18],
    accentClass: 'border-indigo-500/30 hover:border-indigo-500/60',
    badgeClass: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/20',
  },
  {
    id: 'scm',
    code: '228001',
    name: 'Supply Chain Management y Logística',
    shortName: 'SCM',
    emoji: '🔗',
    description:
      'Integración de redes de valor, convergencia de los modelos SCOR, GSCF y Gattorna, sostenibilidad ESG (IBM 2022), BMUB, ciclo de vida, eco-diseño y transporte verde.',
    phaseTitles: {
      1: 'Escenario 1: Presaberes y Fundamentos SCM',
      2: 'Escenario 2: Modelos SCOR, GSCF y Gattorna',
      3: 'Escenario 3: Sostenibilidad, ESG y SCM Consciente',
    },
    classRange: [19, 27],
    accentClass: 'border-emerald-500/30 hover:border-emerald-500/60',
    badgeClass: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20',
  },
];

export const UNAD_CHEATSHEET: UnadCheatsheetItem[] = [
  {
    id: 'cs-inform',
    courseLabel: 'HSC · Fase 2',
    title: 'Índice Global de Riesgo INFORM 2024',
    content:
      'Riesgo = Amenaza × Vulnerabilidad × Falta de Capacidad (0 a 10). Colombia: 5.6 (Alto) [6.8 / 5.1 / 5.1; amenaza humana 7.2, infraestructura 5.4].',
    highlight: 'Chile 3.3 (Bajo) · México 5.1 (Medio-Alto) · Haití 7.5 (Muy Alto)',
  },
  {
    id: 'cs-sphere',
    courseLabel: 'HSC · Fase 3',
    title: 'Estándares Esfera (Primeras 72 horas)',
    content:
      'Búsqueda/rescate primero; luego agua segura ≥ 15 L/pers/día (75 L familia de 5), alimentos ≥ 2,100 kcal/pers/día y albergue ≥ 3.5 m² cubiertos/persona.',
    highlight: 'Escala de alertas: Verde · Amarillo · Naranja · Rojo',
  },
  {
    id: 'cs-ley1523',
    courseLabel: 'HSC · Fases 2–3',
    title: 'Ley 1523/2012 y CONPES Clave',
    content:
      'SNGRD opera con 3 procesos (Conocimiento, Reducción, Manejo). Alcalde = autoridad directa (Art. 14). FNGRD (Art. 47). CONPES 3904/2017 (Mocoa) y CONPES 4058/2021 (>80% eventos hidrometeorológicos).',
    highlight: 'Industria 5.0: siempre con redundancia offline (radios, sirenas, listas impresas)',
  },
  {
    id: 'cs-xpress-mezcla',
    courseLabel: 'Métodos · Fase 3',
    title: 'Xpress Fase 3: Mezcla y Bicicletas',
    content:
      'Caso 1 Mezcla: Z* = $12,964/día; Avena 11,900 kg (dual -$0.04/kg), Melaza 7,500 kg (dual -$0.30/kg, sin molienda), Maíz 1,600 kg. Caso 2 Bicicletas: Z* = $13,352,000/año (CAP 3,000; dual -$8/u).',
    highlight: 'Sensibilidad CAP 30,000 u/mes: Z* = $11,247,000 (ahorro $2,105,000)',
  },
  {
    id: 'cs-xpress-transporte',
    courseLabel: 'Métodos · Fase 3',
    title: 'Asignación, Ficticio (p. 158) y Red 4×4',
    content:
      'Better Products p. 158: oferta 195 > demanda 120 → destino ficticio 75 u ($0), P2–Prod 3 = M, Z* = $3,260 (15 ociosas en P1, 60 en P2). Red 4×4: 900 = 900, 7 rutas activas, Z* = $10,120 (única).',
    highlight: 'Ruta inactiva más cercana P4→T1: rc = $3.00/u',
  },
  {
    id: 'cs-scm-models',
    courseLabel: 'SCM · Escenario 2',
    title: 'SCOR vs. GSCF vs. Gattorna',
    content:
      'SCOR: eficiencia operativa y KPIs Niveles 1–3 (Plan, Source, Make, Deliver, Return, Enable). GSCF: 8 procesos interfuncionales guiados por relaciones (CRM, SRM, PSA). Gattorna: alineación dinámica y cultura.',
    highlight: 'Diagnóstico estructurado con matriz 5W1H',
  },
  {
    id: 'cs-ibm-esg',
    courseLabel: 'SCM · Escenario 3',
    title: 'Métricas Empíricas IBM (2022) ESG',
    content:
      '85%–90% de huella ESG (Scope 3) ocurre en la cadena de suministro. 47% de CSCO aceleró automatización/IA. Líderes ESG: +43% probabilidad de superar en rentabilidad; solo ~10% logra avances mayores (dilema de datos).',
    highlight: '44% purpose-driven · 82% entrega verde · 73% trazabilidad',
  },
  {
    id: 'cs-green-kpis',
    courseLabel: 'SCM · Escenario 3',
    title: 'KPIs de Sostenibilidad y Transporte Verde',
    content:
      'BMUB (2017): auditoría y remediación colaborativa Tier-1/2. Kačmáry & Fedorko (2015): ciclo de vida (LCA), % factor de carga, % km en vacío, L/ton-km, CO₂e y RTIs retornables. Watkins & Kleban (1995): DfD en I+D.',
    highlight: 'Quiz Campus Escenario 3: 117 puntos + Autoevaluación',
  },
];

export const UNAD_STUDY_DECALOGUE: string[] = [
  'En logística humanitaria el riesgo no es solo "la naturaleza": en INFORM es la interacción geométrica de amenaza, vulnerabilidad y falta de capacidad de afrontamiento.',
  'La Ley 1523 de 2012 nunca elimina el control fiscal bajo calamidad pública: el Alcalde lidera el CMGRD/CDGRD y la trazabilidad debe acompañar el gasto desde el día 1.',
  'Las herramientas de Industria 5.0 (IoT, IA, drones, blockchain, gemelo digital) solo generan resiliencia si tienen redundancia offline y presupuesto de capacitación y mantenimiento.',
  'En Mocoa y Barranquilla, las alertas tempranas y la comunidad organizada (Vigías de Cauce, JAC, río Mulato) salvan vidas antes de que lleguen los recursos externos.',
  'En Asignación (m = n, oferta = demanda = 1), el Método Húngaro evita la degeneración del Simplex y se balancea con filas/columnas ficticias de costo $0.',
  'En Modelos Mosel lee siempre tres salidas: solución primal (getsol), holgura/precio sombra (getslack/getdual) y costo reducido (getrcost) para detectar óptimos alternativos.',
  'Un destino ficticio absorbe exceso de capacidad productiva (195 − 120 = 75 u) con costo $0 y permite ver en qué plantas queda capacidad ociosa sin distorsionar Z*.',
  'SCOR aporta métricas estandarizadas, GSCF integra procesos mediante relaciones (SRM/CRM) y Gattorna alinea liderazgo y cultura con el comportamiento del cliente.',
  'Entre 85% y 90% de la huella ESG (Scope 3) está en la cadena de suministro; la principal barrera no es la falta de intención, sino el acceso a datos ESG confiables.',
  'Para cerrar brechas en Latinoamérica, prioriza victorias rápidas de bajo costo: consolidación de carga, empaques retornables (RTIs) y remediación colaborativa con proveedores.',
];
