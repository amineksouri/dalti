import {createClient} from 'npm:@supabase/supabase-js@2';
import communes from './communes.json' with {type:'json'};
// One-time, fixed maintenance explicitly approved by the platform owner.
// No request input is consumed. Remove this function after verification.
const admin=createClient(Deno.env.get('SUPABASE_URL')??'',Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')??'');
const approvedTestIds=['77321b01-b63a-4a88-a4fd-9c83e7a6a2bf','35dd1c08-a38f-4abd-979d-fc33e967b3eb','6d2e37fe-f13c-400e-bc89-d6fde081f6a3','c65e5fe7-e43d-4950-ab95-3459b0918af4','8f7b60c9-30c9-4d64-a6e3-bca2242a4fb5','fb39d7e6-95c7-45d3-91d9-e653be921b7a'];
const initialization=(async()=>{const imported=await admin.from('administrative_communes').upsert(communes,{onConflict:'wilaya_id,name'});if(imported.error)throw new Error('Geographic import failed');for(const id of approvedTestIds){const {error}=await admin.auth.admin.deleteUser(id);if(error&&error.status!==404)throw new Error('Account cleanup failed');}})();
Deno.serve(async()=>{try{await initialization;return new Response(JSON.stringify({initialized:true}),{headers:{'Content-Type':'application/json'}});}catch{return new Response(JSON.stringify({initialized:false}),{status:500,headers:{'Content-Type':'application/json'}});}});
