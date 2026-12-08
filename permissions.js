export const ownerIds=x=>String(x?.ownerIds||'').split(',').filter(Boolean);
export const owns=(x,id)=>Boolean(id)&&ownerIds(x).includes(id);
export function permissionModel(session,data){const admin=session?.role==='admin',id=session?.memberId;const leads=pid=>admin||owns(data.projects.find(p=>p.id===pid),id);const taskMode=t=>admin||leads(t?.project)?'full':owns(t,id)?'status':'read';return {admin,id,leads,taskMode,claim:t=>!!t&&t.status!=='完了'&&!t.owner&&!ownerIds(t).length};}
