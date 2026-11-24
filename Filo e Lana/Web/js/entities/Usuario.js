
/** Representa los datos de la tabla pública de usuarios; no sustituye la identidad de Supabase Auth. */
export class Usuario {
    constructor(datos = {}) {
        this.id = datos.id ?? null;

        this.nombre = datos.nombre ?? "";
        this.apellido = datos.apellido ?? null;
        this.telefono = datos.telefono ?? null;

        this.provincia = datos.provincia ?? null;
        this.municipio = datos.municipio ?? null;
        this.sector = datos.sector ?? null;
        this.calle = datos.calle ?? null;
        this.numeroCasa = datos.numero_casa ?? null;
        this.referencia = datos.referencia ?? null;

        this.estado = datos.estado ?? true;

        this.creadoEn = datos.creado_en ?? null;
        this.actualizadoEn = datos.actualizado_en ?? null;
    }
}
