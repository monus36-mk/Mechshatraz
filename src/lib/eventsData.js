export const events = [
  // Technical Events
  {
    id: "paper-presentation",
    title: "Paper Presentation",
    category: "Technical",
    description: "Transmit your research and innovations. Present groundbreaking technological concepts to a panel of expert system decoders.",
    rules: [
      "Maximum of 2-3 members per team.",
      "Abstract submission is required before the symposium date.",
      "Presentation time: 8 minutes + 2 minutes for Q&A.",
      "Plagiarism will lead to immediate disqualification."
    ],
    prizePool: "₹5,000 (1st: ₹2,500, 2nd: ₹1,500, 3rd: ₹1,000)",
    coordinators: [
      { name: "Alex Mercer", phone: "+91 98765 43210" },
      { name: "Sarah Connor", phone: "+91 87654 32109" }
    ],
    venue: "Main Seminar Hall (Level 3)",
    time: "Day 1 - 10:30 AM",
    color: "#ff007f", // Neon Pink
    gradient: "linear-gradient(135deg, rgba(255, 0, 127, 0.2) 0%, rgba(22, 8, 46, 0.9) 100%)"
  },
  {
    id: "technical-quiz",
    title: "Technical Quiz",
    category: "Technical",
    description: "A battle of bits and bytes. Race against time to debug trivia, hardware layouts, and algorithm complexities.",
    rules: [
      "Individual or team of 2.",
      "Round 1: Online screening test (multiple-choice questions).",
      "Round 2: Rapid-fire audio-visual round on stage.",
      "Decisions of the quizmaster are absolute."
    ],
    prizePool: "₹3,500 (1st: ₹2,000, 2nd: ₹1,000, 3rd: ₹500)",
    coordinators: [
      { name: "John Doe", phone: "+91 76543 21098" }
    ],
    venue: "Audi-2 (Grid Sector B)",
    time: "Day 1 - 02:00 PM",
    color: "#ff007f",
    gradient: "linear-gradient(135deg, rgba(255, 0, 127, 0.2) 0%, rgba(22, 8, 46, 0.9) 100%)"
  },
  {
    id: "project-expo",
    title: "Project Expo",
    category: "Technical",
    description: "Showcase your functional prototypes, IoT projects, or software solutions. Convince the judges of your product's market viability.",
    rules: [
      "Maximum of 4 members per team.",
      "Bring all hardware, controllers, and laptop connectors.",
      "Power sockets and tables will be provided.",
      "Must present a working prototype or a simulation."
    ],
    prizePool: "₹10,000 (1st: ₹5,000, 2nd: ₹3,000, 3rd: ₹2,000)",
    coordinators: [
      { name: "Elena Rostova", phone: "+91 65432 10987" }
    ],
    venue: "Main Exhibition Arena",
    time: "Day 2 - 09:30 AM",
    color: "#ff007f",
    gradient: "linear-gradient(135deg, rgba(255, 0, 127, 0.2) 0%, rgba(22, 8, 46, 0.9) 100%)"
  },
  {
    id: "panel-switch-assembly",
    title: "Panel Switch & Assembly",
    category: "Technical",
    description: "Speed runs of electrical schematics. Wire, assemble, and fire up control panels under high pressure.",
    rules: [
      "Team of 2 members.",
      "Circuit diagrams will be shared 10 minutes prior.",
      "Safety gear (goggles/gloves) will be provided and must be worn.",
      "Scoring based on assembly accuracy and completion time."
    ],
    prizePool: "₹4,000 (1st: ₹2,000, 2nd: ₹1,200, 3rd: ₹800)",
    coordinators: [
      { name: "Marcus Wright", phone: "+91 54321 09876" }
    ],
    venue: "Electronics Lab (Sector C)",
    time: "Day 2 - 11:30 AM",
    color: "#ff007f",
    gradient: "linear-gradient(135deg, rgba(255, 0, 127, 0.2) 0%, rgba(22, 8, 46, 0.9) 100%)"
  },
  {
    id: "circuit-debugging",
    title: "Circuit Debugging",
    category: "Technical",
    description: "Diagnose shorted components, logic gates errors, or bad traces. Track and restore the signal pathway.",
    rules: [
      "Individual participation.",
      "Identify hardware faults on the provided breadboard/PCB.",
      "Use multimeters and oscilloscopes to diagnose bugs.",
      "No external notes or internet assistance allowed."
    ],
    prizePool: "₹4,000 (1st: ₹2,000, 2nd: ₹1,200, 3rd: ₹800)",
    coordinators: [
      { name: "Vikram Singh", phone: "+91 43210 98765" }
    ],
    venue: "VLSI Laboratory",
    time: "Day 1 - 11:00 AM",
    color: "#ff007f",
    gradient: "linear-gradient(135deg, rgba(255, 0, 127, 0.2) 0%, rgba(22, 8, 46, 0.9) 100%)"
  },

  // Non-Technical Events
  {
    id: "free-fire",
    title: "Free Fire Mobile",
    category: "Non-Technical",
    description: "Survival of the fittest in the virtual sandbox. Assemble your squad, drop into the grid, and claims the digital crown.",
    rules: [
      "Squad of 4 players (+1 substitute allowed).",
      "Mobile devices only. Emulators are strictly prohibited.",
      "Hacks or third-party add-ons will result in immediate ban.",
      "Bring your own internet data connections (Wi-Fi backup available)."
    ],
    prizePool: "₹6,000 (1st: ₹3,000, 2nd: ₹2,000, 3rd: ₹1,000)",
    coordinators: [
      { name: "Rohan Das", phone: "+91 32109 87654" },
      { name: "Nisha Patel", phone: "+91 21098 76543" }
    ],
    venue: "Gaming lounge (Sector A)",
    time: "Day 1 - 03:00 PM",
    color: "#00f3ff", // Cyber Cyan
    gradient: "linear-gradient(135deg, rgba(0, 243, 255, 0.2) 0%, rgba(22, 8, 46, 0.9) 100%)"
  },
  {
    id: "flip-the-bottle",
    title: "Flip the Bottle",
    category: "Non-Technical",
    description: "Test your kinetic alignment and gravity control. Flip bottles onto targets with increasing difficulty levels.",
    rules: [
      "Individual participation.",
      "Multiple targets with different point systems.",
      "Timed round: 90 seconds to score maximum points.",
      "Re-flips are only allowed after a successful stand."
    ],
    prizePool: "₹2,000 (1st: ₹1,000, 2nd: ₹600, 3rd: ₹400)",
    coordinators: [
      { name: "Rahul Verma", phone: "+91 10987 65432" }
    ],
    venue: "Open Amphitheatre Area",
    time: "Day 2 - 01:00 PM",
    color: "#00f3ff",
    gradient: "linear-gradient(135deg, rgba(0, 243, 255, 0.2) 0%, rgba(22, 8, 46, 0.9) 100%)"
  },
  {
    id: "sing-song-hint",
    title: "Sing a Song Using Hint",
    category: "Non-Technical",
    description: "Access your auditory memory cache. Listen to audio snippets or lyrics hints and sing the matching vocal frequency.",
    rules: [
      "Individual or duo teams.",
      "Singing must begin within 10 seconds of receiving the hint word.",
      "Lyrics must be at least 80% accurate.",
      "Judged on tone pitch, quick retrieval, and accuracy."
    ],
    prizePool: "₹3,000 (1st: ₹1,500, 2nd: ₹1,000, 3rd: ₹500)",
    coordinators: [
      { name: "Aria Roy", phone: "+91 90123 45678" }
    ],
    venue: "Seminar Hall B (Level 1)",
    time: "Day 1 - 01:30 PM",
    color: "#00f3ff",
    gradient: "linear-gradient(135deg, rgba(0, 243, 255, 0.2) 0%, rgba(22, 8, 46, 0.9) 100%)"
  },
  {
    id: "photography",
    title: "Cyber-Photography",
    category: "Non-Technical",
    description: "Capture the neon essence, emotions, and motion blur of the symposium. Submit your digital assets for filtration.",
    rules: [
      "Individual submission.",
      "Photos must be captured within the campus during event hours.",
      "Basic color editing allowed. Heavy manipulations/AI generation is forbidden.",
      "Submit files in RAW + JPG formats."
    ],
    prizePool: "₹4,000 (1st: ₹2,000, 2nd: ₹1,200, 3rd: ₹800)",
    coordinators: [
      { name: "Kabir Mehta", phone: "+91 89012 34567" }
    ],
    venue: "Campus Wide (Submit online)",
    time: "Day 2 - Submissions close 03:00 PM",
    color: "#00f3ff",
    gradient: "linear-gradient(135deg, rgba(0, 243, 255, 0.2) 0%, rgba(22, 8, 46, 0.9) 100%)"
  },
  {
    id: "treasure-hunt-qr",
    title: "Treasure Hunt: QR Code",
    category: "Non-Technical",
    description: "Decode cryptographic terminal clues. Scan QR codes hidden around campus to decrypt the final geo-location.",
    rules: [
      "Teams of 3 members.",
      "Must have a smartphone with a working camera and QR scanner.",
      "Solving clues triggers GPS location hints for the next sector.",
      "Teams altering or destroying codes will be instantly locked out."
    ],
    prizePool: "₹6,000 (1st: ₹3,000, 2nd: ₹2,000, 3rd: ₹1,000)",
    coordinators: [
      { name: "Sameer Sen", phone: "+91 78901 23456" },
      { name: "Priya Sharma", phone: "+91 67890 12345" }
    ],
    venue: "Starting Grid (Main Plaza)",
    time: "Day 2 - 10:00 AM",
    color: "#00f3ff",
    gradient: "linear-gradient(135deg, rgba(0, 243, 255, 0.2) 0%, rgba(22, 8, 46, 0.9) 100%)"
  },
  {
    id: "sight-on-sight",
    title: "Sight on Sight",
    category: "Non-Technical",
    description: "Visual memory diagnostics. Spot errors, hidden nodes, or micro-differences in sequence loops within seconds.",
    rules: [
      "Individual participation.",
      "Flash images will be displayed on screen for 5 seconds.",
      "Answer questions based on visual retention in 30 seconds.",
      "Elimination structures down to the top 3 spots."
    ],
    prizePool: "₹2,500 (1st: ₹1,200, 2nd: ₹800, 3rd: ₹500)",
    coordinators: [
      { name: "Dev Adhikari", phone: "+91 56789 01234" }
    ],
    venue: "Mini-Audi (Sector E)",
    time: "Day 1 - 04:00 PM",
    color: "#00f3ff",
    gradient: "linear-gradient(135deg, rgba(0, 243, 255, 0.2) 0%, rgba(22, 8, 46, 0.9) 100%)"
  }
];
