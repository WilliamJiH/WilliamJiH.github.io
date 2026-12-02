"use client";
import React, { useContext, useRef } from "react";
import { useScroll, useTransform, useReducedMotion, motion, MotionValue } from "motion/react";
import { ModalScrollContext } from "@/components/ui/animated-modal";

export const ContainerScroll = ({
  titleComponent,
  children,
}: {
  titleComponent?: React.ReactNode;
  children: React.ReactNode;
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollContainer = useContext(ModalScrollContext);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    container: scrollContainer,
    target: containerRef,
    offset: ["start 0.9", "end 0.9"]
  });
  const [isMobile, setIsMobile] = React.useState(false);

  React.useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => {
      window.removeEventListener("resize", checkMobile);
    };
  }, []);

  const scaleDimensions = () => {
    return isMobile ? [0.86, 1] : [1.02, 1];
  };

  const rotate = useTransform(scrollYProgress, [0, 1], [30, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], scaleDimensions());
  const translate = useTransform(scrollYProgress, [0, 1], [50, -50]);

  return (
    <div
      className="relative px-1 py-6 sm:px-3 md:px-6 md:py-10"
      ref={containerRef}
    >
      <div
        className="relative mx-auto w-full max-w-5xl"
        style={{
          perspective: "1000px",
        }}
      >
        {titleComponent && <Header translate={reduceMotion ? undefined : translate} titleComponent={titleComponent} />}
        <Card rotate={reduceMotion ? undefined : rotate} scale={reduceMotion ? undefined : scale}>
          {children}
        </Card>
      </div>
    </div>
  );
};

export const Header = ({ 
  translate, 
  titleComponent 
}: {
  translate?: MotionValue<number>;
  titleComponent: string | React.ReactNode;
}) => {
  return (
    <motion.div
      style={{
        translateY: translate,
      }}
      className="div max-w-5xl mx-auto text-center"
    >
      {titleComponent}
    </motion.div>
  );
};

export const Card = ({
  rotate,
  scale,
  children,
}: {
  rotate?: MotionValue<number>;
  scale?: MotionValue<number>;
  children: React.ReactNode;
}) => {
  return (
    <motion.div
      style={{
        rotateX: rotate,
        scale,
        boxShadow:
          "0 0 #0000004d, 0 9px 20px #0000004a, 0 37px 37px #00000042, 0 84px 50px #00000026, 0 149px 60px #0000000a, 0 233px 65px #00000003",
      }}
      className="w-full rounded-2xl border border-accent/35 bg-portfolio-panel p-1.5 shadow-2xl md:rounded-3xl md:p-3"
    >
      <div className="overflow-hidden rounded-xl md:rounded-2xl">
        {children}
      </div>
    </motion.div>
  );
};
