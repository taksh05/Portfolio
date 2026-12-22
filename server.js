const http = require("node:http"), fs = require("node:fs"), path = require("node:path");
const files = new Map([["/","index.html"],["/index.html","index.html"],["/styles.css","styles.css"],["/app.js","app.js"],["/casefiles.js","casefiles.js"],["/Taksh_Paneri_Product_Resume.pdf","Taksh_Paneri_Product_Resume.pdf"],["/assets/bfit-welcome.jpg","assets/bfit-welcome.jpg"]]);
const types={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8",".pdf":"application/pdf",".jpg":"image/jpeg"};
http.createServer((req,res)=>{
 const pathname=new URL(req.url,"http://localhost").pathname, file=files.get(pathname);
 if(!file){res.writeHead(404);res.end("Not found");return}
 const stream=fs.createReadStream(path.join(__dirname,file));
 stream.on("error",()=>{res.writeHead(500);res.end("Unable to read file")});
 stream.on("open",()=>{res.writeHead(200,{"Content-Type":types[path.extname(file)],"X-Content-Type-Options":"nosniff"});stream.pipe(res)});
}).listen(Number(process.env.PORT||3000),"127.0.0.1",()=>console.log("Portfolio: http://127.0.0.1:"+(process.env.PORT||3000)));

