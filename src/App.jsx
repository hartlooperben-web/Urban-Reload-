import { useMemo, useState } from "react";
import "./index.css";

const weapons = [
  ["C6","Pistol","Found in all gun crates."],["Sawned-Off","Shotgun","Found in all gun crates."],
  ["Uzi","SMG","Found in all gun crates."],["AK","Rifle","Found in all gun crates."],
  ["MP5","SMG","Found in all gun crates."],["AUG","Rifle","Found in the second and third gun crates."],
  ["MK14","Rifle","Found in the second and third gun crates."],["M4","Rifle","Found in the second and third gun crates."],
  ["SPAS-12","Shotgun","Found in the second and third gun crates."],["G36","Rifle","Found in the second and third gun crates."],
  ["VX-45","Rifle","Weapon information can be added by the community."],["M60","LMG","Weapon information can be added by the community."]
].map(([name,type,description])=>({name,type,description}));

const values = [
  ["RPG","1x","999"],["Tickets","5000x","5000"],["Tickets","1000x","1000"],
  ["Xmas RPG","1x","2000"],["AWP","1x","2000"],["Dragon","1x","1000"],["Skin Packs","1x","1200"]
].map(([name,quantity,value])=>({name,quantity,value}));

const attachments = [
  {name:"Weapon Attachments",type:"Attachments",description:"Attachment information and weapon compatibility can be expanded by the community."}
];

const news = [{
  title:"🌆 THE NEW CITY UPDATE",
  date:"Urban Reload Update",
  body:"Explore the new city with streets, towers, a park, a harbor and a subway. Red zones include Chinatown, the Bank and the Park. The bank heist is available in both cities. The city rotates with the old city every 6 hours after the event.",
  extra:"The update also introduced the Axe, Old Sword and Scythe, 56 melee skins across 5 cases (200 tickets), the Jesko and the Ignis pack.",
  codes:"NEWCITY · URBANCITY · MELEE"
}];

const pages = ["Home","Weapons","Attachments","Value List","Trading","News"];
export default function App(){
  const [page,setPage]=useState("Home");
  const [search,setSearch]=useState("");
  const filtered=useMemo(()=>{
    const q=search.trim().toLowerCase();
    if(!q)return weapons;
    return weapons.filter(w=>(w.name+" "+w.type+" "+w.description).toLowerCase().includes(q));
  },[search]);
  return <div className="app">
    <header className="navbar">
      <button className="brand" onClick={()=>setPage("Home")}><span className="brand-mark">UR</span><span className="brand-name">URBAN <span>RELOAD</span><small>COMMUNITY WIKI</small></span></button>
      <nav>{pages.map(p=><button key={p} className={"nav-link "+(page===p?"active":"")} onClick={()=>setPage(p)}>{p}</button>)}</nav>
    </header>
    <main className="content">
      {page==="Home"&&<section className="welcome-section">
        <p className="eyebrow">THE COMMUNITY DATABASE</p><h1>URBAN <span>RELOAD</span><br/>WIKI</h1>
        <p className="intro">Your community source for weapons, attachments, trading values and the latest Urban Reload news.</p>
        <div className="home-actions">{pages.slice(1).map(p=><button key={p} className="action-button" onClick={()=>setPage(p)}>{p} ↗</button>)}</div>
        <div className="credit">CREATED BY <strong>FISHY</strong></div>
      </section>}
      {page==="Weapons"&&<><div className="page-heading"><p className="eyebrow">DATABASE</p><h1>WEAPONS</h1><p>Browse weapons available in Urban Reload.</p></div><input className="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search weapons..."/><div className="item-grid">{filtered.map(w=><article className="item-card" key={w.name}><span className="tag">{w.type}</span><h2>{w.name}</h2><p>{w.description}</p></article>)}</div></>}
      {page==="Attachments"&&<><div className="page-heading"><p className="eyebrow">DATABASE</p><h1>ATTACHMENTS</h1><p>Weapon attachment reference.</p></div><div className="item-grid">{attachments.map(a=><article className="item-card" key={a.name}><span className="tag">{a.type}</span><h2>{a.name}</h2><p>{a.description}</p></article>)}</div></>}
      {page==="Value List"&&<><div className="page-heading"><p className="eyebrow">TRADING DATABASE</p><h1>VALUE LIST</h1><p>Community item values. Values may change over time.</p></div><div className="table-wrap"><table><thead><tr><th>ITEM</th><th>QUANTITY</th><th>VALUE (ROBUX)</th></tr></thead><tbody>{values.map((v,i)=><tr key={i}><td>{v.name}</td><td>{v.quantity}</td><td className="price">{v.value}</td></tr>)}</tbody></table></div></>}
      {page==="Trading"&&<><div className="page-heading"><p className="eyebrow">COMMUNITY GUIDELINES</p><h1>TRADING</h1><p>Keep every trade safe and within the game.</p></div><div className="item-grid"><article className="item-card"><span className="tag">RULE 01</span><h2>In-game trades only</h2><p>All trades must take place inside Urban Reload.</p></article><article className="item-card"><span className="tag">RULE 02</span><h2>No real-life money</h2><p>Trading items for real-world money is not allowed.</p></article><article className="item-card"><span className="tag">RULE 03</span><h2>No account trading</h2><p>Do not buy, sell or trade Roblox accounts.</p></article></div></>}
      {page==="News"&&<><div className="page-heading"><p className="eyebrow">LATEST UPDATES</p><h1>NEWS</h1><p>Updates and announcements from Urban Reload.</p></div>{news.map(n=><article className="news-card" key={n.title}><span className="tag">{n.date}</span><h2>{n.title}</h2><p>{n.body}</p><p>{n.extra}</p><div className="codes">ACTIVE CODES: {n.codes}</div></article>)}</>}
    </main>
    <footer><span>URBAN <b>RELOAD</b> WIKI</span><span>Created by Fishy · Community project</span></footer>
  </div>
}
