export type Matrix=number[][];
type GraphEdge={source:string;target:string;directed?:boolean};
const edgeIsDirected=(edge:{directed?:boolean},defaultDirected:boolean)=>edge.directed??defaultDirected;
function assertGraphNodes(nodes:string[],edges:GraphEdge[]){if(new Set(nodes).size!==nodes.length)throw Error('Node IDs must be unique');const known=new Set(nodes);for(const e of edges)if(!known.has(e.source)||!known.has(e.target))throw Error(`Relationship references unknown node: ${!known.has(e.source)?e.source:e.target}`)}
export function adjacency(nodes:string[],edges:{source:string;target:string;weight?:number;directed?:boolean}[],weighted=false,directed=false):Matrix {if(new Set(nodes).size!==nodes.length)throw Error('Node IDs must be unique');const ix=new Map(nodes.map((n,i)=>[n,i] as const)),m=nodes.map(()=>nodes.map(()=>0)); for(const e of edges){const i=ix.get(e.source),j=ix.get(e.target);if(i===undefined||j===undefined)throw Error(`Relationship references unknown node: ${i===undefined?e.source:e.target}`);if(e.weight!==undefined&&(!Number.isFinite(e.weight)||e.weight<0))throw Error('Relationship weights must be finite and nonnegative');const v=weighted?(e.weight??1):1;m[i][j]=weighted?m[i][j]+v:1;if(!edgeIsDirected(e,directed)&&i!==j){m[j][i]=weighted?m[j][i]+v:1}}return m}
export function multiply(a:Matrix,b:Matrix):Matrix {if(!a.length||!b.length||a.some(r=>r.length!==a[0].length)||b.some(r=>r.length!==b[0].length)||a[0].length!==b.length)throw Error('Incompatible matrix dimensions');if([...a.flat(),...b.flat()].some(v=>!Number.isFinite(v)))throw Error('Matrix values must be finite');return a.map(row=>b[0].map((_,j)=>row.reduce((s,x,k)=>s+x*b[k][j],0)))}
export function identity(n:number):Matrix{if(!Number.isInteger(n)||n<0)throw Error('Identity size must be a nonnegative integer');return Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===j?1:0))}
export function power(a:Matrix,k:number):Matrix {if(!a.length||a.some(r=>r.length!==a.length))throw Error('Matrix powers require a nonempty square matrix');if(!Number.isInteger(k)||k<0||k>8)throw Error('Exponent must be an integer from 0 to 8');let out=identity(a.length),base=a,exponent=k;while(exponent){if(exponent%2===1)out=multiply(out,base);exponent=Math.floor(exponent/2);if(exponent)base=multiply(base,base)}return out}
export function degree(m:Matrix){return m.map(r=>r.reduce((a,b)=>a+b,0))}
export function shortestPath(nodes:string[],edges:GraphEdge[],start:string,end:string,directed=false){assertGraphNodes(nodes,edges);if(!nodes.includes(start)||!nodes.includes(end))return null;const q:[string,string[]][]=[[start,[start]]],seen=new Set([start]),g=new Map(nodes.map(n=>[n,[] as string[]]));for(const e of edges){g.get(e.source)?.push(e.target);if(!edgeIsDirected(e,directed))g.get(e.target)?.push(e.source)}while(q.length){const [n,p]=q.shift()!;if(n===end)return p;for(const x of g.get(n)??[])if(!seen.has(x)){seen.add(x);q.push([x,[...p,x]])}}return null}
export function components(nodes:string[],edges:{source:string;target:string}[]){assertGraphNodes(nodes,edges);const unseen=new Set(nodes),out:string[][]=[];while(unseen.size){const root=unseen.values().next().value as string,stack=[root],part:string[]=[];unseen.delete(root);while(stack.length){const n=stack.pop()!;part.push(n);for(const e of edges){const x=e.source===n?e.target:e.target===n?e.source:null;if(x&&unseen.delete(x))stack.push(x)}}out.push(part)}return out}
export function rank(input:Matrix){if(input.some(r=>r.length!==(input[0]?.length??0))||input.flat().some(v=>!Number.isFinite(v)))throw Error('Rank requires a finite rectangular matrix');const a=input.map(r=>[...r]);let row=0;for(let col=0;col<(a[0]?.length??0)&&row<a.length;col++){let p=row;for(let r=row+1;r<a.length;r++)if(Math.abs(a[r][col])>Math.abs(a[p][col]))p=r;if(Math.abs(a[p][col])<1e-10)continue;[a[p],a[row]]=[a[row],a[p]];const d=a[row][col];for(let c=col;c<a[row].length;c++)a[row][c]/=d;for(let r=0;r<a.length;r++)if(r!==row){const f=a[r][col];for(let c=col;c<a[r].length;c++)a[r][c]-=f*a[row][c]}row++}return row}

export type EliminationResult={matrix:Matrix;pivots:number[];rank:number};
export function gaussianElimination(input:Matrix,tolerance=1e-10):EliminationResult{
 if(!input.length||input.some(r=>r.length!==input[0].length))throw Error('Matrix must be nonempty and rectangular');
 if(input.some(r=>r.some(v=>!Number.isFinite(v)))||!Number.isFinite(tolerance)||tolerance<=0)throw Error('Matrix values and tolerance must be finite');
 const a=input.map(r=>[...r]),pivots:number[]=[];let row=0;
 for(let col=0;col<a[0].length&&row<a.length;col++){
  let p=row;for(let r=row+1;r<a.length;r++)if(Math.abs(a[r][col])>Math.abs(a[p][col]))p=r;
  if(Math.abs(a[p][col])<1e-10)continue;[a[row],a[p]]=[a[p],a[row]];
  const pivot=a[row][col];for(let c=col;c<a[row].length;c++)a[row][c]/=pivot;
  for(let r=0;r<a.length;r++)if(r!==row){const f=a[r][col];for(let c=col;c<a[r].length;c++)a[r][c]-=f*a[row][c]}
  pivots.push(col);row++;
 }
 return {matrix:a,pivots,rank:pivots.length};
}
export function inverse(input:Matrix):Matrix{
 const n=input.length;if(!n||input.some(r=>r.length!==n))throw Error('Inverse requires a nonempty square matrix');
 if(input.some(r=>r.some(v=>!Number.isFinite(v))))throw Error('Matrix values must be finite');
 const a=input.map((r,i)=>[...r,...r.map((_,j)=>i===j?1:0)]);
 for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(a[r][c])>Math.abs(a[p][c]))p=r;if(Math.abs(a[p][c])<1e-10)throw Error('Matrix is singular and has no inverse');[a[c],a[p]]=[a[p],a[c]];const d=a[c][c];for(let j=0;j<2*n;j++)a[c][j]/=d;for(let r=0;r<n;r++)if(r!==c){const f=a[r][c];for(let j=0;j<2*n;j++)a[r][j]-=f*a[c][j]}}
 return a.map(r=>r.slice(n));
}
export type LinearSystemResult={kind:'unique';solution:number[];freeVariables:number[]}|{kind:'infinite';particular:number[];freeVariables:number[]}|{kind:'inconsistent';freeVariables:number[]};
export function classifyLinearSystem(coefficients:Matrix,constants:number[],tolerance=1e-10):LinearSystemResult{
 if(coefficients.length!==constants.length||!coefficients.length||coefficients.some(r=>r.length!==coefficients[0].length))throw Error('System dimensions are invalid');
 if(constants.some(v=>!Number.isFinite(v)))throw Error('System constants must be finite');const n=coefficients[0].length,augmented=coefficients.map((r,i)=>[...r,constants[i]]),reduced=gaussianElimination(augmented,tolerance),coefficientRank=rank(coefficients),inconsistent=reduced.matrix.some(r=>r.slice(0,n).every(v=>Math.abs(v)<=tolerance)&&Math.abs(r[n])>tolerance);
 const pivots=reduced.pivots.filter(c=>c<n),free=Array.from({length:n},(_,i)=>i).filter(i=>!pivots.includes(i)),values=Array(n).fill(0);for(let row=0;row<reduced.pivots.length;row++){const col=reduced.pivots[row];if(col<n)values[col]=reduced.matrix[row][n]}
 if(inconsistent)return {kind:'inconsistent',freeVariables:free};if(coefficientRank<n)return {kind:'infinite',particular:values,freeVariables:free};return {kind:'unique',solution:values,freeVariables:[]};
}
export function solveLinearSystem(coefficients:Matrix,constants:number[]):number[]{const result=classifyLinearSystem(coefficients,constants);if(result.kind==='inconsistent')throw Error('System is inconsistent');if(result.kind==='infinite')throw Error('System has infinitely many solutions');return result.solution}
export type CentralityResult={scores:number[];eigenvalue:number;iterations:number;converged:boolean;residual:number};
export function eigenvectorCentrality(m:Matrix,tolerance=1e-9,maxIterations=500):CentralityResult{
 const n=m.length;if(!n||m.some(r=>r.length!==n))throw Error('Centrality requires a nonempty square matrix');
 if(!Number.isFinite(tolerance)||tolerance<=0||!Number.isInteger(maxIterations)||maxIterations<1)throw Error('Centrality tolerance and iteration limit must be positive');
 if(m.some(r=>r.some(v=>!Number.isFinite(v)||v<0)))throw Error('Eigenvector centrality requires finite nonnegative weights');
 if(m.every(r=>r.every(v=>v===0)))return {scores:Array(n).fill(0),eigenvalue:0,iterations:0,converged:true,residual:0};
 let v=Array(n).fill(1/Math.sqrt(n)),residual=Infinity;
 for(let iteration=1;iteration<=maxIterations;iteration++){
  // A+I has the same eigenvectors but avoids period-two oscillation on bipartite graphs.
  const next=m.map((row,i)=>row.reduce((s,x,j)=>s+x*v[j],0)+v[i]),norm=Math.hypot(...next);
  if(norm<1e-14)return {scores:Array(n).fill(0),eigenvalue:0,iterations:iteration,converged:true,residual:0};
  const w=next.map(x=>x/norm);residual=Math.hypot(...w.map((x,i)=>x-v[i]));v=w;
  if(residual<tolerance){const av=m.map(row=>row.reduce((s,x,j)=>s+x*v[j],0)),lambda=v.reduce((s,x,i)=>s+x*av[i],0),trueResidual=Math.hypot(...av.map((x,i)=>x-lambda*v[i]));return {scores:v,eigenvalue:lambda,iterations:iteration,converged:true,residual:trueResidual}}
 }
 const av=m.map(row=>row.reduce((s,x,j)=>s+x*v[j],0)),lambda=v.reduce((s,x,i)=>s+x*av[i],0);return {scores:v,eigenvalue:lambda,iterations:maxIterations,converged:false,residual:Math.hypot(...av.map((x,i)=>x-lambda*v[i]))};
}
export function incomingEigenvectorCentrality(m:Matrix,tolerance=1e-9,maxIterations=500):CentralityResult{return eigenvectorCentrality(transpose(m),tolerance,maxIterations)}
export function matrixDifference(before:Matrix,after:Matrix):Matrix{
 if(before.length!==after.length||before.some((r,i)=>r.length!==after[i].length))throw Error('Matrices must have matching dimensions');
 if([...before.flat(),...after.flat()].some(v=>!Number.isFinite(v)))throw Error('Matrix values must be finite');
 return before.map((r,i)=>r.map((v,j)=>after[i][j]-v));
}
export function transpose(m:Matrix):Matrix{return m.length?m[0].map((_,j)=>m.map(r=>r[j])):[]}
export function reachabilityMatrix(m:Matrix,includeSelf=true):boolean[][]{
 if(m.some(r=>r.length!==m.length)||m.flat().some(v=>!Number.isFinite(v)))throw Error('Reachability requires a finite square matrix');const n=m.length,r=m.map(row=>row.map(v=>v!==0));
 if(includeSelf)for(let i=0;i<n;i++)r[i][i]=true;
 for(let k=0;k<n;k++)for(let i=0;i<n;i++)if(r[i][k])for(let j=0;j<n;j++)r[i][j]=r[i][j]||r[k][j];return r;
}
export function strongComponents(nodes:string[],edges:GraphEdge[],defaultDirected=true):string[][]{
 assertGraphNodes(nodes,edges);
 const graph=new Map(nodes.map(n=>[n,[] as string[]])),reverse=new Map(nodes.map(n=>[n,[] as string[]]));
 for(const e of edges){graph.get(e.source)?.push(e.target);reverse.get(e.target)?.push(e.source);if(!edgeIsDirected(e,defaultDirected)&&e.source!==e.target){graph.get(e.target)?.push(e.source);reverse.get(e.source)?.push(e.target)}}
 const visited=new Set<string>(),order:string[]=[];const visit=(n:string)=>{visited.add(n);for(const x of graph.get(n)??[])if(!visited.has(x))visit(x);order.push(n)};
 for(const n of nodes)if(!visited.has(n))visit(n);visited.clear();const out:string[][]=[];
 const collect=(n:string,part:string[])=>{visited.add(n);part.push(n);for(const x of reverse.get(n)??[])if(!visited.has(x))collect(x,part)};
 for(const n of order.reverse())if(!visited.has(n)){const part:string[]=[];collect(n,part);out.push(part)}return out;
}
export function dijkstra(nodes:string[],edges:{source:string;target:string;cost?:number;directed?:boolean}[],start:string,end:string,directed=false):{path:string[];cost:number}|null{
 assertGraphNodes(nodes,edges);if(!nodes.includes(start)||!nodes.includes(end))return null;const dist=new Map(nodes.map(n=>[n,Infinity])),prev=new Map<string,string>(),done=new Set<string>(),adj=new Map(nodes.map(n=>[n,[] as {id:string;cost:number}[]]));
 for(const e of edges){const cost=e.cost;if(typeof cost!=='number'||!Number.isFinite(cost)||cost<0)throw Error('Dijkstra requires explicit finite nonnegative traversal costs');adj.get(e.source)?.push({id:e.target,cost});if(!edgeIsDirected(e,directed))adj.get(e.target)?.push({id:e.source,cost})}
 dist.set(start,0);while(done.size<nodes.length){let u:string|undefined,best=Infinity;for(const n of nodes)if(!done.has(n)&&(dist.get(n)??Infinity)<best){u=n;best=dist.get(n)!}if(u===undefined)break;if(u===end)break;done.add(u);for(const edge of adj.get(u)??[]){const alt=best+edge.cost;if(alt<(dist.get(edge.id)??Infinity)){dist.set(edge.id,alt);prev.set(edge.id,u)}}}
 const cost=dist.get(end)!;if(!Number.isFinite(cost))return null;const path=[end];while(path[0]!==start){const p=prev.get(path[0]);if(!p)return null;path.unshift(p)}return {path,cost};
}
export function degreeMetrics(m:Matrix,directed=false){if(m.some(r=>r.length!==m.length)||m.flat().some(v=>!Number.isFinite(v)))throw Error('Degree metrics require a finite square matrix');const outDegree=m.map(r=>r.filter(v=>v!==0).length),inDegree=m.map((_,j)=>m.reduce((s,r)=>s+(r[j]!==0?1:0),0)),outStrength=m.map(r=>r.reduce((s,v)=>s+v,0)),inStrength=m.map((_,j)=>m.reduce((s,r)=>s+r[j],0)),degree=outDegree.map((v,i)=>directed?v+inDegree[i]:v);return {degree,inDegree:directed?inDegree:undefined,outDegree:directed?outDegree:undefined,strength:directed?undefined:outStrength,inStrength:directed?inStrength:undefined,outStrength:directed?outStrength:undefined,averageDegree:degree.length?degree.reduce((a,b)=>a+b,0)/degree.length:0}}
export function determinant(input:Matrix):number{
 const n=input.length;if(!n||input.some(r=>r.length!==n)||input.flat().some(v=>!Number.isFinite(v)))throw Error('Determinant requires a finite nonempty square matrix');const a=input.map(r=>[...r]);let sign=1,det=1;
 for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(a[r][c])>Math.abs(a[p][c]))p=r;if(Math.abs(a[p][c])<1e-12)return 0;if(p!==c){[a[p],a[c]]=[a[c],a[p]];sign*=-1}const pivot=a[c][c];det*=pivot;for(let r=c+1;r<n;r++){const f=a[r][c]/pivot;for(let j=c+1;j<n;j++)a[r][j]-=f*a[c][j]}}
 return sign*det;
}
export function evidenceIncidence(evidenceIds:string[],suspectIds:string[],edges:{source:string;target:string;type?:string}[],signed=false):Matrix{
 const ei=new Map(evidenceIds.map((id,i)=>[id,i] as const)),si=new Map(suspectIds.map((id,i)=>[id,i] as const)),m=evidenceIds.map(()=>suspectIds.map(()=>0));
 for(const e of edges){let i=ei.get(e.source),j=si.get(e.target);if(i===undefined||j===undefined){i=ei.get(e.target);j=si.get(e.source)}if(i===undefined||j===undefined)continue;const val=signed&&e.type?.toLowerCase().includes('contradict')?-1:1;m[i][j]=val}
 return m;
}
export function componentWiseCentrality(nodes:string[],edges:{source:string;target:string;weight?:number;directed?:boolean}[],directed=false){
 const groups=components(nodes,edges),all=adjacency(nodes,edges,true,directed),index=new Map(nodes.map((id,i)=>[id,i] as const));
 return groups.map(ids=>{const ix=ids.map(id=>index.get(id)!),sub=ix.map(i=>ix.map(j=>all[i][j]));return {nodes:ids,...eigenvectorCentrality(sub)}});
}
export function strongComponentCentrality(nodes:string[],edges:{source:string;target:string;weight?:number;directed?:boolean}[],defaultDirected=true){
 const groups=strongComponents(nodes,edges,defaultDirected),all=adjacency(nodes,edges,true,defaultDirected),index=new Map(nodes.map((id,i)=>[id,i] as const));
 return groups.map(ids=>{const ix=ids.map(id=>index.get(id)!),sub=ix.map(i=>ix.map(j=>all[i][j]));return {nodes:ids,...eigenvectorCentrality(sub)}});
}
