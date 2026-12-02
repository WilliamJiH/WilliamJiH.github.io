"use client";

import { cn } from "@/lib/utils";
import React from "react";

export const InfiniteMovingCards = ({
  items,
  direction = "left",
  speed = "fast",
  pauseOnHover = true,
  className,
}: {
  items: {
    name: string;
    icon: React.ComponentType<{ className?: string }>;
  }[];
  direction?: "left" | "right";
  speed?: "fast" | "normal" | "slow";
  pauseOnHover?: boolean;
  className?: string;
}) => {
  const animationStyle = {
    "--animation-direction": direction === "left" ? "forwards" : "reverse",
    "--animation-duration": { fast: "20s", normal: "40s", slow: "80s" }[speed],
  } as React.CSSProperties;

  return (
    <div
      style={animationStyle}
      className={cn(
        "scroller relative z-20 max-w-7xl overflow-hidden [mask-image:linear-gradient(to_right,transparent,white_20%,white_80%,transparent)]",
        className
      )}
    >
      <ul
        className={cn(
          "flex min-w-full shrink-0 gap-2 w-max flex-nowrap",
          "animate-scroll motion-reduce:w-full motion-reduce:flex-wrap",
          pauseOnHover && "hover:[animation-play-state:paused]"
        )}
      >
        {[...items, ...items].map((item, idx) => {
          const IconComponent = item.icon;
          return (
            <li
              className={cn("w-[200px] max-w-full relative flex-shrink-0 px-8 py-6 md:w-[250px]", idx >= items.length && "motion-reduce:hidden")}
              key={idx}
              aria-hidden={idx >= items.length || undefined}

            >
              <div className="relative z-20 flex items-center justify-center">
                <IconComponent className="text-4xl text-neutral-300" />
                <span className="text-xl font-medium text-neutral-300 ml-4">
                  {item.name}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};