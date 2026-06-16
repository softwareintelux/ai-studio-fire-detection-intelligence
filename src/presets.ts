import { FireScenarioSample } from "./types";

// Helper to convert standard XML SVGs to data URLs for reliable render
export const PRESETS: FireScenarioSample[] = [
  {
    id: "wildfire-pine",
    name: "Wildfire: Conifer Crown Fire",
    desc: "Plumes of dark smoke rising from dry evergreen pines during intense seasonal drought.",
    defaultParams: {
      temp: 41,
      humidity: 14,
      wind: 32,
      moisture: 4,
      vegetation: "Pine/Conifer Forest"
    },
    url: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250" width="100%" height="100%">
      <rect width="400" height="250" fill="%231a0e05"/>
      <!-- Forest Trees background -->
      <polygon points="50,180 80,80 110,180" fill="%230b200b"/>
      <polygon points="90,190 120,90 150,190" fill="%230e2610"/>
      <polygon points="10,200 40,110 70,200" fill="%23081a09"/>
      
      <!-- Forest Foreground Trees -->
      <polygon points="120,200 160,70 200,200" fill="%23143c16"/>
      <polygon points="210,210 240,100 270,210" fill="%230e2b10"/>
      <polygon points="300,190 340,60 380,190" fill="%23164219"/>
      <polygon points="330,220 365,110 400,220" fill="%23143616"/>

      <!-- Dry underbrush -->
      <path d="M0,210 Q80,205 160,212 T320,202 T400,215 L400,250 L0,250 Z" fill="%23301a07"/>

      <!-- Rising Heat Plumes & Dense Black Smoke -->
      <circle cx="160" cy="110" r="55" fill="%233a322d" opacity="0.85"/>
      <circle cx="210" cy="90" r="60" fill="%232c2522" opacity="0.9"/>
      <circle cx="120" cy="95" r="45" fill="%233a322d" opacity="0.75"/>
      <circle cx="270" cy="100" r="50" fill="%23473f3a" opacity="0.8"/>
      <circle cx="180" cy="60" r="70" fill="%23221c1a" opacity="0.95"/>

      <!-- Swirling Fire embers/spark dots -->
      <circle cx="140" cy="80" r="3" fill="%23ff9233"/>
      <circle cx="190" cy="60" r="2" fill="%23ffaa33"/>
      <circle cx="240" cy="75" r="4" fill="%23ff5511"/>
      <circle cx="270" cy="55" r="2" fill="%23ff3300"/>

      <!-- Violent Orange/Yellow Fire flames engulfing trees -->
      <path d="M110,210 Q140,110 160,130 Q170,110 185,160 Q195,140 210,210 Z" fill="%23ff4500"/>
      <path d="M140,215 Q170,120 185,140 Q195,120 215,170 Q225,150 240,215 Z" fill="%23ffa500"/>
      <path d="M150,220 Q180,150 190,165 Q200,140 220,220 Z" fill="%23ffcc00"/>
      
      <path d="M290,205 Q310,130 325,145 Q335,125 350,205 Z" fill="%23ff5500"/>
      <path d="M305,210 Q325,145 335,155 Q345,135 360,210 Z" fill="%23ffbb00"/>

      <!-- Glowing floor zone -->
      <path d="M100,215 Q200,200 300,215 L320,225 Q200,208 80,225 Z" fill="%23ff3300" opacity="0.7"/>
    </svg>`
  },
  {
    id: "kitchen-pan",
    name: "Kitchen Stove Grease Ignition",
    desc: "Intense yellowish flames shooting upward from an unguarded premium cast-iron skillet.",
    defaultParams: {
      temp: 24,
      humidity: 45,
      wind: 0,
      moisture: 12,
      vegetation: "Urban/Residential"
    },
    url: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250" width="100%" height="100%">
      <rect width="400" height="250" fill="%232d3135"/>
      <!-- Kitchen Tiled Backsplash -->
      <line x1="0" y1="50" x2="400" y2="50" stroke="%233e444b" stroke-width="2"/>
      <line x1="0" y1="100" x2="400" y2="100" stroke="%233e444b" stroke-width="2"/>
      <line x1="0" y1="150" x2="400" y2="150" stroke="%233e444b" stroke-width="2"/>
      <line x1="80" y1="0" x2="80" y2="150" stroke="%233e444b" stroke-width="1"/>
      <line x1="200" y1="0" x2="200" y2="150" stroke="%233e444b" stroke-width="1"/>
      <line x1="320" y1="0" x2="320" y2="150" stroke="%233e444b" stroke-width="1"/>

      <!-- Countertop -->
      <rect x="0" y="150" width="400" height="100" fill="%23121517"/>

      <!-- Electric Coil burner glowing red -->
      <ellipse cx="200" cy="180" rx="90" ry="25" fill="%23000000" stroke="%23ff2200" stroke-width="6"/>
      <ellipse cx="200" cy="180" rx="60" ry="16" fill="none" stroke="%23dd3300" stroke-width="4"/>

      <!-- Frying Pan Handle and Skillet -->
      <line x1="110" y1="180" x2="20" y2="185" stroke="%230c0e10" stroke-width="12" stroke-linecap="round"/>
      <ellipse cx="200" cy="176" rx="75" ry="20" fill="%231a1d20" stroke="%232d3135" stroke-width="2"/>

      <!-- Volatile Grease Vapor Columns -->
      <path d="M160,110 C150,70 170,40 200,30 C230,40 250,70 240,110 Z" fill="%23ffffff" opacity="0.15"/>
      <circle cx="210" cy="65" r="30" fill="%236e7681" opacity="0.25"/>
      <circle cx="180" cy="50" r="25" fill="%23484f58" opacity="0.3"/>

      <!-- Sudden Flash Flare Grease Flames -->
      <path d="M150,170 Q200,50 200,60 Q215,80 220,130 Q235,40 245,170 Z" fill="%23ff3c00"/>
      <path d="M165,172 Q195,75 195,85 Q205,100 215,140 Q225,65 235,172 Z" fill="%23ffa600"/>
      <path d="M185,174 Q200,105 200,110 Q205,120 210,150 Q215,95 220,174 Z" fill="%23ffeb3b"/>
    </svg>`
  },
  {
    id: "electrical-spark",
    name: "Electrical Arc: Power Socket",
    desc: "Intense blue-white arc flashing from an overloaded dual-outlet wall connection with charring.",
    defaultParams: {
      temp: 26,
      humidity: 38,
      wind: 0,
      moisture: 15,
      vegetation: "Urban/Residential"
    },
    url: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250" width="100%" height="100%">
      <rect width="400" height="250" fill="%23efebd8"/>
      <!-- Soft wall paper texture lines -->
      <line x1="50" y1="0" x2="50" y2="250" stroke="%23e3ddca" stroke-width="1"/>
      <line x1="150" y1="0" x2="150" y2="250" stroke="%23e3ddca" stroke-width="1"/>
      <line x1="250" y1="0" x2="250" y2="250" stroke="%23e3ddca" stroke-width="1"/>
      <line x1="350" y1="0" x2="350" y2="250" stroke="%23e3ddca" stroke-width="1"/>

      <!-- Plastic Wall Plate (Overloaded) -->
      <rect x="140" y="50" width="120" height="150" rx="10" fill="%23f9f9f9" stroke="%23d6d0ba" stroke-width="3"/>
      <!-- Scorched/Soot dynamic shading around top outlet -->
      <circle cx="200" cy="90" r="35" fill="%235c4433" opacity="0.8"/>
      <circle cx="200" cy="85" r="22" fill="%231a0f07" opacity="0.9"/>

      <!-- Top outlet socket hole structures -->
      <rect x="180" y="80" width="10" height="15" rx="2" fill="%230f0f0f"/>
      <rect x="210" y="80" width="10" height="15" rx="2" fill="%230f0f0f"/>
      <path d="M195,102 Q200,95 205,102 L205,105 L195,105 Z" fill="%230f0f0f"/>

      <!-- Bottom outlet socket (Safe plugs inserted) -->
      <rect x="180" y="145" width="10" height="15" rx="2" fill="%23dfdfdf"/>
      <rect x="210" y="145" width="10" height="15" rx="2" fill="%23dfdfdf"/>
      <path d="M195,167 Q200,160 205,167 L205,170 L195,170 Z" fill="%23dfdfdf"/>
      <!-- Heavy electric cable hanging down -->
      <path d="M200,160 Q210,180 195,250" fill="none" stroke="%23374151" stroke-width="14" stroke-linecap="round"/>

      <!-- Smoldering active plastic fire melting outlet -->
      <path d="M185,90 Q192,20 198,75 Q205,45 210,95 L180,95 Z" fill="%23ff3c00" opacity="0.85"/>
      <path d="M190,90 Q194,35 198,80 Q201,55 204,90 L190,90 Z" fill="%23ffa600"/>
      <!-- Toxic chemical grey-yellow smoke column -->
      <path d="M175,70 Q160,30 185,15 Q210,0 230,12" fill="none" stroke="%238a7c6e" stroke-width="12" stroke-linecap="round" opacity="0.6"/>

      <!-- Violent Electrical Arc (lightning blue/white pattern) -->
      <path d="M195,85 L202,70 L220,80 L235,55 L250,75 L285,35" fill="none" stroke="%2300ffff" stroke-width="4" stroke-linecap="round"/>
      <path d="M195,85 L202,70 L220,80 L235,55 L250,75 L285,35" fill="none" stroke="%23ffffff" stroke-width="1.5" stroke-linecap="round"/>
      <circle cx="285" cy="35" r="8" fill="%2300ffff" opacity="0.5"/>
      <circle cx="195" cy="85" r="6" fill="%2300ffff" opacity="0.7"/>
    </svg>`
  },
  {
    id: "safe-campfire",
    name: "Safe/Controlled Campfire",
    desc: "Controlled camp site logs bordered by defensive granite firewall bricks during high moisture indices.",
    defaultParams: {
      temp: 18,
      humidity: 78,
      wind: 8,
      moisture: 22,
      vegetation: "Hardwood Forest"
    },
    url: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250" width="100%" height="100%">
      <rect width="400" height="250" fill="%230d131a"/>
      <!-- Soft Starry Night Sky and trees line in deep black -->
      <circle cx="80" cy="40" r="1.5" fill="%23ffffff"/>
      <circle cx="210" cy="60" r="1" fill="%23ffffff"/>
      <circle cx="340" cy="30" r="1.5" fill="%23ffffff"/>
      <circle cx="150" cy="25" r="2" fill="%23ffffff" opacity="0.6"/>
      <circle cx="280" cy="50" r="1" fill="%23ffffff"/>
      <polygon points="0,170 30,110 60,170" fill="%2305080c"/>
      <polygon points="330,175 365,100 400,175" fill="%2305080c"/>

      <!-- Campsite soil base -->
      <path d="M0,160 Q200,150 400,160 L400,250 L0,250 Z" fill="%23221c16"/>

      <!-- Perfect Granite Ring Firewall Barrier Blocks -->
      <rect x="100" y="170" width="40" height="20" rx="4" fill="%234b5563" stroke="%231f2937" stroke-width="2"/>
      <rect x="135" y="175" width="40" height="20" rx="4" fill="%23374151" stroke="%231f2937" stroke-width="2"/>
      <rect x="170" y="178" width="60" height="22" rx="4" fill="%234b5563" stroke="%231f2937" stroke-width="2"/>
      <rect x="225" y="175" width="40" height="20" rx="4" fill="%23374151" stroke="%231f2937" stroke-width="2"/>
      <rect x="260" y="170" width="40" height="20" rx="4" fill="%234b5563" stroke="%231f2937" stroke-width="2"/>

      <!-- Charcoal wood pieces nested in center of ring -->
      <rect x="140" y="180" width="120" height="15" rx="3" transform="rotate(-15 200 180)" fill="%231a0e08" stroke="%233a2012" stroke-width="1"/>
      <rect x="140" y="180" width="120" height="15" rx="3" transform="rotate(15 200 180)" fill="%231a0e08" stroke="%233a2012" stroke-width="1"/>
      <rect x="150" y="185" width="100" height="15" rx="3" fill="%230f0905"/>

      <!-- Steady, cozy controlled campfire heat -->
      <path d="M170,180 Q200,80 200,90 Q210,105 220,150 Q230,110 230,180 Z" fill="%23ff6600" opacity="0.9"/>
      <path d="M180,180 Q200,110 200,115 Q205,125 210,160 Q215,125 220,180 Z" fill="%23ff9900" opacity="0.95"/>
      <path d="M190,180 Q200,130 200,135 Q202,140 205,165 Q208,140 210,180 Z" fill="%23ffdd00"/>

      <!-- Micro thin warm ember stream ascending -->
      <path d="M195,80 Q190,40 205,15" fill="none" stroke="%23ffa500" stroke-width="1.5" opacity="0.4"/>
      <circle cx="205" cy="15" r="1.5" fill="%23ffcc00"/>
      <circle cx="193" cy="45" r="1" fill="%23ffa500"/>
    </svg>`
  },
  {
    id: "safe-candle",
    name: "Safe Candle Warmth",
    desc: "A singular organic wax candle with controlled combustion inside an insulated safety holder.",
    defaultParams: {
      temp: 21,
      humidity: 52,
      wind: 2,
      moisture: 18,
      vegetation: "Urban/Residential"
    },
    url: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250" width="100%" height="100%">
      <rect width="400" height="250" fill="%231c0d02"/>
      
      <!-- Backdrop glow -->
      <circle cx="200" cy="110" r="130" fill="%23ca7932" opacity="0.15"/>
      <circle cx="200" cy="110" r="70" fill="%23f9b233" opacity="0.1"/>

      <!-- Table top -->
      <rect x="0" y="190" width="400" height="60" fill="%230d0701"/>
      <line x1="0" y1="190" x2="400" y2="190" stroke="%233a1e05" stroke-width="2"/>

      <!-- Brass safe candleholder -->
      <ellipse cx="200" cy="205" rx="55" ry="10" fill="%239e782f" stroke="%23684d16" stroke-width="2"/>
      <rect x="185" y="165" width="30" height="40" fill="%23866422" stroke="%23684d16" stroke-width="1"/>
      <ellipse cx="200" cy="165" rx="15" ry="4" fill="%239e782f"/>

      <!-- Wax Candle Pillar (Ivory White) -->
      <rect x="190" y="110" width="20" height="55" rx="2" fill="%23fcfbfa"/>
      <!-- Melted wax droplets on side -->
      <path d="M190,111 C188,118 191,122 191,128" fill="none" stroke="%23ece9e3" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M210,111 C212,115 209,120 209,123" fill="none" stroke="%23ece9e3" stroke-width="2" stroke-linecap="round"/>

      <!-- Thread wick -->
      <line x1="200" y1="110" x2="200" y2="102" stroke="%23221505" stroke-width="2.5"/>

      <!-- Pure stable tear-shaped flame -->
      <!-- Inner blue core -->
      <path d="M198,102 Q200,98 200,99 Q202,98 202,102 Z" fill="%230055ff" opacity="0.8"/>
      <!-- Main orange halo -->
      <path d="M194,101 C192,93 197,83 200,74 C203,83 208,93 206,101 C206,106 194,106 194,101 Z" fill="%23ff6600" opacity="0.9"/>
      <!-- Bright yellow combustion center -->
      <path d="M196,101 C195,95 198,87 200,80 C202,87 205,95 204,101 Z" fill="%23ffd200"/>
    </svg>`
  },
  {
    id: "sunset-anomaly",
    name: "Sunset Mimicry (Non-Fire Light)",
    desc: "Extreme golden and crimson light reflections near the horizon line. Safe, non-active combustion.",
    defaultParams: {
      temp: 29,
      humidity: 48,
      wind: 12,
      moisture: 14,
      vegetation: "Dry Brush"
    },
    url: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250" width="100%" height="100%">
      <!-- Beautiful sky gradients of warm red & dark violet mimicking fireglow -->
      <rect width="400" height="250" fill="%23201435"/>
      <path d="M0,100 Q200,60 400,100 L400,250 L0,250 Z" fill="%237b1220"/>
      <path d="M0,140 Q200,120 400,140 L400,250 L0,250 Z" fill="%23ca2a18"/>
      <path d="M0,175 Q200,165 400,175 L400,250 L0,250 Z" fill="%23e96f13"/>
      <path d="M0,200 Q200,195 400,200 L400,250 L0,250 Z" fill="%23febb10"/>

      <!-- Gentle low-level clouds mimicking smoke columns but thin and horizontal -->
      <ellipse cx="140" cy="90" rx="80" ry="8" fill="%23483b5c" opacity="0.4"/>
      <ellipse cx="280" cy="115" rx="100" ry="10" fill="%23533a50" opacity="0.5"/>
      <ellipse cx="60" cy="130" rx="55" ry="6" fill="%23783a45" opacity="0.3"/>

      <!-- Sun Setting over Horizon -->
      <circle cx="200" cy="195" r="45" fill="%23fffaeb"/>
      <circle cx="200" cy="195" r="55" fill="%23fff2c3" opacity="0.4"/>

      <!-- Dark mountain ridges blocking sun -->
      <polygon points="-20,250 80,180 170,250" fill="%230c0812"/>
      <polygon points="120,250 240,165 340,250" fill="%2309060d"/>
      <polygon points="280,250 360,190 440,250" fill="%23120d1c"/>

      <!-- Peaceful low brush foreground outlines -->
      <path d="M0,230 Q100,225 200,232 T400,228 L400,250 L0,250 Z" fill="%23050308"/>
      <circle cx="30" cy="235" r="12" fill="%23050308"/>
      <circle cx="120" cy="240" r="10" fill="%23050308"/>
    </svg>`
  }
];
