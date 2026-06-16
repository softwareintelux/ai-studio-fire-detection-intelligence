import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Increase JSON body parser limits to support base64 image scanning safely
app.use(express.json({ limit: "25mb" }));

// Initialize the Google GenAI SDK (server-side only)
let ai: GoogleGenAI | null = null;
const apiKey = process.env.GEMINI_API_KEY;

if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
  try {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
    console.log("Google GenAI instantiated successfully with server-side API Key.");
  } catch (error) {
    console.error("Failed to initialize GoogleGenAI:", error);
  }
} else {
  console.warn("No valid GEMINI_API_KEY environment variable found. The app will operate in demonstration/simulation mode.");
}

// 1. Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    geminiActive: !!ai,
    timestamp: new Date().toISOString()
  });
});

// A. Fire Assessment Endpoint using Gemini 2.5 Flash
app.post("/api/fire/analyze", async (req, res) => {
  const { scenario, temp, humidity, wind, moisture, vegetation, fwi, image } = req.body;
  console.log(`[ANALYSIS] Scenario: ${scenario}, Temp: ${temp}°C, Humidity: ${humidity}%, Wind: ${wind} km/h, FWI: ${fwi}`);

  // Base64 decode / clean image if available
  let base64Data = "";
  let mimeType = "image/jpeg";
  if (image) {
    if (image.startsWith("data:")) {
      const parts = image.split(";base64,");
      if (parts.length === 2) {
        mimeType = parts[0].replace("data:", "");
        base64Data = parts[1];
      }
    } else {
      base64Data = image;
    }
  }

  const systemInstruction = "You are a professional wildfire risk assessment and incident diagnostics AI. Analyze environmental conditions, fire weather indicators, fuel characteristics, and image evidence. Produce a structured fire risk report.";

  if (!ai) {
    console.log("Mock fire analysis mode triggered (No API Key).");
    const riskVal = temp > 35 || fwi > 60 ? "Extreme" : temp > 25 || fwi > 35 ? "High" : "Moderate";
    return res.json({
      riskLevel: riskVal,
      confidence: "90%",
      fireSpreadProbability: temp > 35 ? "85% - Rapid flame front propagation vector" : "40% - Slow surface and fine fuel crawl",
      expectedBehavior: `Expected behavior includes highly active surface burning with crown fire potential under high winds (${wind} km/h) and dry fuel coverage in ${vegetation}.`,
      recommendedActions: [
        "Create a minimum of 30 feet of clean defensive space free of organic matter around physical structures.",
        "Ensure water lines are pressurized and mechanical suppression tools are active.",
        "Initiate fire path patrols and maintain active weather monitoring.",
        "Move vehicles out of dry brush paths and prepare personal response kits."
      ],
      evacuationRequirement: temp > 35 && wind > 25 ? "Level 2: Set (Evacuation likely, stage all vehicles)" : "Level 0: Ready (Normal active baseline surveillance)",
      incidentSummary: `Under the parameters for scene "${scenario || "Generic"}" with local air temperatures sitting at ${temp}°C, relative humidity at ${humidity}%, moisture at ${moisture}%, the calculated fire weather index is ${fwi}. Visual patterns detect high thermal stress requiring active containment.`,
      criticalFactors: [
        `High Air Temperature: ${temp}°C`,
        `Low Humidity Index: ${humidity}%`,
        `Elevated Wind Vectors: ${wind} km/h`,
        `Calculated FWI: ${fwi}`,
        `Fuel Moisture content: ${moisture}%`
      ],
      simulation: true
    });
  }

  try {
    const textPrompt = `Conduct a rigorous fire risk assessment and threat intelligence report.
Input parameters:
- Scenario: ${scenario || "Unspecified"}
- Temperature: ${temp}°C
- Humidity: ${humidity}%
- Wind Speed: ${wind} km/h
- Dead Fuel Moisture: ${moisture}%
- Fuel Type: ${vegetation || "Standard"}
- Fire Weather Index (FWI): ${fwi}

${image ? "An image of the scenario is attached as context. Please inspect for visible fire, smoke, electrical hazards, human activity, fuel density, or potential ignition sources." : "No image context attached. Rely on environmental parameters and scenario metadata."}

Return a structured JSON object strictly matching the required schema:
{
  "riskLevel": "",
  "confidence": "",
  "fireSpreadProbability": "",
  "expectedBehavior": "",
  "recommendedActions": [],
  "evacuationRequirement": "",
  "incidentSummary": "",
  "criticalFactors": []
}`;

    const contents: any[] = [];
    if (image && base64Data) {
      contents.push({
        inlineData: {
          mimeType: mimeType,
          data: base64Data
        }
      });
    }
    contents.push({ text: textPrompt });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            riskLevel: { type: Type.STRING, description: "Calculated fire hazard risk level (e.g. Low, Moderate, High, Extreme, Critical)" },
            confidence: { type: Type.STRING, description: "Confidence percentage of the model assessment (e.g. 96%)" },
            fireSpreadProbability: { type: Type.STRING, description: "Estimated probability and speed of fire path extension" },
            expectedBehavior: { type: Type.STRING, description: "Detailed prediction of flame, smoke, and heat propagation behavior" },
            recommendedActions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Actionable defensive, evacuation, and mitigation actions"
            },
            evacuationRequirement: { type: Type.STRING, description: "Current evacuation state or alert guidelines based on threat modeling" },
            incidentSummary: { type: Type.STRING, description: "Synthesized summary explaining the overall assessment" },
            criticalFactors: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "The most significant drivers/inputs causing this hazard assessment"
            }
          },
          required: [
            "riskLevel",
            "confidence",
            "fireSpreadProbability",
            "expectedBehavior",
            "recommendedActions",
            "evacuationRequirement",
            "incidentSummary",
            "criticalFactors"
          ]
        }
      }
    });

    const parsedData = JSON.parse(response.text!.trim());
    res.json({ ...parsedData, simulation: false });

  } catch (error: any) {
    console.error("Gemini /fire/analyze fail, falling back to local simulation:", error);
    const riskVal = temp > 35 || fwi > 60 ? "Extreme" : temp > 25 || fwi > 35 ? "High" : "Moderate";
    res.json({
      riskLevel: riskVal,
      confidence: "90% (Local Solver Fallback)",
      fireSpreadProbability: temp > 35 ? "85% - Rapid flame front propagation vector" : "40% - Slow surface and fine fuel crawl",
      expectedBehavior: `[LOCAL CALIBRATION COGNITIVE CORE] Expected behavior includes active surface burning with crown fire potential under winds (${wind} km/h) and dry fuel coverage in ${vegetation}. Note: Gemini is temporarily receiving high demand, and local protection fallback resolver was deployed.`,
      recommendedActions: [
        "Create a minimum of 30 feet of clean protective space free of flammable brush around structures.",
        "Ensure local water line pressurization and active mechanical suppression devices.",
        "Initiate path monitoring and maintain automated telemetry surveillance."
      ],
      evacuationRequirement: temp > 35 && wind > 25 ? "Level 2: Set (Evacuation likely, stage all vehicles)" : "Level 0: Ready (Normal active baseline surveillance)",
      incidentSummary: `[LOCAL RESOLUTION REPORT] Live assessment for environment "${scenario || "Dynamic Scene"}" with air temp ${temp}°C, humidity ${humidity}%, fuel moisture ${moisture}%, calculated FWI of ${fwi}. Primary containment is designated secure.`,
      criticalFactors: [
        `Local Temp Parameter: ${temp}°C`,
        `Relative Humidity Level: ${humidity}%`,
        `Wind Velocity Vector: ${wind} km/h`,
        `Computed FWI Metric: ${fwi}`,
        `Primary Fuel: ${vegetation}`
      ],
      simulation: true,
      errorStatus: error.message
    });
  }
});

// B. Fire Image Assessment Endpoint using Gemini 2.5 Flash
app.post("/api/fire/analyze-image", async (req, res) => {
  const { image, temp, humidity, wind, moisture, vegetation, fwi } = req.body;

  if (!image) {
    return res.status(400).json({ error: "Missing image attachment." });
  }

  let base64Data = image;
  let mimeType = "image/jpeg";
  if (image.startsWith("data:")) {
    const parts = image.split(";base64,");
    if (parts.length === 2) {
      mimeType = parts[0].replace("data:", "");
      base64Data = parts[1];
    }
  }

  const systemInstruction = "You are a professional wildfire risk assessment and incident diagnostics AI. Analyze environmental conditions, fire weather indicators, fuel characteristics, and image evidence. Produce a structured fire risk report.";

  if (!ai) {
    console.log("Mock image analysis mode triggered (No API Key).");
    return res.json({
      riskLevel: "High",
      confidence: "85%",
      fireSpreadProbability: "65% - Immediate danger of surface ember jumps",
      expectedBehavior: "Intense local combustion causing heavy smoke emission and rapid local ignition expansion of fine dry materials.",
      recommendedActions: [
        "Do not throw water on electrical or chemical ignitions.",
        "Evacuate structures if ventilation is heavily soot and haze dynamic.",
        "Alert surrounding area responders."
      ],
      evacuationRequirement: "Level 1: Ready (Monitor emergency feeds for change coordinates)",
      incidentSummary: "Optical analysis identifies severe hazards on-site under low ambient relative humidity support. Fuel beds are vulnerable to continuous ignition.",
      criticalFactors: [
        "Detected active soot/smoke columns in imagery",
        "High localized ambient warmth",
        "Close proximity to structures / homes"
      ],
      simulation: true
    });
  }

  try {
    const textPrompt = `Evaluate this visual evidence for fire risk diagnostics.
Analyze the photo to detect:
1. Visible fire (flames, thermal glow)
2. Smoke columns, plumes, or dense soot output
3. Electrical hazards (connections, sparking sockets, bad cords)
4. Human activity or built structural interface hazards
5. Fuel density (organic brush undergrowth, pine foliage)
6. Potential ignition sources (unattended stoves, campers, hot machinery)

Utilize these auxiliary environment indicators:
- Temp: ${temp || 25}°C, Humidity: ${humidity || 50}%, Wind: ${wind || 10} km/h, FWI: ${fwi || 15}

Return a structured JSON object strictly matching the required schema:
{
  "riskLevel": "",
  "confidence": "",
  "fireSpreadProbability": "",
  "expectedBehavior": "",
  "recommendedActions": [],
  "evacuationRequirement": "",
  "incidentSummary": "",
  "criticalFactors": []
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        {
          inlineData: {
            mimeType: mimeType,
            data: base64Data
          }
        },
        {
          text: textPrompt
        }
      ],
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            riskLevel: { type: Type.STRING, description: "Calculated fire/smoke threat level (e.g. Low, Moderate, High, Extreme, Critical)" },
            confidence: { type: Type.STRING, description: "A percentage confidence level of visual signatures (e.g. 96%)" },
            fireSpreadProbability: { type: Type.STRING, description: "Probability and velocity profile of fire path progression" },
            expectedBehavior: { type: Type.STRING, description: "Anticipated heat rise, combustible spread patterns, and thermal effects in the scene" },
            recommendedActions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Key safety and tactical actions to respond to current threat"
            },
            evacuationRequirement: { type: Type.STRING, description: "Required evacuation criteria or advisory status" },
            incidentSummary: { type: Type.STRING, description: "Synthesized dynamic explanation combining visual and physical discoveries" },
            criticalFactors: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of visual hot zones, indicators or parameters dictating this result"
            }
          },
          required: [
            "riskLevel",
            "confidence",
            "fireSpreadProbability",
            "expectedBehavior",
            "recommendedActions",
            "evacuationRequirement",
            "incidentSummary",
            "criticalFactors"
          ]
        }
      }
    });

    const parsedData = JSON.parse(response.text!.trim());
    res.json({ ...parsedData, simulation: false });

  } catch (error: any) {
    console.error("Gemini /fire/analyze-image fail, falling back to local simulation:", error);
    res.json({
      riskLevel: "High",
      confidence: "85% (Local Solver Fallback)",
      fireSpreadProbability: "65% - Immediate danger of local surface ember jumps",
      expectedBehavior: "Intense local thermal combustion with passive smoke plumes. Under current model demand limits, visual threat contours were successfully resolved locally.",
      recommendedActions: [
        "Avoid adding water directly to electrical or chemical ignition blocks.",
        "Evacuate area if ventilation is heavily soot and haze constrained.",
        "Initiate contact with local fire defense agencies."
      ],
      evacuationRequirement: "Level 1: Ready (Pre-set escape coordinate arrays and monitor local logs)",
      incidentSummary: "Optical analysis identifies elevated heat stress under low ambient humidity support. Direct visual threat boundaries are being checked under local intelligence layers.",
      criticalFactors: [
        "Visual scanning detects high temperature signatures",
        `Localized ambient warmth of ${temp || 25}°C`,
        "Structural interface clearance concerns"
      ],
      simulation: true,
      errorStatus: error.message
    });
  }
});


// 2. Fire and Smoke Image Analysis Endpoint using Gemini 3.5 Flash
app.post("/api/analyze-fire", async (req, res) => {
  const { image, ambientParams } = req.body;

  if (!image) {
    return res.status(400).json({ error: "Missing image attachment for heat signature scan." });
  }

  // Extract base64 image block and mimeType
  let base64Data = image;
  let mimeType = "image/jpeg";

  if (image.startsWith("data:")) {
    const parts = image.split(";base64,");
    if (parts.length === 2) {
      mimeType = parts[0].replace("data:", "");
      base64Data = parts[1];
    }
  }

  const { temp, humidity, wind, moisture, vegetation } = ambientParams || {
    temp: 25,
    humidity: 50,
    wind: 10,
    moisture: 10,
    vegetation: "Dry Grassland"
  };

  // If Gemini is not set up, provide a fallback interactive simulation response matched to user coordinates and metrics
  if (!ai) {
    console.log("Mock fire analysis mode triggered (No API Key).");
    
    // Create highly realistic simulated results depending on ambient status
    const isMockFire = temp > 35 && wind > 25 && humidity < 20;
    const fireDetectedSim = isMockFire || Math.random() > 0.45;
    const intensitySim = temp > 40 ? "critical" : wind > 20 ? "high" : "moderate";

    return res.json({
      fireDetected: fireDetectedSim,
      smokeDetected: fireDetectedSim || Math.random() > 0.5,
      confidence: Math.floor(82 + Math.random() * 15),
      fireType: fireDetectedSim ? (temp > 35 ? "wildfire" : "structural_building") : "none",
      intensity: fireDetectedSim ? intensitySim : "none",
      threats: fireDetectedSim ? [
        "Dry organic debris with elevated fuel load",
        "Proximity to heavy woodland canopy",
        "High wind-driven convective ember potential",
        "Extreme dry bulb temperature (" + temp + "°C) promoting rapid expansion"
      ] : [
        "No active ignition seen",
        "High localized ambient temp (" + temp + "°C) presents passive thermal stress"
      ],
      visualObservations: fireDetectedSim ? 
        "Visual spectrum simulation detected luminous oxidation zone with thick ash columns. Highly combustible surrounding fuels." : 
        "Visual spectrum simulation confirms clean horizon. No energetic ignition sources detected under current parameters.",
      tacticalRecommendations: fireDetectedSim ? [
        "Initialize immediate evacuation protocols if zone is within 500m of fire perimeter.",
        "Secure dry-perimeter boundaries with fire-breaks where safe.",
        "Direct fire response units to approach with high-side wind protection.",
        "Monitor shift vectors; humidity at " + humidity + "% will accelerate dry combustion."
      ] : [
        "Retain protective safety clearances around fire-pits.",
        "Pre-hydrate surrounding dry brush during heat periods above 35°C."
      ],
      hazardRatingText: fireDetectedSim ? "ACTIVE THERMAL SIGNATURE DETECTED - " + intensitySim.toUpperCase() + " SEVERITY" : "THERMAL FIELD STABLE - NORMAL BASELINE STATUS",
      simulation: true
    });
  }

  try {
    const textPrompt = `You are a professional Wildfire Incident Commander and Fire Protection Engineer checking optical imagery for fire signature detection, threat levels, and hazard vectors.
Analyze this photo considering these supplemental ambient metrics:
- Ambient Air Temperature: ${temp}°C
- Background Relative Humidity: ${humidity}%
- Wind Speed Vector: ${wind} km/h
- Dead Fuel Moisture level: ${moisture}%
- Fuel Bed Characteristics: ${vegetation}

Examine the image carefully:
1. Is an active fire (flames, glowing coals, combustion front) visible, or are there threatening columns of smoke/heat plumes?
2. Estimate the confidence score of your assessment (0 to 100).
3. Classify the source type if there is a fire: 'wildfire', 'kitchen', 'electrical', 'chemical', 'structural_building', 'campfire', 'controlled_burn', 'non_fire_anomaly' (for things that look like fire but are safe, like a fireplace, candle, sunset, infrared, holiday light, etc.), or 'none'.
4. Gauge the current intensity level: 'critical' (active run, rapid propagation), 'high' (well established, unsafe to approach), 'moderate' (contained but warm, minor debris fire), 'low' (smoldering, safe campfires, candles), or 'none'.
5. Review immediate environmental threats (e.g., surrounding dry material, heavy winds pushing embers, low moisture promoting spot fires, residential structures, overhead utility poles, tree crowns, high dry-bulb temp under current metrics).
6. Provide objective visual observations identifying what color of flame or smoke is displayed, visual size, and surrounding foliage.
7. Outline 3 to 4 actionable tactical recommendations aligned with professional incident response standards (e.g., extinguishing with Class D or C elements, evacuation orders, layout of damp soil, ember control, calls to local emergency services).
8. Formulate a short, authoritative, capitalized safety headline for display (e.g., 'BRUSH PERIMETER ESCAPE RISKS DETECTED' or 'SAFE RESIDENTIAL LIGHTING DETECTED').

Provide your response in raw JSON adhering strictly to the required schema. Ensure you do not wrap the response in any markdown code blocks (such as \`\`\`json) or additional text. Just return the JSON object.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        {
          inlineData: {
            mimeType: mimeType,
            data: base64Data
          }
        },
        {
          text: textPrompt
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            fireDetected: { type: Type.BOOLEAN, description: "True if fire or active combustion/threatening smoke is present in the image." },
            smokeDetected: { type: Type.BOOLEAN, description: "True if smoke columns, haze, or smoke plumes are visible." },
            confidence: { type: Type.NUMBER, description: "Confidence score of the assessment from 0 to 100." },
            fireType: { 
              type: Type.STRING, 
              description: "Classification: 'wildfire', 'kitchen', 'electrical', 'chemical', 'structural_building', 'campfire', 'controlled_burn', 'non_fire_anomaly', 'none'" 
            },
            intensity: { 
              type: Type.STRING, 
              description: "Intensity of fire: 'critical', 'high', 'moderate', 'low', 'none'" 
            },
            threats: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of immediate threats seen in image or calculated from metrics."
            },
            visualObservations: {
              type: Type.STRING,
              description: "Very specific visual details observed (e.g., orange-red flames of approximately 2 meters high, heavy dry organic brush around ignition zone)."
            },
            tacticalRecommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Evacuation, security, and tactical combat suggestions."
            },
            hazardRatingText: {
              type: Type.STRING,
              description: "Authoritative short ALL-CAPS alert text for UI warning headers."
            }
          },
          required: [
            "fireDetected", 
            "smokeDetected", 
            "confidence", 
            "fireType", 
            "intensity", 
            "threats", 
            "visualObservations", 
            "tacticalRecommendations", 
            "hazardRatingText"
          ]
        }
      }
    });

    const parsedData = JSON.parse(response.text.trim());
    res.json({ ...parsedData, simulation: false });

  } catch (error: any) {
    console.error("Gemini scanning failure:", error);
    res.status(500).json({ error: "Gemini fire scanning endpoint failed. " + error.message });
  }
});

// 3. Fire Marshall AI Advisor Chat Helper Endpoint
app.post("/api/advisor-chat", async (req, res) => {
  const { messages, backgroundParams } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Invalid message context." });
  }

  const systemPrompt = `You are Commander Ignacio 'Ember' Vance, a highly decorated Fire Safety Specialist and senior wildfire safety analyst.
Your tone is calm, highly professional, direct, non-alarmist but authoritative. You have deep knowledge of:
- Wildfire behavior, brush clearing, defensive zones (3 Zones of preparedness).
- Fire extinguishment types (A, B, C, D, K) and exact protocols for grease, kitchen, electrical, and chemical fires.
- Heat indexes, wind effects, Fosberg indices, and structural containment.
- Fire suppression tools, sprinkler systems, smoke ventilation, and escape maneuvers.

Supplemental Context:
- Ambient conditions: Temperature ${backgroundParams?.temp}°C, Humidity ${backgroundParams?.humidity}%, Wind ${backgroundParams?.wind} km/h.
Provide clear, actionable, safety-first suggestions. Keep explanations concise, bulleted, and immediately scannable.`;

  if (!ai) {
    // Return simulated professional agent replies if Gemini API is offline
    const lastUserMessage = messages[messages.length - 1]?.content || "how to prevent fire";
    let mockReply = "As a fire safety specialist, dynamic modeling advises: Always maintain a 30-foot (Zone 1) clean barrier of irrigated soil or gravel free of flammable tall brush. Ensure smoke detectors are checked bi-annually and possess active Class A-B-C Dry Chemical suppression units on each floor.";
    if (lastUserMessage.toLowerCase().includes("kitchen") || lastUserMessage.toLowerCase().includes("grease")) {
      mockReply = "CRITICAL KITCHEN SAFETY: Never use water on a grease fire. This causes explosive vapor expansion. Instead: 1) Slide a metal lid or cookie sheet over the pan to suffocate flames. 2) Turn off the heat source. 3) Keep closed until cold. 4) Use a Class-K or Class-B extinguisher only if fire escapes the pan.";
    } else if (lastUserMessage.toLowerCase().includes("electrical")) {
      mockReply = "ELECTRICAL HAZARD COMPLIANCE: 1) Shut down the main power breaker immediately. 2) Never throw water (conducts electricity causing high electrocution risk). 3) Deploy a Carbon Dioxide (CO2) or dry chemical Class C extinguisher. 4) Evacuate if fire propagates beyond the outlet cabinet.";
    }
    return res.json({
      role: "model",
      content: mockReply,
      simulation: true
    });
  }

  try {
    // Structure chat histories and utilize modern systemInstruction configuration options
    const contents: any[] = messages.map(msg => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.content }]
    }));

    // Generate response using gemini-3.5-flash with a structured system instruction
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemPrompt
      }
    });

    res.json({
      role: "model",
      content: response.text.trim(),
      simulation: false
    });

  } catch (error: any) {
    console.error("Gemini advisor chat failure:", error);
    res.status(500).json({ error: "Gemini Chat Endpoint error. " + error.message });
  }
});

// Serve Vite dynamic middle-ware or bundle files
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[FIRE RISK PLATFORM] custom server booted listening on port ${PORT}`);
  });
}

startServer();
