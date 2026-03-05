import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Tooltip, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { supabase } from './lib/supabase/client';
import L from 'leaflet';

// 1. 样式彻底隔离：不使用任何 React 变量，直接用最原始的字符串
const CSS_CODE = ".map-page{height:100vh;width:100vw;position:relative}.top-title{position:absolute;top:10px;left:50%;transform:translateX(-50%);z-index:1001;background:#fff;padding:10px 20px;border-radius:30px;box-shadow:0 2px 10px rgba(0,0,0,0.2);color:#ff4757;font-weight:bold;font-size:18px}.info-panel{position:absolute;top:70px;left:10px;z-index:1000;width:180px;background:rgba(255,255,255,0.9);padding:10px;border-radius:10px;box-shadow:0 2px 8px rgba(0,0,0,0.1)}.info-row{margin-bottom:8px;border-bottom:1px solid #eee;padding-bottom:4px}.info-name{font-size:14px;font-weight:bold}.info-addr{font-size:11px;color:#888;display:block}.avatar-ui{background:#fff;border:3px solid;border-radius:50%;width:30px;height:30px;display:flex;align-items:center;justify-content:center;font-size:20px}";

// 2. 外部辅助函数
const getMarkerIcon = (name: string) => {
  let e = "📍", c = "#666";
  if (name.indexOf("我") > -1) { e = "🙋‍♂️"; c = "#ffa502"; }
  else if (name.indexOf("爸") > -1) { e = "👨"; c = "#2ed573"; }
  else if (name.indexOf("妈") > -1) { e = "👩"; c = "#ff4757"; }
  return L.divIcon({
    html: '<div class="avatar-ui" style="border-color:' + c + '">' + e + '</div>',
    className: 'custom-icon', iconSize: [36, 36], iconAnchor: [18, 36]
  });
};

function FlyToMe(p: any) {
  const map = useMap();
  useEffect(() => { if (p.pos) map.flyTo(p.pos, 15); }, [p.pos]);
  return null;
}

export default function App() {
  const [dataList, setDataList] = useState<any[]>([]);
  const [myPos, setMyPos] = useState<any>(null);
  const [addressMap, setAddressMap] = useState<any>({});
  const myName = localStorage.getItem('family_user_name') || "";

  // 获取街道名函数
  const queryAddr = async (u: string, la: number, lo: number) => {
    try {
      const res = await fetch("https://nominatim.openstreetmap.org/reverse?format=json&lat=" + la + "&lon=" + lo);
      const json = await res.json();
      const street = json.display_name.split(',')[0] || "未知路段";
      setAddressMap((prev: any) => ({ ...prev, [u]: street }));
    } catch (err) { console.log(err); }
  };

  useEffect(() => {
    const sync = async () => {
      const { data } = await supabase.from('family_members').select('*');
      if (data) {
        setDataList(data);
        data.forEach(m => {
          if (m.latitude && !addressMap[m.name]) queryAddr(m.name, m.latitude, m.longitude);
        });
      }
    };
    sync();
    const t = setInterval(sync, 5000);
    return () => clearInterval(t);
  }, [addressMap]);

  useEffect(() => {
    if (!myName) return;
    navigator.geolocation.watchPosition(async (gps) => {
      const la = gps.coords.latitude;
      const lo = gps.coords.longitude;
      setMyPos([la, lo]);
      await supabase.from('family_members').upsert({ name: myName, latitude: la, longitude: lo }, { onConflict: 'name' });
    }, () => {}, { enableHighAccuracy: true });
  }, [myName]);

  return (
    <div className="map-page">
      <style>{CSS_CODE}</style>
      
      <div className="top-title">松子玉米乐开怀 🌽</div>

      <div className="info-panel">
        <div className="info-name">📍 成员位置</div>
        {dataList.map(m => (
          <div key={m.name} className="info-row">
            <span className="info-name">{m.name}</span>
            <span className="info-addr">{addressMap[m.name] || "获取中..."}</span>
          </div>
        ))}
        <button onClick={() => {
          const v = prompt("你是谁?");
          if(v) { localStorage.setItem('family_user_name', v); window.location.reload(); }
        }} style={{marginTop:'10px', width:'100%'}}>切换身份</button>
      </div>

      <MapContainer center={[35, 105]} zoom={5} zoomControl={false} className="map-page">
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <FlyToMe pos={myPos} />
        {dataList.map(m => m.latitude && (
          <Marker key={m.name} position={[m.latitude, m.longitude]} icon={getMarkerIcon(m.name)}>
            <Tooltip permanent direction="top" offset={[0, -36]}>
              <span>{m.name}</span>
            </Tooltip>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}