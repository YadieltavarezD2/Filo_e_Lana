
export class Rol {
    constructor(datos = {}) {
        this.id = datos.id ?? null;
        this.nombre = datos.nombre ?? "";
        this.descripcion = datos.descripcion ?? null;
        this.estado = datos.estado ?? true;
    }
}
