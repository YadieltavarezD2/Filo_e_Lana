-- Guarda solo clientes en public.usuarios; las cuentas de personal se gestionan
-- por separado en public.perfiles desde el panel.
create or replace function public.crear_usuario_desde_auth()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
    nombre text;
    apellido text;
    telefono text;
    provincia text;
    municipio text;
    sector text;
    calle text;
    numero_casa text;
    referencia text;
begin
    if coalesce(new.raw_user_meta_data ->> 'tipo_usuario', '') <> 'cliente' then
        return new;
    end if;

    nombre := nullif(btrim(new.raw_user_meta_data ->> 'nombre'), '');
    apellido := nullif(btrim(new.raw_user_meta_data ->> 'apellido'), '');
    telefono := nullif(btrim(new.raw_user_meta_data ->> 'telefono'), '');
    provincia := nullif(btrim(new.raw_user_meta_data ->> 'provincia'), '');
    municipio := nullif(btrim(new.raw_user_meta_data ->> 'municipio'), '');
    sector := nullif(btrim(new.raw_user_meta_data ->> 'sector'), '');
    calle := nullif(btrim(new.raw_user_meta_data ->> 'calle'), '');
    numero_casa := nullif(btrim(new.raw_user_meta_data ->> 'numero_casa'), '');
    referencia := nullif(btrim(new.raw_user_meta_data ->> 'referencia'), '');

    if nombre is null
        or apellido is null
        or telefono is null
        or provincia is null
        or municipio is null
        or sector is null
        or calle is null
        or numero_casa is null then
        raise exception 'Para crear una cuenta de cliente debes completar tus datos personales y la dirección de envío.';
    end if;

    insert into public.usuarios (
        id,
        nombre,
        apellido,
        telefono,
        provincia,
        municipio,
        sector,
        calle,
        numero_casa,
        referencia
    )
    values (
        new.id,
        nombre,
        apellido,
        telefono,
        provincia,
        municipio,
        sector,
        calle,
        numero_casa,
        referencia
    )
    on conflict (id) do nothing;

    return new;
end;
$$;
