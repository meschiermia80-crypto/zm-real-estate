const express = require("express");
const session = require("express-session");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;
const SESSION_SECRET = process.env.SESSION_SECRET || "dev-only-change-me";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "CHANGE_ME";

app.use(express.json({limit:"5mb"}));
app.use(express.urlencoded({extended:true}));
app.use(session({
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly:true, sameSite:"lax", secure: process.env.NODE_ENV === "production", maxAge: 1000*60*60*8 }
}));

const DATA_DIR = path.join(__dirname, "data");
const DB_FILE = path.join(DATA_DIR, "properties.json");
const REQUESTS_FILE = path.join(DATA_DIR, "visits.json");
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);
if (!fs.existsSync(DB_FILE)) fs.writeFileSync(DB_FILE, JSON.stringify([], null, 2));
if (!fs.existsSync(REQUESTS_FILE)) fs.writeFileSync(REQUESTS_FILE, JSON.stringify([], null, 2));

function read(file){ return JSON.parse(fs.readFileSync(file,"utf8")); }
function write(file,data){ fs.writeFileSync(file, JSON.stringify(data,null,2)); }
function admin(req,res,next){
  if(req.session.admin) return next();
  res.status(401).json({error:"unauthorized"});
}

app.use(express.static(path.join(__dirname,"public")));

app.post("/api/login",(req,res)=>{
  const password = String(req.body.password || "");
  if(!password || password !== ADMIN_PASSWORD) return res.status(401).json({error:"رمز عبور نادرست است."});
  req.session.admin = true;
  res.json({ok:true});
});
app.post("/api/logout",(req,res)=>req.session.destroy(()=>res.json({ok:true})));
app.get("/api/me",(req,res)=>res.json({admin:!!req.session.admin}));

app.get("/api/properties",(req,res)=>res.json(read(DB_FILE)));
app.post("/api/properties",admin,(req,res)=>{
  const p=req.body;
  if(!p.title || !p.type || !p.deal) return res.status(400).json({error:"عنوان، نوع ملک و نوع معامله الزامی است."});
  const items=read(DB_FILE);
  const item={id:Date.now(), createdAt:new Date().toISOString(), ...p};
  items.unshift(item); write(DB_FILE,items); res.json(item);
});
app.put("/api/properties/:id",admin,(req,res)=>{
  const id=Number(req.params.id), items=read(DB_FILE), i=items.findIndex(x=>x.id===id);
  if(i<0) return res.status(404).json({error:"ملک پیدا نشد."});
  items[i]={...items[i],...req.body,id}; write(DB_FILE,items); res.json(items[i]);
});
app.delete("/api/properties/:id",admin,(req,res)=>{
  const id=Number(req.params.id); write(DB_FILE,read(DB_FILE).filter(x=>x.id!==id)); res.json({ok:true});
});

app.post("/api/visits",(req,res)=>{
  const {propertyId,name,phone,message}=req.body;
  if(!name || !phone) return res.status(400).json({error:"نام و شماره تماس الزامی است."});
  const items=read(REQUESTS_FILE);
  items.unshift({id:Date.now(),propertyId,name,phone,message:message||"",createdAt:new Date().toISOString()});
  write(REQUESTS_FILE,items);
  res.json({ok:true});
});
app.get("/api/visits",admin,(req,res)=>res.json(read(REQUESTS_FILE)));

app.get("/admin",(req,res)=>res.sendFile(path.join(__dirname,"public","admin.html")));

app.listen(PORT,()=>console.log(`ZM Real Estate running on http://localhost:${PORT}`));
