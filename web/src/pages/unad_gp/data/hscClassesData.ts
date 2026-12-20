import { UnadClass } from '../types/unadGp.types';

export const HSC_CLASSES: UnadClass[] = [
  {
    id: 1,
    courseId: 'hsc',
    courseShortName: 'HSC',
    phase: 1,
    phaseLabel: 'Fase 1',
    title: 'Logística Humanitaria vs. Logística Comercial',
    objective:
      'Diferenciar los objetivos, condiciones de operación y criterios de desempeño entre las cadenas de suministro comerciales y las operaciones humanitarias de respuesta a desastres.',
    referenceBasis: 'Humanitarian Smart Cities (203428682) · Fase 1 · Arango Pastrana (2023)',
    conceptCapsule:
      'Mientras la logística comercial opera bajo demanda relativamente predecible, infraestructura estable y maximización de utilidades, la logística humanitaria enfrenta incertidumbre extrema, picos súbitos de demanda, infraestructura destruida y múltiples actores sin autoridad jerárquica única. Su meta suprema es salvar vidas y reducir el sufrimiento humano mediante velocidad, equidad y confiabilidad en la última milla.',
    keyFacts: [
      'Meta comercial: costo mínimo / margen máximo; meta humanitaria: impacto en vidas y equidad.',
      'Demanda impredecible en tiempo, ubicación, volumen y tipo de artículo tras un evento.',
      'Coordinación multiactor obligatoria: Estado, agencias ONU, ONG, militares, sector privado y comunidad.',
      'Restricciones críticas: cortes viales, pérdida de energía/telecomunicaciones y tiempos de respuesta de 72 h.',
    ],
    appliedCase: {
      title: 'Suministro de emergencia en corredores andinos',
      situation:
        'Un deslizamiento bloquea simultáneamente la vía principal y las comunicaciones hacia varios municipios rurales que requieren agua potable y medicamentos refrigerados.',
      resolution:
        'Se activan rutas alternas multimodales, puentes aéreos priorizados por riesgo vital y despachos con kits estandarizados en lugar de optimizar únicamente el flete por tonelada.',
    },
    examTrap: {
      title: 'Confundir eficiencia comercial con eficacia humanitaria',
      trap: 'Elegir consolidar toda la carga durante una semana para llenar camiones y reducir el flete unitario tras un sismo.',
      rule: 'En emergencia vital prevalecen la oportunidad y la cobertura equitativa sobre la minimización aislada del costo de transporte.',
    },
    checkpoint: {
      id: 'hsc-c1',
      question:
        '¿Cuál característica distingue con mayor precisión a la logística humanitaria frente a la logística comercial?',
      options: [
        { key: 'A', text: 'Minimiza el sufrimiento humano operando con demanda altamente incierta e infraestructura dañada.' },
        { key: 'B', text: 'Opera exclusivamente con flotas privadas contratadas a largo plazo.' },
        { key: 'C', text: 'Mide su éxito únicamente mediante el margen bruto trimestral.' },
        { key: 'D', text: 'Evita involucrar a comunidades locales o gobiernos municipales.' },
      ],
      correctKey: 'A',
      justification: {
        correct:
          'La logística humanitaria prioriza salvar vidas y aliviar el sufrimiento bajo alta incertidumbre, infraestructura vulnerada y coordinación multiactor.',
        incorrect:
          'Las flotas privadas exclusivas, el margen financiero y excluir a actores locales contradicen el propósito humanitario.',
      },
    },
  },
  {
    id: 2,
    courseId: 'hsc',
    courseShortName: 'HSC',
    phase: 1,
    phaseLabel: 'Fase 1',
    title: 'Ciclo de Gestión del Desastre y Principios Humanitarios',
    objective:
      'Comprender las cuatro etapas del ciclo de gestión del desastre y aplicar los cuatro principios humanitarios esenciales en la asignación de recursos.',
    referenceBasis: 'Humanitarian Smart Cities · Fase 1 · Sphere Association (2018)',
    conceptCapsule:
      'La gestión moderna del desastre supera la visión meramente reactiva integrando cuatro fases continuas: Mitigación (reducir vulnerabilidades antes del evento), Preparación (pre-posicionamiento, alertas, simulacros y planes), Respuesta (búsqueda, rescate y asistencia en las primeras 72 horas) y Recuperación ("Build Back Better"). Toda operación debe regirse por los principios de Humanidad, Neutralidad, Imparcialidad e Independencia.',
    keyFacts: [
      'Mitigación y Preparación ocurren antes del evento y definen la capacidad real de respuesta.',
      'Imparcialidad: la ayuda se asigna exclusivamente según necesidad, sin discriminación.',
      'Neutralidad e Independencia: no tomar partido en conflictos ni subordinarse a agendas políticas.',
      'Recuperación sostenible: reconstruir reduciendo el riesgo futuro, no replicando la vulnerabilidad previa.',
    ],
    appliedCase: {
      title: 'Distribución en zona con tensiones sociales',
      situation:
        'Un equipo humanitario debe entregar alimentos y agua en un municipio donde conviven comunidades desplazadas y locales con fuerte presión política por priorizar un solo barrio.',
      resolution:
        'Aplicando imparcialidad y neutralidad, el equipo realiza evaluación técnica de necesidades (EDAN) y asigna kits priorizando hogares con mayor vulnerabilidad (niños, adultos mayores, gestantes).',
    },
    examTrap: {
      title: 'Confundir neutralidad con imparcialidad',
      trap: 'Creer que imparcialidad significa entregar exactamente lo mismo a todos sin evaluar quién lo necesita más.',
      rule: 'Imparcialidad = priorizar según la gravedad de la necesidad. Neutralidad = no tomar partido en controversias políticas o armadas.',
    },
    checkpoint: {
      id: 'hsc-c2',
      question:
        'En el ciclo de gestión del desastre, pre-posicionar kits de emergencia y realizar simulacros comunitarios corresponde a la fase de:',
      options: [
        { key: 'A', text: 'Respuesta inmediata post-evento.' },
        { key: 'B', text: 'Preparación.' },
        { key: 'C', text: 'Rehabilitación tardía.' },
        { key: 'D', text: 'Liquidación contractual.' },
      ],
      correctKey: 'B',
      justification: {
        correct:
          'La preparación comprende el pre-posicionamiento de inventarios, sistemas de alerta, capacitación y simulacros antes de que ocurra la emergencia.',
        incorrect:
          'La respuesta ocurre durante y justo después del desastre; la rehabilitación pertenece a la recuperación posterior.',
      },
    },
  },
  {
    id: 3,
    courseId: 'hsc',
    courseShortName: 'HSC',
    phase: 1,
    phaseLabel: 'Fase 1',
    title: 'Casos Críticos: Convergencia Material y Última Milla',
    objective:
      'Analizar lecciones logísticas de desastres reales (Providencia por huracán Iota y terremoto de Turquía) sobre cuellos de botella en almacenamiento, aduanas y última milla.',
    referenceBasis: 'Humanitarian Smart Cities · Fase 1 (providencia_ground_damage, turkey_earthquake_damage)',
    conceptCapsule:
      'El análisis comparado de desastres súbitos (como el huracán Iota en Providencia y el terremoto en Turquía) demuestra que los mayores fallos no siempre provienen de la falta total de ayuda, sino de la convergencia material no solicitada: toneladas de donaciones sin clasificar saturan aeropuertos, bodegas y personal operativo. Una logística de última milla eficaz exige control de canal único, clasificación previa, trazabilidad y adaptación geográfica (puentes aéreos/marítimos en islas o accesos colapsados).',
    keyFacts: [
      'Convergencia material: llegada masiva de donaciones no priorizadas que bloquea el flujo crítico.',
      'Providencia (Iota): aislamiento insular exige logística aérea/marítima redundante y energía autónoma.',
      'Terremoto en Turquía: colapso vial y urbano multiplica el costo y tiempo de última milla.',
      'Solución operativa: canal único de recepción, listas estandarizadas y kits pre-empacados.',
    ],
    appliedCase: {
      title: 'Saturación de pista aérea tras emergencia',
      situation:
        'Tras un desastre grave llegan vuelos solidarios cargados con ropa usada sin clasificar mientras se retrasa el aterrizaje de agua potable y plantas eléctricas.',
      resolution:
        'El Puesto de Mando Unificado (PMU) impone priorización de carga esencial, canaliza donaciones en especie no críticas a centros secundarios y solicita donaciones estandarizadas.',
    },
    examTrap: {
      title: 'Asumir que "más donaciones siempre ayudan"',
      trap: 'Permitir el ingreso libre de cualquier donación en especie a la zona cero sin filtro de necesidades.',
      rule: 'Toda ayuda no solicitada compite por espacio de pista, camiones y manos de rescate con los suministros vitales.',
    },
    checkpoint: {
      id: 'hsc-c3',
      question:
        '¿Qué efecto negativo produce la "convergencia material" durante las primeras 72 horas de una emergencia?',
      options: [
        { key: 'A', text: 'Reduce automáticamente el costo de aduanas y transporte aéreo.' },
        { key: 'B', text: 'Satura bodegas, pistas y personal con artículos no prioritarios, retrasando la ayuda vital.' },
        { key: 'C', text: 'Reemplaza la necesidad de censos de población afectada.' },
        { key: 'D', text: 'Garantiza una distribución equitativa sin necesidad de trazabilidad.' },
      ],
      correctKey: 'B',
      justification: {
        correct:
          'La llegada desordenada de donaciones no solicitadas congestiona nodos críticos e impide priorizar agua, salud y refugio.',
        incorrect:
          'La convergencia material aumenta la congestión logística y jamás sustituye el censo ni la trazabilidad.',
      },
    },
  },
  {
    id: 4,
    courseId: 'hsc',
    courseShortName: 'HSC',
    phase: 2,
    phaseLabel: 'Fase 2',
    title: 'Arquitectura Nacional DRM: Ley 1523 de 2012 y SNGRD',
    objective:
      'Identificar los órganos de dirección, comités nacionales, responsabilidades territoriales y actores técnico-operativos del Sistema Nacional de Gestión del Riesgo de Desastres en Colombia.',
    referenceBasis: 'Ley 1523 de 2012 (Arts. 14, 16, 19, 23, 47) · LCA Colombia (2024)',
    conceptCapsule:
      'Colombia adoptó la Política Nacional de Gestión del Riesgo mediante la Ley 1523 de 2012, creando el SNGRD bajo la dirección de la UNGRD y la presidencia del Consejo Nacional por el Presidente de la República (Art. 16). El sistema se estructura en tres procesos y comités nacionales: Conocimiento del Riesgo, Reducción del Riesgo y Manejo de Desastres (Art. 19). A nivel local, el Alcalde Municipal es el garante directo (Art. 14) y el financiamiento recae en el FNGRD (Art. 47).',
    keyFacts: [
      'UNGRD dirige y coordina el SNGRD; Consejo Nacional presidido por el Presidente (Art. 16).',
      'Actores científicos: SGC (sísmico/volcánico), IDEAM (hidrometeorológico), DIMAR (marítimo).',
      'Actores logísticos/aduaneros: DIAN (desaduanaje humanitario) y Aerocivil (puentes aéreos).',
      'Brazo operativo en terreno: Defensa Civil, Bomberos, Cruz Roja y Fuerzas Militares/Policía.',
    ],
    appliedCase: {
      title: 'Brecha en municipios pequeños (Categorías 5 y 6)',
      situation:
        'Un municipio pequeño enfrenta inundaciones recurrentes pero carece de equipo técnico propio y de fondos locales capitalizados, pese a la responsabilidad legal de su alcalde.',
      resolution:
        'El municipio activa su CMGRD, articula soporte técnico departamental/nacional con UNGRD e IDEAM y gestiona cofinanciación del FNGRD manteniendo control fiscal transparente.',
    },
    examTrap: {
      title: 'Atribuir al Gobernador o a la Cruz Roja la responsabilidad municipal primaria',
      trap: 'Señalar que la UNGRD o la Cruz Roja reemplazan al Alcalde como autoridad local del riesgo.',
      rule: 'Según el Art. 14 de la Ley 1523 de 2012, el Alcalde Municipal es el conductor directo de la gestión del riesgo en su jurisdicción.',
    },
    checkpoint: {
      id: 'hsc-c4',
      question:
        'Bajo la Ley 1523 de 2012, ¿cuál entidad regula y coordina el monitoreo sísmico y volcánico en Colombia y cuál el hidro-meteorológico?',
      options: [
        { key: 'A', text: 'SGC (sísmico/volcánico) e IDEAM (hidrometeorológico).' },
        { key: 'B', text: 'DIAN (sísmico/volcánico) y Aerocivil (hidrometeorológico).' },
        { key: 'C', text: 'INVÍAS (sísmico) y FNGRD (climático).' },
        { key: 'D', text: 'DIMAR (volcánico) y SGC (lluvias).' },
      ],
      correctKey: 'A',
      justification: {
        correct:
          'El Servicio Geológico Colombiano (SGC) vigila amenazas geológicas/sísmicas/volcánicas, e IDEAM genera pronósticos y alertas hidrometeorológicas.',
        incorrect:
          'DIAN gestiona aduanas, Aerocivil aviación civil, INVÍAS vías y FNGRD es el fondo financiero del sistema.',
      },
    },
  },
  {
    id: 5,
    courseId: 'hsc',
    courseShortName: 'HSC',
    phase: 2,
    phaseLabel: 'Fase 2',
    title: 'Ecosistema Internacional: Sendai, Agenda 2030 y Clúster Logístico',
    objective:
      'Relacionar los acuerdos globales (Marco de Sendai 2015–2030 y ODS 11/13) con los mecanismos de coordinación humanitaria internacional (WFP, OCHA, UNDRR, IFRC y EHP).',
    referenceBasis: 'UN (2015) Sendai Framework & Agenda 2030 · Logistics Cluster (2024) · Arango Pastrana (2023)',
    conceptCapsule:
      'El ecosistema global articula prevención y respuesta mediante roles complementarios: el Programa Mundial de Alimentos (WFP) lidera el Logistics Cluster global y publica el Logistics Capacity Assessment (DLCA/LCA); OCHA coordina agencias y administra el fondo CERF; UNDRR impulsa el Marco de Sendai (2015–2030) y sus 4 prioridades; la IFRC coordina 191 Sociedades Nacionales con Unidades Logísticas Regionales (RLUs); y en Colombia el Equipo Humanitario País (EHP/HCT) complementa al SNGRD.',
    keyFacts: [
      'Sendai 2015–2030 (4 prioridades): 1) Comprender el riesgo, 2) Gobernanza, 3) Invertir en resiliencia, 4) Preparación y "Build Back Better".',
      'ODS 11: ciudades y asentamientos inclusivos, seguros, resilientes y sostenibles.',
      'ODS 13 (meta 13.1): acción climática y fortalecimiento de la resiliencia ante peligros climáticos.',
      'Arango Pastrana (2023): coordinación multiactor para ubicación de instalaciones, pre-posicionamiento y última milla.',
    ],
    appliedCase: {
      title: 'Consulta de línea base antes de un despliegue',
      situation:
        'Una ONG internacional planea ingresar ayuda humanitaria a Colombia tras una emergencia compleja y necesita conocer puertos, aeropuertos, bodegas y reglas aduaneras.',
      resolution:
        'Consulta el LCA Colombia (DLCA del Logistics Cluster/WFP), se integra al Equipo Humanitario País (EHP/OCHA) y coordina exenciones aduaneras con DIAN junto a la UNGRD.',
    },
    examTrap: {
      title: 'Confundir WFP, OCHA y UNDRR',
      trap: 'Asignar a UNDRR el liderazgo operativo del Logistics Cluster o a OCHA el monitoreo exclusivo del Marco de Sendai.',
      rule: 'WFP = Logistics Cluster; OCHA = coordinación humanitaria y CERF; UNDRR = implementación y seguimiento del Marco de Sendai.',
    },
    checkpoint: {
      id: 'hsc-c5',
      question:
        '¿Qué agencia de la ONU lidera globalmente el Logistics Cluster y ofrece perfiles de infraestructura mediante el LCA?',
      options: [
        { key: 'A', text: 'UNESCO.' },
        { key: 'B', text: 'WFP (Programa Mundial de Alimentos).' },
        { key: 'C', text: 'OMT (Organización Mundial del Turismo).' },
        { key: 'D', text: 'PNUMA.' },
      ],
      correctKey: 'B',
      justification: {
        correct:
          'El IASC designó al WFP (World Food Programme) como líder global del Logistics Cluster y responsable del DLCA/LCA.',
        incorrect:
          'Ninguna de las otras agencias coordina el Clúster Logístico humanitario global.',
      },
    },
  },
  {
    id: 6,
    courseId: 'hsc',
    courseShortName: 'HSC',
    phase: 2,
    phaseLabel: 'Fase 2',
    title: 'Índice Global de Riesgo INFORM 2024: Análisis Comparado',
    objective:
      'Interpretar la ecuación y dimensiones del Índice INFORM 2024 comparando el perfil de Colombia frente a Chile, México y Haití.',
    referenceBasis: 'European Commission DRMKC / IASC · INFORM Global Risk Index (2024)',
    conceptCapsule:
      'El Índice INFORM (escala 0.0 a 10.0) cuantifica el riesgo de crisis humanitaria combinando geométricamente tres dimensiones: Amenaza y Exposición (naturales + humanas), Vulnerabilidad (socioeconómica + grupos vulnerables) y Falta de Capacidad de Afrontamiento (institucional + infraestructura). Colombia (5.6, Riesgo Alto) refleja amenaza compuesta (6.8, con amenaza humana de 7.2), población desplazada/migrante (vulnerabilidad 5.1) y brechas de infraestructura vial/salud (5.4).',
    keyFacts: [
      'Colombia: Riesgo 5.6 (Alto) | Amenaza 6.8 | Vulnerabilidad 5.1 | Falta de capacidad 5.1.',
      'Chile: Riesgo 3.3 (Bajo) | Amenaza 6.1 | Vulnerabilidad 2.2 | Falta de capacidad 2.7.',
      'México: Riesgo 5.1 (Medio-Alto) | Amenaza 6.5 | Vulnerabilidad 4.3 | Falta de capacidad 4.8.',
      'Haití: Riesgo 7.5 (Muy Alto) | Amenaza 6.9 | Vulnerabilidad 7.3 | Falta de capacidad 8.4.',
    ],
    appliedCase: {
      title: '¿Por qué Chile tiene riesgo Bajo si su amenaza sísmica es 6.1?',
      situation:
        'Un analista concluye erróneamente que Chile tiene bajo riesgo sísmico porque su puntaje global INFORM es 3.3.',
      resolution:
        'La evidencia demuestra que la exposición física de Chile es muy alta (6.1), pero sus códigos sísmicos, gobernanza y reservas fiscales reducen la vulnerabilidad (2.2) y la falta de capacidad (2.7).',
    },
    examTrap: {
      title: 'Creer que el riesgo equivale solo a la amenaza física',
      trap: 'Comparar países únicamente por frecuencia de terremotos o inundaciones.',
      rule: 'En INFORM el riesgo es multiplicativo-geométrico: las fallas de infraestructura y vulnerabilidad social disparan el riesgo aunque la amenaza sea similar.',
    },
    checkpoint: {
      id: 'hsc-c6',
      question:
        'Según el Índice INFORM 2024, ¿cuáles son los dos componentes de la dimensión "Falta de Capacidad de Afrontamiento"?',
      options: [
        { key: 'A', text: 'Importaciones y reservas de petróleo.' },
        { key: 'B', text: 'Capacidad Institucional (gobernanza DRM) e Infraestructura (salud, transporte y comunicaciones).' },
        { key: 'C', text: 'Temperatura media y velocidad del viento.' },
        { key: 'D', text: 'Población total y extensión territorial.' },
      ],
      correctKey: 'B',
      justification: {
        correct:
          'INFORM desagrega Falta de Capacidad de Afrontamiento en Institucional (gobernanza, alertas) e Infraestructura (acceso a salud, redes físicas y telecomunicaciones).',
        incorrect:
          'Las variables macroeconómicas aisladas, climáticas o demográficas no definen esa dimensión.',
      },
    },
  },
  {
    id: 7,
    courseId: 'hsc',
    courseShortName: 'HSC',
    phase: 3,
    phaseLabel: 'Fase 3',
    title: 'Diagnóstico Territorial (Mocoa y Barranquilla) y Estándares Esfera 72h',
    objective:
      'Aplicar estándares mínimos humanitarios (Manual Esfera) y lectura territorial de amenazas a los casos reales de Mocoa (Putumayo) y Barranquilla (Atlántico).',
    referenceBasis: 'CMGRD Mocoa Simulation (Grupo 203428682_1) · Mural Barranquilla · Sphere Handbook (2018)',
    conceptCapsule:
      'La avenida torrencial de Mocoa (31 mar – 1 abr 2017) dejó 336 fallecidos, ~400 heridos, >22,000 afectados y 17 barrios en emergencia tras caer ~45% de la lluvia mensual en una sola noche (y 99.4 mm en oct 2026). Por su parte, Barranquilla (~1.29M hab, 166 km², 5 localidades) enfrenta >30 arroyos urbanos súbitos, crecientes del Magdalena y vendavales, compensados por un hub tri-modal (puerto marítimo/fluvial y aeropuerto). Para las primeras 72 horas rigen los estándares mínimos Esfera.',
    keyFacts: [
      'Estándar Esfera 72h: agua ≥ 15 L/pers/día (75 L/día familia de 5).',
      'Alimentación y refugio: ≥ 2,100 kcal/pers/día y ≥ 3.5 m² cubiertos por persona.',
      'Escala de alertas de 4 colores en Mocoa: Verde (normal), Amarillo (vigilancia), Naranja (alistamiento), Rojo (evacuar ya).',
      'Recuperación inconclusa en Mocoa: Sauces II (909 viviendas) con >5 años de retraso, 793 hogares sin vivienda digna y hospital retrasado 19 meses.',
    ],
    appliedCase: {
      title: 'Cálculo rápido de respuesta para 100 familias de 5 personas',
      situation:
        'Tras activarse alerta roja nocturna en sectores ribereños de los ríos Mocoa, Mulato y Sangoyaco, 500 personas ingresan a albergues temporales.',
      resolution:
        'Aplicando el Manual Esfera se necesitan como mínimo 7,500 L/día de agua segura (500 × 15 L), 1,050,000 kcal/día en raciones y 1,750 m² de área cubierta con baños separados y atención diferenciada.',
    },
    examTrap: {
      title: 'Omitir los servicios sanitarios y protección de datos en el censo',
      trap: 'Asumir que solo contar personas y entregar alimentos cubre las primeras 72 horas.',
      rule: 'Esfera exige prioridad de rescate, agua, alimentos, refugio, higiene, servicios de búsqueda de familiares, apoyo psicosocial y protección de datos personales.',
    },
    checkpoint: {
      id: 'hsc-c7',
      question:
        'Según los estándares del Manual Esfera (2018) adoptados por el CMGRD de Mocoa para las primeras 72 horas, ¿cuál es el mínimo diario de agua segura y espacio de albergue por persona?',
      options: [
        { key: 'A', text: '5 litros/día y 1.5 m².' },
        { key: 'B', text: '15 litros/día y 3.5 m² cubiertos.' },
        { key: 'C', text: '40 litros/día y 12 m².' },
        { key: 'D', text: '2 litros/día y 2.0 m².' },
      ],
      correctKey: 'B',
      justification: {
        correct:
          'El estándar mínimo de emergencia Esfera establece al menos 15 L de agua segura por persona/día (75 L por familia de 5) y 3.5 m² cubiertos/persona.',
        incorrect:
          'Valores menores comprometen la supervivencia y dignidad; 40 L/12 m² exceden el mínimo humanitario inicial.',
      },
    },
  },
  {
    id: 8,
    courseId: 'hsc',
    courseShortName: 'HSC',
    phase: 3,
    phaseLabel: 'Fase 3',
    title: 'Política Pública (CONPES 3904/4058), Vulnerabilidades y Casos Exitosos',
    objective:
      'Conectar la evolución normativa colombiana (Ley 1523, CONPES 3904 y 4058, PNGRD 2024) con el protocolo de activación nocturna y las buenas prácticas comunitarias.',
    referenceBasis: 'DNP CONPES 3904 (2017) & 4058 (2021) · UNGRD PNGRD (2024) · CMGRD Mocoa Slide 5–8',
    conceptCapsule:
      'Colombia encadena cuatro hitos normativos: Ley 1523/2012 (creación SNGRD), CONPES 3904/2017 (plan de reconstrucción de Mocoa estimado en ~1.6 billones COP en 2018), CONPES 4058/2021 (adaptación ante variabilidad climática, dado que >80% de desastres en Colombia son hidrometeorológicos) y el PNGRD 2024. La resiliencia territorial se potencia con casos reales: alertas por umbral de lluvia del río Mulato (5 barrios evacuados sin heridos), Guardianas de la Ladera (Manizales → piloto Vigías de Cauce) y la red comunitaria de agua IAKU (nov 2025).',
    keyFacts: [
      '5 dimensiones de vulnerabilidad en Mocoa: territorio, población, gobernanza (hallazgos Contraloría >125 mil millones COP), servicios y alertas.',
      'Protocolo nocturno (11:00 p. m.) en 7 pasos: avisar oficial de turno → alarma → vigías/rescate → instalar PMU → abrir albergues → EDAN → pedir apoyo externo.',
      '2 brechas operativas clave: falta de inventario público auditado de recursos y falta de acuerdos previos con transportadores locales.',
      'Declarar calamidad pública habilita contratación especial, pero nunca elimina el control fiscal.',
    ],
    appliedCase: {
      title: 'Piloto Vigías de Cauce en Mocoa',
      situation:
        'Durante las noches lluviosas se requiere vigilancia comunitaria segura en los ríos Mulato, Sangoyaco y Mocoa y las quebradas Taruca y Taruquita.',
      resolution:
        'Se replica el modelo de Manizales con ≥ 2 vigías capacitados por sector en primeros auxilios, radio y evacuación, chaleco/linterna, prohibición estricta de ingresar al cauce crecido y revisión a 6 meses.',
    },
    examTrap: {
      title: 'Priorizar solo un componente aislado de vulnerabilidad',
      trap: 'Tratar la falta de vivienda, las alertas y el control fiscal como proyectos independientes sin relación.',
      rule: 'El CMGRD concluyó abordar las 5 dimensiones como una cadena conectada: ampliar alertas de inmediato aplicando control público desde el día 1.',
    },
    checkpoint: {
      id: 'hsc-c8',
      question:
        '¿Qué documento CONPES de 2021 reorientó la política pública colombiana hacia la reducción del riesgo y adaptación climática al constatar que >80% de los desastres son hidrometeorológicos?',
      options: [
        { key: 'A', text: 'CONPES 3904 de 2017.' },
        { key: 'B', text: 'CONPES 4058 de 2021.' },
        { key: 'C', text: 'Ley 99 de 1993.' },
        { key: 'D', text: 'Decreto 919 de 1989.' },
      ],
      correctKey: 'B',
      justification: {
        correct:
          'El CONPES 4058 de 2021 impulsa la reducción de condiciones de riesgo y adaptación a la variabilidad climática; el CONPES 3904 de 2017 fue el plan específico de reconstrucción de Mocoa.',
        incorrect:
          'El CONPES 3904 se enfoca en la reconstrucción post-2017 de Mocoa, mientras la Ley 99 y el Decreto 919 son normas previas.',
      },
    },
  },
  {
    id: 9,
    courseId: 'hsc',
    courseShortName: 'HSC',
    phase: 3,
    phaseLabel: 'Fase 3',
    title: 'Industria 5.0, Matriz de Priorización y Plan de 4 Horizontes',
    objective:
      'Diseñar despliegues tecnológicos centrados en el ser humano con redundancia offline y evaluar prioridades mediante la matriz Probabilidad × Impacto y metas a 90 días.',
    referenceBasis: 'CMGRD Mocoa Slides 9–12 · Arias-Aranda et al. (2021) · Macias Moreira (2023) · WEF (2024)',
    conceptCapsule:
      'A diferencia de la Industria 4.0 (centrada solo en sensores y automatización), la Industria 5.0 sitúa a las personas, la resiliencia comunitaria y la sostenibilidad en el centro. El CMGRD evaluó 5 herramientas (sensores IoT, pronóstico IA, drones EDAN, blockchain para trazabilidad y gemelo digital) bajo tres compuertas obligatorias de compra: qué decisión mejora, quién la opera a diario y cuánto cuesta mantenerla. Todo despliegue debe conservar redundancia offline.',
    keyFacts: [
      'Matriz Probabilidad×Impacto (máx. 25): P1 Alertas (5×5 = 25), P2 Albergues/Inventarios (4×5 = 20), P3 Vivienda/Reubicación (4×4 = 16), P4 Trazabilidad/Control (3×4 = 12).',
      'Redundancia offline obligatoria: radios bidireccionales, sirenas manuales, megáfonos, listas impresas y energía solar/generadores.',
      'Plan 4 horizontes: 0–3 m (censo, señalización, simulacro, inventario), 3–6 m (hubs 72h y convenios), 6–12 m (sensores y Vigías), Continuo (tablero público).',
      'Regla de tablero semáforo: Hecho / En Proceso / Retrasado (siempre con causa y nueva fecha objetivo).',
    ],
    appliedCase: {
      title: 'Trazabilidad con Blockchain y enmiendas de votación',
      situation:
        'Durante la votación del Plan de Acción en Mocoa se propone implementar blockchain y sensores IoT en la cadena humanitaria.',
      resolution:
        'El comité aprueba el plan "con cambios": exige verificación física y protección de datos personales en blockchain, reuniones mensuales, costeo sin cifras inventadas, reporte trimestral de vivienda y metas concretas a 90 días.',
    },
    examTrap: {
      title: 'Confiar únicamente en aplicaciones móviles y nube',
      trap: 'Sustituir radios y sirenas manuales por alertas exclusivamente en WhatsApp o blockchain.',
      rule: 'Las tormentas severas cortan electricidad y red celular: en Industria 5.0 la tecnología apoya a las personas, nunca reemplaza la redundancia offline ni el juicio humano.',
    },
    checkpoint: {
      id: 'hsc-c9',
      question:
        'En la matriz de priorización aprobada por el CMGRD de Mocoa (Probabilidad × Impacto, máximo 25), ¿qué línea obtuvo el puntaje más alto (25/25)?',
      options: [
        { key: 'A', text: 'P4. Trazabilidad y control ciudadano (12/25).' },
        { key: 'B', text: 'P3. Vivienda y reubicación (16/25).' },
        { key: 'C', text: 'P2. Albergues e inventarios (20/25).' },
        { key: 'D', text: 'P1. Alertas tempranas (25/25).' },
      ],
      correctKey: 'D',
      justification: {
        correct:
          'P1 (Alertas tempranas) obtuvo 5×5 = 25/25 porque ante avenidas torrenciales repentinas la evacuación anticipada salva vidas en minutos.',
        incorrect:
          'P2 puntuó 20, P3 puntuó 16 (con seguimiento trimestral) y P4 puntuó 12.',
      },
    },
  },
];
