
import { GoogleGenAI } from "@google/genai";
import { AppState } from "../types";

export const getFinancialInsights = async (state: AppState) => {
  // Inisialisasi API client sesuai pedoman terbaru
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const totalIncome = state.transactions
    .filter(t => t.type === 'INCOME')
    .reduce((sum, t) => sum + t.amount, 0);
    
  const totalExpense = state.transactions
    .filter(t => t.type === 'EXPENSE')
    .reduce((sum, t) => sum + t.amount, 0);
    
  const totalArrears = state.players.reduce((sum, p) => sum + p.totalArrears, 0);

  const prompt = `
    Analisis data keuangan SSB Garuda Madina Jaya berikut:
    - Total Uang Masuk: Rp ${totalIncome.toLocaleString()}
    - Total Uang Keluar: Rp ${totalExpense.toLocaleString()}
    - Total Tunggakan Pemain: Rp ${totalArrears.toLocaleString()}
    - Jumlah Pemain: ${state.players.length}
    - Saldo Saat Ini: Rp ${(totalIncome - totalExpense).toLocaleString()}

    Berikan 3 poin ringkas saran strategis dalam Bahasa Indonesia. 
    Gunakan format bullet points dan nada profesional.
  `;

  try {
    // Gunakan ai.models.generateContent sesuai pedoman
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    // Mengakses hasil teks lewat properti .text (bukan metode)
    return response.text || "Data tidak tersedia.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Analisis AI sedang tidak dapat diakses.";
  }
};
