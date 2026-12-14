import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { useRouter } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
type Theme = 'light'|'dark';
const AccountContext=createContext<{user:User|null;theme:Theme;setTheme:(t:Theme)=>void}>({user:null,theme:'light',setTheme:()=>{}});
export function AccountProvider({children}:{children:ReactNode}) {
 const [user,setUser]=useState<User|null>(null);const [theme,setThemeState]=useState<Theme>('light');const router=useRouter();const queryClient=useQueryClient();
 useEffect(()=>{ const saved=localStorage.getItem('todo-theme');if(saved==='dark'||saved==='light')setThemeState(saved);let active=true;void supabase.auth.getUser().then(({data})=>{if(active)setUser(data.user);});const {data}=supabase.auth.onAuthStateChange((event,session)=>{if(event!=='SIGNED_IN'&&event!=='SIGNED_OUT'&&event!=='USER_UPDATED')return;setUser(session?.user??null);void router.invalidate();if(event!=='SIGNED_OUT')void queryClient.invalidateQueries();});return ()=>{active=false;data.subscription.unsubscribe();};},[router,queryClient]);
 useEffect(()=>{document.documentElement.classList.toggle('dark',theme==='dark');localStorage.setItem('todo-theme',theme);},[theme]);
 return <AccountContext.Provider value={{user,theme,setTheme:setThemeState}}>{children}</AccountContext.Provider>;
}
export function useAccount(){return useContext(AccountContext);}
