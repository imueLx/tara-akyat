import Link from "next/link";

type Props = {
  checkedAt?: string;
  mode: "forecast" | "climate";
};

function formatCheckedAt(value: string | undefined): string | null {
  if (!value) {
    return null;
  }

  const timestamp = new Date(value);
  if (Number.isNaN(timestamp.getTime())) {
    return null;
  }

  return new Intl.DateTimeFormat("en-PH", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Manila",
  }).format(timestamp);
}

export function WeatherSourceNote({ checkedAt, mode }: Props) {
  const formattedCheckedAt = formatCheckedAt(checkedAt);
  const checkedAtLabel = mode === "forecast" ? "Forecast checked" : "Planning data checked";

  return (
    <div className="space-y-1 text-xs leading-5 text-slate-600">
      <p>
        Weather data:{" "}
        <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" className="font-medium underline underline-offset-2">
          Open-Meteo
        </a>
        {" forecast; "}
        <a href="https://www.visualcrossing.com/" target="_blank" rel="noopener noreferrer" className="font-medium underline underline-offset-2">
          Visual Crossing
        </a>
        {" cross-check when available. Weather guidance is an estimate, not a safety guarantee. "}
        <Link href="/methodology" className="font-medium underline underline-offset-2">
          Sources and limits
        </Link>
        .
      </p>
      <p>
        {formattedCheckedAt ? `${checkedAtLabel} ${formattedCheckedAt} PH time.` : "Check time unavailable."} Recheck close to departure; conditions can change.
      </p>
    </div>
  );
}
