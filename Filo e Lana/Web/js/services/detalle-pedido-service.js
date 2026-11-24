
import { supabase } from '../config/supabase.js';
import { DetallePedido } from '../entities/DetallePedido.js';

/** Consulta las líneas de producto que pertenecen a los pedidos. */
export class DetallePedidoService {

    /** Lista todas las líneas asociadas a un pedido. */
    static async obtenerDetalles(pedidoId) {
        const { data, error } = await supabase
            .from('detalle_pedidos')
            .select('*')
            .eq('pedido_id', pedidoId);

        if (error) throw error;

        return data.map(d => new DetallePedido(d));
    }

    /** Obtiene una línea de pedido por su identificador. */
    static async obtenerDetalle(id) {
        const { data, error } = await supabase
            .from('detalle_pedidos')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;

        return new DetallePedido(data);
    }
}
