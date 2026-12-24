'use client';

import { controlOptics } from './reading-glass';

import { useState, type Ref } from 'react';
import { Search } from 'lucide-react';
import { useMaterial } from './liquid-glass/use-material';
import { Input } from './ui/input';
import { useLanguage } from './language';

export function DirectorySearch({label,placeholder=label,value,onChange,ref}:{
  label:string; placeholder?:string; value:string; onChange:(value:string)=>void; ref?:Ref<HTMLInputElement>;
}) {
  const kit=useMaterial();
  const {language}=useLanguage();
  // Never replace a focused native input during composition or a slow import.
  const [editingNative,setEditingNative]=useState(false);
  return kit && !editingNative
    ? <div className="search-field directory-search">
        <kit.GlassInput ref={ref} className="w-full" start={<Search size={16}/>}
          aria-label={label} placeholder={placeholder} value={value} onValueChange={onChange}
          clearLabel={language==='zh'?'清除搜索':'Clear search'}
          tint={0} blur={0} optics={controlOptics}/>
      </div>
    : <label className="search-field">
        <Search size={16}/>
        <Input ref={ref} aria-label={label} placeholder={placeholder} value={value}
          onFocus={()=>setEditingNative(true)} onBlur={()=>setEditingNative(false)}
          onChange={event=>onChange(event.target.value)}/>
      </label>;
}
