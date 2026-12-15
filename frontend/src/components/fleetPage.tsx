// Copyright (c) 2026 Khoa Cao. All rights reserved.

import React, { useEffect, useState } from "react";
import { Search, ChevronLeft, ChevronRight, History } from "lucide-react";
import { droneAPI, missionAPI } from "../services/api";
import { useAuthStore } from "../store/useAuthStore";
import type { Drone, DroneStatus, Mission } from "../types/missions";
import { formatAuditLog } from "../utils/formatters";
import { ModalBox } from "./common/modalBox";

type PendingFleetAction =
  | { type: "PICKUP"; drone: Drone }
  | { type: "RELEASE"; drone: Drone }
  | { type: "TOGGLE_MAINTENANCE"; drone: Drone }
  | { type: "PICKUP_ALTERNATIVE"; mission: Mission; drone: Drone };

interface FeedbackState {
  title: string;
  message: string;
  variant: "info" | "danger";
}

export const FleetPage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === "ADMIN";
  const isUnlicensed = user?.is_licensed === false;

  const [drones, setDrones] = useState<Drone[]>([]);
  const [missions, setMissions] = useState<Mission[]>([]);
  const [altSelection, setAltSelection] = useState<Record<number, string>>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | DroneStatus>("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [pendingAction, setPendingAction] = useState<PendingFleetAction | null>(
    null,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  const filteredDrones = drones.filter((d) => {
    const matchesStatus = statusFilter === "ALL" || d.status === statusFilter;
    const keyword = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !keyword ||
      d.name.toLowerCase().includes(keyword) ||
      d.model.toLowerCase().includes(keyword) ||
      d.serial_number.toLowerCase().includes(keyword);
    return matchesStatus && matchesSearch;
  });

  const totalPages = Math.max(
    1,
    Math.ceil(filteredDrones.length / itemsPerPage),
  );
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * itemsPerPage;
  const paginatedDrones = filteredDrones.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  const filterTabs: {
    label: string;
    value: "ALL" | DroneStatus;
    count: number;
  }[] = [
    { label: "All", value: "ALL", count: drones.length },
    {
      label: "Available",
      value: "AVAILABLE",
      count: drones.filter((d) => d.status === "AVAILABLE").length,
    },
    {
      label: "In Mission",
      value: "IN_MISSION",
      count: drones.filter((d) => d.status === "IN_MISSION").length,
    },
    {
      label: "Maintenance",
      value: "MAINTENANCE",
      count: drones.filter((d) => d.status === "MAINTENANCE").length,
    },
  ];

  const fetchData = () => {
    droneAPI.getDrones().then(setDrones).catch(console.error);
    missionAPI.getMissions().then(setMissions).catch(console.error);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const getErrorMessage = (error: unknown, fallback: string) => {
    const err = error as { response?: { data?: { detail?: string } } };
    return err.response?.data?.detail || fallback;
  };

  const handleConfirmAction = async () => {
    if (!pendingAction) return;

    setIsSubmitting(true);
    try {
      if (pendingAction.type === "PICKUP") {
        await droneAPI.pickupDrone(pendingAction.drone.id);
        setFeedback({
          title: "Drone Checked Out",
          message: `${pendingAction.drone.name} (${pendingAction.drone.serial_number}) is now in your active fleet.`,
          variant: "info",
        });
      } else if (pendingAction.type === "RELEASE") {
        await droneAPI.releaseDrone(pendingAction.drone.id);
        setFeedback({
          title: "Drone Released",
          message: `${pendingAction.drone.name} (${pendingAction.drone.serial_number}) has been returned to the depot.`,
          variant: "info",
        });
      } else if (pendingAction.type === "TOGGLE_MAINTENANCE") {
        await droneAPI.toggleMaintenance(pendingAction.drone.id);
        const nextStatus =
          pendingAction.drone.status === "AVAILABLE"
            ? "MAINTENANCE"
            : "AVAILABLE";
        setFeedback({
          title: "Status Updated",
          message: `${pendingAction.drone.name} (${pendingAction.drone.serial_number}) is now ${nextStatus}.`,
          variant: "info",
        });
      } else if (pendingAction.type === "PICKUP_ALTERNATIVE") {
        const { mission, drone } = pendingAction;
        if (drone.status === "AVAILABLE") {
          await droneAPI.pickupDrone(drone.id);
        }
        await missionAPI.updateMissionStatus(mission.id, "ASSIGNED", drone.id);
        setFeedback({
          title: "Alternative Drone Assigned",
          message: `${drone.name} (${drone.serial_number}) has been assigned to "${mission.name}".`,
          variant: "info",
        });
      }

      setPendingAction(null);
      fetchData();
    } catch (error) {
      setPendingAction(null);
      setFeedback({
        title: "Action Failed",
        message: getErrorMessage(error, "Unable to complete fleet action."),
        variant: "danger",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const availableDrones = drones.filter((d) => d.status === "AVAILABLE");
  const myCheckedOutDrones = drones.filter(
    (d) => d.status === "IN_MISSION" && d.current_operator_id === user?.id,
  );

  // Active missions (ASSIGNED or IN_PROGRESS) for Admin monitoring
  const activeFleetMissions = missions.filter(
    (m) => m.status === "ASSIGNED" || m.status === "IN_PROGRESS",
  );

  // Pending ASSIGNED missions specifically for the logged-in Pilot
  const myAssignedMissions = missions.filter(
    (m) => m.status === "ASSIGNED" && m.assigned_to_id === user?.id,
  );

  // Candidates for alternative selection: either AVAILABLE in depot or already picked up by current user
  const alternativeCandidates = drones.filter(
    (d) =>
      d.status === "AVAILABLE" ||
      (d.status === "IN_MISSION" && d.current_operator_id === user?.id),
  );

  const getConfirmModalProps = () => {
    if (!pendingAction) return null;

    if (pendingAction.type === "PICKUP") {
      const { drone } = pendingAction;
      return {
        title: "Confirm Drone Pickup",
        variant: "info" as const,
        confirmText: "Confirm Pick Up",
        message: (
          <p>
            Check out <strong className="text-white">{drone.name}</strong>{" "}
            <span className="font-mono text-slate-300">
              ({drone.serial_number})
            </span>{" "}
            from the depot for your assigned mission?
          </p>
        ),
      };
    }

    if (pendingAction.type === "RELEASE") {
      const { drone } = pendingAction;
      return {
        title: "Release Drone to Depot",
        variant: "warning" as const,
        confirmText: "Confirm Release",
        message: (
          <p>
            Return <strong className="text-white">{drone.name}</strong>{" "}
            <span className="font-mono text-slate-300">
              ({drone.serial_number})
            </span>{" "}
            back to <strong className="text-white">AVAILABLE</strong> status?
          </p>
        ),
      };
    }

    if (pendingAction.type === "TOGGLE_MAINTENANCE") {
      const { drone } = pendingAction;
      const toMaintenance = drone.status === "AVAILABLE";
      return {
        title: toMaintenance
          ? "Set Drone to Maintenance"
          : "Restore Drone to Depot",
        variant: toMaintenance ? ("warning" as const) : ("info" as const),
        confirmText: toMaintenance ? "Set Maintenance" : "Set Available",
        message: (
          <p>
            {toMaintenance ? "Move" : "Restore"}{" "}
            <strong className="text-white">{drone.name}</strong>{" "}
            <span className="font-mono text-slate-300">
              ({drone.serial_number})
            </span>{" "}
            to{" "}
            <strong className="text-white">
              {toMaintenance ? "MAINTENANCE" : "AVAILABLE"}
            </strong>
            ?
          </p>
        ),
      };
    }

    const { mission, drone } = pendingAction;
    return {
      title: "Confirm Alternative Drone",
      variant: "warning" as const,
      confirmText: "Confirm & Assign",
      message: (
        <p>
          Assign <strong className="text-white">{drone.name}</strong>{" "}
          <span className="font-mono text-slate-300">
            ({drone.serial_number})
          </span>{" "}
          to mission <strong className="text-white">{mission.name}</strong>?
        </p>
      ),
    };
  };

  const confirmModal = getConfirmModalProps();

  return (
    <div className="w-full h-full overflow-y-auto bg-[#0b0d12]/80 backdrop-blur-md text-[#e5e7eb] p-5 md:p-6 lg:px-10">
      <div className="max-w-[1600px] mx-auto space-y-6">
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">
              Fleet Dispatch
            </h2>
            <p className="text-xs text-slate-300 mt-1 max-w-lg">
              {isAdmin
                ? "Manage depot availability, maintenance status, and active assignments."
                : "Pick up assigned units, choose available drones, and release after duty."}
            </p>
          </div>
          <button
            type="button"
            onClick={fetchData}
            className="bg-white/10 hover:bg-white/15 text-xs font-medium text-white px-3.5 py-2 rounded-xl border border-white/15 cursor-pointer transition flex items-center gap-2 active:scale-[0.99]"
          >
            <svg
              className="w-3.5 h-3.5 text-slate-200"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            <span>Refresh Depot</span>
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 bg-[#111622]/65 backdrop-blur-md rounded-2xl border border-white/15 divide-y md:divide-y-0 md:divide-x divide-white/15">
          <div className="px-5 py-4">
            <span className="text-[15px] font-medium text-slate-300">
              Total Fleet
            </span>
            <div className="text-2xl font-bold font-mono tabular-nums text-white mt-1">
              {drones.length}
            </div>
          </div>
          <div className="px-5 py-4">
            <span className="text-[15px] font-medium text-slate-300">
              Available in Depot
            </span>
            <div className="text-2xl font-bold font-mono tabular-nums text-white mt-1">
              {availableDrones.length}
            </div>
          </div>
          <div className="px-5 py-4">
            <span className="text-[15px] font-medium text-slate-300">
              Checked Out
            </span>
            <div className="text-2xl font-bold font-mono tabular-nums text-white mt-1">
              {drones.filter((d) => d.status === "IN_MISSION").length}
            </div>
          </div>
          <div className="px-5 py-4">
            <span className="text-[15px] font-medium text-slate-300">
              In Maintenance
            </span>
            <div className="text-2xl font-bold font-mono tabular-nums text-white mt-1">
              {drones.filter((d) => d.status === "MAINTENANCE").length}
            </div>
          </div>
        </div>

        {!isAdmin && (
          <>
            {/* Pilot Section 3: Mission Briefing */}
            <section className="space-y-2.5">
              <h3 className="text-[18px] text-sm font-semibold text-white">
                Mission Briefing ({myAssignedMissions.length} Assigned)
              </h3>

              <div className="bg-[#111622]/65 backdrop-blur-md rounded-2xl border border-white/15 divide-y divide-white/10">
                {myAssignedMissions.length === 0 ? (
                  <div className="px-5 py-3.5 text-xs text-slate-300">
                    You currently have no pending (ASSIGNED) missions.
                  </div>
                ) : (
                  <>
                    {myAssignedMissions.map((m) => {
                      const isPilotChoice = m.drone_id == null;
                      const assignedDrone = drones.find(
                        (d) => d.id === m.drone_id,
                      );
                      const isPickedByMe =
                        assignedDrone?.status === "IN_MISSION" &&
                        assignedDrone?.current_operator_id === user?.id;
                      const isAvailableInDepot =
                        assignedDrone?.status === "AVAILABLE";
                      const isUnavailable =
                        assignedDrone && !isPickedByMe && !isAvailableInDepot;
                      const selectedAlt =
                        altSelection[m.id] ||
                        (alternativeCandidates[0]
                          ? String(alternativeCandidates[0].id)
                          : "");

                      return (
                        <div
                          key={m.id}
                          className="px-5 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3"
                        >
                          <div className="space-y-0.5 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="text-[15px] font-semibold text-white">
                                {m.name}
                              </span>
                              <span className="text-[12px] font-mono text-slate-300">
                                ({m.mission_type})
                              </span>
                              {assignedDrone && (
                                <>
                                  <span className="text-white/30">•</span>
                                  <span className="text-[15px] text-slate-200">
                                    {assignedDrone.name}{" "}
                                    <span className="text-[15px] font-mono text-slate-300">
                                      ({assignedDrone.serial_number})
                                    </span>
                                  </span>
                                </>
                              )}
                            </div>
                            {m.description?.startsWith("Assigned Drone:") && (
                              <div className="text-[15px] text-amber-300">
                                {formatAuditLog(m.description)}
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {isPickedByMe && (
                              <span className="text-[15px] px-3 py-1 rounded-full text-[11px] font-medium bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                                ✓ Ready in Your Fleet
                              </span>
                            )}

                            {isAvailableInDepot && assignedDrone && (
                              <button
                                type="button"
                                disabled={isUnlicensed}
                                onClick={() =>
                                  setPendingAction({
                                    type: "PICKUP",
                                    drone: assignedDrone,
                                  })
                                }
                                className="text-[15px] bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs font-medium px-3.5 py-1.5 rounded-full cursor-pointer transition active:scale-[0.99] disabled:opacity-40 disabled:cursor-not-allowed"
                              >
                                Pick Up Assigned
                              </button>
                            )}

                            {(isUnavailable || isPilotChoice) && (
                              <div className="flex flex-wrap items-center gap-2.5">
                                <span className="text-[15px] text-amber-200">
                                  {isPilotChoice
                                    ? "Pilot Choice — Select unit:"
                                    : `⚠️ ${assignedDrone?.serial_number} unavailable (Notify Admin first):`}
                                </span>
                                <select
                                  value={selectedAlt}
                                  onChange={(e) =>
                                    setAltSelection({
                                      ...altSelection,
                                      [m.id]: e.target.value,
                                    })
                                  }
                                  className="text-[15px] bg-[#0b0d12]/80 text-xs text-white px-2.5 py-1 rounded-lg border border-white/15 outline-none"
                                >
                                  {alternativeCandidates.length === 0 ? (
                                    <option value="">
                                      No available drones
                                    </option>
                                  ) : (
                                    alternativeCandidates.map((cand) => (
                                      <option key={cand.id} value={cand.id}>
                                        {cand.name} ({cand.serial_number}) •{" "}
                                        {cand.status === "AVAILABLE"
                                          ? "In Depot"
                                          : "Picked by You"}
                                      </option>
                                    ))
                                  )}
                                </select>
                                <button
                                  type="button"
                                  disabled={!selectedAlt}
                                  onClick={() => {
                                    const altDrone = alternativeCandidates.find(
                                      (d) => d.id === Number(selectedAlt),
                                    );
                                    if (altDrone) {
                                      setPendingAction({
                                        type: "PICKUP_ALTERNATIVE",
                                        mission: m,
                                        drone: altDrone,
                                      });
                                    }
                                  }}
                                  className="text-[15px] bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-medium px-3.5 py-1.5 rounded-full cursor-pointer transition disabled:opacity-40"
                                >
                                  {isPilotChoice
                                    ? "Pick & Assign"
                                    : "Pick Alternative"}
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </>
                )}
              </div>
            </section>

            {/* Pilot Section 4: My Active Units */}
            <section className="space-y-2.5">
              {myCheckedOutDrones.length === 0 ? (
                <div className="bg-[#111622]/65 backdrop-blur-md rounded-2xl border border-white/15 px-5 py-3 flex flex-wrap justify-between items-center gap-2">
                  <span className="text-[18px] text-xs font-semibold text-white">
                    My Active Units (0)
                  </span>
                  <span className="text-[15px] text-xs text-slate-300">
                    No active hardware currently checked out.
                  </span>
                </div>
              ) : (
                <>
                  <h3 className="text-[18px] text-sm font-semibold text-white">
                    My Active Units ({myCheckedOutDrones.length})
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {myCheckedOutDrones.map((d) => {
                      const flyingMission = missions.find(
                        (m) =>
                          m.drone_id === d.id && m.status === "IN_PROGRESS",
                      );
                      return (
                        <div
                          key={d.id}
                          className="bg-[#111622]/65 backdrop-blur-md px-4 py-3 rounded-2xl border border-emerald-500/30 flex justify-between items-center gap-3"
                        >
                          <div className="min-w-0">
                            <div className="text-[15px] text-xs font-semibold text-white truncate">
                              {d.name}
                            </div>
                            <div className="text-[15px] font-mono text-slate-300 mt-0.5">
                              {d.serial_number}
                            </div>
                          </div>
                          {flyingMission ? (
                            <span className="px-3 py-1.5 rounded-full text-[15px] font-medium bg-sky-500/15 text-sky-300 border border-sky-500/30 shrink-0">
                              Flying: {flyingMission.name}
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                setPendingAction({ type: "RELEASE", drone: d })
                              }
                              className="text-[15px] bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 text-xs font-medium px-3 py-1.5 rounded-full border border-amber-500/30 cursor-pointer transition shrink-0"
                            >
                              Release
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </section>
          </>
        )}

        {isAdmin && (
          <section className="space-y-3">
            <h3 className="text-[18px] font-semibold text-white">
              Company Drone Depot
            </h3>

            <div className="bg-[#111622]/65 backdrop-blur-md rounded-2xl border border-white/15 overflow-hidden">
              {/* Toolbar: Search + Status Filter Tabs */}
              <div className="p-4 border-b border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="relative w-full lg:max-w-sm">
                  <Search
                    className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    aria-label="Search drones by name, model, or serial"
                    placeholder="Search by name, model, or serial..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="w-full bg-[#0b0d12]/70 pl-9 pr-3 py-1.5 rounded-xl border border-white/15 focus:border-[#2563eb] text-xs text-white placeholder-slate-400 outline-none transition"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {filterTabs.map((tab) => {
                    const isActive = statusFilter === tab.value;
                    return (
                      <button
                        key={tab.value}
                        type="button"
                        onClick={() => {
                          setStatusFilter(tab.value);
                          setCurrentPage(1);
                        }}
                        className={`text-[15px] px-3 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer border ${
                          isActive
                            ? "bg-[#2563eb] text-white border-[#2563eb]"
                            : "bg-white/5 text-slate-300 border-white/10 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        {tab.label} ({tab.count})
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Data Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/10 bg-white/[0.02] text-xs font-semibold uppercase tracking-wider text-slate-400">
                      <th className="text-[15px] py-3.5 px-5">Drone / Model</th>
                      <th className="text-[15px] py-3.5 px-5">Serial</th>
                      <th className="text-[15px] py-3.5 px-5">Status</th>
                      <th className="text-[15px] py-3.5 px-5">Assignment</th>
                      <th className="text-[15px] py-3.5 px-5">Action</th>
                      <th className="text-[15px] py-3.5 px-5 text-right">
                        Details
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10 text-[12px]">
                    {paginatedDrones.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="py-8 px-4 text-center text-slate-300"
                        >
                          <div className="space-y-2">
                            <p>No drones match your current filter.</p>
                            <button
                              type="button"
                              onClick={() => {
                                setSearchQuery("");
                                setStatusFilter("ALL");
                                setCurrentPage(1);
                              }}
                              className="text-xs text-[#38bdf8] hover:underline cursor-pointer"
                            >
                              Reset filters
                            </button>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      paginatedDrones.map((d) => {
                        const canRelease =
                          d.status === "IN_MISSION" &&
                          (isAdmin || d.current_operator_id === user?.id);
                        const flyingMission = missions.find(
                          (m) =>
                            m.drone_id === d.id && m.status === "IN_PROGRESS",
                        );
                        const requiredForMissions = activeFleetMissions.filter(
                          (m) => m.drone_id === d.id,
                        );

                        let statusDotColor = "bg-amber-400";
                        if (d.status === "AVAILABLE") {
                          statusDotColor = "bg-emerald-400";
                        } else if (d.status === "IN_MISSION") {
                          statusDotColor = "bg-[#2563eb]";
                        }

                        return (
                          <tr
                            key={d.id}
                            className="hover:bg-white/[0.03] transition-colors"
                          >
                            <td className="py-3 px-4">
                              <div className="font-semibold text-[15px] text-white">
                                {d.name}
                              </div>
                              <div className="text-[14px] text-slate-400 mt-0.5">
                                {d.model}
                              </div>
                            </td>

                            <td className="py-3 px-4 font-mono tabular-nums text-slate-300 whitespace-nowrap text-[18px]">
                              {d.serial_number}
                            </td>

                            <td className="py-3 px-4 whitespace-nowrap">
                              <td className="py-3 px-4 whitespace-nowrap">
                                <span className="text-[15px] inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-white/[0.06] border border-white/10 text-xs font-mono font-medium text-slate-200">
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full ${statusDotColor}`}
                                  />
                                  {d.status}
                                </span>
                              </td>
                            </td>

                            <td className="py-3.5 px-5">
                              {requiredForMissions.length > 0 ? (
                                <span className="text-[15px] px-2.5 py-1 rounded-full text-xs font-medium bg-white/10 text-white border border-white/15 whitespace-nowrap">
                                  {requiredForMissions
                                    .map((m) => m.name)
                                    .join(", ")}
                                </span>
                              ) : (
                                <span className="text-[15px] px-2.5 py-1 rounded-full text-xs bg-white/5 text-slate-400 border border-white/10 whitespace-nowrap">
                                  Unassigned
                                </span>
                              )}
                            </td>

                            <td className="py-3.5 px-5 whitespace-nowrap">
                              {!isAdmin && d.status === "AVAILABLE" && (
                                <button
                                  type="button"
                                  disabled={isUnlicensed}
                                  onClick={() =>
                                    setPendingAction({
                                      type: "PICKUP",
                                      drone: d,
                                    })
                                  }
                                  className="bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs font-medium px-3.5 py-1.5 rounded-full cursor-pointer transition active:scale-[0.99] disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                  Pick Up
                                </button>
                              )}
                              {isAdmin && d.status === "AVAILABLE" && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPendingAction({
                                      type: "TOGGLE_MAINTENANCE",
                                      drone: d,
                                    })
                                  }
                                  className="text-[15px] bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 text-xs font-medium px-3.5 py-1.5 rounded-full border border-amber-500/30 cursor-pointer transition active:scale-[0.99]"
                                >
                                  Set Maintenance
                                </button>
                              )}
                              {isAdmin && d.status === "MAINTENANCE" && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPendingAction({
                                      type: "TOGGLE_MAINTENANCE",
                                      drone: d,
                                    })
                                  }
                                  className="text-[15px] bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 text-xs font-medium px-3.5 py-1.5 rounded-full border border-emerald-500/30 cursor-pointer transition active:scale-[0.99]"
                                >
                                  Set Available
                                </button>
                              )}
                              {!isAdmin && d.status === "MAINTENANCE" && (
                                <span className="text-[15px] px-3 py-1 rounded-full text-xs font-medium bg-white/5 text-slate-400 border border-white/10">
                                  Unavailable
                                </span>
                              )}
                              {canRelease && !flyingMission && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPendingAction({
                                      type: "RELEASE",
                                      drone: d,
                                    })
                                  }
                                  className="text-[15px] bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 text-xs font-medium px-3.5 py-1.5 rounded-full border border-amber-500/30 cursor-pointer transition active:scale-[0.99]"
                                >
                                  Release
                                </button>
                              )}
                              {flyingMission && (
                                <span className="text-[15px] px-3 py-1 rounded-full text-xs font-medium bg-sky-500/15 text-sky-300 border border-sky-500/30">
                                  In Flight
                                </span>
                              )}
                            </td>

                            <td className="py-3.5 px-5 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => {}}
                                className="text-[15px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[13px] font-medium bg-white/5 hover:bg-white/10 text-slate-200 border border-white/15 cursor-pointer transition active:scale-[0.99]"
                              >
                                <History
                                  className="w-3.5 h-3.5"
                                  aria-hidden="true"
                                />
                                <span>Details</span>
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination Footer */}
              <div className="px-4 py-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
                <span className="font-mono tabular-nums text-[12px]">
                  {filteredDrones.length === 0
                    ? "Showing 0 units"
                    : `Showing ${startIndex + 1}–${Math.min(
                        startIndex + itemsPerPage,
                        filteredDrones.length,
                      )} of ${filteredDrones.length} units`}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition flex items-center gap-1"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Prev</span>
                  </button>
                  <span className="font-mono tabular-nums text-[11px] px-1">
                    Page {safePage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() =>
                      setCurrentPage((p) => Math.min(totalPages, p + 1))
                    }
                    className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition flex items-center gap-1"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}
      </div>
      {confirmModal && (
        <ModalBox
          isOpen={true}
          size="md"
          title={confirmModal.title}
          message={confirmModal.message}
          variant={confirmModal.variant}
          confirmText={confirmModal.confirmText}
          cancelText="Cancel"
          isLoading={isSubmitting}
          onCancel={() => setPendingAction(null)}
          onConfirm={() => void handleConfirmAction()}
        />
      )}

      <ModalBox
        isOpen={feedback !== null}
        title={feedback?.title || ""}
        message={feedback?.message || ""}
        variant={feedback?.variant || "info"}
        confirmText="OK"
        onConfirm={() => setFeedback(null)}
      />
    </div>
  );
};
