const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const types = {html:"text/html; charset=utf-8", js:"text/javascript; charset=utf-8", css:"text/css; charset=utf-8", txt:"text/plain; charset=utf-8",mp3:"audio/mpeg", webp:"image/webp", gif:"image/gif", jpg:"image/jpeg", png:"image/png", woff2:"font/woff2"};
http.createServer((req,res)=>{
  const fail = code => { res.writeHead(code); res.end(); };
  if (!["GET","HEAD"].includes(req.method)) return fail(405);
  let target;
  try {target = decodeURIComponent(new URL(req.url, "http://127.0.0.1").pathname).slice(1) || "index.html";} catch { return fail(400); }
  if (!/^(?:(?:draw|final|fonts|forum|holiday|ink|july|media|night|panels|score|traces|welcome)\/[\w.\-\/]+|index\.html|town\.(?:js|css))$/.test(target) || target.includes('..')) return fail(404);
  const file = path.join(root,target);
  fs.stat(file,(err,st)=>{
    if(err || !st.isFile()) return fail(404);
    const contentType=types[path.extname(file).slice(1)] || "application/octet-stream";
    let start=0, end=st.size-1, status=200;
    const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||"");
    if (range) {
      start=Number(range[1]); end=range[2]? Math.min(end,Number(range[2])):end;
      if(start>end) return fail(416);
      status=206;
      res.setHeader("Content-Range","bytes "+start+"-"+end+"/"+st.size);
    }
    res.writeHead(status,{"Content-Type":contentType,"Content-Length":end-start+1,"Accept-Ranges":"bytes","Cache-Control":"no-cache"});
    if(req.method==="HEAD") return res.end();
    fs.createReadStream(file,{start,end}).on('error',()=>res.destroy()).pipe(res);
  });
}).on('error',async err=>{
  if(err.code==="EADDRINUSE"){
    try {
      const response=await fetch("http://127.0.0.1:4173/",{redirect:"error",signal:AbortSignal.timeout(2000)});
      if(response.ok && (await response.text()).includes("<title>猫铃镇 - 纸风车儿童网</title>")){
        console.log("Catbell is already running at http://127.0.0.1:4173/");
        return;
      }
    }catch{}
  }
  console.error(err.message);
  process.exitCode=1;
}).listen(4173,"127.0.0.1",()=>console.log("http://127.0.0.1:4173/"));
