
export const TRAINING_MODULES_MAP: Record<string, { daysToRenew: number, pdfUrl?: string, isDekit?: boolean }> = {
    "Site Tour": { daysToRenew: 0, isDekit: false },
    "Fire Training": { daysToRenew: 365, isDekit: false },
    "Manual Handling": { daysToRenew: 1095, isDekit: false },
    "Sexual Harassment Awareness and Prevention": { daysToRenew: 365, isDekit: false },
    "Inclusion": { daysToRenew: 365, isDekit: false },
    "Handling Information the Right Way": { daysToRenew: 365, isDekit: false },
    "Asbestos Safety": { daysToRenew: 1095, isDekit: false },
    "LE001 - Pump Trucks": { daysToRenew: 0, pdfUrl: "https://drive.google.com/file/d/1NTCIPIkKaChnpE82CYYAP3fEk3CJj307/preview", isDekit: false },
    "LE004 - Food Hygiene Requirements": { daysToRenew: 730, pdfUrl: "https://drive.google.com/file/d/1ag52whFme4Cw4cw1WWz87pk9F3uqzqeS/preview", isDekit: false },
    "LE005 - HACCP. Your Responsibility": { daysToRenew: 0, pdfUrl: "https://drive.google.com/file/d/1E2GC_fVpSaa-M3P2YqKEOTiHWavUJgLk/preview", isDekit: false },
    "LE006 - Loading and Unloading Procedures": { daysToRenew: 0, pdfUrl: "https://drive.google.com/file/d/1hibUCP1Dd4w8noQqJkZicCU0ZzZDMP2W/preview", isDekit: false },
    "LE010 - Dock Shutters": { daysToRenew: 0, pdfUrl: "https://drive.google.com/file/d/1CvVXqETpZfePL5AXhyQbXnjoMZN93iJG/preview", isDekit: false },
    "LE010A - Trailer Doors Practical Assessment": { daysToRenew: 0, pdfUrl: "https://drive.google.com/file/d/1MP8is3-nPku-KegOiHAwSwip10ioZ6L/preview", isDekit: false },
    "LE015 - Roll Cages": { daysToRenew: 0, pdfUrl: "https://drive.google.com/file/d/1cjs3PFWYGVNgWBUJHFKkO9l4xGFvaKXl/preview", isDekit: false },
    "LE016 - Safety Knives": { daysToRenew: 0, pdfUrl: "https://drive.google.com/file/d/1zfxJmyrRTm-l1kGs3GX2axzhflTQYZ7T/preview", isDekit: false },
    "LE057 - Site Rules, Safety & Induction Information": { daysToRenew: 0, pdfUrl: "https://drive.google.com/file/d/1eO9eml_6ppNrkRRGlNzvc-JPBi2uA3jf/preview", isDekit: false },
    "LE019 - Multi-Deck Trailers": { daysToRenew: 0, pdfUrl: "https://drive.google.com/file/d/1fF2tzP7Lyaaswb85PaFCsw0OkLOopBpI/preview", isDekit: true },
    "LE021 - Yard Safety, Bulk Pallet Handling: Aylesford": { daysToRenew: 0, pdfUrl: "https://drive.google.com/file/d/1mEyRjIxXigIu8Q4uvLGhmtYMsE7oH4IH/preview", isDekit: true },
    "LE035 - Aylesford Scissor Lift - Dekit Dock 300": { daysToRenew: 0, pdfUrl: "https://drive.google.com/file/d/14FaTcm3kT6Gp6AyVGJgA9Hz5qewW12nN/preview", isDekit: true },
    "LE040 - Compactors": { daysToRenew: 0, pdfUrl: "https://drive.google.com/file/d/1yEIKIHLav0rPGh9gRxgA3sMIy67myFhO/preview", isDekit: true },
    "LE041 - Pressure Washers": { daysToRenew: 0, pdfUrl: "https://drive.google.com/file/d/1V3l8yv_3a19xri4W2kGU1LeD7iXxcFIS/preview", isDekit: true },
    "LE042 - Pallet Collapse at Height": { daysToRenew: 0, pdfUrl: "https://drive.google.com/file/d/1nsu1Hd2DidQRIn7muWgzPDaIurDARI14/preview", isDekit: true },
    "LE043 - Balers": { daysToRenew: 0, pdfUrl: "https://drive.google.com/file/d/1CA_CrKueZ14nNC7J0dCbQ5hoo61ySUc-/preview", isDekit: true },
    "LE056 - Trailer Wash": { daysToRenew: 0, pdfUrl: "https://drive.google.com/file/d/1ke-XYs8N7FtPppEAQNm-TnE6K-rIgo7R/preview", isDekit: true },
};

export const ADDITIONAL_TRAINING_MODULES_MAP: Record<string, { daysToRenew: number; tasks: string[] }> = {
  "Loading": { 
    daysToRenew: 0,
    tasks: [
      "Read LE006 LE010 SOP 401RDCCHLO",
      "Dock checks - Ramps work/internal green light/spotlight",
      "Opening trailer door",
      "Use of the dock leveller",
      "HHT scanning barcode",
      "How to see if previous chambers have loaded cages",
      "Check behind the bulkhead",
      "Fridge settings and temperatures - all models",
      "Check that the temperatures are set/reading correctly on the temperature control unit",
      "Reporting temperature/fridge issues or missing cages",
      "Dekit on the trailer procedures",
      "Understand what to load - wave 1 & 3 - priority cages",
      "Find cages in the lanes",
      "Consolidation - food hygiene safe practices - raw meat/fish",
      "Safe loading procedures - push/fixed wheels first/one cage at a time",
      "Load patterns cages/milk dollies",
      "Load lock bars/straps - tethered bars first",
      "Storing unused bars",
      "Ensure the load is safe",
      "Ensure the load is set to the correct temperature",
      "Use of bulkheads",
      "Ensure temperatures are set correctly",
      "Input temperatures on HHT",
      "Set a compartment for the next chamber",
      "Closing trailer door (safety warnings)",
      "Setting the Crypta lock",
      "Finalising load",
      "C30 code usage"
    ] 
  },
  "Marshalling": { 
    daysToRenew: 0,
    tasks: [
      "Understanding standard hand signals",
      "Safe vehicle movement direction",
      "Yard safety and awareness",
      "Communicating with drivers",
      "Emergency stop procedures"
    ]
  },
  "Goods Receiving": { 
    daysToRenew: 0,
    tasks: [
      "Verifying delivery documentation",
      "Inspecting goods for damage and quantity",
      "Correct use of scanning equipment",
      "Procedure for reporting discrepancies",
      "Safe storage of received goods"
    ]
  },
};


export const TRAINING_MODULES = Object.keys(TRAINING_MODULES_MAP).filter(key => !TRAINING_MODULES_MAP[key].isDekit);
export const ADDITIONAL_TRAINING_MODULES = Object.keys(ADDITIONAL_TRAINING_MODULES_MAP);

export const DEPARTMENTS = [
    'AMB AM', 'AMB PM', 'AMB NTS',
    'CHILL AM', 'CHILL PM', 'CHILL NTS',
    'FRV AM', 'FRV PM', 'FRV NTS',
    'DEKIT AM', 'DEKIT PM', 'DEKIT NTS'
];

export const JOB_ROLES = [
  'Warehouse Operative',
  'Forklift Operator',
  'Inventory Clerk',
  'Team Lead',
  'Maintenance Technician',
  'Receiving Clerk'
];

export const TRAINING_VIDEOS = [
    { id: 'Z9A4_a-L9sQ', title: 'Warehouse Safety Tips' },
    { id: 'u3n-8-3s_sA', title: 'Forklift Operation Guide' },
    { id: '5Y6M2_m9aFk', title: 'Fire Extinguisher Training' },
    { id: 'i3m1_g-e5f8', title: 'Warehouse Inventory Management' },
    { id: 'x3-6r2_c9dY', title: 'Packing and Shipping Procedures' },
];
