import Link from "next/link";

export function WeatherSourceNote() {
  return (
    <p className="text-xs leading-5 text-slate-600">
      Weather data:{" "}
      <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" className="font-medium underline underline-offset-2">
        Open-Meteo
      </a>
      {" forecast; "}
      <a href="https://www.visualcrossing.com/" target="_blank" rel="noopener noreferrer" className="font-medium underline underline-offset-2">
        Visual Crossing
      </a>
      {" cross-check when available. Forecasts are estimates, not safety guarantees. "}
      <Link href="/methodology" className="font-medium underline underline-offset-2">
        Sources and limits
      </Link>
      .
    </p>
  );
}
