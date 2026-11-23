
import { supabase } from '../config/supabase.js';
import { MovimientoInventario } from '../entities/MovimientoInventario.js';

export class InventarioService {

    // Consultar movimientos
    static async obtenerMovimientos() {
        const { data, error } = await supabase
            .from('movimientos_inventario')
            .select('*, variantes_producto(*)')
            .order('fecha', { ascending: false });

        if (error) throw error;

        return data.map(m => new MovimientoInventario(m));
    }

    // Consultar movimientos de una variante
    static async obtenerMovimientosPorVariante(varianteId) {
        const { data, error } = await supabase
            .from('movimientos_inventario')
            .select('*')
            .eq('variante_id', varianteId)
            .order('fecha', { ascending: false });

        if (error) throw error;

        return data.map(m => new MovimientoInventario(m));
    }

    // Registrar cualquier movimiento
    static async registrarMovimiento(
        varianteId,
        tipo,
        cantidad,
        motivo,
        referencia = null
    ) {
        const { data, error } = await supabase.rpc(
            'registrar_movimiento_inventario',
            {
                p_variante_id: varianteId,
                p_tipo_movimiento: tipo,
                p_cantidad: cantidad,
                p_motivo: motivo,
                p_referencia: referencia
            }
        );

        if (error) throw error;

        return data;
    }

    // Entrada de mercancía
    static async registrarEntrada(varianteId, cantidad, motivo) {
        return this.registrarMovimiento(
            varianteId,
            'ENTRADA',
            cantidad,
            motivo
        );
    }

    // Salida de mercancía
    static async registrarSalida(varianteId, cantidad, motivo) {
        return this.registrarMovimiento(
            varianteId,
            'SALIDA',
            cantidad,
            motivo
        );
    }

    // Ajustar existencia al nuevo valor final
    static async ajustarStock(varianteId, stockFinal, motivo) {
        return this.registrarMovimiento(
            varianteId,
            'AJUSTE',
            stockFinal,
            motivo
        );
    }
}
