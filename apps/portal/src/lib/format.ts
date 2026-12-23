export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  const units = ["Ko", "Mo", "Go", "To"];
  let value = bytes;
  let unitIndex = -1;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  return `${value.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} ${units[unitIndex]}`;
}

export function formatBytesPerSecond(bytes: number): string {
  return `${formatBytes(bytes)}/s`;
}

export function formatUptime(seconds: number): string {
  const days = Math.floor(seconds / 86_400);
  const hours = Math.floor((seconds % 86_400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  if (days > 0) {
    return `${days} j ${hours} h`;
  }
  if (hours > 0) {
    return `${hours} h ${minutes} min`;
  }
  return `${minutes} min`;
}

export function formatPercent(value: number): string {
  return `${value.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} %`;
}

export function formatTemperature(celsius: number | null): string {
  if (celsius === null) {
    return "—";
  }
  return `${celsius.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} °C`;
}

export function formatIsoDate(value: string | null | undefined): string {
  if (!value) {
    return "—";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "—";
  }
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function formatRate(value: number): string {
  return value.toLocaleString("fr-FR", { maximumFractionDigits: 0 });
}

export function formatHumidity(humidity: number | null): string {
  if (humidity === null) {
    return "—";
  }
  return `${humidity.toLocaleString("fr-FR", { maximumFractionDigits: 0 })} %`;
}

export function formatHumidityCompact(humidity: number | null): string {
  if (humidity === null) {
    return "—";
  }
  return `${humidity.toLocaleString("fr-FR", { maximumFractionDigits: 0 })}%`;
}

/** Apparent outdoor temperature from dry-bulb temp and relative humidity (humidex). */
export function computeFeelsLikeCelsius(
  temperatureCelsius: number,
  humidityPercent: number,
): number {
  const vaporPressure =
    6.112 *
    10 ** ((7.5 * temperatureCelsius) / (237.7 + temperatureCelsius)) *
    (humidityPercent / 100);
  const feelsLike = temperatureCelsius + (5 / 9) * (vaporPressure - 10);
  return Math.round(feelsLike * 10) / 10;
}

export function formatTime(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" }).format(date);
}

/** « Aujourd'hui », « Demain », puis la date courte. */
export function formatDay(value: string, now = new Date()): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Date inconnue";
  }

  const startOfDay = (day: Date) =>
    new Date(day.getFullYear(), day.getMonth(), day.getDate()).getTime();
  // Arrondi : un jour de changement d'heure dure 23 ou 25 heures.
  const days = Math.round((startOfDay(date) - startOfDay(now)) / 86_400_000);

  if (days === 0) return "Aujourd'hui";
  if (days === 1) return "Demain";

  const day = new Intl.DateTimeFormat("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(date);
  return `${day.charAt(0).toUpperCase()}${day.slice(1)}`;
}

/** « Aujourd'hui, 21:00 ». */
export function formatKickoff(value: string, now = new Date()): string {
  const day = formatDay(value, now);
  return Number.isNaN(Date.parse(value)) ? day : `${day}, ${formatTime(value)}`;
}

export function plural(count: number, singular: string, pluralForm = `${singular}s`): string {
  return `${count.toLocaleString("fr-FR")} ${count > 1 ? pluralForm : singular}`;
}
