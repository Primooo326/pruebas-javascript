// Importar la función a probar
import { evaluateFormula } from './evaluateFormula';

// Importar las interfaces (solo para tipado, opcional en JS)
import { IParametro } from './formula.interfaces';

// Importar los datos de prueba (mocks)
import {
    mockFuncionalidad,
    mockValues,
    paramConRedondeo,
    paramSinRedondeo
} from './formula.mocks';

// --- INICIO DE LAS PRUEBAS ---

describe('evaluateFormula', () => {

    // Grupo 1: Pruebas de Aritmética y Parseo de Números
    // -----------------------------------------------------------------
    describe('Aritmética y Parseo de Números', () => {

        it('debería sumar un tipo "number" (EDAD) y redondear a 2 decimales', () => {
            const param: IParametro = { ...paramSinRedondeo, valueFormula: '{{EDAD}} + 10.1234' }; // 30 + 10.1234 = 40.1234
            const resultado = evaluateFormula(param, mockValues, mockFuncionalidad);
            expect(resultado).toBe(40.12);
        });

        it('debería parsear "desplegable-personalizado" (TOTAL_DP) a número y redondear a entero', () => {
            // mockValues['TOTAL_DP'] es "150.75" (string)
            const param: IParametro = { ...paramConRedondeo, valueFormula: '{{TOTAL_DP}} + 0.3' }; // 150.75 + 0.3 = 151.05
            const resultado = evaluateFormula(param, mockValues, mockFuncionalidad);
            expect(resultado).toBe(151);
        });

        it('debería extraer y parsear el número de un "JOIN" (PRECIO_JOIN)', () => {
            // mockValues['PRECIO_JOIN'] es "USD $120.50"
            const param: IParametro = { ...paramSinRedondeo, valueFormula: '{{PRECIO_JOIN}} + 10' }; // 120.50 + 10 = 130.5
            const resultado = evaluateFormula(param, mockValues, mockFuncionalidad);
            expect(resultado).toBe(130.50);
        });

        it('debería manejar un tipo "formula" (DESC_FORMULA) como número', () => {
            // mockValues['DESC_FORMULA'] es 25.1 (number)
            const param: IParametro = { ...paramSinRedondeo, valueFormula: '{{DESC_FORMULA}} * 2' }; // 25.1 * 2 = 50.2
            const resultado = evaluateFormula(param, mockValues, mockFuncionalidad);
            expect(resultado).toBe(50.20);
        });

        it('debería parsear un "JOIN" que contiene "0" (JOIN_CERO) como 0', () => {
            // mockValues['JOIN_CERO'] es "Total: 0"
            const param: IParametro = { ...paramSinRedondeo, valueFormula: '{{JOIN_CERO}} + 5' }; // 0 + 5 = 5
            const resultado = evaluateFormula(param, mockValues, mockFuncionalidad);
            expect(resultado).toBe(5.00);
        });
    });

    // Grupo 2: Pruebas de Strings y Concatenación
    // -----------------------------------------------------------------
    describe('Strings y Concatenación', () => {

        it('debería concatenar un string (NOMBRE) y un número (EDAD)', () => {
            const param: IParametro = { ...paramSinRedondeo, valueFormula: "{{NOMBRE}} + ' tiene ' + {{EDAD}}" };
            const resultado = evaluateFormula(param, mockValues, mockFuncionalidad);
            expect(resultado).toBe('Juan tiene 30');
        });

        it('debería concatenar texto simple (ESTADO_TEXTO)', () => {
            const param: IParametro = { ...paramSinRedondeo, valueFormula: "'Estado: ' + {{ESTADO_TEXTO}}" };
            const resultado = evaluateFormula(param, mockValues, mockFuncionalidad);
            expect(resultado).toBe('Estado: Activo');
        });

        it('debería manejar un "JOIN" sin número (JOIN_SIN_NUMERO) como string', () => {
            // mockValues['JOIN_SIN_NUMERO'] es "N/A"
            const param: IParametro = { ...paramSinRedondeo, valueFormula: "'Reporte: ' + {{JOIN_SIN_NUMERO}}" };
            const resultado = evaluateFormula(param, mockValues, mockFuncionalidad);
            // Tu lógica envuelve el string en comillas dobles
            expect(resultado).toBe('Reporte: N/A');
        });

        it('debería tratar un "text" (TEXTO_CON_NUMERO) como string literal', () => {
            // mockValues['TEXTO_CON_NUMERO'] es "Respuesta 42"
            // Tu lógica para 'text' no extrae el 42, lo cual es correcto.
            const param: IParametro = { ...paramSinRedondeo, valueFormula: "'Valor: ' + {{TEXTO_CON_NUMERO}}" };
            const resultado = evaluateFormula(param, mockValues, mockFuncionalidad);
            expect(resultado).toBe('Valor: Respuesta 42');
        });
    });

    // Grupo 3: Pruebas de Lógica (Booleanos, Ternarios)
    // -----------------------------------------------------------------
    describe('Lógica, Booleanos y Condicionales', () => {

        it('debería manejar un booleano (ES_VALIDO) en un ternario', () => {
            const param: IParametro = { ...paramSinRedondeo, valueFormula: "{{ES_VALIDO}} ? 'Sí' : 'No'" };
            const resultado = evaluateFormula(param, mockValues, mockFuncionalidad);
            expect(resultado).toBe('Sí');
        });

        it('debería manejar un operador ternario con números', () => {
            const param: IParametro = { ...paramSinRedondeo, valueFormula: "{{EDAD}} > 18 ? 'Mayor' : 'Menor'" };
            const resultado = evaluateFormula(param, mockValues, mockFuncionalidad);
            expect(resultado).toBe('Mayor');
        });
    });


    // Grupo 4: Pruebas de Acceso a Objetos (desplegable-automatico)
    // -----------------------------------------------------------------
    describe('Acceso a Objetos (desplegable-automatico)', () => {

        it('debería usar el "label" por defecto si no se especifica propiedad (SEDE)', () => {
            // mockValues['SEDE'] es { label: 'Norte', ... } y no tiene viewConfig
            const param: IParametro = { ...paramSinRedondeo, valueFormula: "'Sede: ' + {{SEDE}}" };
            const resultado = evaluateFormula(param, mockValues, mockFuncionalidad);
            expect(resultado).toBe('Sede: Norte');
        });

        it('debería usar el "label" explícitamente (SEDE.label)', () => {
            const param: IParametro = { ...paramSinRedondeo, valueFormula: "'Sede: ' + {{SEDE.label}}" };
            const resultado = evaluateFormula(param, mockValues, mockFuncionalidad);
            expect(resultado).toBe('Sede: Norte');
        });

        it('debería acceder al ".value" explícitamente (SEDE.value)', () => {
            const param: IParametro = { ...paramSinRedondeo, valueFormula: "'ID: ' + {{SEDE.value}}" };
            const resultado = evaluateFormula(param, mockValues, mockFuncionalidad);
            expect(resultado).toBe('ID: ID-456');
        });

        it('debería usar el "viewConfig.labelKey" anidado (DEPENDENCIA)', () => {
            // mockValues['DEPENDENCIA'] tiene value: { nombre_interno: 'OF-CENTRAL' }
            // El param 'DEPENDENCIA' tiene viewConfig: { labelKey: 'nombre_interno' }
            const param: IParametro = { ...paramSinRedondeo, valueFormula: "{{DEPENDENCIA}}" };
            const resultado = evaluateFormula(param, mockValues, mockFuncionalidad);
            expect(resultado).toBe('OF-CENTRAL');
        });

        it('debería acceder a una propiedad anidada explícitamente (DEPENDENCIA.value.id)', () => {
            const param: IParametro = { ...paramSinRedondeo, valueFormula: "'ID Anidado: ' + {{DEPENDENCIA.value.id}}" };
            const resultado = evaluateFormula(param, mockValues, mockFuncionalidad);
            expect(resultado).toBe('ID Anidado: ID-123');
        });
    });

    // Grupo 5: Pruebas de Redondeo en Strings (Tu lógica especial)
    // -----------------------------------------------------------------
    describe('Redondeo en Resultados de Tipo String', () => {

        it('debería redondear el último número en un string (entero)', () => {
            // 'Total: ' + (120.50 + 0.3) -> "Total: 120.8"
            const param: IParametro = { ...paramConRedondeo, valueFormula: "'Total: ' + ({{PRECIO_JOIN}} + 0.3)" };
            const resultado = evaluateFormula(param, mockValues, mockFuncionalidad);
            expect(resultado).toBe('Total: 121'); // Redondea 120.8 a 121
        });

        it('debería redondear el último número en un string (2 decimales)', () => {
            // 'Total: ' + (120.50 + 0.33333) -> "Total: 120.83333"
            const param: IParametro = { ...paramSinRedondeo, valueFormula: "'Total: ' + ({{PRECIO_JOIN}} + 0.33333)" };
            const resultado = evaluateFormula(param, mockValues, mockFuncionalidad);
            expect(resultado).toBe('Total: 120.83'); // Redondea 120.83333 a 120.83
        });
    });

    // Grupo 6: Pruebas de Errores y Casos Límite
    // -----------------------------------------------------------------
    describe('Errores y Casos Límite (Edge Cases)', () => {

        it('debería retornar un string vacío si la fórmula tiene un error de sintaxis', () => {
            const param: IParametro = { ...paramSinRedondeo, valueFormula: '{{EDAD}} +* 5' }; // Error de sintaxis
            const resultado = evaluateFormula(param, mockValues, mockFuncionalidad);
            expect(resultado).toBe('');
        });

        it('debería retornar un string vacío si la fórmula está vacía', () => {
            const param: IParametro = { ...paramSinRedondeo, valueFormula: '' };
            const resultado = evaluateFormula(param, mockValues, mockFuncionalidad);
            expect(resultado).toBe('');
        });

        it('debería retornar "null" si se accede a una propiedad de un objeto inexistente', () => {
            // {{SEDE.propiedadMala}}
            const param: IParametro = { ...paramSinRedondeo, valueFormula: '{{SEDE.propiedadMala}}' };
            const resultado = evaluateFormula(param, mockValues, mockFuncionalidad);
            expect(resultado).toBeNull();
        });

        it('debería manejar valores "null" (CAMPO_NULO) correctamente', () => {
            const param: IParametro = { ...paramSinRedondeo, valueFormula: '{{CAMPO_NULO}}' };
            const resultado = evaluateFormula(param, mockValues, mockFuncionalidad);
            expect(resultado).toBeNull();
        });

        it('debería retornar "null" si se accede a un valor "undefined" (CAMPO_UNDEFINED)', () => {
            const param: IParametro = { ...paramSinRedondeo, valueFormula: '{{CAMPO_UNDEFINED}}' };
            const resultado = evaluateFormula(param, mockValues, mockFuncionalidad);
            expect(resultado).toBeNull();
        });

        it('debería retornar "0" para un "desplegable-personalizado" vacío (DP_VACIO)', () => {
            // mockValues['DP_VACIO'] es ""
            const param: IParametro = { ...paramSinRedondeo, valueFormula: '{{DP_VACIO}} + 10' };
            const resultado = evaluateFormula(param, mockValues, mockFuncionalidad);
            expect(resultado).toBe(10.00);
        });

        it('debería retornar un string vacío si un placeholder no existe', () => {
            const param: IParametro = { ...paramSinRedondeo, valueFormula: '{{CAMPO_FANTASMA}} + 1' };
            // La función new Function() lanzará un "ReferenceError: null is not defined" o similar
            // que será capturado por el try/catch, retornando ''.
            const resultado = evaluateFormula(param, mockValues, mockFuncionalidad);
            expect(resultado).toBe('');
        });
    });

});