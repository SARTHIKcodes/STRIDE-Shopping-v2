import {randomBytes,createHash,randomUUID} from 'node:crypto';
import {z} from 'zod';
export class ApiError extends Error{constructor(status,message){super(message);this.status=status;}}
export const bad=(message='Invalid request',status=400)=>{throw new ApiError(status,message);};
export const parse=(schema,data)=>{const r=schema.safeParse(data);if(!r.success)bad(r.error.issues.map(i=>(i.path.join('.')||'request')+': '+i.message).slice(0,5).join('; '));return r.data;};
export const txt=(max=200,min=1)=>z.string().trim().min(min).max(max);
export const qty=z.coerce.number().int().min(1).max(50);
export const token=()=>randomBytes(32).toString('hex');
export const hash=s=>createHash('sha256').update(s).digest('hex');
export const id=()=>randomUUID();
export const inr=n=>Math.round(n)/100;
export const paise=n=>Math.round(Number(n)*100);
export const date=d=>new Date(d).toISOString().slice(0,10);
export function safeImage(value){
 if(typeof value!=='string'||value.length>2_800_000)bad('Invalid image or file larger than 2 MB');
 if(/^\/[a-z0-9._/-]+$/i.test(value)&&!value.startsWith('//')&&!value.includes('..'))return value;
 if(/^data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(value))return value;
 try{const u=new URL(value);if(u.protocol==='https:'&&!u.username&&!u.password)return u.href;}catch{}
 bad('Use a valid HTTPS image URL or PNG/JPEG/WebP/GIF image');
}
export const passwordSchema=z.string().min(12,'Use at least 12 characters').refine(v=>Buffer.byteLength(v)<=72,'Password must be at most 72 bytes');
export const addressSchema=z.object({label:txt(50),fullName:txt(120),phone:txt(30),line1:txt(300),line2:txt(300,0).optional(),city:txt(100),state:txt(100),postalCode:txt(20),country:txt(2),isDefault:z.boolean().optional()});
