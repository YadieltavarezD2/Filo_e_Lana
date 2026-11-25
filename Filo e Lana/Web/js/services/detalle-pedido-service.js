
import { supabase } from '../config/supabase.js';
import { DetallePedido } from '../entities/DetallePedido.js';

export class DetallePedidoService {

    // Obtener detalles de un pedido
    static async obtenerDetalles(pedidoId) {
        const { data, error } = await supabase
            .from('detalle_pedidos')
            .select('*')
            .eq('pedido_id', pedidoId);

        if (error) throw error;

        return data.map(d => new DetallePedido(d));
    }

    // Obtener un detalle específico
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


