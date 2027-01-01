export type SunDirection = {
  x: number;
  y: number;
  z: number;
};

export type SunPosition = {
  declinationDegrees: number;
  subsolarLongitudeDegrees: number;
  direction: SunDirection;
};

export type UtcTimestamp = string | number | Date;

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;
const JULIAN_DAY_UNIX_EPOCH = 2440587.5;
const JULIAN_CENTURY_EPOCH = 2451545;
const DAYS_PER_JULIAN_CENTURY = 36525;
const MS_PER_DAY = 86_400_000;

function normalizeDegrees(value: number) {
  return ((value % 360) + 360) % 360;
}

function wrapLongitude(value: number) {
  const wrapped = ((value + 180) % 360 + 360) % 360 - 180;
  return wrapped === -180 ? 180 : wrapped;
}

function toTimestampMs(timestamp: UtcTimestamp) {
  const milliseconds =
    timestamp instanceof Date ? timestamp.getTime() : new Date(timestamp).getTime();
  if (!Number.isFinite(milliseconds)) {
    throw new Error("Invalid UTC timestamp.");
  }
  return milliseconds;
}

function julianDay(timestampMs: number) {
  return timestampMs / MS_PER_DAY + JULIAN_DAY_UNIX_EPOCH;
}

function solarDeclination(julianCentury: number) {
  const geometricMeanLongitude = normalizeDegrees(
    280.46646 +
      julianCentury *
        (36000.76983 + julianCentury * 0.0003032),
  );
  const geometricMeanAnomaly =
    357.52911 +
    julianCentury *
      (35999.05029 - julianCentury * 0.0001537);
  const eccentricity =
    0.016708634 -
    julianCentury * (0.000042037 + julianCentury * 0.0000001267);
  const meanAnomalyRadians = geometricMeanAnomaly * DEG_TO_RAD;
  const equationOfCenter =
    Math.sin(meanAnomalyRadians) *
      (1.914602 -
        julianCentury * (0.004817 + julianCentury * 0.000014)) +
    Math.sin(2 * meanAnomalyRadians) *
      (0.019993 - julianCentury * 0.000101) +
    Math.sin(3 * meanAnomalyRadians) * 0.000289;
  const trueLongitude = geometricMeanLongitude + equationOfCenter;
  const apparentLongitude =
    trueLongitude -
    0.00569 -
    0.00478 *
      Math.sin(
        (125.04 - 1934.136 * julianCentury) * DEG_TO_RAD,
      );
  const meanObliquity =
    23 +
    (26 +
      (21.448 -
        julianCentury *
          (46.815 +
            julianCentury *
              (0.00059 - julianCentury * 0.001813))) /
        60) /
      60;
  const obliquity =
    meanObliquity +
    0.00256 *
      Math.cos(
        (125.04 - 1934.136 * julianCentury) * DEG_TO_RAD,
      );
  const declinationRadians = Math.asin(
    Math.sin(obliquity * DEG_TO_RAD) *
      Math.sin(apparentLongitude * DEG_TO_RAD),
  );
  const equationOfTime =
    4 *
    ((
      Math.tan((obliquity / 2) * DEG_TO_RAD) ** 2 *
        Math.sin(2 * geometricMeanLongitude * DEG_TO_RAD) -
      2 * eccentricity * Math.sin(meanAnomalyRadians) +
      4 *
        eccentricity *
        Math.tan((obliquity / 2) * DEG_TO_RAD) ** 2 *
        Math.sin(meanAnomalyRadians) *
        Math.cos(2 * geometricMeanLongitude * DEG_TO_RAD) -
      0.5 *
        Math.tan((obliquity / 2) * DEG_TO_RAD) ** 4 *
        Math.sin(4 * geometricMeanLongitude * DEG_TO_RAD) -
      1.25 *
        eccentricity *
        eccentricity *
        Math.sin(2 * meanAnomalyRadians)
    ) *
      RAD_TO_DEG);

  return {
    declinationDegrees: declinationRadians * RAD_TO_DEG,
    equationOfTimeMinutes: equationOfTime,
  };
}

export function subsolarLatLngToDirection(
  declinationDegrees: number,
  subsolarLongitudeDegrees: number,
): SunDirection {
  const declinationRadians = declinationDegrees * DEG_TO_RAD;
  const longitudeRadians = subsolarLongitudeDegrees * DEG_TO_RAD;
  const x =
    Math.cos(declinationRadians) * Math.sin(longitudeRadians);
  const y = Math.sin(declinationRadians);
  const z =
    Math.cos(declinationRadians) * Math.cos(longitudeRadians);
  const length = Math.hypot(x, y, z);
  return {
    x: x / length,
    y: y / length,
    z: z / length,
  };
}

export function calculateSunPosition(timestamp: UtcTimestamp): SunPosition {
  const timestampMs = toTimestampMs(timestamp);
  const date = new Date(timestampMs);
  const julianCentury =
    (julianDay(timestampMs) - JULIAN_CENTURY_EPOCH) /
    DAYS_PER_JULIAN_CENTURY;
  const { declinationDegrees, equationOfTimeMinutes } =
    solarDeclination(julianCentury);
  const utcMinutes =
    date.getUTCHours() * 60 +
    date.getUTCMinutes() +
    date.getUTCSeconds() / 60 +
    date.getUTCMilliseconds() / 60_000;
  const subsolarLongitudeDegrees = wrapLongitude(
    15 * (12 - utcMinutes / 60) -
      equationOfTimeMinutes / 4,
  );

  return {
    declinationDegrees,
    subsolarLongitudeDegrees,
    direction: subsolarLatLngToDirection(
      declinationDegrees,
      subsolarLongitudeDegrees,
    ),
  };
}
