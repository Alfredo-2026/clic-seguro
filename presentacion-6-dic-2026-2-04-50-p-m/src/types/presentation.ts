export interface SlideMeta {
  id: number;
  title: string;
  section: number;
  footerLabel: string;
}

export interface SectionMeta {
  id: number;
  label: string;
  startIndex: number;
}

export const SECTIONS: SectionMeta[] = [
  { id: 0, label: '1. Contexto y Alcance', startIndex: 0 },
  { id: 1, label: '2. Metodología', startIndex: 4 },
  { id: 2, label: '3. Plan Operativo', startIndex: 6 },
  { id: 3, label: '4. Resultados y Cierre', startIndex: 9 },
];

export const SLIDES: SlideMeta[] = [
  { id: 1, title: 'Portada', section: 0, footerLabel: 'DIAPOSITIVA' },
  { id: 2, title: '¿Qué es Clic Seguro?', section: 0, footerLabel: 'CONTEXTO' },
  { id: 3, title: 'Más allá del funcionamiento técnico', section: 0, footerLabel: 'FUNDAMENTO' },
  { id: 4, title: 'Alcance de la evaluación', section: 0, footerLabel: 'ALCANCE' },
  { id: 5, title: 'Metodología de evaluación', section: 1, footerLabel: 'METODOLOGÍA' },
  { id: 6, title: 'Pasos 1 y 2: Planificación e Indicadores', section: 1, footerLabel: 'PASOS 1 Y 2' },
  { id: 7, title: 'Paso 3: Métodos e Instrumentos', section: 2, footerLabel: 'PASO 3' },
  { id: 8, title: 'Paso 4: Preparación de las Pruebas', section: 2, footerLabel: 'PASO 4' },
  { id: 9, title: 'Paso 5: Ejecución de las Pruebas', section: 2, footerLabel: 'PASO 5' },
  { id: 10, title: 'Paso 6: Análisis de Resultados', section: 3, footerLabel: 'PASO 6' },
  { id: 11, title: 'Paso 7: Aceptación y Mejora Continua', section: 3, footerLabel: 'PASO 7' },
  { id: 12, title: 'Cronograma de Evaluación', section: 3, footerLabel: 'CRONOGRAMA' },
  { id: 13, title: 'Conclusión', section: 3, footerLabel: 'CONCLUSIÓN' },
];
