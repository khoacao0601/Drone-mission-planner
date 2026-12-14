// Copyright (c) 2026 Khoa Cao. All rights reserved.

import React, { useState, useEffect } from "react";
import type { MissionDetailsCardProps, Mission, Drone } from "../types/missions";
import { useAuthStore } from "../store/useAuthStore";
import { StatusBadge } from "./statusBadge";
import {
  formatDateTime,
  formatAltitudeMode,
  formatAuditLog,
} from "../utils/formatters";

const hasPilotPickedUpAssignedDrone = (mission: Mission, drones: Drone[]) => {
  if (!mission.drone_id || !mission.assigned_to_id) return false;
  return drones.some(
    (d) =>
      d.id === mission.drone_id &&
      d.status === "IN_MISSION" &&
      d.current_operator_id === mission.assigned_to_id,
  );
};

export const MissionDetailsCard: React.FC<MissionDetailsCardProps> = ({
  mission,
  isAdmin,
  drones = [],
  onPlanNewRoute,
  onStatusChange,
}) => {
  const user = useAuthStore((s) => s.user);
  const takeoffPoint = mission.waypoints[0];
  const isPickedUpByAssignedPilot = hasPilotPickedUpAssignedDrone(mission, drones);

  // Drones currently picked up from the depot by the logged-in Pilot
  const myPickedUpDrones = drones.filter(
    (d) => d.status === "IN_MISSION" && d.current_operator_id === user?.id,
  );

  // Check if the mission's assigned drone is already in the Pilot's picked-up list
  const isAssignedDronePickedUp = myPickedUpDrones.some(
    (d) => d.id === mission.drone_id,
  );

  const mustPickAssignedDrone = Boolean(
    mission.drone &&
    !isAssignedDronePickedUp &&
    mission.drone.status === "AVAILABLE",
  );

  const [selectedDroneId, setSelectedDroneId] = useState<string>("");

  useEffect(() => {
    if (isAssignedDronePickedUp && mission.drone_id) {
      setSelectedDroneId(String(mission.drone_id));
    } else if (!mustPickAssignedDrone && myPickedUpDrones.length > 0) {
      setSelectedDroneId(String(myPickedUpDrones[0].id));
    } else {
      setSelectedDroneId("");
    }
  }, [mission.id, mission.drone_id, isAssignedDronePickedUp, drones.length]);

  const isAlternativeLog = mission.description?.startsWith("Assigned Drone:");

  return (
    <div className="space-y-3.5 border-b border-white/15 pb-4">
      <div className="flex justify-between items-start gap-2">
        <div className="flex items-start gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onPlanNewRoute}
            className="text-[#d1d5db] hover:text-white w-7 h-7 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-xs cursor-pointer transition flex items-center justify-center shrink-0 mt-0.5"
            title="Return to Route Planning"
          >
            ←
          </button>
          <div className="min-w-0">
            <h3 className="text-[18px] font-semibold text-sm text-white leading-tight truncate">
              {mission.name}
            </h3>
            <div className="text-[12px] text-[11px] text-slate-200 mt-0.5">
              Created: {formatDateTime(mission.created_at)}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[12px] px-1.5 py-0.5 rounded text-[9px] font-mono font-semibold bg-white/15 text-white border border-white/20">
            {mission.mission_type}
          </span>
          <StatusBadge status={mission.status} />
        </div>
      </div>

      {/* Audit Note if Alternative Drone was used, otherwise normal description */}
      {mission.description && (
        <div
          className={`text-[11px] rounded-xl border px-3 py-2 ${
            isAlternativeLog
              ? "bg-amber-500/10 border-amber-500/30 text-amber-200 space-y-1"
              : "text-slate-200 border-white/10 bg-white/5"
          }`}
        >
          {isAlternativeLog
            ? mission.description.split(" | ").map((line) => (
                <div key={line} className="font-medium">
                  • {formatAuditLog(line)}
                </div>
              ))
            : mission.description}
        </div>
      )}

      <div className="border-y border-white/15 divide-y divide-white/15">
        <div className="grid grid-cols-2">
          <div className="py-2.5 pr-3">
            <span className="text-[15px] font-medium text-slate-200 block">
              Altitude
            </span>
            <span className="text-[12px] font-mono tabular-nums font-semibold text-white mt-0.5 block">
              {mission.flight_altitude}m{" "}
              {formatAltitudeMode(mission.altitude_mode)}
            </span>
          </div>
          <div className="py-2.5 pl-3 border-l border-white/15">
            <span className="text-[15px] font-medium text-slate-200 block">
              Speed
            </span>
            <span className="text-[12px] font-mono tabular-nums font-semibold text-whit mt-0.5 block whitespace-nowrap">
              {mission.horizontal_speed} m/s (
              {Math.round(mission.horizontal_speed * 3.6)} km/h)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2">
          <div className="py-2.5 pr-3 min-w-0">
            <span className="text-[15px] font-medium text-slate-200 block">
              Pilot
            </span>
            <span className="font-medium text-white text-xs mt-0.5 block truncate">
              {mission.assigned_to ? mission.assigned_to.email : "Unassigned"}
            </span>
          </div>
          <div className="py-2.5 pl-3 border-l border-white/15">
            <span className="text-[15px] font-medium text-slate-200 block">
              Takeoff
            </span>
            <span className="font-mono tabular-nums text-white text-xs mt-0.5 block whitespace-nowrap">
              {takeoffPoint
                ? `${takeoffPoint.lat.toFixed(4)}, ${takeoffPoint.lng.toFixed(4)}`
                : "N/A"}
            </span>
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center gap-2">
        <div className="min-w-0">
          <span className="text-[12px] uppercase tracking-wider font-medium text-slate-300 block">
            {isAlternativeLog ? "Active Alternative Drone" : "Assigned Drone"}
          </span>
          <span className="font-semibold text-white text-sm mt-1 block truncate">
            {mission.drone ? mission.drone.name : "Any Drone (Pilot Choice)"}
          </span>
        </div>
        {mission.drone && (
          <span className="font-mono tabular-nums text-[15px] font-semibold font-mono tabular-nums text-xs font-medium text-slate-200 bg-white/[0.06] px-2.5 py-1 rounded-md border border-white/10 whitespace-nowrap shrink-0 whitespace-nowrap shrink-0">
            {mission.drone.serial_number}
          </span>
        )}
      </div>

      {isAdmin && mission.status === "ASSIGNED" && (
        <div className="text-[15px] px-3 py-2 rounded-xl border border-white/10 bg-white/5 text-slate-200">
          {isPickedUpByAssignedPilot
            ? "✓ Assigned Pilot has picked up this drone and is ready for takeoff."
            : "⏳ Waiting for assigned Pilot to pick up drone in Fleet Dispatch."}
        </div>
      )}

      {!isAdmin && mission.status === "ASSIGNED" && (
        <div className="space-y-2">
          {mustPickAssignedDrone || myPickedUpDrones.length === 0 ? (
            <div className="flex items-start gap-2 text-[11px] text-amber-200/90 bg-amber-500/10 border border-amber-500/25 px-3 py-2 rounded-xl leading-relaxed">
              <span className="shrink-0 mt-0.5">⚠️</span>
              <span>
                {mustPickAssignedDrone ? (
                  <>
                    Assigned drone ({mission.drone?.name} -{" "}
                    {mission.drone?.serial_number}) is available in depot. Pick
                    it up in{" "}
                    <strong className="text-white">Fleet Dispatch</strong>{" "}
                    before starting.
                  </>
                ) : (
                  <>
                    No drone picked up yet. Check out a unit in{" "}
                    <strong className="text-white">Fleet Dispatch</strong>{" "}
                    before starting.
                  </>
                )}
              </span>
            </div>
          ) : (
            <div className="space-y-1.5">
              <label
                htmlFor="deploy-drone-select"
                className="text-[11px] text-[#9ca3af] block"
              >
                {mission.drone && !isAssignedDronePickedUp
                  ? "Alternative Picked-Up Drone (Notify Admin)"
                  : "Deploy With Picked-Up Drone"}
              </label>
              <select
                id="deploy-drone-select"
                value={selectedDroneId}
                onChange={(e) => setSelectedDroneId(e.target.value)}
                className="w-full bg-[#0b0d12]/60 px-2.5 py-1.5 rounded-lg border border-white/15 focus:border-[#2563eb] text-[#e5e7eb] text-xs outline-none cursor-pointer"
              >
                {myPickedUpDrones.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.serial_number})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}

      {isAdmin && (
        <div className="grid grid-cols-2 gap-2 pt-0.5">
          <button
            type="button"
            onClick={onPlanNewRoute}
            className="text-[15px] bg-white/10 hover:bg-white/15 active:scale-[0.99] text-[#e5e7eb] py-1.5 px-2.5 rounded-lg text-xs font-medium border border-white/15 transition cursor-pointer flex items-center justify-center gap-1"
          >
            <span>+ New Route</span>
          </button>

          {mission.status === "ASSIGNED" && (
            <button
              type="button"
              onClick={() => onStatusChange(mission.id, "CANCELLED")}
              className="text-[15px] bg-red-500/15 hover:bg-red-500/25 text-red-300 border border-red-500/30 rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer transition"
            >
              Cancel Mission
            </button>
          )}
        </div>
      )}

      {!isAdmin && mission.status === "ASSIGNED" && (
        <button
          disabled={
            !selectedDroneId ||
            mustPickAssignedDrone ||
            user?.is_licensed === false
          }
          className="w-full bg-[#2563eb] hover:bg-[#1d4ed8] active:scale-[0.99] text-white py-2 rounded-lg text-xs font-semibold transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          type="button"
          onClick={() =>
            onStatusChange(mission.id, "IN_PROGRESS", Number(selectedDroneId))
          }
        >
          Start Mission
        </button>
      )}

      {!isAdmin && mission.status === "IN_PROGRESS" && (
        <button
          className="text-[15px] w-full bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] text-white py-2 rounded-lg text-xs font-semibold transition cursor-pointer"
          type="button"
          onClick={() => onStatusChange(mission.id, "COMPLETED")}
        >
          Complete Mission
        </button>
      )}
    </div>
  );
};
