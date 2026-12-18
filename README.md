# Error Worker

Web Worker for the providing error code source maps and frames in LVCE Editor.

## Bundled dependencies

The published worker inlines third-party npm packages such as @babel/parser and ky, so dependency scanners cannot see them in `package.json`. `npm run build` writes a CycloneDX SBOM of every bundled package to `dist/bundled-dependencies.cdx.json` in the published package, and the weekly `audit` workflow scans it with [osv-scanner](https://github.com/google/osv-scanner).

## Contributing

```sh
git clone git@github.com:lvce-editor/error-worker.git &&
cd error-worker &&
npm ci &&
npm test
```
