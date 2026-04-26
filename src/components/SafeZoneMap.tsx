import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Shield, AlertTriangle, Minus, Plus, Send, MessageSquare, Navigation, Settings2 } from "lucide-react";
import { MapContainer, TileLayer, Circle, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import GlassCard from "./GlassCard";
import StatusBadge from "./StatusBadge";
import { toast } from "sonner";
import { getAllPeople } from "@/lib/personStore";
import { sendSafeZoneAlert } from "@/lib/emailUtils";

// Fix Leaflet default icon
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

const patientIcon = new L.DivIcon({
  className: "",
  html: `<div style="display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;background:hsl(199 89% 48% / 0.25);border:2px solid hsl(199 89% 48%);box-shadow:0 0 12px hsl(199 89% 48% / 0.4);">
    <div style="width:14px;height:14px;border-radius:50%;background:hsl(199 89% 48%);"></div>
  </div>`,
  iconSize: [36, 36],
  iconAnchor: [18, 18],
});

const homeIcon = new L.DivIcon({
  className: "",
  html: `<div style="display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:50%;background:hsl(142 71% 45% / 0.25);border:2px solid hsl(142 71% 45%);">
    <div style="width:10px;height:10px;border-radius:50%;background:hsl(142 71% 45%);"></div>
  </div>`,
  iconSize: [30, 30],
  iconAnchor: [15, 15],
});

// Component to recenter map
function RecenterMap({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
}

const SafeZoneMap = () => {
  // default coordinates for AIT Chikkamagaluru campus (will be replaced by GPS when available)
  const [homeLocation, setHomeLocation] = useState<[number, number]>([13.3333, 75.7833]);
  const [patientLocation, setPatientLocation] = useState<[number, number]>([13.3333, 75.7833]);
  const [safeRadius, setSafeRadius] = useState(500); // meters
  const [isInZone, setIsInZone] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [isZoneActive, setIsZoneActive] = useState(false);
  const [dispatchedEmails, setDispatchedEmails] = useState<string[]>([]);
  const [locationLoaded, setLocationLoaded] = useState(false);
  const [simulatingExit, setSimulatingExit] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Get real GPS location and keep updating patient position
  useEffect(() => {
    if ("geolocation" in navigator) {
      const watcher = navigator.geolocation.watchPosition(
        (pos) => {
          const loc: [number, number] = [pos.coords.latitude, pos.coords.longitude];
          // update patient location every time GPS reports a fix
          setPatientLocation(loc);
          if (!locationLoaded) {
            setHomeLocation(loc);
            setLocationLoaded(true);
          }
        },
        () => {
          // if we fail, still mark as loaded so map renders
          setLocationLoaded(true);
        },
        { enableHighAccuracy: true, maximumAge: 10000, timeout: 5000 }
      );

      // fallback: after 10s without a fix, render with default AIT location
      const fallback = setTimeout(() => {
        if (!locationLoaded) setLocationLoaded(true);
      }, 10000);

      return () => {
        navigator.geolocation.clearWatch(watcher);
        clearTimeout(fallback);
      };
    } else {
      setLocationLoaded(true);
    }
  }, []);

  // Check if patient is inside zone
  const checkBoundary = useCallback((patientLoc: [number, number], homeLoc: [number, number], radius: number) => {
    const distance = getDistanceMeters(patientLoc, homeLoc);
    return distance <= radius;
  }, []);

  // Update zone status when locations change
  useEffect(() => {
    const inside = checkBoundary(patientLocation, homeLocation, safeRadius);
    const wasInZone = isInZone;
    setIsInZone(inside);

    if (wasInZone && !inside && isZoneActive) {
      toast.error("⚠️ Zone Breach Detected!", {
        description: "Executing automated emergency protocols.",
        duration: 5000,
      });
      
      const distanceMeters = Math.round(getDistanceMeters(patientLocation, homeLocation));
      
      // Dispatch emails
      const people = getAllPeople();
      const emails = people.filter(p => p.email).map(p => p.email as string);
      setDispatchedEmails(emails);

      // Trigger Functional Emails via EmailJS
      emails.forEach(email => {
         sendSafeZoneAlert(email, distanceMeters);
      });
    }
    
    // Reset emails when re-entering zone or deactivating
    if ((inside || !isZoneActive) && dispatchedEmails.length > 0) {
      setDispatchedEmails([]);
    }
  }, [patientLocation, homeLocation, safeRadius, checkBoundary, isZoneActive]);

  // Simulate patient moving outside
  const simulateExit = () => {
    if (simulatingExit) {
      // Return to home
      setPatientLocation(homeLocation);
      setSimulatingExit(false);
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    setSimulatingExit(true);
    let step = 0;
    const maxSteps = 20;
    const targetLat = homeLocation[0] + 0.008; // ~800m north
    const targetLng = homeLocation[1] + 0.005;

    intervalRef.current = setInterval(() => {
      step++;
      const progress = step / maxSteps;
      const lat = homeLocation[0] + (targetLat - homeLocation[0]) * progress;
      const lng = homeLocation[1] + (targetLng - homeLocation[1]) * progress;
      setPatientLocation([lat, lng]);

      if (step >= maxSteps) {
        if (intervalRef.current) clearInterval(intervalRef.current);
      }
    }, 300);
  };

  const handleToggleZone = () => {
    if (!isZoneActive) {
      setHomeLocation(patientLocation); // Center zone on current location
      setIsInZone(true); // Force in-zone check immediately
    }
    setIsZoneActive(!isZoneActive);
  };

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const distanceFromHome = Math.round(getDistanceMeters(patientLocation, homeLocation));

  return (
    <div className="space-y-4">
      {/* Map */}
      <GlassCard className="relative overflow-hidden p-0">
        <div className="h-[45vh] w-full overflow-hidden rounded-2xl">
          {locationLoaded && (
            <MapContainer
              center={patientLocation}
              zoom={15}
              style={{ height: "100%", width: "100%", borderRadius: "1rem" }}
              zoomControl={false}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
                url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
              />
              {/* recenter map to the live patient coordinates */}
              <RecenterMap center={patientLocation} zoom={15} />

              {/* Safe zone circle */}
              <Circle
                center={homeLocation}
                radius={safeRadius}
                pathOptions={{
                  color: !isZoneActive ? "hsl(220, 14%, 71%)" : isInZone ? "hsl(142, 71%, 45%)" : "hsl(0, 72%, 60%)",
                  fillColor: !isZoneActive ? "hsl(220, 14%, 71%)" : isInZone ? "hsl(142, 71%, 45%)" : "hsl(0, 72%, 60%)",
                  fillOpacity: isZoneActive ? 0.08 : 0.04,
                  weight: 2,
                  dashArray: "8 6",
                }}
              />

              {/* Home marker */}
              <Marker position={homeLocation} icon={homeIcon}>
                <Popup>
                  <strong>Home (Safe Zone Center)</strong>
                  <br />
                  Radius: {safeRadius}m
                </Popup>
              </Marker>

              {/* Patient marker */}
              <Marker position={patientLocation} icon={patientIcon}>
                <Popup>
                  <strong>Patient Location</strong>
                  <br />
                  {distanceFromHome}m from home
                  <br />
                  Status: {isInZone ? "✅ Safe" : "⚠️ Outside Zone"}
                </Popup>
              </Marker>
            </MapContainer>
          )}
        </div>

        {/* Map overlay controls */}
        <div className="absolute left-3 top-3 z-[1000]">
          <div className="rounded-xl bg-foreground/60 px-3 py-1.5 text-[11px] font-medium text-primary-foreground backdrop-blur-md">
            <Navigation className="mr-1 inline h-3 w-3" />
            {distanceFromHome}m from home
          </div>
        </div>
      </GlassCard>

      {/* Safe Zone Radius Control */}
      <GlassCard>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Settings2 className="h-4 w-4 text-muted-foreground" />
            <p className="text-caption font-semibold text-muted-foreground">Safe Zone Radius</p>
          </div>
          <span className="text-headline text-primary font-bold">{safeRadius}m</span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSafeRadius(Math.max(100, safeRadius - 100))}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary text-foreground transition-colors hover:bg-secondary/80"
          >
            <Minus className="h-4 w-4" />
          </button>
          <input
            type="range"
            min={100}
            max={2000}
            step={50}
            value={safeRadius}
            onChange={(e) => setSafeRadius(Number(e.target.value))}
            className="flex-1 accent-primary"
          />
          <button
            onClick={() => setSafeRadius(Math.min(2000, safeRadius + 100))}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary text-foreground transition-colors hover:bg-secondary/80"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
        <div className="flex justify-between text-[10px] text-muted-foreground">
          <span>100m</span>
          <span>1000m</span>
          <span>2000m</span>
        </div>
        
        <div className="mt-5 border-t border-border pt-4">
           <button 
             onClick={handleToggleZone}
             className={`w-full rounded-xl py-3.5 font-bold text-sm transition-all shadow-md active:scale-95 flex items-center justify-center gap-2 ${
               isZoneActive 
                ? 'bg-destructive/10 text-destructive border border-destructive/20 hover:bg-destructive/20' 
                : 'bg-primary text-white hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/20'
             }`}
           >
             {isZoneActive ? (
               <>Deactivate Safe Zone</>
             ) : (
               <><Shield className="h-4 w-4" /> Set Active Zone</>
             )}
           </button>
        </div>
      </GlassCard>

      {/* Status & Actions */}
      <GlassCard>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className={`h-5 w-5 ${!isZoneActive ? "text-muted-foreground" : isInZone ? "text-safe" : "text-destructive"}`} />
            <div>
              <p className="text-body font-medium">Monitoring Status</p>
              <StatusBadge 
                status={!isZoneActive ? "warning" : isInZone ? "safe" : "alert"} 
                label={!isZoneActive ? "Inactive" : isInZone ? "Inside Safe Zone" : "Breach Detected!"} 
              />
            </div>
          </div>
          <button
            onClick={simulateExit}
            className={`glass-button text-caption ${!isZoneActive && !simulatingExit ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}`}
            disabled={!isZoneActive && !simulatingExit}
          >
            {simulatingExit ? "Return Home" : "Simulate Exit"}
          </button>
        </div>
      </GlassCard>

      {/* Alert when outside */}
      <AnimatePresence>
        {!isInZone && isZoneActive && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
          >
            <GlassCard className="border-destructive/40 bg-destructive/10 shadow-[0_0_40px_hsla(0,84%,60%,0.2)]">
              <div className="flex flex-col gap-4">
                <div className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-full bg-destructive/20 flex items-center justify-center shrink-0">
                    <AlertTriangle className="h-6 w-6 text-destructive animate-pulse" />
                  </div>
                  <div className="flex-1 pt-1">
                    <p className="text-lg font-bold text-destructive tracking-tight">CRITICAL ALERT</p>
                    <p className="text-sm font-medium text-foreground/80 leading-relaxed mt-0.5">
                      Patient has breached the safe zone parameters! Currently <span className="text-destructive font-bold">{distanceFromHome}m</span> from home center.
                    </p>
                  </div>
                </div>
                
                <div className="bg-background/80 backdrop-blur-md rounded-xl p-4 border border-destructive/20 mt-1">
                   <div className="flex items-center gap-2 mb-3">
                     <Send className="h-4 w-4 text-primary" />
                     <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Automated Email Dispatch</p>
                   </div>
                   
                   <ul className="space-y-2.5">
                     {dispatchedEmails.length > 0 ? dispatchedEmails.map(email => (
                       <li key={email} className="flex items-center gap-2.5 text-sm font-semibold text-foreground bg-foreground/5 py-2 px-3 rounded-lg border border-border/50">
                         <div className="h-2 w-2 rounded-full bg-safe shrink-0 shadow-[0_0_8px_hsl(142,71%,45%)]" />
                         Alert dispatched to: <span className="text-primary truncate">{email}</span>
                       </li>
                     )) : (
                       <li className="flex flex-col items-center justify-center py-3 text-center bg-warning/10 rounded-lg border border-warning/20">
                         <span className="text-sm text-warning font-semibold">No caregiver emails registered!</span>
                         <span className="text-[10px] text-warning/80 mt-1">Please add a person with an email address using the Add feature to enable dispatch.</span>
                       </li>
                     )}
                   </ul>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

function getDistanceMeters(p1: [number, number], p2: [number, number]): number {
  const R = 6371000;
  const dLat = ((p2[0] - p1[0]) * Math.PI) / 180;
  const dLon = ((p2[1] - p1[1]) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((p1[0] * Math.PI) / 180) * Math.cos((p2[0] * Math.PI) / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default SafeZoneMap;
