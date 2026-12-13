// Copyright (c) 2026 Khoa Cao. All rights reserved.

import React, { useState, useEffect } from "react";

import { ModalBox } from "./common/modalBox";
import { useMissionStore } from "../store/useMissionStore";
import { missionAPI, organizationAPI } from "../services/api";
import { RotateCcw } from "lucide-react";

import type { MissionPlanningFormProps } from "../types/missions";
import type { OrgUser } from "../types/organization";

export const MissionPlanningForm: React.FC<MissionPlanningFormProps> = ({
  drones = [],
  onMissionCreated,
}) => {
  const {
    waypoints,
    clearWaypoint,
    altitude,
    setAltitude,
    missionType,
    setMissionType,
    speed,
    setSpeed,
    gridSpacing,
    setGridSpacing,
  } = useMissionStore();
  const [name, setName] = useState("");
  const [pilotId, setPilotId] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [droneId, setDroneId] = useState<number | null>(null);
  const [showDeployConfirm, setShowDeployConfirm] = useState(false);
  const [warningMessage, setWarningMessage] = useState<string | null>(null);
  const [pilots, setPilots] = useState<OrgUser[]>([]);

  useEffect(() => {
    organizationAPI
      .getOrgUsers()
      .then((data) => setPilots(data.filter((u) => u.role === "PILOT")))
      .catch((err) => console.error("Failed to load pilots:", err));
  }, []);

  const submitMission = async () => {
    setIsSaving(true);

    try {
      await missionAPI.createMission({
        name,
        horizontal_speed: speed,
        altitude_mode: "RELATIVE_TO_TAKEOFF",
        flight_altitude: altitude,
        assigned_to_id: pilotId,
        waypoints: waypoints,
        grid_spacing: gridSpacing,
        mission_type: missionType,
        drone_id: droneId,
      });

      setName("");
      setSpeed(15);
      clearWaypoint();
      onMissionCreated();
      setDroneId(null);
      setPilotId(null);
      setShowDeployConfirm(false);
    } catch (error: any) {
      console.error(error);
      setWarningMessage(
        error?.response?.data?.detail ||
          "Failed to deploy mission. Please check your connection or permissions.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  // Admin saves mission
  const handleSave = (e: React.FormEvent) => {
    const minWaypoints = missionType === "AREA" ? 3 : 2;

    e.preventDefault();
    if (!name.trim() || waypoints.length < minWaypoints) {
      setWarningMessage(
        `Please enter a mission name and select at least ${minWaypoints} waypoints on the map.`,
      );
      return;
    }

    setShowDeployConfirm(true);
  };

  const selectedDrone = drones.find((d) => d.id === droneId);
  const selectedDroneLabel = selectedDrone
    ? `${selectedDrone.name} (${selectedDrone.serial_number})`
    : "Any Available Drone";

  const selectedPilotLabel =
    pilots.find((p) => p.id === pilotId)?.email || "Unassigned";

  return (
    <form
      onSubmit={handleSave}
      className="space-y-3.5 border-b border-white/15 pb-4"
    >
      {/* Header + Subtle Clear Action */}
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-white">Mission Planning</h2>
        {waypoints.length > 0 && (
          <button
            type="button"
            onClick={clearWaypoint}
            title="Clear all plotted waypoints on the map"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 transition cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Clear {waypoints.length} pts</span>
          </button>
        )}
      </div>

      <div className="space-y-1">
        <label
          htmlFor="mission-name-input"
          className="text-[15px] font-medium text-slate-200"
        >
          Mission Name
        </label>
        <input
          id="mission-name-input"
          placeholder="DTLA Sector 04"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full bg-[#0b0d12]/60 px-3 py-2 rounded-lg border border-white/15 focus:border-[#2563eb] text-xs text-white placeholder-slate-400 outline-none transition"
        />
      </div>

      <div className="space-y-1.5">
        <span className="text-[15px] font-medium text-slate-200 block">
          Flight Mode
        </span>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setMissionType("LINEAR")}
            className={`py-2 px-3 rounded-lg text-xs font-medium border transition cursor-pointer ${
              missionType === "LINEAR"
                ? "bg-[#2563eb] border-[#2563eb] text-white shadow-sm shadow-[#2563eb]/25"
                : "bg-[#0b0d12]/60 border-white/15 text-slate-300 hover:text-white hover:border-white/30"
            }`}
          >
            Waypoint
          </button>
          <button
            type="button"
            onClick={() => setMissionType("AREA")}
            className={`py-2 px-3 rounded-lg text-xs font-medium border transition cursor-pointer ${
              missionType === "AREA"
                ? "bg-[#2563eb] border-[#2563eb] text-white shadow-sm shadow-[#2563eb]/25"
                : "bg-[#0b0d12]/60 border-white/15 text-slate-300 hover:text-white hover:border-white/30"
            }`}
          >
            Area Patrol
          </button>
        </div>
      </div>

      <div className="space-y-1.5 pt-0.5">
        <div className="flex justify-between items-center text-xs">
          <span className="text-[15px] font-medium text-slate-200">
            Altitude
          </span>
          <span className="font-mono tabular-nums font-semibold text-white">
            {altitude}m
          </span>
        </div>
        <input
          type="range"
          min="20"
          max="300"
          step="10"
          value={altitude}
          onChange={(e) => setAltitude(Number(e.target.value))}
          className="w-full accent-[#2563eb] cursor-pointer h-1 bg-white/15 rounded-lg"
        />
      </div>

      <div className="space-y-1.5">
        <div className="flex justify-between items-center text-xs">
          <span className="text-[15px] font-medium text-slate-200">Speed</span>
          <span className="font-mono tabular-nums font-medium text-white">
            {speed} m/s{" "}
            <span className="text-slate-300 font-normal">
              ({Math.round(speed * 3.6)} km/h)
            </span>
          </span>
        </div>
        <input
          type="range"
          min="2"
          max="20"
          step="1"
          value={speed}
          onChange={(e) => setSpeed(Number(e.target.value))}
          className="w-full accent-emerald-500 cursor-pointer h-1 bg-white/15 rounded-lg"
        />
      </div>

      {missionType === "AREA" && (
        <div className="space-y-1.5">
          <div className="flex justify-between items-center text-xs">
            <span className="text-[15px] font-medium text-slate-200">
              Grid Spacing
            </span>
            <span className="font-mono tabular-nums font-medium text-white">
              {gridSpacing} m
            </span>
          </div>
          <input
            type="range"
            min="10"
            max="80"
            step="5"
            value={gridSpacing}
            onChange={(e) => setGridSpacing(Number(e.target.value))}
            className="w-full accent-[#2563eb] cursor-pointer h-1 bg-white/15 rounded-lg"
          />
        </div>
      )}

      <div className="grid grid-cols-2 gap-2 pt-0.5">
        <select
          value={droneId || ""}
          onChange={(e) =>
            setDroneId(e.target.value ? Number(e.target.value) : null)
          }
          className="w-full bg-[#0b0d12]/60 px-2.5 py-1.5 rounded-lg border border-white/15 focus:border-[#2563eb] text-xs text-[#d1d5db] outline-none transition cursor-pointer"
        >
          <option className="bg-[#111622] text-white" value="">
            Any Drone
          </option>
          {drones.map((d) => (
            <option key={d.id} value={d.id} className="bg-[#111622] text-white">
              {d.name} ({d.serial_number})
            </option>
          ))}
        </select>

        <select
          value={pilotId || ""}
          onChange={(e) =>
            setPilotId(e.target.value ? Number(e.target.value) : null)
          }
          className="w-full bg-[#0b0d12]/60 px-2.5 py-1.5 rounded-lg border border-white/15 focus:border-[#2563eb] text-xs text-[#d1d5db] outline-none transition cursor-pointer"
        >
          <option className="bg-[#111622] text-white" value="">
            Unassigned
          </option>
          {pilots.map((p) => (
            <option key={p.id} value={p.id} className="bg-[#111622] text-white">
              {p.email} {p.is_licensed ? "" : "(Unlicensed)"}
            </option>
          ))}
        </select>
      </div>

      <button
        type="submit"
        disabled={isSaving}
        className="text-[15px] w-full bg-[#2563eb] hover:bg-[#1d4ed8] active:scale-[0.99] text-white py-2 rounded-lg text-xs font-semibold transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSaving ? "Deploying..." : "Deploy Mission"}
      </button>

      <ModalBox
        isOpen={showDeployConfirm}
        size="xl"
        variant={droneId ? "info" : "warning"}
        title="Confirm Mission Deployment"
        cancelText="Cancel"
        confirmText="Confirm & Deploy"
        isLoading={isSaving}
        onCancel={() => setShowDeployConfirm(false)}
        onConfirm={() => {
          setShowDeployConfirm(false);
          submitMission().catch(console.error);
        }}
        message={
          <div className="space-y-3">
            <div className="bg-white/5 border border-white/10 rounded-xl p-3 space-y-1.5 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-[15px] text-slate-400">Mission Name</span>
                <span className="text-[15px] font-semibold text-white text-right">
                  {name}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[15px] text-slate-400">Flight Mode</span>
                <span className="text-[15px] text-slate-200">
                  {missionType === "AREA" ? "Area Patrol" : "Waypoint"}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[15px] text-slate-400">
                  Altitude / Speed
                </span>
                <span className="text-[15px] font-mono text-slate-200">
                  {altitude}m • {speed} m/s
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[15px] text-slate-400">Waypoints</span>
                <span className="text-[15px] font-mono text-sky-400">
                  {waypoints.length} pts
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[15px] text-slate-400">Drone</span>
                <span
                  className={droneId ? "text-emerald-400" : "text-amber-400"}
                >
                  {selectedDroneLabel}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[15px] text-slate-400">Pilot</span>
                <span className="text-[15px] text-slate-200">
                  {selectedPilotLabel}
                </span>
              </div>
            </div>

            {!droneId && (
              <p className="text-[12px] text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-lg p-2.5 leading-relaxed">
                No specific drone assigned — the Pilot will have authority to
                pick any available drone from the depot.
              </p>
            )}
          </div>
        }
      />

      <ModalBox
        isOpen={warningMessage !== null}
        variant="warning"
        title="Action Required"
        message={warningMessage}
        confirmText="OK"
        onConfirm={() => setWarningMessage(null)}
      />
    </form>
  );
};
