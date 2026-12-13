const path = require("node:path");
const { merge } = require("webpack-merge");
const common = require("./common.js");

// @ts-ignore
module.exports = merge(common, {
  mode: "development",
  devServer: {
    port: 9000,
    watchFiles: ["./src/**/*.html", "./src/**/*.css"],
    setupMiddlewares: (middlewares, devServer) => {
      // Serve the 404 page for unknown routes, as Cloudflare Pages does in production.
      middlewares.push({
        name: "not-found-page",
        middleware: (req, res, next) => {
          if (req.method !== "GET" && req.method !== "HEAD") {
            return next();
          }

          const { outputFileSystem } = devServer.middleware.context;
          const notFoundPagePath = path.join(devServer.compiler.options.output.path, "404.html");

          outputFileSystem.readFile(notFoundPagePath, (error, content) => {
            if (error) {
              return next();
            }
            res.status(404).type("html").send(content);
          });
        },
      });

      return middlewares;
    },
  },
  devtool: "eval-source-map",
});
