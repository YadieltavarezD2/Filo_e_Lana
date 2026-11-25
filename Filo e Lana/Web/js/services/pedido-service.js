
import { supabase } from '../config/supabase.js';
import { Pedido } from '../entities/Pedido.js';

export class PedidoService {

    // Obtener únicamente los pedidos del usuario autenticado
    static async obtenerMisPedidos() {
        const { data: { user }, error: authError } =
            await supabase.auth.getUser();

        if (authError) throw authError;
        if (!user) throw new Error('Debes iniciar sesión.');

        const { data, error } = await supabase
            .from('pedidos')
            .select('*')
            .eq('usuario_id', user.id)
            .order('fecha_pedido', { ascending: false });

        if (error) throw error;

        return data.map(p => new Pedido(p));
    }

    // Obtener pedido por ID
    static async obtenerPedido(id) {
        const { data, error } = await supabase
            .from('pedidos')
            .select('*, detalle_pedidos(*), pagos(*)')
            .eq('id', id)
            .single();

        if (error) throw error;

        return new Pedido(data);
    }

    // Buscar por código de pedido
    static async obtenerPorCodigo(codigo) {
        const { data, error } = await supabase
            .from('pedidos')
            .select('*')
            .eq('codigo_pedido', codigo)
            .single();

        if (error) throw error;

        return new Pedido(data);
    }

    // Crear pedido mediante Edge Function
    static async crearPedido(datos) {
        const { data, error } = await supabase.functions.invoke(
            'crear-pedido',
            { body: datos }
        );

        if (error) throw error;

        return data;
    }

    // Cambiar estado del pedido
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
