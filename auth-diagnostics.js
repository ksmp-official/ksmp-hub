// PKCE callback errors are surfaced without displaying credentials or callback URLs.
const marker='ksmp-production-auth-pending';
const safeCode=v=>typeof v==='string'&&/^[a-zA-Z0-9_]{1,80}$/.test(v)?v:'';
function issue(stage,err,help){const code=safeCode(err?.code)||safeCode(err?.name);return new Error(stage+(code?'（'+code+'）':'')+'：'+help);}
export async function sessionAfterRedirect(auth,env){
 const url=new URL(env.href), hash=new URLSearchParams(url.hash.slice(1));
 const code=url.searchParams.get('code'); const oauthError=url.searchParams.get('error_code')||url.searchParams.get('error')||hash.get('error_code')||hash.get('error');
 const pending=env.pending();
 const hasCallback=Boolean(code||oauthError||url.searchParams.has('error_description')||hash.has('access_token')||hash.has('error_description'));
 if(hasCallback)env.clean();
 env.clearPending();
 if(oauthError||url.searchParams.has('error_description')||hash.has('error_description'))throw issue('Google／Supabase認証からの戻り', {code:oauthError},'Googleのテストユーザー、本番用SupabaseのGoogle認証設定を確認してください。');
 if(code){let result;try{result=await auth.exchangeCodeForSession(code);}catch(e){throw issue('認証コード交換',e,'同じタブ・同じURLから再ログインしてください。');}if(result.error||!result.data?.session)throw issue('認証コード交換',result.error,'認証コードまたはPKCE検証情報を確認できません。同じタブ・同じURLから再ログインしてください。');}
 else if(hash.has('access_token'))throw issue('認証方式の不一致',null,'PKCEの認証コードが必要です。再ログインしてください。');
 let result;try{result=await auth.getSession();}catch(e){throw issue('セッション取得',e,'ブラウザの保存設定やネットワークを確認してください。');}
 if(result.error)throw issue('セッション取得',result.error,'ブラウザの保存設定やネットワークを確認してください。');
 if(!result.data?.session&&(code||pending))throw issue('セッション未取得',null,code?'認証後のログイン情報を保存できませんでした。':'認証から戻りましたが認証コードがありません。本番用Supabaseの認証ログと戻り先URLを確認してください。');
 return result.data?.session||null;
}
export function browserAuthEnv(){return {href:location.href,pending:()=>{try{return sessionStorage.getItem(marker)==='1'}catch{return false}},clearPending:()=>{try{sessionStorage.removeItem(marker)}catch{}},clean:()=>{const url=new URL(location.href);for(const k of ['code','error','error_code','error_description','sb_flow_id'])url.searchParams.delete(k);const hash=new URLSearchParams(url.hash.slice(1));if(hash.has('access_token')||hash.has('error')||hash.has('error_code')||hash.has('error_description'))url.hash='';history.replaceState(history.state,'',url.pathname+url.search+url.hash)}};}
export function markAuthPending(){try{sessionStorage.setItem(marker,'1')}catch{}}
