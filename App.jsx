import { useEffect, useMemo, useState } from "react";

const API = "/api";
const nav = [
  ["Dashboard","⌂"],["Shipments","▣"],["Tracking","⌖"],["Fleet","▰"],
  ["Warehouse","▤"],["Reports","▥"],["Users","♙"],["Settings","⚙"]
];
const demoShipments = [
  {id:1,trackingNumber:"SL1001",customer:"ABC Traders",origin:"Ahmedabad",destination:"Mumbai",status:"IN_TRANSIT",createdAt:"2026-11-27"},
  {id:2,trackingNumber:"SL1002",customer:"Global Mart",origin:"Rajkot",destination:"Surat",status:"DELIVERED",createdAt:"2026-11-27"},
  {id:3,trackingNumber:"SL1003",customer:"Sky Enterprises",origin:"Vadodara",destination:"Pune",status:"IN_TRANSIT",createdAt:"2026-11-26"},
  {id:4,trackingNumber:"SL1004",customer:"Vijay Import",origin:"Ahmedabad",destination:"Delhi",status:"PENDING",createdAt:"2026-11-26"},
  {id:5,trackingNumber:"SL1005",customer:"Om Logistics",origin:"Gandhinagar",destination:"Mumbai",status:"DELIVERED",createdAt:"2026-11-25"}
];
const demoFleet = [
  {vehicleNo:"GJ01AB1234",type:"Truck",driver:"Rakesh Patel",status:"Active",location:"Ahmedabad"},
  {vehicleNo:"GJ01CD5678",type:"Container",driver:"Manish Parmar",status:"In Service",location:"Rajkot"},
  {vehicleNo:"GJ01EF9012",type:"Truck",driver:"Kiran Solanki",status:"Active",location:"Surat"},
  {vehicleNo:"GJ01GH3456",type:"Mini Truck",driver:"Amit Vora",status:"Active",location:"Vadodara"}
];
const demoInventory = [
  {itemId:"IT1001",name:"Packaging Box",category:"Packaging",quantity:1200,location:"WH-A01",status:"In Stock"},
  {itemId:"IT1002",name:"Pallet",category:"Material",quantity:350,location:"WH-A02",status:"In Stock"},
  {itemId:"IT1003",name:"Stretch Film",category:"Packaging",quantity:500,location:"WH-B01",status:"Low Stock"},
  {itemId:"IT1004",name:"Label Roll",category:"Consumable",quantity:2000,location:"WH-B02",status:"In Stock"}
];

function App() {
  const [page,setPage] = useState("Dashboard");
  const [shipments,setShipments] = useState(demoShipments);
  const [fleet,setFleet] = useState(demoFleet);
  const [inventory,setInventory] = useState(demoInventory);
  const [tracking,setTracking] = useState("SL1001");
  const [query,setQuery] = useState("");
  const [showCreate,setShowCreate] = useState(false);
  const [form,setForm] = useState({origin:"",destination:"",customer:""});
  const [apiMode,setApiMode] = useState("demo");

  useEffect(() => {
    fetch(`${API}/shipments`).then(r=>{if(!r.ok) throw Error(); return r.json();})
      .then(data=>{if(Array.isArray(data)){setShipments(data);setApiMode("live");}})
      .catch(()=>setApiMode("demo"));
    fetch(`${API}/fleet`).then(r=>r.ok?r.json():[]).then(d=>{if(d?.length)setFleet(d)}).catch(()=>{});
    fetch(`${API}/inventory`).then(r=>r.ok?r.json():[]).then(d=>{if(d?.length)setInventory(d)}).catch(()=>{});
  },[]);

  const active = useMemo(()=>shipments.filter(s=>s.status==="IN_TRANSIT").length,[shipments]);
  const delivered = useMemo(()=>shipments.filter(s=>s.status==="DELIVERED").length,[shipments]);
  const selected = shipments.find(s=>s.trackingNumber===tracking) || shipments[0];

  async function createShipment(e) {
    e.preventDefault();
    const body={...form,status:"CREATED"};
    try {
      const r=await fetch(`${API}/shipments`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
      if(!r.ok) throw Error();
      const item=await r.json(); setShipments([item,...shipments]); setApiMode("live");
    } catch {
      const item={...body,id:Date.now(),trackingNumber:`SL${1000+shipments.length+1}`,createdAt:new Date().toISOString()};
      setShipments([item,...shipments]);
    }
    setForm({origin:"",destination:"",customer:""});setShowCreate(false);
  }
  async function updateStatus(s,status) {
    try { await fetch(`${API}/shipments/${s.trackingNumber}/status`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({status})}); } catch {}
    setShipments(shipments.map(x=>x.trackingNumber===s.trackingNumber?{...x,status}:x));
  }

  return <div className="app">
    {page==="Login" ? <Login onLogin={()=>setPage("Dashboard")}/> : <>
      <aside className="sidebar">
        <div className="brand"><span className="brandIcon">🚚</span><b>Smart Logistics</b></div>
        <div className="nav">{nav.map(([n,ic])=><button key={n} className={page===n?"active":""} onClick={()=>setPage(n)}><span>{ic}</span>{n}</button>)}</div>
        <div className="sideFoot"><div className="avatar">A</div><div><b>Admin</b><small>Operations Manager</small></div></div>
      </aside>
      <main className="main">
        <header className="header"><div><span className="crumb">SMART LOGISTICS /</span><h1>{page}</h1></div><div className="profile"><span>🔔</span><div className="avatar">A</div><div><b>Admin</b><small>admin@logistics.com</small></div></div></header>
        <div className="page">
          {page==="Dashboard" && <Dashboard shipments={shipments} active={active} delivered={delivered} fleet={fleet}/>}
          {page==="Shipments" && <section className="panel"><div className="panelHead"><div><h2>Shipments</h2><p>Manage and track all shipments</p></div><button className="primary" onClick={()=>setShowCreate(true)}>＋ Create Shipment</button></div><div className="filters"><input placeholder="⌕  Search by Shipment ID, Customer..." value={query} onChange={e=>setQuery(e.target.value)}/><select><option>All Status</option><option>In Transit</option><option>Delivered</option></select><select><option>All Dates</option></select></div><ShipmentTable shipments={shipments.filter(s=>(s.trackingNumber+s.origin+s.destination+(s.customer||"")).toLowerCase().includes(query.toLowerCase()))} onTrack={s=>{setTracking(s.trackingNumber);setPage("Tracking")}} onStatus={updateStatus}/></section>}
          {page==="Tracking" && <section className="panel"><div className="panelHead"><div><h2>Live Tracking</h2><p>Track your shipment in real time</p></div><div className="trackSearch"><input value={tracking} onChange={e=>setTracking(e.target.value)} placeholder="Shipment ID"/><button className="primary">⌕ Track</button></div></div>{selected?<div className="trackingGrid"><div className="timeline"><h3>Shipment: {selected.trackingNumber}</h3><StatusPill status={selected.status}/>{["Order Created","Picked Up","In Transit","Out for Delivery","Delivered"].map((x,i)=><div className={`timeItem ${i<(["CREATED","PICKED_UP","IN_TRANSIT","OUT_FOR_DELIVERY","DELIVERED"].indexOf(selected.status))?"done":""}`} key={x}><i/ ><div><b>{x}</b><small>{i===0?"27 Nov 2026, 09:15 AM":i===2?"27 Nov 2026, 02:10 PM":"Shipment event"}</small></div></div>)}</div><RouteMap shipment={selected}/></div>:<p>No shipment found for this tracking ID.</p>}</section>}
          {page==="Fleet" && <section className="panel"><div className="panelHead"><div><h2>Fleet Management</h2><p>Manage vehicles and drivers</p></div><button className="primary">＋ Add Vehicle</button></div><div className="stats four"><Stat label="Total Vehicles" value={fleet.length+52} icon="🚚"/><Stat label="Active" value={fleet.filter(x=>x.status==="Active").length+45} icon="🟢"/><Stat label="In Service" value="6" icon="🛠"/><Stat label="Inactive" value="2" icon="⛔"/></div><table><thead><tr><th>Vehicle No.</th><th>Type</th><th>Driver</th><th>Status</th><th>Last Location</th><th>Action</th></tr></thead><tbody>{fleet.map(x=><tr key={x.vehicleNo}><td><b>{x.vehicleNo}</b></td><td>{x.type}</td><td>{x.driver}</td><td><StatusPill status={x.status}/></td><td>{x.location}</td><td>◉　✎</td></tr>)}</tbody></table></section>}
          {page==="Warehouse" && <section className="panel"><div className="panelHead"><div><h2>Warehouse Inventory</h2><p>Manage stock and warehouse items</p></div><button className="primary">＋ Add Item</button></div><table><thead><tr><th>Item ID</th><th>Item Name</th><th>Category</th><th>Quantity</th><th>Location</th><th>Status</th></tr></thead><tbody>{inventory.map(x=><tr key={x.itemId}><td><b>{x.itemId}</b></td><td>{x.name}</td><td>{x.category}</td><td>{x.quantity.toLocaleString()}</td><td>{x.location}</td><td><span className={`pill ${x.status==="Low Stock"?"warn":"good"}`}>{x.status}</span></td></tr>)}</tbody></table></section>}
          {page==="Reports" && <Dashboard shipments={shipments} active={active} delivered={delivered} fleet={fleet}/>}
          {page==="Users" && <section className="panel"><h2>Users & Access</h2><p>Manage logistics administrators, operators and warehouse users.</p><div className="userCard"><div className="avatar">A</div><div><b>Admin User</b><small>admin@logistics.com · Administrator</small></div><StatusPill status="Active"/></div></section>}
          {page==="Settings" && <section className="panel"><h2>Platform Settings</h2><p>Application preferences and environment information.</p><div className="settingsRow"><span>API Connection</span><StatusPill status={apiMode==="live"?"Connected":"Demo Mode"}/></div><div className="settingsRow"><span>Environment</span><b>Smart Logistics DevOps</b></div></section>}
        </div>
      </main>
      {showCreate && <div className="modalBack"><form className="modal" onSubmit={createShipment}><div className="panelHead"><h2>Create Shipment</h2><button type="button" onClick={()=>setShowCreate(false)}>✕</button></div><label>Customer<input required value={form.customer} onChange={e=>setForm({...form,customer:e.target.value})}/></label><label>Origin<input required value={form.origin} onChange={e=>setForm({...form,origin:e.target.value})}/></label><label>Destination<input required value={form.destination} onChange={e=>setForm({...form,destination:e.target.value})}/></label><button className="primary">Create shipment</button></form></div>}
    </>}
  </div>;
}
function Login({onLogin}) { return <div className="login"><div className="loginHero"><h1>🚚 Smart Logistics</h1><h2>Shipment & Tracking Platform</h2><p>Real-time Tracking　 •　 Fleet Management　 •　 Warehouse Control</p></div><form className="loginForm" onSubmit={e=>{e.preventDefault();onLogin()}}><h2>Welcome Back</h2><p>Login to your account</p><label>Email<input type="email" required placeholder="admin@logistics.com"/></label><label>Password<input type="password" required placeholder="Enter your password"/></label><button className="primary">Login</button><small>Demo UI · Authentication must be integrated before production use.</small></form></div>; }
function Stat({label,value,icon}) {return <div className="stat"><span>{icon}</span><div><small>{label}</small><b>{value}</b></div></div>}
function Dashboard({shipments,active,delivered,fleet}) {
 const max=Math.max(1,...[52,62,58,91,75,96,124]);
 return <><div className="welcome"><div><span className="eyebrow">OVERVIEW</span><h2>Welcome back, Admin 👋</h2><p>Here is what's happening with your logistics operations today.</p></div><span className="dateTag">27 NOV 2026</span></div><div className="stats"><Stat label="Total Shipments" value={shipments.length+1243} icon="📦"/><Stat label="In Transit" value={active+431} icon="🚚"/><Stat label="Delivered" value={delivered+760} icon="✅"/><Stat label="Active Vehicles" value={fleet.length+52} icon="🚛"/></div><div className="dashGrid"><section className="panel chartPanel"><h3>Shipment Trends</h3><p>Weekly shipment volume</p><div className="chart">{[52,62,58,91,75,96,124].map((v,i)=><div className="barWrap" key={i}><div className="bar" style={{height:`${v/max*100}%`}}/><small>{["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][i]}</small></div>)}</div></section><section className="panel chartPanel"><h3>Delivery Status</h3><div className="donutWrap"><div className="donut"><b>1,248</b><small>Shipments</small></div><div className="legend"><span>🔵 Delivered　61%</span><span>🟢 In Transit　35%</span><span>🟠 Pending　4%</span></div></div></section><section className="panel"><div className="panelHead"><h3>Recent Shipments</h3><span className="muted">Latest activity</span></div><ShipmentTable shipments={shipments.slice(0,4)} compact/></section></div></>;
}
function ShipmentTable({shipments,onTrack,onStatus,compact=false}) {return <table><thead><tr><th>Shipment ID</th><th>Customer</th><th>Origin</th><th>Destination</th><th>Status</th>{!compact&&<th>Created At</th>}<th>Action</th></tr></thead><tbody>{shipments.map(s=><tr key={s.trackingNumber}><td><b>{s.trackingNumber}</b></td><td>{s.customer||"Customer"}</td><td>{s.origin}</td><td>{s.destination}</td><td><StatusPill status={s.status}/></td>{!compact&&<td>{s.createdAt?.slice(0,10)}</td>}<td><button className="linkButton" onClick={()=>onTrack?.(s)}>◉ View</button></td></tr>)}{!shipments.length&&<tr><td colSpan="7">No shipments found.</td></tr>}</tbody></table>}
function StatusPill({status}) {const v=(status||"").replaceAll("_"," ");return <span className={`pill ${v==="DELIVERED"||v==="Active"?"good":v==="IN TRANSIT"||v==="In Service"?"info":"warn"}`}>{v}</span>}
function RouteMap({shipment}) {return <div className="routeMap"><div className="mapGrid"/><div className="mapPin start">●<b>{shipment.origin}</b></div><svg viewBox="0 0 500 300" preserveAspectRatio="none"><path d="M70 70 C140 30 150 180 245 140 S360 90 420 240" fill="none" stroke="#2563eb" strokeWidth="6" strokeDasharray="10 7"/></svg><div className="truckPin">🚚</div><div className="mapPin end">●<b>{shipment.destination}</b></div><span className="mapLabel">SIMULATED ROUTE PREVIEW</span></div>}
export default App;
