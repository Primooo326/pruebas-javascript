/**
 * Interfaz IParametro MÍNIMA requerida por evaluateFormula y sus pruebas.
 * Solo incluye las propiedades utilizadas activamente por la función.
 */
export interface IParametro {
    // --- Propiedades Esenciales ---
    /**
     * ¡ESENCIAL! Usado como la clave en `values` y para encontrar el `paramDef`.
     */
    titulo: string;
    /**
     * ¡ESENCIAL! Usado para la lógica de tipos (number, JOIN, desplegable-automatico, etc.).
     */
    tipo: string;

    // --- Propiedades Específicas del Parámetro 'formula' ---
    /**
     * ¡ESENCIAL! La expresión de la fórmula a evaluar (ej. "{{EDAD}} + 5").
     */
    valueFormula?: string;
    /**
     * ¡ESENCIAL! Usado por la lógica de redondeo al final.
     */
    wholeRounding?: boolean;

    // --- Propiedades Opcionales (usadas por paramDef) ---
    /**
     * Usado por 'desplegable-automatico' para encontrar un 'label' anidado.
     */
    viewConfig?: {
        labelKey: string;
    };

    /**
     * Se incluye solo para que los mocks sean más fáciles de leer.
     * No es estrictamente usado por la función, pero sí por `paramMap`.
     */
    columnId: string;
}

/**
 * Interfaz IFuncionalidad MÍNIMA requerida por evaluateFormula.
 */
export interface IFuncionalidad {
    /**
     * ¡ESENCIAL! Usado para construir el Map de definiciones de parámetros.
     */
    parametros: IParametro[];
}

/*
NOTA: 
Todos los tipos adicionales que proporcionaste (IUseWhereCondition, ParamType, 
PARAM_TYPE_ALIASES, PARAM_TYPE_CONFIG, etc.) NO son utilizados por la
función evaluateFormula que compartiste. Esta se basa en los 'strings'
literales del campo `tipo` (ej. 'desplegable-automatico'), por lo
que no necesitamos esos tipos auxiliares para estas pruebas.
*/