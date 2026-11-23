
import { supabase } from '../config/supabase.js';
import { Pago } from '../entities/Pago.js';

export class PagoService {

    // Obtener pagos de un pedido
    static async obtenerPagosPorPedido(pedidoId) {
        const { data, error } = await supabase
            .from('pagos')
            .select('*')
            .eq('pedido_id', pedidoId)
            .order('creado_en', { ascending: false });

        if (error) throw error;

        return data.map(p => new Pago(p));
    }

    // Obtener un pago
    static async obtenerPago(id) {
        const { data, error } = await supabase
            .from('pagos')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;

        return new Pago(data);
    }

    // Iniciar proceso de pago mediante Edge Function
    static async procesarPago(datos) {
        const { data, error } = await supabase.functions.invoke(
            'procesar-pago',
            { body: datos }
        );

        if (error) throw error;

        return data;
    }

    // Consultar estado del pago
    static async consultarEstado(pagoId) {
        const pago = await this.obtenerPago(pagoId);

        return pago;
    }
}
