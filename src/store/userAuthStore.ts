import { invokeService } from "@/lib/migrated-services";
import {create} from 'zustand';
import {supabase} from '@/integrations/supabase/client';
import type {User} from '@supabase/supabase-js';
import {localizedError} from '@/lib/localized-error';
import {z} from 'zod';
import {toast} from 'sonner';
import i18n from '@/i18n';
import {signupSchema,registrationMetadata,type BusinessApplication} from '@/lib/registration';
export interface AppUser {id:string;fullName:string;email:string;phone:string;dateOfBirth?:string|undefined;firstName?:string|undefined;lastName?:string|undefined;accountType?:string|undefined;}
type Result={ok:true;user?:AppUser|undefined;confirmationRequired?:boolean}|{ok:false;error:string};
interface State {currentUser:AppUser|null;currentUserId:string|null;users:AppUser[];ready:boolean;isOwner:boolean;profileIncomplete:boolean;signup:(data:{fullName:string;email:string;phone:string;password:string;dateOfBirth?:string|undefined;firstName?:string|undefined;lastName?:string|undefined;accountType?:string|undefined;businessApplication?:BusinessApplication})=>Promise<Result>;login:(email:string,password:string,expected?:'individual'|'business')=>Promise<Result>;logout:()=>Promise<void>;getCurrentUser:()=>AppUser|null;}
const credentials=z.object({email:z.string().trim().email().max(255),password:z.string().min(6).max(128)});
function toUser(u:User):AppUser{return {id:u.id,email:u.email??'',fullName:u.user_metadata['full_name']??u.user_metadata['name']??'',phone:u.user_metadata['phone']??'',dateOfBirth:u.user_metadata['date_of_birth'],accountType:u.user_metadata['account_type']??'individual'};}
export const LOGIN_TYPE_KEY='dalti-login-type';
// A login page fixes the account type it accepts; a mismatched account is signed out immediately.
async function enforceLoginType(accountType:string):Promise<boolean>{const expected=sessionStorage.getItem(LOGIN_TYPE_KEY);if(!expected)return true;sessionStorage.removeItem(LOGIN_TYPE_KEY);if(accountType===expected)return true;
 if(expected==='business'){await invokeService(supabase, 'discard-signup',{body:{}}).catch(()=>null);toast.error(i18n.t('businessRegisterFirst'));}else toast.error(i18n.t('wrongAccountType'));
 await supabase.auth.signOut({scope:'local'});return false;}
async function loadSession(user:User|null){const appUser=user?toUser(user):null;const isOwner=false;let incomplete=false;if(appUser){const {data:profile}=await supabase.from('profiles').select('*').eq('id',appUser.id).maybeSingle();if(profile){appUser.fullName=profile.full_name;appUser.firstName=profile.first_name;appUser.lastName=profile.last_name;appUser.phone=profile.phone;appUser.dateOfBirth=profile.date_of_birth??undefined;appUser.accountType=profile.account_type;}incomplete=(appUser.accountType??'individual')==='individual'&&(!appUser.phone||!appUser.dateOfBirth);if(!(await enforceLoginType(appUser.accountType??'individual'))){useUserAuthStore.setState({currentUser:null,currentUserId:null,users:[],isOwner:false,profileIncomplete:false,ready:true});return;}}useUserAuthStore.setState({currentUser:appUser,currentUserId:appUser?.id??null,users:appUser?[appUser]:[],isOwner,profileIncomplete:incomplete,ready:true});}
export const useUserAuthStore=create<State>((set,get)=>({currentUser:null,currentUserId:null,users:[],ready:false,isOwner:false,profileIncomplete:false,
 signup:async(data)=>{const parsed=signupSchema.safeParse({...data,accountType:data.accountType??'individual'});if(!parsed.success)return {ok:false,error:localizedError(parsed.error)};if(parsed.data.accountType==='business')return {ok:false,error:localizedError('Business information required')};const {data:result,error}=await supabase.auth.signUp({email:data.email.trim().toLowerCase(),password:data.password,options:{data:registrationMetadata(parsed.data),emailRedirectTo:data.accountType==='business'?`${window.location.origin}/business/apply`:window.location.origin}});if(error)return {ok:false,error:localizedError(error)};if(result.session&&result.user)await loadSession(result.user);return {ok:true,confirmationRequired:!result.session,user:result.user?toUser(result.user):undefined};},
 login:async(email,password,expected)=>{const parsed=credentials.safeParse({email,password});if(!parsed.success)return {ok:false,error:localizedError('Invalid login credentials')};if(expected)sessionStorage.setItem(LOGIN_TYPE_KEY,expected);const {data,error}=await supabase.auth.signInWithPassword({email:email.trim().toLowerCase(),password});if(error){sessionStorage.removeItem(LOGIN_TYPE_KEY);return {ok:false,error:localizedError(error)};}await loadSession(data.user);if(!get().currentUserId){await supabase.auth.signOut({scope:'local'});return {ok:false,error:i18n.t(expected==='business'?'businessRegisterFirst':'wrongAccountType')};}return {ok:true,user:toUser(data.user)};},
 logout:async()=>{const {error}=await supabase.auth.signOut({scope:'local'});if(error)throw error;set({currentUser:null,currentUserId:null,users:[],isOwner:false,profileIncomplete:false});},getCurrentUser:()=>get().currentUser}));
let version=0;
async function hydrate(){const current=++version;const {data}=await supabase.auth.getUser();if(current!==version)return;await loadSession(data.user);}
let authStarted=false;
export function startUserAuth(){if(typeof window==='undefined'||authStarted)return;authStarted=true;supabase.auth.onAuthStateChange(()=>{window.setTimeout(()=>void hydrate(),0);});void hydrate();}
