// Copyright (c) 2026 Khoa Cao. All rights reserved.

import {
    PathLayer,
    ScatterplotLayer,
    LineLayer,
    PolygonLayer,
    TextLayer,
} from "deck.gl";
import type { Mission, MissionType, Waypoint } from "../types/missions";
import {
    sortWaypointsByAngle,
    generateSurveyGrid,
    generateGridDots,
    generateDirectionArrows,
} from "./generateGridforFlighPath";

interface CreateMissionLayersParams {
    waypoints: Waypoint[];
    selectedMission: Mission | null;
    missionType: MissionType;
    gridSpacing: number;
}

const getWaypointLabel = (
    w: Waypoint,
    index: number,
    firstWaypoint: Waypoint | undefined,
    totalCount: number,
    isAreaMission: boolean,
): string => {
    if (w === firstWaypoint) return "START";
    if (!isAreaMission && index === totalCount - 1) return "END";
    return String(index + 1);
};

export const createMissionLayers = ({
    waypoints,
    selectedMission,
    missionType,
    gridSpacing,
    }: CreateMissionLayersParams) => {
    const activeMissionType = selectedMission
        ? selectedMission.mission_type
        : missionType;
    const isAreaMission = activeMissionType === "AREA";

    const orderedWaypoints = isAreaMission
        ? sortWaypointsByAngle(waypoints)
        : waypoints;
    const coordinates = orderedWaypoints.map((w) => [w.lng, w.lat, w.alt]);
    const activeGridSpacing = selectedMission?.grid_spacing ?? gridSpacing;
    const surveyGridWaypoints = isAreaMission
        ? generateSurveyGrid(orderedWaypoints, activeGridSpacing)
        : [];
    const surveyGridCoordinates = surveyGridWaypoints.map((w) => [
        w.lng,
        w.lat,
        w.alt,
    ]);
    const surveyDots = isAreaMission
        ? generateGridDots(surveyGridWaypoints, activeGridSpacing * 0.6)
        : [];
    const surveyArrows = isAreaMission
        ? generateDirectionArrows(surveyGridWaypoints)
        : [];
    const surveyArrowsLayer = new PolygonLayer({
        id: "survey-direction-arrows",
        data: surveyArrows,
        getPolygon: (d: any) => d,
        getFillColor: [250, 204, 21, 255], // High-contrast tactical yellow/gold arrowhead
        stroked: true,
        getLineColor: [15, 23, 42, 255], // Dark slate outline so it pops on any satellite map
        getLineWidth: 1.5,
        lineWidthUnits: "pixels",
    });

  // Semi-transparent area fill (>= 3 points, AREA only)
    const polygonLayer = new PolygonLayer({
        id: "area-fill",
        data:
        isAreaMission && orderedWaypoints.length >= 3
            ? [{ polygon: coordinates }]
            : [],
        getPolygon: (d: any) => d.polygon,
        getFillColor: [0, 240, 255, 35],
        stroked: false, // Disable default black outline of Deck.gl PolygonLayer
    });

  // Vertical drop lines down to the ground (both AREA and LINEAR)
    const dropLinesLayer = new LineLayer({
        id: "drop-lines",
        data: orderedWaypoints,
        getSourcePosition: (w) => [w.lng, w.lat, 0],
        getTargetPosition: (w) => [w.lng, w.lat, w.alt],
        getColor: (w: Waypoint) => w === waypoints[0] ? [16, 185, 129] : [255, 215, 0],
        updateTriggers: { getColor: [waypoints] },
        getWidth: 2.5,
    });

  // 3D Flight path trajectory: Close loop around perimeter for complete circuit
    const flightPathCoordinates =
        isAreaMission && orderedWaypoints.length >= 3
        ? [...coordinates, coordinates[0]]
        : coordinates;

    const flightPathLayer = new PathLayer({
        id: "flight-path",
        data: orderedWaypoints.length >= 2 ? [{ path: flightPathCoordinates }] : [],
        getPath: (d: any) => d.path,
        getColor: isAreaMission ? [16, 185, 129, 255] : [0, 240, 255, 255],
        widthUnits: "pixels",
        getWidth: isAreaMission ? 3.5 : 8.5,
        capRounded: true,
        jointRounded: true,
    });

  // Internal Lawnmower Survey Grid Path (Blue zigzag inside AREA polygon)
    const surveyGridLayer = new PathLayer({
        id: "survey-grid-path",
        data:
        surveyGridCoordinates.length >= 2
            ? [{ path: surveyGridCoordinates }]
            : [],
        getPath: (d: any) => d.path,
        getColor: [37, 99, 235, 255], // Vibrant tactical blue
        widthUnits: "pixels",
        getWidth: 3.5,
        capRounded: true,
        jointRounded: true,
    });

  // White camera trigger dots along the blue survey lines
    const surveyDotsLayer = new ScatterplotLayer({
        id: "survey-grid-dots",
        data: surveyDots,
        getPosition: (w: Waypoint) => [w.lng, w.lat, w.alt],
        radiusUnits: "pixels",
        getRadius: 2.5,
        getFillColor: [255, 255, 255, 230],
    });

  // Waypoint markers: Tactical high-visibility amber-gold bullseye points
    const markersLayer = new ScatterplotLayer({
        id: "markers",
        data: orderedWaypoints,
        getPosition: (w) => [w.lng, w.lat, w.alt],
        radiusUnits: "pixels", // Fixed pixel size on screen across zoom levels
        getRadius: (w: Waypoint) => (w === waypoints[0] ? 10 : 7),
        getFillColor: (w: Waypoint) =>
        w === waypoints[0] ? [16, 185, 129, 255] : [245, 158, 11, 255], // Luminous amber-gold center core
        stroked: true,
        getLineColor: [255, 255, 255, 255], // Crisp white outer ring
        getLineWidth: 2,
        lineWidthUnits: "pixels",
        updateTriggers: { getRadius: [waypoints], getFillColor: [waypoints] },
    });

    const labelsLayer = new TextLayer({
        id: "waypoint-labels",
        data: orderedWaypoints,
        getPosition: (w: Waypoint) => [w.lng, w.lat, w.alt],
        getText: (w: Waypoint, { index }: { index: number }) =>
        getWaypointLabel(
        w,
        index,
        waypoints[0],
        orderedWaypoints.length,
        isAreaMission,
        ),
        getSize: 13,
        fontWeight: "bold",
        getColor: [255, 255, 255, 255],
        getPixelOffset: [0, -18],
        background: true,
        backgroundPadding: [4, 2],
        getBackgroundColor: (w: Waypoint) =>
        w === waypoints[0] ? [6, 95, 70, 220] : [18, 12, 8, 180],
        updateTriggers: { getText: [waypoints], getBackgroundColor: [waypoints] },
    });

    return {
        layers: [
            dropLinesLayer,
            polygonLayer,
            flightPathLayer,
            surveyGridLayer,
            surveyDotsLayer,
            markersLayer,
            labelsLayer,
            surveyArrowsLayer,
        ],
        firstWaypoint: orderedWaypoints[0],
    };
};
