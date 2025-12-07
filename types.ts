export interface Message {
  id: string;
  role: 'user' | 'model' | 'system';
  content: string;
  timestamp: Date;
  widget?: WidgetData;
  quickReplies?: string[];
}

export interface WidgetData {
  type: 'service_options' | 'trade_valuation' | 'finance_estimate' | 'repair_vs_trade' | 'inventory_list';
  data: any;
}

export interface ServiceSlot {
  id: string;
  time: string;
  date: string;
  advisor: string;
}

export interface VehicleDetails {
  year: number;
  make: string;
  model: string;
  mileage: number;
  condition: 'excellent' | 'good' | 'fair' | 'poor';
}

export interface TradeValuation {
  min: number;
  max: number;
  instantOffer?: number;
}

export interface FinanceScenario {
  termMonths: number;
  monthlyPayment: number;
  apr: number;
  totalfinanced: number;
}

export interface RepairVsTradeData {
  repairScenario: {
    immediateCost: number;
    fiveYearMaintenance: number;
    residualValue: number; // Positive asset
    totalCost5Years: number; // Outflow
  };
  tradeScenario: {
    newCarPrice: number;
    tradeInValue: number;
    financeInterest: number;
    totalCost5Years: number; // Outflow
  };
}

export interface InventoryVehicle {
  id: string;
  year: number;
  make: string;
  model: string;
  trim: string;
  mileage: number;
  price: number;
  condition: 'New' | 'Used';
  image: string;
}