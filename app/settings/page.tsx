"use client";

import { Sun, Volume2, VolumeX, Moon, SunMedium, Thermometer } from "lucide-react";
import { useSettings } from "@/store/settings";
import { approximateStorageBytes } from "@/lib/storage";
import { useEffect, useState } from "react";

export default function SettingsPage() {
  const settings = useSettings((s) => s.settings);
  const update = useSettings((s) => s.update);
  const [bytes, setBytes] = useState(0);

  useEffect(() => {
    setBytes(approximateStorageBytes());
  }, []);

  const Toggle = ({ on, onClick, label, description, iconOn, iconOff }: any) => (
    <button onClick={onClick} className="card w-full text-left flex items-center gap-3">
      <div className="w-10 h-10 rounded-lg bg-coal-700 flex items-center justify-center text-ember-400">
        {on ? iconOn : iconOff}
      </div>
      <div className="flex-1">
        <div className="font-medium">{label}</div>
        <div className="text-xs text-coal-500">{description}</div>
      </div>
      <div
        className={`w-11 h-6 rounded-full relative transition ${on ? "bg-ember-500" : "bg-coal-700"}`}
      >
        <div
          className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
            on ? "translate-x-5" : "translate-x-0.5"
          }`}
        />
      </div>
    </button>
  );

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Settings</h1>

      <Toggle
        on={settings.sound}
        onClick={() => update({ sound: !settings.sound })}
        label="Sound alerts"
        description="Beep when a phase ends"
        iconOn={<Volume2 size={20} />}
        iconOff={<VolumeX size={20} />}
      />

      <Toggle
        on={settings.theme === "light"}
        onClick={() => update({ theme: settings.theme === "light" ? "dark" : "light" })}
        label="Light mode"
        description="Switch to a light theme"
        iconOn={<Sun size={20} />}
        iconOff={<Moon size={20} />}
      />

      <Toggle
        on={settings.sunMode}
        onClick={() => update({ sunMode: !settings.sunMode })}
        label="Sun mode"
        description="Max-contrast UI for direct-sunlight readability"
        iconOn={<SunMedium size={20} />}
        iconOff={<SunMedium size={20} />}
      />

      <button
        onClick={() => update({ units: settings.units === "F" ? "C" : "F" })}
        className="card w-full text-left flex items-center gap-3"
      >
        <div className="w-10 h-10 rounded-lg bg-coal-700 flex items-center justify-center text-ember-400">
          <Thermometer size={20} />
        </div>
        <div className="flex-1">
          <div className="font-medium">Temperature units</div>
          <div className="text-xs text-coal-500">Tap to toggle</div>
        </div>
        <span className="chip-active">°{settings.units}</span>
      </button>

      <div className="card">
        <div className="text-sm font-medium">Storage</div>
        <div className="text-xs text-coal-500 mt-1">
          Approx. {(bytes / 1024).toFixed(1)} KB used. Browser localStorage caps at ~5 MB.
        </div>
      </div>

      <div className="card text-xs text-coal-500 leading-relaxed">
        <strong className="text-white">Install as app:</strong> On iOS, tap the share icon in
        Safari and choose <em>Add to Home Screen</em>. On Android/Chrome, look for the install
        prompt in the address bar.
      </div>

      <div className="text-center text-xs text-coal-500 pt-4">
        Grill Master Companion · v0.1
      </div>
    </div>
  );
}
