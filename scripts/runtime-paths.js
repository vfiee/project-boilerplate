// Lightweight zero-dependency runtime path-alias resolver for compiled dist-svc/
const Module = require("module")
const path = require("path")

const root = __dirname
const aliases = {
	"package.json": path.join(root, "..", "package.json"),
	"@boilerplate/common": path.join(root, "packages/common/src"),
	"@boilerplate/contracts": path.join(root, "packages/contracts/src"),
	"@boilerplate/database": path.join(root, "packages/database/src"),
	"@boilerplate/nest-kit": path.join(root, "packages/nest-kit/src"),
	"@app/": path.join(root, "apps/identity-service/src") + path.sep,
	"src/": path.join(root, "apps/identity-service/src") + path.sep
}

const originalResolve = Module._resolveFilename
Module._resolveFilename = function (request, parent, isMain, options) {
	if (Object.prototype.hasOwnProperty.call(aliases, request)) {
		return originalResolve.call(this, aliases[request], parent, isMain, options)
	}
	for (const [prefix, target] of Object.entries(aliases)) {
		if (prefix.endsWith("/") && request.startsWith(prefix)) {
			return originalResolve.call(
				this,
				target + request.slice(prefix.length),
				parent,
				isMain,
				options
			)
		}
	}
	return originalResolve.call(this, request, parent, isMain, options)
}
