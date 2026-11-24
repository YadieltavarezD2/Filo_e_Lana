
import { supabase } from '../config/supabase.js';
import { MovimientoInventario } from '../entities/MovimientoInventario.js';

/** Consulta movimientos y registra cambios de stock usando la función SQL transaccional. */
export class InventarioService {

    /** Lista el historial de movimientos más recientes, incluyendo sus variantes. */
    static async obtenerMovimientos() {
        const { data, error } = await supabase
            .from('movimientos_inventario')
            .select('*, variantes_producto(*)')
            .order('fecha', { ascending: false });

        if (error) throw error;

        return data.map(m => new MovimientoInventario(m));
    }

    /** Filtra el historial por variante de producto. */
    static async obtenerMovimientosPorVariante(varianteId) {
        const { data, error } = await supabase
            .from('movimientos_inventario')
            .select('*')
            .eq('variante_id', varianteId)
            .order('fecha', { ascending: false });

        if (error) throw error;

        return data.map(m => new MovimientoInventario(m));
    }

    /** Ejecuta registrar_movimiento_inventario para mantener stock e historial sincronizados. */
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

    /** Registra una entrada de mercancía. */
    static async registrarEntrada(varianteId, cantidad, motivo) {
        return this.registrarMovimiento(
            varianteId,
            'ENTRADA',
            cantidad,
            motivo
        );
    }

    /** Registra una salida de mercancía. */
    static async registrarSalida(varianteId, cantidad, motivo) {
        return this.registrarMovimiento(
            varianteId,
            'SALIDA',
            cantidad,
            motivo
        );
    }

    /** Ajusta el stock a una cantidad final, no a una diferencia incremental. */
    static async ajustarStock(varianteId, stockFinal, motivo) {
        return this.registrarMovimiento(
            varianteId,
            'AJUSTE',
            stockFinal,
            motivo
        );
    }
}
