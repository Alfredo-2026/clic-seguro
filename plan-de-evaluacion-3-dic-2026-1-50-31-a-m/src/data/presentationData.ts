export interface SectionMeta {
  index: number;
  code: string;
  navLabel: string;
  eyebrow: string;
  title: string;
  group?: 'intro' | 'steps' | 'closing';
}

export const SECTION_META: SectionMeta[] = [
  {
    index: 0,
    code: '01',
    navLabel: 'Portada',
    eyebrow: 'Sección 01 · Portada',
    title: 'Plan de Evaluación en 7 Pasos',
    group: 'intro',
  },
  {
    index: 1,
    code: '02',
    navLabel: 'Contextualización',
    eyebrow: 'Sección 02 · Contexto',
    title: 'Contextualización del Proyecto',
    group: 'intro',
  },
  {
    index: 2,
    code: '03',
    navLabel: 'Las tres interfaces',
    eyebrow: 'Sección 03 · Sistema',
    title: 'Las Tres Interfaces del Sistema',
    group: 'intro',
  },
  {
    index: 3,
    code: 'P1',
    navLabel: 'Objetivos de evaluación',
    eyebrow: 'Plan de Evaluación · Paso 1 de 7',
    title: 'Definir Objetivos',
    group: 'steps',
  },
  {
    index: 4,
    code: 'P2',
    navLabel: 'Usuarios y tareas',
    eyebrow: 'Plan de Evaluación · Paso 2 de 7',
    title: 'Identificar Usuarios y Tareas',
    group: 'steps',
  },
  {
    index: 5,
    code: 'P3',
    navLabel: 'Criterios e indicadores',
    eyebrow: 'Plan de Evaluación · Paso 3 de 7',
    title: 'Establecer Criterios e Indicadores',
    group: 'steps',
  },
  {
    index: 6,
    code: 'P4',
    navLabel: 'Métodos de evaluación',
    eyebrow: 'Plan de Evaluación · Paso 4 de 7',
    title: 'Seleccionar Métodos',
    group: 'steps',
  },
  {
    index: 7,
    code: 'P5',
    navLabel: 'Preparación',
    eyebrow: 'Plan de Evaluación · Paso 5 de 7',
    title: 'Preparar Ambiente e Instrumentos',
    group: 'steps',
  },
  {
    index: 8,
    code: 'P6',
    navLabel: 'Ejecución y análisis',
    eyebrow: 'Plan de Evaluación · Paso 6 de 7',
    title: 'Ejecutar y Analizar',
    group: 'steps',
  },
  {
    index: 9,
    code: 'P7',
    navLabel: 'Mejoras y repetición',
    eyebrow: 'Plan de Evaluación · Paso 7 de 7',
    title: 'Proponer Mejoras y Repetir',
    group: 'steps',
  },
  {
    index: 10,
    code: '11',
    navLabel: 'Escenarios integrados',
    eyebrow: 'Sección 11 · Integración',
    title: 'Escenarios de Evaluación Integrada',
    group: 'closing',
  },
  {
    index: 11,
    code: '12',
    navLabel: 'Conclusiones',
    eyebrow: 'Sección 12 · Cierre',
    title: 'Conclusiones',
    group: 'closing',
  },
];

export const SEVEN_STEP_TABS = [
  { index: 3, stepNumber: '01', label: 'Objetivos' },
  { index: 4, stepNumber: '02', label: 'Usuarios' },
  { index: 5, stepNumber: '03', label: 'Criterios' },
  { index: 6, stepNumber: '04', label: 'Métodos' },
  { index: 7, stepNumber: '05', label: 'Preparación' },
  { index: 8, stepNumber: '06', label: 'Ejecución' },
  { index: 9, stepNumber: '07', label: 'Mejoras' },
];
