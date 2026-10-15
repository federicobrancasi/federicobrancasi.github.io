import { defineConfig, loadEnv, searchForWorkspaceRoot, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import { existsSync, readdirSync, rmSync } from "fs";
import path from "path";
import { componentTagger } from "lovable-tagger";

// lovable-tagger stamps data-lov-* props on JSX elements. React Three Fiber reads dashed props as nested
// object paths (data-lov-id -> object.data.lov.id) and crashes, so the 3D badge components are left untagged.
function componentTaggerOutside3D(): Plugin {
  const tagger = componentTagger();
  const tag = tagger.transform;
  return {
    ...tagger,
    transform(code, id, options) {
      if (id.includes("/src/components/badges/") || typeof tag !== "function") {
        return null;
      }
      return tag.call(this, code, id, options);
    },
  };
}

// The films page's trailer files (gigabytes, never committed) may sit in public/trailers, and Vite copies public/
// into every build. They're taken out again: the site streams them from VITE_TRAILER_BASE instead.
function leaveTrailersOut(): Plugin {
  return {
    name: "leave-trailers-out",
    apply: "build",
    writeBundle(options) {
      const trailers = path.resolve(options.dir ?? "dist", "trailers");
      if (!existsSync(trailers)) {
        return;
      }
      for (const name of readdirSync(trailers)) {
        if (name.endsWith(".mp4")) {
          rmSync(path.join(trailers, name), { force: true });
        }
      }
    },
  };
}

// In development the trailers can be played from a folder outside the project, such as another checkout's
// public/trailers: VITE_TRAILER_BASE=/@fs/<folder>/ in .env.development.local, which Vite then has to allow.
function trailerFolderAccess(mode: string) {
  const base = loadEnv(mode, process.cwd()).VITE_TRAILER_BASE ?? "";
  if (!base.startsWith("/@fs/")) {
    return undefined;
  }
  return { allow: [searchForWorkspaceRoot(process.cwd()), base.slice("/@fs".length)] };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  base: '/',
  server: {
    host: "::",
    port: 8080,
    fs: trailerFolderAccess(mode),
  },
  preview: {
    port: 4173,
    strictPort: true,
  },
  build: {
    rollupOptions: {
      output: {
        // three.js, shared by the badges and films pages, gets a chunk of its own name rather than that of a module
        // that happens to share it.
        manualChunks: { three: ['three'] },
      },
    },
  },
  plugins: [
    react(),
    mode === 'development' &&
    componentTaggerOutside3D(),
    // SPA fallback plugin for development
    {
      name: 'spa-fallback',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (req.url && !req.url.includes('.') && !req.url.includes('/@') && req.method === 'GET') {
            req.url = '/';
          }
          next();
        });
      },
    },
    leaveTrailersOut(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
