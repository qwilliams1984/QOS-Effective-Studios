// Sandbox-only connectivity probe. No checkout or credentials exposed.
export default {async fetch(request,env){
 const url=new URL(request.url);
 if(request.method!=='GET'||url.pathname!=='/health')return new Response('QOS Play sandbox — checkout disabled',{status:404});
 let database=false;
 try{const r=await env.DB.prepare('SELECT 1 AS ok').first();database=r.ok===1}catch{}
 const configured=Boolean(env.PAYPAL_CLIENT_ID&&env.PAYPAL_CLIENT_SECRET&&env.PAYPAL_BASE_URL==='https://api-m.sandbox.paypal.com');
 return Response.json({service:'QOS Play',mode:'sandbox',database,configured,checkout:false},{status:database&&configured?200:503,headers:{'Cache-Control':'no-store'}});
}};
