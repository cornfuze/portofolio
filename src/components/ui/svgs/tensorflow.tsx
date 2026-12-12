import type { SVGProps } from "react";

const Tensorflow = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="58 52 150.79 165" preserveAspectRatio="xMidYMid" {...props}>
    <defs>
      <linearGradient
        id="tensorflow-a"
        x1="60.08"
        x2="218.39"
        y1="134.33"
        y2="134.33"
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0" stopColor="#FF6F00" />
        <stop offset="1" stopColor="#FFA800" />
      </linearGradient>
    </defs>
    <polygon
      fill="url(#tensorflow-a)"
      points="200.76 95.86 136.29 59.02 136.29 210 162.05 195.04 162.05 152.57 181.5 163.82 181.39 134.77 162.05 123.72 162.05 106.85 200.85 129.27 200.76 95.86"
    />
    <polygon
      fill="url(#tensorflow-a)"
      points="66.03 95.86 130.5 59.02 130.5 210 104.74 195.04 104.74 106.85 65.94 129.27 66.03 95.86"
    />
  </svg>
);

export { Tensorflow };
