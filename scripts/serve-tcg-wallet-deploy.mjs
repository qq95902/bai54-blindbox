import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const root=process.cwd();
const host='127.0.0.1';
const port=4173;
const deploymentPath=path.join(root,'deployments','bai-tcg-bsc-testnet-v2.json');
const planPath=path.join(root,'deployments','tcg-wallet-plan.json');
const envPath=path.join(root,'.env.tcg-testnet');
const execFileAsync=promisify(execFile);
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.css':'text/css; charset=utf-8'};
const assets=new Map([
  ['/deploy-wallet.html',path.join(root,'deploy-wallet.html')],
  ['/deployments/tcg-wallet-plan.json',path.join(root,'deployments','tcg-wallet-plan.json')],
  ['/node_modules/ethers/dist/ethers.umd.min.js',path.join(root,'node_modules','ethers','dist','ethers.umd.min.js')],
  ...['BAITestQuoteToken','BAITCGCards','BAITCGRewardsVault','BAITCGToken','BAITCGMarketplace','BAITCGPackNFT','BAITCGPackSale'].map((name)=>[`/artifacts/tcg/${name}.json`,path.join(root,'artifacts','tcg',`${name}.json`)])
]);

function localOrigin(req){
  let origin;try{origin=new URL(req.headers.origin||'');}catch{return false;}
  return origin.protocol==='http:'&&['127.0.0.1:4173','localhost:4173'].includes(origin.host);
}
function saveEnvValue(key,value){
  let content=fs.readFileSync(envPath,'utf8');
  const line=new RegExp(`^${key}=.*$`,'m');
  if(line.test(content))content=content.replace(line,`${key}=${value}`);else content+=`\n${key}=${value}\n`;
  fs.writeFileSync(envPath,content);
}

const server=http.createServer((req,res)=>{
  const url=new URL(req.url||'/',`http://${host}:${port}`);
  if(req.method==='GET'&&url.pathname==='/'){
    res.writeHead(302,{Location:'/deploy-wallet.html'});res.end();return;
  }
  if(req.method==='GET'&&url.pathname==='/deployments/bai-tcg-bsc-testnet-v2.json'){
    if(!fs.existsSync(deploymentPath)){res.writeHead(404,{'content-type':'text/plain; charset=utf-8'});res.end('No deployment record yet.');return;}
    res.writeHead(200,{'content-type':'application/json; charset=utf-8','cache-control':'no-store'});fs.createReadStream(deploymentPath).pipe(res);return;
  }
  if(req.method==='POST'&&url.pathname==='/__save-deployment'){
    if(!localOrigin(req)){
      res.writeHead(403);res.end('Only the local deploy page can save the record.');return;
    }
    let body='';req.on('data',(chunk)=>{body+=chunk;if(body.length>2_000_000){req.destroy();}});
    req.on('end',()=>{
      try{
        const record=JSON.parse(body);
        if(!record||record.params?.chainId!==97||record.params?.network!=='BNB Smart Chain Testnet'||!record.contracts||!record.transactions){throw new Error('Invalid testnet deployment record.');}
        fs.mkdirSync(path.dirname(deploymentPath),{recursive:true});fs.writeFileSync(deploymentPath,`${JSON.stringify(record,null,2)}\n`);
        res.writeHead(200,{'content-type':'application/json; charset=utf-8','cache-control':'no-store'});res.end(JSON.stringify({saved:true,path:'deployments/bai-tcg-bsc-testnet-v2.json'}));
      }catch(error){res.writeHead(400,{'content-type':'text/plain; charset=utf-8'});res.end(error.message);}
    });return;
  }
  if(req.method==='POST'&&url.pathname==='/__save-setup'){
    if(!localOrigin(req)){res.writeHead(403);res.end('Only the local deploy page can save testnet setup.');return;}
    let body='';req.on('data',(chunk)=>{body+=chunk;if(body.length>4096){req.destroy();}});
    req.on('end',async()=>{
      try{
        const setup=JSON.parse(body);
        if(!/^0x[0-9a-fA-F]{40}$/.test(setup.usdt||''))throw new Error('Invalid test quote-token address.');
        if(setup.subscriptionId!==undefined&&setup.subscriptionId!==null&&(!/^\d{1,78}$/.test(String(setup.subscriptionId))||BigInt(setup.subscriptionId)<=0n))throw new Error('Invalid VRF subscription ID.');
        if(!fs.existsSync(envPath))throw new Error('Missing .env.tcg-testnet.');
        saveEnvValue('BSC_USDT_ADDRESS',setup.usdt);
        if(setup.subscriptionId)saveEnvValue('CHAINLINK_VRF_SUBSCRIPTION_ID',String(setup.subscriptionId));
        const plan=JSON.parse(fs.readFileSync(planPath,'utf8'));
        if(setup.subscriptionId){
          plan.params.vrfSubscriptionId=String(setup.subscriptionId);
          plan.needsVrfSubscription=false;
          plan.display={...plan.display,vrfOwner:plan.params.deployer||'',vrfNativeBalance:plan.display?.vrfNativeBalance||'0.0'};
        }
        plan.params.usdt=setup.usdt;
        plan.needsTestQuote=false;
        fs.writeFileSync(planPath,`${JSON.stringify(plan,null,2)}\n`);
        res.writeHead(200,{'content-type':'application/json; charset=utf-8','cache-control':'no-store'});res.end(JSON.stringify({saved:true,hasSubscription:Boolean(setup.subscriptionId)}));
      }catch(error){res.writeHead(400,{'content-type':'text/plain; charset=utf-8'});res.end(error.stderr||error.message);}
    });return;
  }
  const file=assets.get(url.pathname);
  if(req.method==='GET'&&file&&fs.existsSync(file)){
    res.writeHead(200,{'content-type':mime[path.extname(file)]||'application/octet-stream','cache-control':'no-store','x-content-type-options':'nosniff'});fs.createReadStream(file).pipe(res);return;
  }
  res.writeHead(404,{'content-type':'text/plain; charset=utf-8'});res.end('Not found.');
});
server.listen(port,host,()=>process.stdout.write(`BAI TCG wallet deploy page: http://${host}:${port}/\nPress Ctrl+C to stop.\n`));
