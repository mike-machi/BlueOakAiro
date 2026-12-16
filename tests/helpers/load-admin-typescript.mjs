// Test-only in-memory TypeScript loader. No Vite server, generated files, browser, DB or sockets.
import ts from 'typescript';
import {readFileSync,existsSync} from 'node:fs';
import {resolve,dirname,sep} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url)),cache=new Map(),visiting=new Set();
async function moduleURL(file){
 if(cache.has(file))return cache.get(file);
 if(visiting.has(file))throw Error('Unexpected test module import cycle: '+file);
 if(!file.startsWith(resolve(root,'src')+sep)&&file!==resolve(root,'scripts/admin-readiness.test.ts'))throw Error('Test loader only accepts project src modules and the existing admin-readiness test.');
 visiting.add(file);
 const result=ts.transpileModule(readFileSync(file,'utf8'),{fileName:file,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,jsx:ts.JsxEmit.ReactJSX},reportDiagnostics:true});
 if(result.diagnostics?.some(d=>d.category===ts.DiagnosticCategory.Error))throw Error('TypeScript syntax error: '+file);
 let code=result.outputText;
 const ast=ts.createSourceFile(file+'.js',code,ts.ScriptTarget.ES2022,true,ts.ScriptKind.JS),changes=[];
 for(const statement of ast.statements){
  const spec=(ts.isImportDeclaration(statement)||ts.isExportDeclaration(statement))?statement.moduleSpecifier:null;
  if(!spec||!ts.isStringLiteral(spec))continue;
  if(spec.text.startsWith('node:'))continue;
  if(!spec.text.startsWith('.'))throw Error('Unexpected non-local dependency in pure test module: '+spec.text);
  const base=resolve(dirname(file),spec.text),dependency=[base,base+'.ts',base+'.tsx',base+'/index.ts'].find(p=>existsSync(p));
  if(!dependency)throw Error('Missing local module: '+spec.text);
  changes.push({start:spec.getStart(ast),end:spec.end,value:JSON.stringify(await moduleURL(dependency))});
 }
 for(const c of changes.sort((a,b)=>b.start-a.start))code=code.slice(0,c.start)+c.value+code.slice(c.end);
 const url='data:text/javascript;base64,'+Buffer.from(code+'\n//# sourceURL='+pathToFileURL(file).href+'\n').toString('base64');
 visiting.delete(file);cache.set(file,url);return url;
}
export async function loadAdminModule(name){return import(await moduleURL(resolve(root,name)));}
if(process.argv[2]==='--admin-readiness')await loadAdminModule('scripts/admin-readiness.test.ts');
