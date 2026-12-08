import {NextRequest,NextResponse} from 'next/server';
import {combineProxySignal,getProxyHeaders} from '../proxy-helper';
export async function POST(req:NextRequest){
 try{
  const body=await req.text();if(body.length>32768)return NextResponse.json({status:'ERROR',reason:'Request too large'},{status:413});
  const response=await fetch(`${process.env.BACKEND_URL||'http://localhost:5000'}/drone-stack`,{method:'POST',headers:getProxyHeaders(req),body,signal:combineProxySignal(req.signal,150000)});
  return NextResponse.json(await response.json(),{status:response.status});
 }catch{return NextResponse.json({status:'UNKNOWN',reason:'Backend unavailable or timed out'},{status:503});}
}
