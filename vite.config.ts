import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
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

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  base: '/',
  server: {
    host: "::",
    port: 8080,
  },
  preview: {
    port: 4173,
    strictPort: true,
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
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
