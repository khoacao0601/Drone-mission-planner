// Copyright (c) 2026 Khoa Cao. All rights reserved.

export const formatDistance = (meters: number): string => {
    if(meters <= 0){
        return "0 m";
    }

    if(meters < 1000){
        return `${Math.round(meters)} m`;
    } else {
        return `${(meters / 1000).toFixed(2)} km`;
    }
}

export const formatDuration = (seconds: number): string => {
    const totalSeconds = Math.round(seconds);

    if(totalSeconds <= 0){
        return '0s';
    }

    const minutes = Math.floor(totalSeconds / 60);
    const remainingSeconds = totalSeconds % 60;

    if(minutes > 0){
        return `${minutes}m ${remainingSeconds}s`;
    } else {
        return `${remainingSeconds}s`;
    }
}

export const formatDateTime = (isoString: string): string => {
    // Append 'Z' if the backend ISO timestamp lacks a timezone suffix so JS converts UTC -> Local Time
    const normalizedIso =
        isoString.endsWith("Z") || isoString.includes("+")
            ? isoString
            : `${isoString}Z`;
    const date = new Date(normalizedIso);

    if(Number.isNaN(date.getTime())){
        return "N/A";
    }
    const month = String((date.getMonth() + 1)).padStart(2, "0");
    const day = String((date.getDate())).padStart(2, "0");
    const year = (date.getFullYear());
    const hours = String((date.getHours())).padStart(2, "0");
    const minutes = String((date.getMinutes())).padStart(2, "0");

    return `${month}-${day}-${year} ${hours}:${minutes}`;
}
export const formatAltitudeMode = (mode: string): string => {
    if(mode === "RELATIVE_TO_TAKEOFF"){
        return "Takeoff";
    } else if (mode === "ASL") {
        return "ASL";
    } else {
        return mode;
    }
}

export const formatAuditLog = (text: string): string => {
    return text.replace(/\(Not available at ([^)]+)\)/g, (_match, rawTime: string) => {
        const cleaned = rawTime.replace(" UTC", "Z").replace(" ", "T");
        const formatted = formatDateTime(cleaned);
        return formatted !== "N/A" ? `(Not available at ${formatted})` : `(Not available at ${rawTime})`;
    });
}