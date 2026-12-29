import {cpSync,mkdirSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('..',import.meta.url));
const staging = resolve(root,'.beta');
const output = join(staging,'out');
const api = resolve(root,'app/api');
const basePath = process.env.BETA_BASE_PATH ?? '';
if (!/^(?:\/[\w.-]+)*$/.test(basePath) || basePath.split('/').some(part => part === '.' || part === '..')) {
  throw Error('BETA_BASE_PATH must be empty or a URL path such as /proplens.');
}
mkdirSync(staging,{recursive:true});
for (const directory of ['app','components','lib']) {
  cpSync(resolve(root,directory),join(staging,directory),{
    recursive:true,
    filter: source => resolve(source) !== api && resolve(source) !== resolve(root,'lib/db.ts')
  });
}
cpSync(resolve(root,'tsconfig.json'),join(staging,'tsconfig.json'));
writeFileSync(join(staging,'next.config.mjs'),
  'export default '+JSON.stringify({output:'export',basePath,trailingSlash:true,devIndicators:false})+';\n');
const run=spawnSync(process.execPath,[resolve(root,'node_modules/next/dist/bin/next'),'build','--webpack'],{
  cwd:staging,stdio:'inherit',env:{...process.env,NEXT_PUBLIC_PUBLIC_BETA:'1',NEXT_TELEMETRY_DISABLED:'1'}
});
if(run.error)throw run.error;
if(run.status!==0)process.exit(run.status??1);
writeFileSync(join(output,'.nojekyll'),'');
console.log('Static public beta is in '+output);
