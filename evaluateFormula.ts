// Se asume que las interfaces IParametro e IFuncionalidad están importadas
// (No es necesario volver a pegarlas aquí)

import { IParametro, IFuncionalidad } from "./formula.interfaces";

/**
 * Evalúa una fórmula reemplazando placeholders {{TITULO}} o {{TITULO.PROPIEDAD}}
 * con valores, basándose en las definiciones de parámetros.
 *
 * @param param El parámetro de tipo 'formula' que se está evaluando.
 * @param values Un Record<string, any> donde la 'key' es el TITULO del parámetro (ej. "JOIN").
 * @param funcionalidad La definición de la funcionalidad que contiene todos los 'parametros'.
 * @returns El resultado de la fórmula.
 */
export const evaluateFormula = (param: IParametro, values: Record<string, any>, funcionalidad: IFuncionalidad) => {
    const rawExpression = param.valueFormula || "";
    if (rawExpression.trim() === '') {
        return '';
    }
    // 1. CREAR UN MAPA DE TÍTULOS -> DEFINICIÓN DE PARÁMETRO
    // Lo creamos una vez para búsquedas eficientes dentro del 'replace'
    const paramMap = new Map(funcionalidad.parametros.map(p => [p.titulo, p]));

    let expr;
    try {
        expr = rawExpression.replace(/{{(.*?)}}/g, (_, key) => {
            const cleanKey = key.trim(); // ej: "DEPENDENCIA.value" o "JOIN"

            // 2. LÓGICA MEJORADA PARA ACCEDER A PROPIEDADES (ej. "DEPENDENCIA.value")
            const parts = cleanKey.split('.');
            const tituloPrincipal = parts[0]; // ej: "DEPENDENCIA"

            let value = values[tituloPrincipal]; // ej: { label: 'NOMBRE 2', value: '...id...' }
            const paramDef = paramMap.get(tituloPrincipal);
            if (!paramDef) {
                // Si el placeholder no existe, la fórmula es inválida.
                throw new Error(`Placeholder "${tituloPrincipal}" no encontrado.`);
            }
            const paramType = paramDef?.tipo;

            // Si hay partes (ej. .value, .label), intentamos acceder a ellas
            if (parts.length > 1) {
                try {
                    // Empezamos en i = 1 para saltar el tituloPrincipal
                    for (let i = 1; i < parts.length; i++) {
                        value = value[parts[i]]; // value = value['value']
                    }
                } catch (e) {
                    value = null; // Error si intentamos leer .value de algo que no es un objeto
                }

                // Si NO hay partes (ej. {{JOIN}} o {{DEPENDENCIA}})
                // aplicamos tu lógica de tipos original
            } else if (paramType === 'desplegable-automatico') {
                // Esta es tu lógica de fallback para 'desplegable-automatico'
                if (value && typeof value === 'object' && 'value' in value) {
                    if (value?.value && typeof value?.value === 'object' && paramDef?.viewConfig?.labelKey) {
                        value = value?.value[paramDef?.viewConfig?.labelKey];
                    } else {
                        value = value.label;
                    }
                }
                // 'value' ahora es el string del label o la propiedad anidada

            } else if (paramType === 'number' || paramType === 'desplegable-personalizado') {
                const parsed = parseFloat(value);
                value = !isNaN(parsed) ? parsed : 0; // Usar número, no string

            } else if (paramType === 'formula' || paramType === 'JOIN') {
                if (typeof value === 'number') {
                    value = value; // Ya es un número
                } else if (typeof value === 'string') {
                    const numberMatch = value.match(/-?\d+(\.\d+)?/g);
                    if (numberMatch && numberMatch.length > 0) {
                        value = parseFloat(numberMatch[numberMatch.length - 1]);
                    } else {
                        // AQUÍ ESTÁ EL CAMBIO DE LÓGICA
                        // Si es un string sin número, lo tratamos como string
                        // (Aplica para 'formula' y 'JOIN' consistentemente)
                        // 'value' ya es el string, así que no hacemos nada
                    }
                } else {
                    value = 0; // Fallback
                }
            }

            // 3. CONVERSIÓN FINAL DEL VALOR
            // Al final, decidimos si debe ser un número o un string
            if (typeof value === 'string') {
                // Escapamos comillas simples y envolvemos en comillas dobles
                return `"${value.replace(/"/g, '\\"')}"`;
            }
            if (typeof value === 'number') {
                return value.toString();
            }
            if (value === null || value === undefined) {
                return 'null'; // Convertir a 'null' literal en JS
            }
            // Fallback para booleanos u otros tipos
            return String(value);
        });
    } catch (error) {
        // Captura el error de placeholder no encontrado
        return '';
    }


    // 4. EVALUACIÓN SEGURA
    try {
        // ¡Usamos new Function() en lugar de eval()!
        const result = new Function(`return ${expr}`)();

        // 5. TU LÓGICA DE REDONDEO (¡está perfecta!)
        if (typeof result === 'number') {
            return param.wholeRounding
                ? Math.round(result)
                : parseFloat(result.toFixed(2));
        }

        if (typeof result === 'string') {
            const numberRegex = /-?\d+(\.\d+)?/g;
            const matches = result.match(numberRegex);

            if (matches && matches.length > 0) {
                const lastNumber = matches[matches.length - 1];
                const rounded = param.wholeRounding
                    ? Math.round(parseFloat(lastNumber))
                    : parseFloat(parseFloat(lastNumber).toFixed(2));

                const index = result.lastIndexOf(lastNumber);
                const finalString =
                    result.substring(0, index) + rounded + result.substring(index + lastNumber.length);

                return finalString;
            }
            return result;
        }

        return result;
    } catch (error) {
        console.error(`Error evaluando la fórmula: "${expr}"`, error);
        return ''; // Retorno en caso de error de sintaxis
    }
};