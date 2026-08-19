/**
 * dsh-model-provider-badge — node half.
 *
 * Pure UI plugin. The empty `apply` exists so the package appears as a host
 * Loader entry (it is referenced by the web composition row). The browser
 * half ships via `exports["./client"]` and is discovered through the
 * package.json `dsh.client` declaration by the client-modules node half.
 */
export function apply() {}
