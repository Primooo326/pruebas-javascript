import { IParametro, IFuncionalidad } from './formula.interfaces';

// --- 1. Definiciones de Parámetros (Columnas) ---
// Define el 'tipo' de cada {{placeholder}}
export const mockParametros: IParametro[] = [
    // --- Tipos Primitivos ---
    { columnId: 'c1', titulo: 'NOMBRE', tipo: 'text' },
    { columnId: 'c2', titulo: 'EDAD', tipo: 'number' },
    { columnId: 'c3', titulo: 'ESTADO_TEXTO', tipo: 'text' },
    { columnId: 'c11', titulo: 'ES_VALIDO', tipo: 'checkbox' }, // Para probar booleanos

    // --- Tipos que se Parsean a Número ---
    { columnId: 'c4', titulo: 'TOTAL_DP', tipo: 'desplegable-personalizado' },
    { columnId: 'c5', titulo: 'PRECIO_JOIN', tipo: 'JOIN' },
    { columnId: 'c6', titulo: 'DESC_FORMULA', tipo: 'formula' },

    // --- Tipos Objeto (desplegable-automatico) ---
    {
        columnId: 'c7',
        titulo: 'DEPENDENCIA',
        tipo: 'desplegable-automatico',
        // Esta definición SÍ tiene un viewConfig.labelKey
        viewConfig: { labelKey: 'nombre_interno' }
    },
    {
        columnId: 'c8',
        titulo: 'SEDE',
        tipo: 'desplegable-automatico'
        // Esta definición NO tiene viewConfig, usará 'label' por defecto
    },

    // --- Tipos para Casos Límite (Edge Cases) ---
    { columnId: 'c9', titulo: 'CAMPO_NULO', tipo: 'text' },
    { columnId: 'c10', titulo: 'CAMPO_UNDEFINED', tipo: 'text' },
    { columnId: 'c12', titulo: 'TEXTO_CON_NUMERO', tipo: 'text' },
    { columnId: 'c13', titulo: 'JOIN_SIN_NUMERO', tipo: 'JOIN' },
    { columnId: 'c14', titulo: 'DP_VACIO', tipo: 'desplegable-personalizado' },
    { columnId: 'c15', titulo: 'JOIN_CERO', tipo: 'JOIN' },
];

// --- 2. Funcionalidad Contenedora ---
// Simplemente agrupa todos los parámetros de prueba
export const mockFuncionalidad: IFuncionalidad = {
    parametros: mockParametros,
};

// --- 3. Valores del Registro (Datos Reales) ---
// Estos son los valores que el usuario habría llenado.
// La clave (key) DEBE COINCIDIR con el 'titulo' del parámetro.
export const mockValues: Record<string, any> = {
    // --- Primitivos ---
    'NOMBRE': 'Juan',
    'EDAD': 30, // number
    'ESTADO_TEXTO': 'Activo', // string
    'ES_VALIDO': true, // boolean

    // --- Valores que se parsearán a número ---
    'TOTAL_DP': '150.75', // string numérico
    'PRECIO_JOIN': 'USD $120.50', // string con texto y número
    'DESC_FORMULA': 25.1, // number (aunque el tipo es 'formula')

    // --- Objetos ---
    'DEPENDENCIA': {
        label: 'Oficina Central (Label)', // Fallback si no hay .value
        value: { id: 'ID-123', nombre_interno: 'OF-CENTRAL' } // valor anidado
    },
    'SEDE': { label: 'Norte', value: 'ID-456' }, // Objeto simple

    // --- Casos Límite ---
    'CAMPO_NULO': null,
    'CAMPO_UNDEFINED': undefined, // (la función lo tratará como 'null' o fallará)
    'TEXTO_CON_NUMERO': 'Respuesta 42',
    'JOIN_SIN_NUMERO': 'N/A', // No contiene números
    'DP_VACIO': '', // String vacío
    'JOIN_CERO': 'Total: 0', // Contiene el número 0
};

// --- 4. Parámetros de Fórmula (Helpers para Pruebas) ---
// Estos son los parámetros 'param' que se pasan a la función

/**
 * Un parámetro de fórmula que SÍ aplica redondeo a entero.
 */
export const paramConRedondeo: IParametro = {
    columnId: 'f1',
    titulo: 'FORMULA_TEST_ENTERO',
    tipo: 'formula',
    valueFormula: '', // (Se sobreescribe en cada prueba)
    wholeRounding: true,
};

/**
 * Un parámetro de fórmula que NO aplica redondeo (usa 2 decimales).
 */
export const paramSinRedondeo: IParametro = {
    columnId: 'f2',
    titulo: 'FORMULA_TEST_DECIMAL',
    tipo: 'formula',
    valueFormula: '', // (Se sobreescribe en cada prueba)
    wholeRounding: false,
};