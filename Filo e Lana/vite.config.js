
import { defineConfig } from 'vite';
import { resolve, relative } from 'node:path';
import { cpSync, readdirSync } from 'node:fs';

const webRoot = resolve(process.cwd(), 'Web');

// Busca todos los archivos HTML dentro de una carpeta.
function buscarPaginas(carpeta) {
    const archivos = [];

    const elementos = readdirSync(carpeta, {
        withFileTypes: true
    });

    for (const elemento of elementos) {
        const rutaCompleta = resolve(carpeta, elemento.name);

        if (elemento.isDirectory()) {
            archivos.push(...buscarPaginas(rutaCompleta));
        } else if (elemento.isFile() && elemento.name.toLowerCase().endsWith('.html')) {
            archivos.push(rutaCompleta);
        }
    }

    return archivos;
}

// Página principal y todas las páginas de tienda y panel.
function obtenerEntradas() {
    const entradas = {
        index: resolve(webRoot, 'index.html')
    };

    const paginas = buscarPaginas(resolve(webRoot, 'pages'));

    for (const pagina of paginas) {
        const nombre = relative(webRoot, pagina)
            .replace(/\\/g, '/')
            .replace(/\.html$/i, '');

        entradas[nombre] = pagina;
    }

    return entradas;
}

export default defineConfig({
    root: webRoot,

    plugins: [{
        name: 'copy-classic-runtime-assets',
        apply: 'build',
        closeBundle() {
            const outputRoot = resolve(webRoot, 'dist');
            for (const directory of ['js', 'assets']) {
                cpSync(resolve(webRoot, directory), resolve(outputRoot, directory), {
                    recursive: true
                });
            }
        }
    }],

    build: {
        outDir: 'dist',
        emptyOutDir: true,

        rollupOptions: {
            input: obtenerEntradas()
        }
    }
});


