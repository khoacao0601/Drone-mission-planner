import React, { useState, useEffect } from "react";
import { DeckGL, FlyToInterpolator } from "deck.gl";
import type { MapViewState } from "deck.gl";
import Map from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";

import { useAuthStore } from "../../store/useAuthStore";
import { useMissionStore } from "../../store/useMissionStore";
import { MapHud } from "./components/MapHud/MapHud";
import { createMissionLayers } from "../../utils/createMissionLayers";

const INITIAL_VIEW = {
    longitude: -118.2437,
    latitude: 34.0522,
    zoom: 15,
    pitch: 55,
    bearing: -20,
};

export const MapViewer: React.FC<{ showHud?: boolean }> = ({
    showHud = true,
}) => {
    const user = useAuthStore((s) => s.user);
    const {
        waypoints,
        addWayPoint,
        altitude,
        selectedMission,
        missionType,
        gridSpacing,
    } = useMissionStore();
    const [viewState, setViewState] = useState<MapViewState>(INITIAL_VIEW);

    useEffect(() => {
        if (!selectedMission || selectedMission.waypoints.length === 0) {
        return;
        }

        const points = selectedMission.waypoints;
        const centerLng = points.reduce((sum, p) => sum + p.lng, 0) / points.length;
        const centerLat = points.reduce((sum, p) => sum + p.lat, 0) / points.length;

        setViewState(() => ({
        longitude: centerLng,
        latitude: centerLat,
        zoom: 16,
        pitch: 55,
        bearing: -20,
        transitionDuration: 5000,
        transitionInterpolator: new FlyToInterpolator(),
        }));
    }, [selectedMission]);

    const handleMapClick = (info: any) => {
        if (user?.role !== "ADMIN" || selectedMission || !info.coordinate) return;
        const [lng, lat] = info.coordinate;
        addWayPoint({ lng, lat, alt: altitude });
    };

    const { layers, firstWaypoint } = createMissionLayers({
        waypoints,
        selectedMission,
        missionType,
        gridSpacing,
    });

    const displayLat = firstWaypoint?.lat ?? viewState.latitude;
    const displayLng = firstWaypoint?.lng ?? viewState.longitude;
    const displayAlt = selectedMission
        ? selectedMission.flight_altitude
        : altitude;

    return (
        <div className="relative w-full h-full bg-slate-950">
        {showHud && (
            <MapHud
            pitch={viewState.pitch ?? 0}
            lat={displayLat}
            lng={displayLng}
            altitude={displayAlt}
            />
        )}
        <DeckGL
            viewState={viewState}
            controller={true}
            layers={layers}
            onClick={handleMapClick}
            getCursor={() =>
            user?.role === "ADMIN" && !selectedMission ? "crosshair" : "default"
            }
            onViewStateChange={({ viewState: nextViewState }) =>
            setViewState(nextViewState as MapViewState)
            }
        >
            <Map
            mapboxAccessToken={import.meta.env.VITE_MAPBOX_TOKEN}
            mapStyle="mapbox://styles/mapbox/satellite-v9"
            attributionControl={false}
            style={{ filter: "brightness(0.55) saturate(0.65) contrast(1.08)" }}
            />
        </DeckGL>
        </div>
    );
};