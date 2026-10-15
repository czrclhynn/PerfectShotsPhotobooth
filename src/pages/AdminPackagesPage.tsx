import { useState } from "react";
import logoImg from "@/imports/image-2.png";

/* ── types ── */
type PkgStatus = "active" | "inactive";
type NavItem = { id: string; label: string; icon: React.ReactNode; section?: string };

interface Package {
  id: string;
  name: string;
  description: string;
  price: number;
  status: PkgStatus;
  imageUrl: string;
}

const INITIAL_PACKAGES: Package[] = [
  { id:"1", name:"4R Standee",                   description:"Classic 4R prints beautifully presented in a premium standee holder. Perfect for birthdays, debuts, and intimate gatherings.",       price:2500, status:"active",   imageUrl:"https://images.unsplash.com/photo-1516223725307-6f76b9ec8742?w=400&h=300&fit=crop" },
  { id:"2", name:"4R Magnet",                    description:"Your favorite 4R photos transformed into keepsake magnets that guests will actually keep and display long after the event.",         price:3500, status:"active",   imageUrl:"https://images.unsplash.com/photo-1556742208-999815fca738?w=400&h=300&fit=crop" },
  { id:"3", name:"Strip Bookmark Standee",        description:"Vertical photo strip bookmarks in an elegant standee format. A timeless and practical souvenir guests will love.",                   price:2500, status:"active",   imageUrl:"https://images.unsplash.com/photo-1501854140801-50d01698950b?w=400&h=300&fit=crop" },
  { id:"4", name:"Strip Bookmark Magnet",         description:"Photo strip bookmarks that double as magnets — the best of both worlds. Stylish, functional, and memorable.",                       price:3500, status:"active",   imageUrl:"https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=300&fit=crop" },
  { id:"5", name:"Strip with Message Non-Magnet", description:"Photo strips featuring a personalized message. Great for weddings and special milestones where words matter as much as pictures.",   price:3000, status:"active",   imageUrl:"https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=400&h=300&fit=crop" },
  { id:"6", name:"Strip with Message Magnet",     description:"Our premium package — photo strips with your personalized message, finished as magnets. The most popular choice for weddings.",      price:3500, status:"active",   imageUrl:"https://images.unsplash.com/photo-1537655460284-e7a32f31e8b9?w=400&h=300&fit=crop" },
];

/* ── Icon ── */
function Icon({ id, size = 16, color = "currentColor" }: { id: string; size?: number; color?: string }) {
  const p = { fill:"none" as const, stroke:color, strokeWidth:1.5, width:size, height:size, viewBox:"0 0 24 24", style:{display:"block" as const} };
  switch (id) {
    case "dashboard":  return <svg {...p}><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>;
    case "bookings":   return <svg {...p}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14,2 14,8 20,8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>;
    case "calendar":   return <svg {...p}><rect x="3" y="4" width="18" height="18"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>;
    case "packages":   return <svg {...p}><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27,6.96 12,12.01 20.73,6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>;
    case "addons":     return <svg {...p}><circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>;
    case "layouts":    return <svg {...p}><rect x="3" y="3" width="18" height="18"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>;
    case "samples":    return <svg {...p}><rect x="3" y="3" width="18" height="18"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21,15 16,10 5,21"/></svg>;
    case "feedback":   return <svg {...p}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>;
    case "areas":      return <svg {...p}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>;
    case "blocked":    return <svg {...p}><circle cx="12" cy="12" r="9"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>;
    case "reports":    return <svg {...p}><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>;
    case "terms":      return <svg {...p}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14,2 14,8 20,8"/></svg>;
    case "accounts":   return <svg {...p}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>;
    case "settings":   return <svg {...p}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>;
    case "chevron-r":  return <svg {...p}><polyline points="9,18 15,12 9,6"/></svg>;
    case "plus":       return <svg {...p}><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;
    case "edit":       return <svg {...p}><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>;
    case "trash":      return <svg {...p}><polyline points="3,6 5,6 21,6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>;
    case "x":          return <svg {...p}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
    case "eye":        return <svg {...p}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>;
    case "eye-off":    return <svg {...p}><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>;
    case "image":      return <svg {...p}><rect x="3" y="3" width="18" height="18"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21,15 16,10 5,21"/></svg>;
    case "logout":     return <svg {...p}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16,17 21,12 16,7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>;
    case "menu":       return <svg {...p}><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>;
    case "check":      return <svg {...p}><polyline points="20,6 9,17 4,12"/></svg>;
    default:           return <svg {...p}><circle cx="12" cy="12" r="9"/></svg>;
  }
}

const NAV_ITEMS: NavItem[] = [
  { id:"dashboard", label:"Dashboard",         icon:<Icon id="dashboard" size={15}/>, section:"Main" },
  { id:"bookings",  label:"Bookings",          icon:<Icon id="bookings"  size={15}/> },
  { id:"calendar",  label:"Calendar",          icon:<Icon id="calendar"  size={15}/> },
  { id:"packages",  label:"Packages",          icon:<Icon id="packages"  size={15}/> },
  { id:"addons",    label:"Add-ons",           icon:<Icon id="addons"    size={15}/> },
  { id:"layouts",   label:"Layouts",           icon:<Icon id="layouts"   size={15}/>, section:"Content" },
  { id:"samples",   label:"Sample Outputs",    icon:<Icon id="samples"   size={15}/> },
  { id:"feedback",  label:"Feedback",          icon:<Icon id="feedback"  size={15}/> },
  { id:"areas",     label:"Service Areas",     icon:<Icon id="areas"     size={15}/>, section:"Operations" },
  { id:"blocked",   label:"Blocked Schedules", icon:<Icon id="blocked"   size={15}/> },
  { id:"reports",   label:"Reports",           icon:<Icon id="reports"   size={15}/> },
  { id:"terms",     label:"Terms & Conditions",icon:<Icon id="terms"     size={15}/>, section:"Admin" },
  { id:"accounts",  label:"Admin Accounts",    icon:<Icon id="accounts"  size={15}/> },
  { id:"settings",  label:"Settings",          icon:<Icon id="settings"  size={15}/> },
];

/* ── Package Form Modal ── */
interface FormState { name:string; description:string; price:string; imageUrl:string; status:PkgStatus; }
const EMPTY_FORM: FormState = { name:"", description:"", price:"", imageUrl:"", status:"active" };

function PackageModal({ pkg, onClose, onSave }: {
  pkg: Package | null;
  onClose: () => void;
  onSave: (data: Omit<Package,"id">) => void;
}) {
  const [form, setForm] = useState<FormState>(
    pkg ? { name:pkg.name, description:pkg.description, price:String(pkg.price), imageUrl:pkg.imageUrl, status:pkg.status } : EMPTY_FORM
  );
  const [errors, setErrors] = useState<Partial<FormState>>({});
  const [preview, setPreview] = useState<string|null>(pkg?.imageUrl || null);

  function validate() {
    const e: Partial<FormState> = {};
    if (!form.name.trim())        e.name = "Package name is required";
    if (!form.description.trim()) e.description = "Description is required";
    if (!form.price || isNaN(parseFloat(form.price)) || parseFloat(form.price) <= 0) e.price = "Enter a valid price";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setPreview(url);
      setForm(f => ({...f, imageUrl:url}));
    }
  }

  function submit() {
    if (!validate()) return;
    onSave({ name:form.name.trim(), description:form.description.trim(), price:parseFloat(form.price), imageUrl:form.imageUrl, status:form.status });
    onClose();
  }

  return (
    <div style={{ position:"fixed", inset:0, zIndex:500, display:"flex", alignItems:"center", justifyContent:"center", background:"rgba(0,0,0,0.72)", backdropFilter:"blur(8px)" }}>
      <div style={{ background:"#1e2026", border:"1px solid rgba(255,255,255,0.12)", width:560, maxWidth:"94vw", maxHeight:"90vh", overflow:"hidden", display:"flex", flexDirection:"column", boxShadow:"0 32px 80px rgba(0,0,0,0.6)", animation:"pkg-fadein 0.22s ease-out" }}>

        {/* modal header */}
        <div style={{ padding:"1.5rem 1.75rem 1.25rem", borderBottom:"1px solid rgba(255,255,255,0.08)", display:"flex", alignItems:"center", justifyContent:"space-between", flexShrink:0 }}>
          <div>
            <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.16em", color:"rgba(240,236,227,0.28)", marginBottom:"0.3rem" }}>ADMIN · PACKAGES</div>
            <h2 style={{ fontFamily:"'Anton',sans-serif", fontSize:"1.4rem", letterSpacing:"0.08em", margin:0 }}>{pkg ? "EDIT PACKAGE" : "ADD PACKAGE"}</h2>
          </div>
          <button onClick={onClose} style={{ background:"none", border:"none", color:"rgba(240,236,227,0.4)", cursor:"pointer", padding:6, transition:"color 0.15s" }}
            onMouseEnter={e=>{e.currentTarget.style.color="rgba(240,236,227,0.85)";}} onMouseLeave={e=>{e.currentTarget.style.color="rgba(240,236,227,0.4)";}}>
            <Icon id="x" size={18}/>
          </button>
        </div>

        {/* form body */}
        <div style={{ flex:1, overflowY:"auto", padding:"1.5rem 1.75rem", display:"flex", flexDirection:"column", gap:"1.1rem", scrollbarWidth:"thin", scrollbarColor:"rgba(255,255,255,0.08) transparent" }}>

          {/* package name */}
          <div>
            <label style={{ display:"block", fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.14em", color:"rgba(240,236,227,0.38)", marginBottom:"0.45rem" }}>PACKAGE NAME *</label>
            <input type="text" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} placeholder="e.g. 4R Standee"
              style={{ width:"100%", height:42, background:"rgba(255,255,255,0.04)", border:`1px solid ${errors.name?"rgba(255,90,70,0.5)":"rgba(255,255,255,0.1)"}`, color:"rgba(240,236,227,0.85)", fontFamily:"'DM Sans',sans-serif", fontSize:"0.88rem", padding:"0 0.9rem", outline:"none", boxSizing:"border-box" as const, borderRadius:0, transition:"border-color 0.15s" }}
              onFocus={e=>{e.target.style.borderColor="rgba(255,255,255,0.28)";}} onBlur={e=>{e.target.style.borderColor=errors.name?"rgba(255,90,70,0.5)":"rgba(255,255,255,0.1)";}}/>
            {errors.name && <div style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.72rem", color:"rgba(255,90,70,0.75)", marginTop:"0.3rem" }}>{errors.name}</div>}
          </div>

          {/* description */}
          <div>
            <label style={{ display:"block", fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.14em", color:"rgba(240,236,227,0.38)", marginBottom:"0.45rem" }}>DESCRIPTION *</label>
            <textarea rows={3} value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} placeholder="Describe what's included in this package..."
              style={{ width:"100%", background:"rgba(255,255,255,0.04)", border:`1px solid ${errors.description?"rgba(255,90,70,0.5)":"rgba(255,255,255,0.1)"}`, color:"rgba(240,236,227,0.85)", fontFamily:"'DM Sans',sans-serif", fontSize:"0.88rem", padding:"0.7rem 0.9rem", outline:"none", resize:"vertical", boxSizing:"border-box" as const, borderRadius:0, lineHeight:1.6, transition:"border-color 0.15s" }}
              onFocus={e=>{e.target.style.borderColor="rgba(255,255,255,0.28)";}} onBlur={e=>{e.target.style.borderColor=errors.description?"rgba(255,90,70,0.5)":"rgba(255,255,255,0.1)";}}/>
            {errors.description && <div style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.72rem", color:"rgba(255,90,70,0.75)", marginTop:"0.3rem" }}>{errors.description}</div>}
          </div>

          {/* price + status */}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0.85rem" }}>
            <div>
              <label style={{ display:"block", fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.14em", color:"rgba(240,236,227,0.38)", marginBottom:"0.45rem" }}>PRICE (₱) *</label>
              <div style={{ position:"relative" }}>
                <span style={{ position:"absolute", left:"0.75rem", top:"50%", transform:"translateY(-50%)", fontFamily:"'Space Mono',monospace", fontSize:"0.7rem", color:"rgba(240,236,227,0.4)", pointerEvents:"none" }}>₱</span>
                <input type="number" min="0" value={form.price} onChange={e=>setForm(f=>({...f,price:e.target.value}))} placeholder="0"
                  style={{ width:"100%", height:42, background:"rgba(255,255,255,0.04)", border:`1px solid ${errors.price?"rgba(255,90,70,0.5)":"rgba(255,255,255,0.1)"}`, color:"rgba(240,236,227,0.85)", fontFamily:"'Space Mono',monospace", fontSize:"0.82rem", padding:"0 0.9rem 0 1.75rem", outline:"none", boxSizing:"border-box" as const, borderRadius:0, transition:"border-color 0.15s" }}
                  onFocus={e=>{e.target.style.borderColor="rgba(255,255,255,0.28)";}} onBlur={e=>{e.target.style.borderColor=errors.price?"rgba(255,90,70,0.5)":"rgba(255,255,255,0.1)";}}/>
              </div>
              {errors.price && <div style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.72rem", color:"rgba(255,90,70,0.75)", marginTop:"0.3rem" }}>{errors.price}</div>}
            </div>
            <div>
              <label style={{ display:"block", fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.14em", color:"rgba(240,236,227,0.38)", marginBottom:"0.45rem" }}>STATUS</label>
              <div style={{ display:"flex", gap:"0.5rem" }}>
                {(["active","inactive"] as PkgStatus[]).map(s => (
                  <button key={s} onClick={()=>setForm(f=>({...f,status:s}))}
                    style={{ flex:1, height:42, background:form.status===s?(s==="active"?"rgba(100,210,130,0.12)":"rgba(255,90,70,0.08)"):"rgba(255,255,255,0.03)", border:`1px solid ${form.status===s?(s==="active"?"rgba(100,210,130,0.35)":"rgba(255,90,70,0.25)"):"rgba(255,255,255,0.08)"}`, color:form.status===s?(s==="active"?"rgba(100,210,130,0.9)":"rgba(255,90,70,0.8)"):"rgba(240,236,227,0.35)", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"0.7rem", letterSpacing:"0.14em", cursor:"pointer", borderRadius:0, transition:"all 0.15s" }}>
                    {s.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* sample image */}
          <div>
            <label style={{ display:"block", fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.14em", color:"rgba(240,236,227,0.38)", marginBottom:"0.45rem" }}>SAMPLE IMAGE</label>
            <div style={{ display:"flex", gap:"0.75rem", alignItems:"flex-start" }}>
              {/* preview */}
              <div style={{ width:100, height:75, background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.08)", flexShrink:0, overflow:"hidden", display:"flex", alignItems:"center", justifyContent:"center" }}>
                {preview ? (
                  <img src={preview} alt="" style={{ width:"100%", height:"100%", objectFit:"cover" }}/>
                ) : (
                  <Icon id="image" size={22} color="rgba(255,255,255,0.12)"/>
                )}
              </div>
              <div style={{ flex:1 }}>
                <label style={{ display:"flex", alignItems:"center", gap:"0.5rem", height:42, padding:"0 1rem", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.1)", cursor:"pointer", transition:"all 0.15s" }}
                  onMouseEnter={e=>{(e.currentTarget as HTMLLabelElement).style.background="rgba(255,255,255,0.08)";}} onMouseLeave={e=>{(e.currentTarget as HTMLLabelElement).style.background="rgba(255,255,255,0.04)";}}>
                  <Icon id="image" size={13} color="rgba(240,236,227,0.45)"/>
                  <span style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"0.7rem", letterSpacing:"0.14em", color:"rgba(240,236,227,0.55)" }}>CHOOSE FILE</span>
                  <input type="file" accept="image/*" onChange={handleFile} style={{ display:"none" }}/>
                </label>
                <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.36rem", letterSpacing:"0.1em", color:"rgba(240,236,227,0.22)", marginTop:"0.5rem" }}>JPG, PNG, WEBP · RECOMMENDED 800×600</div>
                {preview && (
                  <button onClick={()=>{setPreview(null);setForm(f=>({...f,imageUrl:""}));}} style={{ marginTop:"0.4rem", display:"inline-flex", alignItems:"center", gap:"0.3rem", background:"none", border:"none", color:"rgba(255,90,70,0.65)", fontFamily:"'Space Mono',monospace", fontSize:"0.38rem", letterSpacing:"0.1em", cursor:"pointer", padding:0, transition:"color 0.15s" }}
                    onMouseEnter={e=>{e.currentTarget.style.color="rgba(255,90,70,0.9)";}} onMouseLeave={e=>{e.currentTarget.style.color="rgba(255,90,70,0.65)";}}>
                    <Icon id="x" size={10} color="rgba(255,90,70,0.65)"/> REMOVE IMAGE
                  </button>
                )}
              </div>
            </div>
          </div>

        </div>

        {/* footer */}
        <div style={{ padding:"1.1rem 1.75rem", borderTop:"1px solid rgba(255,255,255,0.08)", display:"flex", gap:"0.65rem", flexShrink:0 }}>
          <button onClick={onClose} style={{ flex:1, height:44, background:"transparent", border:"1px solid rgba(255,255,255,0.12)", color:"rgba(240,236,227,0.5)", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"0.78rem", letterSpacing:"0.16em", cursor:"pointer", borderRadius:0, transition:"all 0.15s" }}
            onMouseEnter={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,0.3)";e.currentTarget.style.color="rgba(240,236,227,0.85)";}} onMouseLeave={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,0.12)";e.currentTarget.style.color="rgba(240,236,227,0.5)";}}>CANCEL</button>
          <button onClick={submit} style={{ flex:2, height:44, background:"rgba(240,236,227,0.92)", border:"none", color:"#16181c", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.78rem", letterSpacing:"0.18em", cursor:"pointer", borderRadius:0, display:"flex", alignItems:"center", justifyContent:"center", gap:"0.5rem", transition:"background 0.15s" }}
            onMouseEnter={e=>{e.currentTarget.style.background="#f0ece3";}} onMouseLeave={e=>{e.currentTarget.style.background="rgba(240,236,227,0.92)";}}>
            <Icon id="check" size={14} color="#16181c"/>{pkg ? "SAVE CHANGES" : "ADD PACKAGE"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Confirm Modal ── */
function ConfirmModal({ msg, onOk, onCancel }: { msg:string; onOk:()=>void; onCancel:()=>void }) {
  return (
    <div style={{ position:"fixed", inset:0, zIndex:600, display:"flex", alignItems:"center", justifyContent:"center", background:"rgba(0,0,0,0.72)", backdropFilter:"blur(8px)" }}>
      <div style={{ background:"#1e2026", border:"1px solid rgba(255,255,255,0.12)", padding:"2rem", maxWidth:380, width:"90%", boxShadow:"0 32px 80px rgba(0,0,0,0.6)" }}>
        <h2 style={{ fontFamily:"'Anton',sans-serif", fontSize:"1.1rem", letterSpacing:"0.08em", margin:"0 0 0.75rem" }}>CONFIRM ACTION</h2>
        <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.85rem", color:"rgba(240,236,227,0.5)", lineHeight:1.65, margin:"0 0 1.5rem" }}>{msg}</p>
        <div style={{ display:"flex", gap:"0.6rem" }}>
          <button onClick={onCancel} style={{ flex:1, height:40, background:"transparent", border:"1px solid rgba(255,255,255,0.12)", color:"rgba(240,236,227,0.5)", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"0.76rem", letterSpacing:"0.14em", cursor:"pointer", borderRadius:0, transition:"all 0.15s" }}
            onMouseEnter={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,0.3)";e.currentTarget.style.color="rgba(240,236,227,0.85)";}} onMouseLeave={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,0.12)";e.currentTarget.style.color="rgba(240,236,227,0.5)";}}>NO</button>
          <button onClick={onOk} style={{ flex:1, height:40, background:"rgba(255,90,70,0.12)", border:"1px solid rgba(255,90,70,0.35)", color:"rgba(255,90,70,0.9)", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.76rem", letterSpacing:"0.14em", cursor:"pointer", borderRadius:0, transition:"all 0.15s" }}
            onMouseEnter={e=>{e.currentTarget.style.background="rgba(255,90,70,0.22)";}} onMouseLeave={e=>{e.currentTarget.style.background="rgba(255,90,70,0.12)";}}>YES, CONFIRM</button>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════
   MAIN
════════════════════════════════════════ */
export default function AdminPackagesPage({ onNavigate }: { onNavigate: (page: string) => void }) {
  const [activeNav, setActiveNav] = useState("packages");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [packages, setPackages] = useState<Package[]>(INITIAL_PACKAGES);
  const [modalPkg, setModalPkg] = useState<Package | null | "new">(null);
  const [confirm, setConfirm] = useState<null|{msg:string;onOk:()=>void}>(null);
  const [toast, setToast] = useState("");

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  }

  function savePkg(data: Omit<Package,"id">) {
    if (modalPkg === "new") {
      setPackages(p => [...p, { ...data, id:Date.now().toString() }]);
      showToast("Package added successfully.");
    } else if (modalPkg) {
      setPackages(p => p.map(x => x.id === (modalPkg as Package).id ? { ...x, ...data } : x));
      showToast("Package updated successfully.");
    }
  }

  function toggleStatus(id: string) {
    setPackages(p => p.map(x => x.id===id ? {...x, status:x.status==="active"?"inactive":"active"} : x));
  }

  function deletePkg(id: string) {
    setPackages(p => p.filter(x => x.id !== id));
    showToast("Package deleted.");
    setConfirm(null);
  }

  /* ── Sidebar ── */
  const SidebarEl = (
    <aside style={{ width:220, background:"#13151a", borderRight:"1px solid rgba(255,255,255,0.06)", display:"flex", flexDirection:"column", height:"100%", flexShrink:0, overflow:"hidden" }}>
      <div style={{ padding:"1.25rem 1.25rem 1rem", borderBottom:"1px solid rgba(255,255,255,0.05)", display:"flex", alignItems:"center", gap:"0.65rem" }}>
        <div style={{ width:32, height:32, border:"1px solid rgba(255,255,255,0.1)", display:"flex", alignItems:"center", justifyContent:"center" }}>
          <img src={logoImg} alt="" style={{ width:24, height:24, objectFit:"contain" }}/>
        </div>
        <div>
          <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.72rem", letterSpacing:"0.12em", color:"rgba(240,236,227,0.8)", lineHeight:1.1 }}>PERFECT SHOTS</div>
          <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.38rem", letterSpacing:"0.1em", color:"rgba(240,236,227,0.25)" }}>ADMIN PANEL</div>
        </div>
      </div>
      <nav style={{ flex:1, overflowY:"auto", padding:"0.75rem 0", scrollbarWidth:"none" as const }}>
        {NAV_ITEMS.map(item => {
          const active = activeNav === item.id;
          return (
            <div key={item.id}>
              {item.section && <div style={{ padding:"0.75rem 1.25rem 0.35rem", fontFamily:"'Space Mono',monospace", fontSize:"0.38rem", letterSpacing:"0.16em", color:"rgba(240,236,227,0.2)" }}>{item.section.toUpperCase()}</div>}
              <button onClick={() => { setActiveNav(item.id); setSidebarOpen(false); if(item.id==="dashboard")onNavigate("admin-dashboard"); if(item.id==="bookings")onNavigate("admin-bookings"); if(item.id==="calendar")onNavigate("admin-calendar"); }}
                style={{ width:"100%", display:"flex", alignItems:"center", gap:"0.65rem", padding:"0.58rem 1.25rem", background:active?"rgba(240,236,227,0.07)":"transparent", border:"none", borderLeft:active?"2px solid rgba(240,236,227,0.5)":"2px solid transparent", color:active?"rgba(240,236,227,0.9)":"rgba(240,236,227,0.38)", cursor:"pointer", textAlign:"left" as const, transition:"all 0.15s" }}
                onMouseEnter={e=>{if(!active){e.currentTarget.style.background="rgba(255,255,255,0.03)";e.currentTarget.style.color="rgba(240,236,227,0.65)";}}} onMouseLeave={e=>{if(!active){e.currentTarget.style.background="transparent";e.currentTarget.style.color="rgba(240,236,227,0.38)";}}}
              >
                <span style={{ flexShrink:0, opacity:active?1:0.6 }}>{item.icon}</span>
                <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem", fontWeight:500 }}>{item.label}</span>
              </button>
            </div>
          );
        })}
      </nav>
      <div style={{ padding:"0.75rem 1.25rem", borderTop:"1px solid rgba(255,255,255,0.05)" }}>
        <button onClick={()=>onNavigate("admin")} style={{ width:"100%", display:"flex", alignItems:"center", gap:"0.65rem", padding:"0.55rem 0", background:"none", border:"none", color:"rgba(240,236,227,0.28)", cursor:"pointer", transition:"color 0.15s" }}
          onMouseEnter={e=>{e.currentTarget.style.color="rgba(255,90,70,0.7)";}} onMouseLeave={e=>{e.currentTarget.style.color="rgba(240,236,227,0.28)";}}>
          <Icon id="logout" size={14}/><span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem" }}>Sign Out</span>
        </button>
      </div>
    </aside>
  );

  const active = packages.filter(p=>p.status==="active").length;
  const inactive = packages.filter(p=>p.status==="inactive").length;

  return (
    <div style={{ display:"flex", height:"100vh", background:"#16181c", color:"#f0ece3", overflow:"hidden" }}>

      {/* desktop sidebar */}
      <div className="pkg-sb" style={{ height:"100vh", display:"flex", flexDirection:"column" }}>{SidebarEl}</div>

      {/* mobile sidebar */}
      {sidebarOpen && (
        <div style={{ position:"fixed", inset:0, zIndex:300, display:"flex" }}>
          <div style={{ position:"absolute", inset:0, background:"rgba(0,0,0,0.6)", backdropFilter:"blur(4px)" }} onClick={()=>setSidebarOpen(false)}/>
          <div style={{ position:"relative", zIndex:1, width:220, height:"100%", display:"flex", flexDirection:"column" }}>{SidebarEl}</div>
        </div>
      )}

      {/* right */}
      <div style={{ flex:1, display:"flex", flexDirection:"column", minWidth:0, overflow:"hidden" }}>

        {/* topbar */}
        <header style={{ height:58, background:"#1a1c21", borderBottom:"1px solid rgba(255,255,255,0.06)", display:"flex", alignItems:"center", padding:"0 1.5rem", gap:"1rem", flexShrink:0 }}>
          <button className="pkg-menu" onClick={()=>setSidebarOpen(true)} style={{ display:"none", background:"none", border:"none", color:"rgba(255,255,255,0.5)", cursor:"pointer", padding:4 }}><Icon id="menu" size={18}/></button>
          <div style={{ display:"flex", alignItems:"center", gap:"0.4rem" }}>
            <button onClick={()=>onNavigate("admin-dashboard")} style={{ background:"none",border:"none",fontFamily:"'Space Mono',monospace",fontSize:"0.46rem",letterSpacing:"0.14em",color:"rgba(255,255,255,0.25)",cursor:"pointer",padding:0,transition:"color 0.15s" }}
              onMouseEnter={e=>{e.currentTarget.style.color="rgba(255,255,255,0.55)";}} onMouseLeave={e=>{e.currentTarget.style.color="rgba(255,255,255,0.25)";}}>ADMIN</button>
            <Icon id="chevron-r" size={10} color="rgba(255,255,255,0.15)"/>
            <span style={{ fontFamily:"'Space Mono',monospace",fontSize:"0.46rem",letterSpacing:"0.14em",color:"rgba(255,255,255,0.55)" }}>PACKAGES</span>
          </div>
          <div style={{ flex:1 }}/>
          <button onClick={()=>setModalPkg("new")} style={{ display:"flex", alignItems:"center", gap:"0.45rem", height:34, padding:"0 1.1rem", background:"rgba(240,236,227,0.9)", border:"none", color:"#16181c", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.72rem", letterSpacing:"0.14em", cursor:"pointer", borderRadius:0, transition:"background 0.15s" }}
            onMouseEnter={e=>{e.currentTarget.style.background="#f0ece3";}} onMouseLeave={e=>{e.currentTarget.style.background="rgba(240,236,227,0.9)";}}>
            <Icon id="plus" size={12} color="#16181c"/> ADD PACKAGE
          </button>
          <div style={{ display:"flex", alignItems:"center", gap:"0.5rem", padding:"0.35rem 0.75rem 0.35rem 0.4rem", border:"1px solid rgba(255,255,255,0.08)" }}>
            <div style={{ width:26, height:26, background:"rgba(240,236,227,0.12)", display:"flex", alignItems:"center", justifyContent:"center" }}>
              <span style={{ fontFamily:"'Anton',sans-serif", fontSize:"0.7rem" }}>A</span>
            </div>
          </div>
        </header>

        {/* main */}
        <main style={{ flex:1, overflowY:"auto", scrollbarWidth:"thin", scrollbarColor:"rgba(255,255,255,0.08) transparent" }}>
          <div style={{ padding:"1.75rem", maxWidth:1200, margin:"0 auto" }}>

            {/* heading */}
            <div style={{ display:"flex", alignItems:"flex-end", justifyContent:"space-between", gap:"1rem", marginBottom:"1.75rem", flexWrap:"wrap" }}>
              <div>
                <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.46rem", letterSpacing:"0.18em", color:"rgba(240,236,227,0.28)", marginBottom:"0.4rem" }}>ADMIN · PACKAGES</div>
                <h1 style={{ fontFamily:"'Anton',sans-serif", fontSize:"clamp(1.8rem,3vw,2.5rem)", letterSpacing:"0.08em", margin:0 }}>PACKAGES</h1>
              </div>
              <div style={{ display:"flex", gap:"1.5rem" }}>
                <div style={{ textAlign:"center" as const }}>
                  <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"1.5rem", letterSpacing:"0.06em", color:"rgba(100,210,130,0.9)" }}>{active}</div>
                  <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.38rem", letterSpacing:"0.12em", color:"rgba(240,236,227,0.28)" }}>ACTIVE</div>
                </div>
                <div style={{ textAlign:"center" as const }}>
                  <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"1.5rem", letterSpacing:"0.06em", color:"rgba(255,90,70,0.7)" }}>{inactive}</div>
                  <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.38rem", letterSpacing:"0.12em", color:"rgba(240,236,227,0.28)" }}>INACTIVE</div>
                </div>
                <div style={{ textAlign:"center" as const }}>
                  <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"1.5rem", letterSpacing:"0.06em", color:"rgba(240,236,227,0.7)" }}>{packages.length}</div>
                  <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.38rem", letterSpacing:"0.12em", color:"rgba(240,236,227,0.28)" }}>TOTAL</div>
                </div>
              </div>
            </div>

            {/* ── TABLE ── */}
            <div style={{ background:"#1e2026", border:"1px solid rgba(255,255,255,0.07)", overflow:"hidden", marginBottom:"1.5rem" }}>
              <table style={{ width:"100%", borderCollapse:"collapse" }}>
                <thead>
                  <tr style={{ borderBottom:"1px solid rgba(255,255,255,0.07)" }}>
                    {["SAMPLE","PACKAGE NAME","PRICE","STATUS","ACTIONS"].map(h => (
                      <th key={h} style={{ padding:"0.75rem 1rem", textAlign:"left" as const, fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.12em", color:"rgba(240,236,227,0.3)", fontWeight:"normal" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {packages.map((pkg, i) => (
                    <tr key={pkg.id} style={{ borderBottom:"1px solid rgba(255,255,255,0.04)", animation:`pkg-fadein 0.3s ease-out ${i*0.04}s both`, transition:"background 0.12s" }}
                      onMouseEnter={e=>{(e.currentTarget as HTMLTableRowElement).style.background="rgba(255,255,255,0.025)";}}
                      onMouseLeave={e=>{(e.currentTarget as HTMLTableRowElement).style.background="transparent";}}>
                      {/* image */}
                      <td style={{ padding:"0.85rem 1rem", width:72 }}>
                        <div style={{ width:56, height:42, overflow:"hidden", border:"1px solid rgba(255,255,255,0.08)", flexShrink:0, background:"rgba(255,255,255,0.03)", display:"flex", alignItems:"center", justifyContent:"center" }}>
                          {pkg.imageUrl ? (
                            <img src={pkg.imageUrl} alt="" style={{ width:"100%", height:"100%", objectFit:"cover", display:"block" }}/>
                          ) : <Icon id="image" size={16} color="rgba(255,255,255,0.1)"/>}
                        </div>
                      </td>
                      {/* name */}
                      <td style={{ padding:"0.85rem 1rem" }}>
                        <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"0.95rem", letterSpacing:"0.06em", color:"rgba(240,236,227,0.82)", marginBottom:"0.25rem" }}>{pkg.name}</div>
                        <div style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.77rem", color:"rgba(240,236,227,0.38)", lineHeight:1.55, maxWidth:380 }}>{pkg.description}</div>
                      </td>
                      {/* price */}
                      <td style={{ padding:"0.85rem 1rem", whiteSpace:"nowrap" }}>
                        <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"1.1rem", letterSpacing:"0.06em", color:"rgba(240,236,227,0.8)" }}>₱{pkg.price.toLocaleString("en-PH")}</div>
                      </td>
                      {/* status */}
                      <td style={{ padding:"0.85rem 1rem", whiteSpace:"nowrap" }}>
                        <span style={{ display:"inline-flex", alignItems:"center", gap:"0.35rem", padding:"0.22rem 0.6rem", border:`1px solid ${pkg.status==="active"?"rgba(100,210,130,0.25)":"rgba(255,90,70,0.2)"}`, background:pkg.status==="active"?"rgba(100,210,130,0.07)":"rgba(255,90,70,0.05)" }}>
                          <span style={{ width:5, height:5, borderRadius:"50%", background:pkg.status==="active"?"rgba(100,210,130,0.9)":"rgba(255,90,70,0.7)" }}/>
                          <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.4rem", letterSpacing:"0.1em", color:pkg.status==="active"?"rgba(100,210,130,0.9)":"rgba(255,90,70,0.75)" }}>{pkg.status.toUpperCase()}</span>
                        </span>
                      </td>
                      {/* actions */}
                      <td style={{ padding:"0.85rem 1rem", whiteSpace:"nowrap" }}>
                        <div style={{ display:"flex", gap:"0.4rem" }}>
                          {/* EDIT */}
                          <button onClick={()=>setModalPkg(pkg)} style={{ display:"flex", alignItems:"center", gap:"0.3rem", padding:"0.35rem 0.7rem", background:"rgba(100,180,255,0.06)", border:"1px solid rgba(100,180,255,0.15)", color:"rgba(100,180,255,0.75)", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"0.62rem", letterSpacing:"0.14em", cursor:"pointer", borderRadius:0, transition:"all 0.15s" }}
                            onMouseEnter={e=>{e.currentTarget.style.background="rgba(100,180,255,0.14)";e.currentTarget.style.color="rgba(100,180,255,0.95)";}} onMouseLeave={e=>{e.currentTarget.style.background="rgba(100,180,255,0.06)";e.currentTarget.style.color="rgba(100,180,255,0.75)";}}>
                            <Icon id="edit" size={11}/> EDIT
                          </button>
                          {/* DEACTIVATE / ACTIVATE */}
                          <button onClick={()=>setConfirm({ msg:pkg.status==="active"?`Deactivate "${pkg.name}"? It will no longer be visible to customers.`:`Activate "${pkg.name}"? It will be visible to customers again.`, onOk:()=>{toggleStatus(pkg.id);showToast(`Package ${pkg.status==="active"?"deactivated":"activated"}.`);setConfirm(null);} })}
                            style={{ display:"flex", alignItems:"center", gap:"0.3rem", padding:"0.35rem 0.7rem", background:pkg.status==="active"?"rgba(255,200,80,0.06)":"rgba(100,210,130,0.06)", border:`1px solid ${pkg.status==="active"?"rgba(255,200,80,0.18)":"rgba(100,210,130,0.18)"}`, color:pkg.status==="active"?"rgba(255,200,80,0.75)":"rgba(100,210,130,0.75)", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"0.62rem", letterSpacing:"0.14em", cursor:"pointer", borderRadius:0, transition:"all 0.15s" }}
                            onMouseEnter={e=>{e.currentTarget.style.filter="brightness(1.2)";}} onMouseLeave={e=>{e.currentTarget.style.filter="brightness(1)";}}>
                            <Icon id={pkg.status==="active"?"eye-off":"eye"} size={11} color={pkg.status==="active"?"rgba(255,200,80,0.75)":"rgba(100,210,130,0.75)"}/>
                            {pkg.status==="active" ? "DEACTIVATE" : "ACTIVATE"}
                          </button>
                          {/* DELETE */}
                          <button onClick={()=>setConfirm({ msg:`Delete "${pkg.name}" permanently? This cannot be undone.`, onOk:()=>deletePkg(pkg.id) })}
                            style={{ display:"flex", alignItems:"center", gap:"0.3rem", padding:"0.35rem 0.7rem", background:"rgba(255,90,70,0.05)", border:"1px solid rgba(255,90,70,0.15)", color:"rgba(255,90,70,0.65)", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"0.62rem", letterSpacing:"0.14em", cursor:"pointer", borderRadius:0, transition:"all 0.15s" }}
                            onMouseEnter={e=>{e.currentTarget.style.background="rgba(255,90,70,0.12)";e.currentTarget.style.color="rgba(255,90,70,0.95)";}} onMouseLeave={e=>{e.currentTarget.style.background="rgba(255,90,70,0.05)";e.currentTarget.style.color="rgba(255,90,70,0.65)";}}>
                            <Icon id="trash" size={11}/> DELETE
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {packages.length === 0 && (
                <div style={{ padding:"4rem 2rem", textAlign:"center" as const }}>
                  <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"3rem", letterSpacing:"0.06em", color:"rgba(255,255,255,0.04)", lineHeight:1 }}>NO PACKAGES.</div>
                  <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.85rem", color:"rgba(240,236,227,0.28)", marginTop:"0.75rem" }}>Click ADD PACKAGE to create your first package.</p>
                </div>
              )}
            </div>

            {/* ── CARD GRID (mobile) ── */}
            <div className="pkg-cards" style={{ display:"none", flexDirection:"column", gap:"0.85rem" }}>
              {packages.map(pkg => (
                <div key={pkg.id} style={{ background:"#1e2026", border:"1px solid rgba(255,255,255,0.07)", overflow:"hidden" }}>
                  {pkg.imageUrl && <img src={pkg.imageUrl} alt="" style={{ width:"100%", height:140, objectFit:"cover", display:"block" }}/>}
                  <div style={{ padding:"1rem" }}>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:"0.5rem", marginBottom:"0.5rem" }}>
                      <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"1rem", letterSpacing:"0.06em", color:"rgba(240,236,227,0.85)" }}>{pkg.name}</div>
                      <span style={{ fontFamily:"'Anton',sans-serif", fontSize:"1rem", letterSpacing:"0.06em", color:"rgba(240,236,227,0.75)", flexShrink:0 }}>₱{pkg.price.toLocaleString("en-PH")}</span>
                    </div>
                    <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.78rem", color:"rgba(240,236,227,0.4)", lineHeight:1.55, margin:"0 0 0.85rem" }}>{pkg.description}</p>
                    <div style={{ display:"flex", gap:"0.4rem", flexWrap:"wrap" }}>
                      <button onClick={()=>setModalPkg(pkg)} style={{ display:"flex",alignItems:"center",gap:"0.3rem",padding:"0.35rem 0.7rem",background:"rgba(100,180,255,0.06)",border:"1px solid rgba(100,180,255,0.15)",color:"rgba(100,180,255,0.75)",fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:"0.62rem",letterSpacing:"0.14em",cursor:"pointer",borderRadius:0 }}>
                        <Icon id="edit" size={11}/> EDIT
                      </button>
                      <button onClick={()=>toggleStatus(pkg.id)} style={{ display:"flex",alignItems:"center",gap:"0.3rem",padding:"0.35rem 0.7rem",background:"rgba(255,200,80,0.06)",border:"1px solid rgba(255,200,80,0.18)",color:"rgba(255,200,80,0.75)",fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:"0.62rem",letterSpacing:"0.14em",cursor:"pointer",borderRadius:0 }}>
                        {pkg.status==="active"?"DEACTIVATE":"ACTIVATE"}
                      </button>
                      <button onClick={()=>setConfirm({msg:`Delete "${pkg.name}"?`,onOk:()=>deletePkg(pkg.id)})} style={{ display:"flex",alignItems:"center",gap:"0.3rem",padding:"0.35rem 0.7rem",background:"rgba(255,90,70,0.05)",border:"1px solid rgba(255,90,70,0.15)",color:"rgba(255,90,70,0.65)",fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:"0.62rem",letterSpacing:"0.14em",cursor:"pointer",borderRadius:0 }}>
                        <Icon id="trash" size={11}/> DELETE
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ height:"2rem" }}/>
          </div>
        </main>
      </div>

      {/* modals */}
      {modalPkg !== null && (
        <PackageModal pkg={modalPkg==="new"?null:modalPkg} onClose={()=>setModalPkg(null)} onSave={savePkg}/>
      )}
      {confirm && <ConfirmModal msg={confirm.msg} onOk={confirm.onOk} onCancel={()=>setConfirm(null)}/>}

      {/* toast */}
      {toast && (
        <div style={{ position:"fixed", bottom:"1.5rem", left:"50%", transform:"translateX(-50%)", background:"rgba(30,32,38,0.98)", border:"1px solid rgba(255,255,255,0.12)", padding:"0.65rem 1.25rem", fontFamily:"'DM Sans',sans-serif", fontSize:"0.85rem", color:"rgba(240,236,227,0.8)", display:"flex", alignItems:"center", gap:"0.55rem", zIndex:700, boxShadow:"0 8px 32px rgba(0,0,0,0.4)", animation:"pkg-fadein 0.2s ease-out", whiteSpace:"nowrap" }}>
          <Icon id="check" size={14} color="rgba(100,210,130,0.8)"/> {toast}
        </div>
      )}

      <style>{`
        input::placeholder,textarea::placeholder{color:rgba(240,236,227,0.2);}
        input,textarea,select{border-radius:0!important;-webkit-appearance:none;appearance:none;}
        ::-webkit-scrollbar{width:4px;height:4px;} ::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.08);}
        @keyframes pkg-fadein{from{opacity:0;transform:translateY(6px);}to{opacity:1;transform:translateY(0);}}
        .pkg-sb{display:flex;}
        @media(max-width:960px){.pkg-sb{display:none!important;}.pkg-menu{display:flex!important;}}
        @media(max-width:720px){
          table.pkg-table{display:none;}
          .pkg-cards{display:flex!important;}
        }
      `}</style>
    </div>
  );
}
