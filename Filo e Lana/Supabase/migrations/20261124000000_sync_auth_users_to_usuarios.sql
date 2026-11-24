-- Crea un registro público para cada usuario registrado en Supabase Auth.
-- Requiere public.usuarios con id UUID único y columnas nombre y apellido.
create function public.crear_usuario_desde_auth()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
    nombre_completo text;
    nombre text;
    apellido text;
begin
    nombre_completo := coalesce(
        nullif(btrim(new.raw_user_meta_data ->> 'nombre_completo'), ''),
        nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''),
        'Cliente'
    );
    nombre := coalesce(nullif(split_part(nombre_completo, ' ', 1), ''), 'Cliente');
    apellido := nullif(btrim(substr(nombre_completo, length(nombre) + 1)), '');

    insert into public.usuarios (id, nombre, apellido)
    values (new.id, nombre, apellido)
    on conflict (id) do nothing;

    return new;
end;
$$;

revoke all on function public.crear_usuario_desde_auth() from public;

create trigger on_auth_user_created_create_usuario
    after insert on auth.users
    for each row
    execute function public.crear_usuario_desde_auth();

-- Completa usuarios que ya existían en Auth antes de instalar el trigger.
with usuarios_auth as (
    select
        id,
        coalesce(
            nullif(btrim(raw_user_meta_data ->> 'nombre_completo'), ''),
            nullif(btrim(raw_user_meta_data ->> 'full_name'), ''),
            'Cliente'
        ) as nombre_completo
    from auth.users
)
insert into public.usuarios (id, nombre, apellido)
select
    id,
    coalesce(nullif(split_part(nombre_completo, ' ', 1), ''), 'Cliente'),
    nullif(
        btrim(substr(nombre_completo, length(split_part(nombre_completo, ' ', 1)) + 1)),
        ''
    )
from usuarios_auth
on conflict (id) do nothing;
