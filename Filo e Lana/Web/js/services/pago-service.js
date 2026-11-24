
import { supabase } from '../config/supabase.js';
import { Pago } from '../entities/Pago.js';

/** Consulta pagos y delega el procesamiento a la Edge Function correspondiente. */
export class PagoService {

    /** Lista los pagos de un pedido, del más reciente al más antiguo. */
    static async obtenerPagosPorPedido(pedidoId) {
        const { data, error } = await supabase
            .from('pagos')
            .select('*')
            .eq('pedido_id', pedidoId)
            .order('creado_en', { ascending: false });

        if (error) throw error;

        return data.map(p => new Pago(p));
    }

    /** Obtiene un pago por su identificador. */
    static async obtenerPago(id) {
        const { data, error } = await supabase
            .from('pagos')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;

        return new Pago(data);
    }

    /** Solicita el procesamiento del pago a la Edge Function procesar-pago. */
    static async procesarPago(datos) {
        const { data, error } = await supabase.functions.invoke(
            'procesar-pago',
            { body: datos }
        );

        if (error) throw error;

        return data;
    }

    /** Consulta el registro actual del pago. */
    static async consultarEstado(pagoId) {
        const pago = await this.obtenerPago(pagoId);

        return pago;
    }
}
