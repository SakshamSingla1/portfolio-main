import { motion } from "framer-motion";
import type { ReactNode } from "react";
import React from "react";

interface Props {
  children: ReactNode;
  className?: string;
  delay?: number;
}

const FadeInView = ({ children, className = "", delay = 0 }: Props) => (
  <motion.div
    // "Focus-in": rises, sharpens from a slight blur and settles from 98%
    // scale. Plays once per element; MotionConfig/OS reduce-motion skips it.
    initial={{ opacity: 0, y: 30, scale: 0.98, filter: "blur(6px)" }}
    whileInView={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
    viewport={{ once: true, margin: "-50px" }}
    transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    className={className}
  >
    {children}
  </motion.div>
);

export default React.memo(FadeInView);
