import { Link } from "@tanstack/react-router";

type LogoProps = {
  compact?: boolean;
};

const Logo = ({ compact = false }: LogoProps) => {
  return (
    <Link
      to="/"
      aria-label="Glowna home"
      className="group inline-flex shrink-0 items-center rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      {/* Dark theme (light logo) */}
      <img
        src="/light.png"
        alt="Glowna — Book · Beauty · Relax"
        draggable={false}
        className={[
          "hidden w-auto select-none object-contain transition-transform duration-200 ease-out",
          "group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100",
          "dark:block",
          compact ? "h-11" : "h-14 sm:h-16",
        ].join(" ")}
      />

      {/* Light theme (dark/navy logo) */}
      <img
        src="/logo.png"
        alt="Glowna — Book · Beauty · Relax"
        draggable={false}
        className={[
          "block w-auto select-none object-contain transition-transform duration-200 ease-out",
          "group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100",
          "dark:hidden",
          compact ? "h-11" : "h-14 sm:h-16",
        ].join(" ")}
      />
    </Link>
  );
};

export default Logo;