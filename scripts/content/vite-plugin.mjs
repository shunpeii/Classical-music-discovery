import path from 'node:path';
import { buildCatalog } from './catalog.mjs';

export function contentPlugin() {
  return {
    name: 'prelude-content',
    apply: 'serve',
    configureServer(server) {
      const root = server.config.root;
      const contentRoot = path.resolve(root, 'content');
      let failure;
      let timer;
      function rebuild() {
        try {
          buildCatalog(root);
          failure = undefined;
          server.ws.send({ type: 'full-reload' });
        } catch (error) {
          failure = error;
          server.config.logger.error(error.message);
          server.ws.send({
            type: 'error',
            err: { message: error.message, stack: '', plugin: 'prelude-content' },
          });
        }
      }
      buildCatalog(root);
      server.middlewares.use((request, response, next) => {
        if (failure && request.url?.split('?')[0].includes('/data/master/')) {
          response.statusCode = 503;
          response.setHeader('Content-Type', 'text/plain; charset=utf-8');
          response.end(failure.message);
        } else next();
      });
      const onChange = (_event, file) => {
        const resolved = path.resolve(file);
        if (resolved !== contentRoot && !resolved.startsWith(contentRoot + path.sep)) return;
        clearTimeout(timer);
        timer = setTimeout(rebuild, 100);
      };
      server.watcher.add(contentRoot);
      server.watcher.on('all', onChange);
      server.httpServer?.once('close', () => {
        clearTimeout(timer);
        server.watcher.off('all', onChange);
      });
    },
  };
}
