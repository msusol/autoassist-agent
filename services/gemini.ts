import { GoogleGenAI, FunctionDeclaration, Type, Tool } from "@google/genai";
import { MOCK_SERVICE_SLOTS } from "../constants";
import { TradeValuation, FinanceScenario, RepairVsTradeData, InventoryVehicle } from "../types";

// --- Tool Implementations (Mock Logic) ---

const getServiceAvailability = (args: { date?: string }) => {
  // In a real app, filter by date. Here we return all mocks.
  return { slots: MOCK_SERVICE_SLOTS };
};

const bookServiceAppointment = (args: { slotId: string }) => {
  const slot = MOCK_SERVICE_SLOTS.find(s => s.id === args.slotId);
  if (slot) {
    return { 
      status: 'confirmed', 
      appointment: slot,
      confirmationCode: `SVC-${Math.floor(Math.random() * 10000) + 1000}`
    };
  }
  return { status: 'failed', message: 'Slot not found' };
};

const getTradeInValue = (args: { year: number; make: string; model: string; mileage: number; condition: string }) => {
  // Mock algorithm
  let baseValue = 25000;
  const age = new Date().getFullYear() - args.year;
  baseValue -= age * 1500;
  baseValue -= (args.mileage / 10000) * 500;
  
  if (args.condition === 'fair') baseValue *= 0.8;
  if (args.condition === 'poor') baseValue *= 0.6;
  if (baseValue < 500) baseValue = 500;

  const valuation: TradeValuation = {
    min: Math.floor(baseValue * 0.9),
    max: Math.floor(baseValue * 1.1),
    instantOffer: Math.floor(baseValue * 0.95),
  };
  return valuation;
};

const calculateFinance = (args: { price: number; downPayment: number; termMonths: number; creditScore?: number }) => {
  const principal = args.price - args.downPayment;
  const rate = args.creditScore && args.creditScore > 700 ? 0.049 : 0.079; // Mock rates
  const monthlyRate = rate / 12;
  
  const monthlyPayment = (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -args.termMonths));
  
  const scenario: FinanceScenario = {
    termMonths: args.termMonths,
    monthlyPayment: Math.round(monthlyPayment),
    apr: rate * 100,
    totalfinanced: principal
  };
  return scenario;
};

const compareRepairVsTrade = (args: { currentCarValue: number; repairEstimate: number; newCarPrice: number }) => {
  // Scenario A: Keep Car
  // Cost = Repair + Maintenance (est $1500/yr) + Fuel (est $2000/yr) - End Value
  const maintenance5yr = 1500 * 5;
  const fuel5yrKeep = 2000 * 5;
  const residualValue = args.currentCarValue * 0.4; // Depreciates
  const totalCostKeep = args.repairEstimate + maintenance5yr + fuel5yrKeep - residualValue;

  // Scenario B: Trade In
  // Cost = (New Car - Trade) + Interest + Fuel (est $1500/yr efficient) - New Car Residual
  const tradeValue = args.currentCarValue;
  const loanAmount = args.newCarPrice - tradeValue;
  const interest5yr = loanAmount * 0.05 * 5; // Simplified interest
  const fuel5yrNew = 1500 * 5;
  const newResidual = args.newCarPrice * 0.5;
  const totalCostTrade = (args.newCarPrice - tradeValue) + interest5yr + fuel5yrNew - newResidual;

  const data: RepairVsTradeData = {
    repairScenario: {
      immediateCost: args.repairEstimate,
      fiveYearMaintenance: maintenance5yr,
      residualValue,
      totalCost5Years: Math.round(totalCostKeep)
    },
    tradeScenario: {
      newCarPrice: args.newCarPrice,
      tradeInValue: tradeValue,
      financeInterest: interest5yr,
      totalCost5Years: Math.round(totalCostTrade)
    }
  };
  return data;
};

const searchInventory = (args: { query?: string }) => {
  // Mock specific vehicles requested
  const vehicles: InventoryVehicle[] = [
    {
      id: 'inv-1',
      year: 2026,
      make: 'Volkswagen',
      model: 'Atlas',
      trim: 'SLE',
      mileage: 0,
      price: 46995,
      condition: 'New',
      image: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&q=80&w=600'
    },
    {
      id: 'inv-2',
      year: 2023,
      make: 'Volkswagen',
      model: 'Atlas',
      trim: 'SLE R-Line V6',
      mileage: 29000,
      price: 36500,
      condition: 'Used',
      image: 'https://images.unsplash.com/photo-1627454819213-17796d6e3556?auto=format&fit=crop&q=80&w=600'
    }
  ];
  return { vehicles };
};

const getRepairEstimate = (args: { issue: string; make?: string; model?: string }) => {
  // Mock logic to return estimates based on keywords
  const issueLower = args.issue.toLowerCase();
  
  if (issueLower.includes('coolant') || issueLower.includes('leak')) {
    return {
      repairType: 'Coolant System Repair & Water Pump',
      estimatedCost: 2700,
      notes: 'Labor intensive repair. Requires front end disassembly.'
    };
  }
  
  if (issueLower.includes('maintenance') || issueLower.includes('100k') || issueLower.includes('service')) {
    return {
      repairType: '100k Mile Factory Service',
      estimatedCost: 700,
      notes: 'Includes fluids, filters, spark plugs, and comprehensive inspection.'
    };
  }
  
  if (issueLower.includes('brake') || issueLower.includes('grinding')) {
    return {
      repairType: 'Brake Pads & Rotors (Front/Rear)',
      estimatedCost: 1200,
      notes: 'Standard wear and tear replacement.'
    };
  }

  // Default fallback
  return {
    repairType: 'General Diagnosis',
    estimatedCost: 189,
    notes: 'Diagnostic fee to determine exact issue.'
  };
};

// --- Tool Declarations ---

export const tools: Tool[] = [
  {
    functionDeclarations: [
      {
        name: 'get_service_availability',
        description: 'Get available service appointment slots. Call this when the user wants to book service.',
        parameters: {
          type: Type.OBJECT,
          properties: {
            date: { type: Type.STRING, description: 'Preferred date in YYYY-MM-DD format.' }
          },
        }
      },
      {
        name: 'book_service_appointment',
        description: 'Book a selected service appointment.',
        parameters: {
          type: Type.OBJECT,
          properties: {
            slotId: { type: Type.STRING, description: 'The ID of the service slot to book' }
          },
          required: ['slotId']
        }
      },
      {
        name: 'get_repair_estimate',
        description: 'Get a rough cost estimate for a specific vehicle issue or maintenance interval.',
        parameters: {
          type: Type.OBJECT,
          properties: {
            issue: { type: Type.STRING, description: 'Description of the problem (e.g., coolant leak, 100k service)' },
            make: { type: Type.STRING },
            model: { type: Type.STRING }
          },
          required: ['issue']
        }
      },
      {
        name: 'get_trade_in_value',
        description: 'Estimate trade-in value based on vehicle details.',
        parameters: {
          type: Type.OBJECT,
          properties: {
            year: { type: Type.NUMBER },
            make: { type: Type.STRING },
            model: { type: Type.STRING },
            mileage: { type: Type.NUMBER },
            condition: { type: Type.STRING, enum: ['excellent', 'good', 'fair', 'poor'] }
          },
          required: ['year', 'make', 'model', 'mileage', 'condition']
        }
      },
      {
        name: 'calculate_finance',
        description: 'Calculate monthly payments for a vehicle purchase.',
        parameters: {
          type: Type.OBJECT,
          properties: {
            price: { type: Type.NUMBER, description: 'Price of the vehicle' },
            downPayment: { type: Type.NUMBER, description: 'Down payment amount' },
            termMonths: { type: Type.NUMBER, description: 'Loan term in months (e.g. 36, 48, 60)' },
            creditScore: { type: Type.NUMBER, description: 'Customer credit score (optional)' }
          },
          required: ['price', 'downPayment', 'termMonths']
        }
      },
      {
        name: 'compare_repair_vs_trade',
        description: 'Compare the 5-year cost of repairing the current vehicle vs trading it in for a new one.',
        parameters: {
          type: Type.OBJECT,
          properties: {
            currentCarValue: { type: Type.NUMBER },
            repairEstimate: { type: Type.NUMBER },
            newCarPrice: { type: Type.NUMBER }
          },
          required: ['currentCarValue', 'repairEstimate', 'newCarPrice']
        }
      },
      {
        name: 'search_inventory',
        description: 'Search for vehicles in dealership inventory. Use this when discussing replacement vehicles, trade-ins, or upgrades.',
        parameters: {
          type: Type.OBJECT,
          properties: {
            query: { type: Type.STRING, description: 'Optional keywords (e.g. SUV, Atlas, New)' }
          }
        }
      }
    ]
  }
];

// --- Map Tool Names to Local Functions ---

export const toolMap: Record<string, Function> = {
  'get_service_availability': getServiceAvailability,
  'book_service_appointment': bookServiceAppointment,
  'get_repair_estimate': getRepairEstimate,
  'get_trade_in_value': getTradeInValue,
  'calculate_finance': calculateFinance,
  'compare_repair_vs_trade': compareRepairVsTrade,
  'search_inventory': searchInventory
};

// --- API Wrapper ---

export const createGenAIClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const MODEL_NAME = 'gemini-2.5-flash';

export const CONFIG = {
  temperature: 0.7,
  systemInstruction: import('../constants').then(m => m.SYSTEM_INSTRUCTION),
  tools: tools
};