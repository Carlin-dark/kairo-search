// Vercel Node function. Never expose BRAVE_API_KEY in the client.
module.exports=async function(req,res){
 const allowed=(process.env.ALLOWED_ORIGINS||'').split(',').map(x=>x.trim()).filter(Boolean),origin=req.headers.origin;
 if(origin&&allowed.includes(origin)){res.setHeader('Access-Control-Allow-Origin',origin);res.setHeader('Vary','Origin')}
 if(origin&&!allowed.includes(origin))return res.status(403).json({error:'Origem não autorizada'});
 if(req.method==='OPTIONS'){res.setHeader('Access-Control-Allow-Methods','GET, OPTIONS');return res.status(204).end()}
 if(req.method!=='GET')return res.status(405).json({error:'Use GET'});
 let q=typeof req.query.q==='string'?req.query.q.trim():'';if(!q||q.length>200)return res.status(400).json({error:'Consulta inválida'});
 if(!process.env.BRAVE_API_KEY)return res.status(503).json({error:'Configure BRAVE_API_KEY'});
 try{let u=new URL('https://api.search.brave.com/res/v1/web/search');u.search=new URLSearchParams({q,count:'12',search_lang:'pt',country:'BR',safesearch:'moderate',text_decorations:'false'});let r=await fetch(u,{headers:{Accept:'application/json','X-Subscription-Token':process.env.BRAVE_API_KEY},signal:AbortSignal.timeout(10000)});if(!r.ok)return res.status(r.status===429?429:502).json({error:'Falha no provedor'});let data=await r.json();res.setHeader('Cache-Control','no-store');return res.json({results:(data.web?.results||[]).map(x=>({title:x.title,url:x.url,description:x.description,icon:x.profile?.img||''}))})}catch{return res.status(502).json({error:'Busca indisponível'})}
};
