
import { supabase } from '../config/supabase.js';
import { Pedido } from '../entities/Pedido.js';

/** Consulta y modifica pedidos; las filas visibles dependen de las políticas RLS de Supabase. */
export class PedidoService {

    /** Lista los pedidos que la sesión actual tiene permiso para consultar. */
    static async obtenerMisPedidos() {
        const { data, error } = await supabase
            .from('pedidos')
            .select('*')
            .order('fecha_pedido', { ascending: false });

        if (error) throw error;

        return data.map(p => new Pedido(p));
    }

    /** Obtiene un pedido con sus detalles y pagos asociados. */
    static async obtenerPedido(id) {
        const { data, error } = await supabase
            .from('pedidos')
            .select('*, detalle_pedidos(*), pagos(*)')
            .eq('id', id)
            .single();

        if (error) throw error;

        return new Pedido(data);
    }

    /** Busca un pedido mediante el código visible para el cliente. */
    static async obtenerPorCodigo(codigo) {
        const { data, error } = await supabase
            .from('pedidos')
            .select('*')
            .eq('codigo_pedido', codigo)
            .single();

        if (error) throw error;

        return new Pedido(data);
    }

    /** Solicita la creación del pedido a la Edge Function crear-pedido. */
    static async crearPedido(datos) {
        const { data, error } = await supabase.functions.invoke(
            'crear-pedido',
            { body: datos }
        );

        if (error) throw error;

        return data;
    }

    /** Cambia el estado si pertenece a la lista permitida por la aplicación. */
    static async actualizarEstado(id, estado) {
        const estadosPermitidos = [
            'PENDIENTE',
            'CONFIRMADO',
            'EN_PREPARACION',
            'LISTO_PARA_RETIRAR',
            'ENVIADO',
            'ENTREGADO',
            'CANCELADO'
        ];

        if (!estadosPermitidos.includes(estado)) {
            throw new Error('Estado de pedido no válido.');
        }

        const { data, error } = await supabase
            .from('pedidos')
            .update({
                estado,
                actualizado_en: new Date().toISOString()
            })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;

        return new Pedido(data);
    }
}
